import { hosted, pagesEdition } from './config.js?v=1.7.0';
const seed = {};
import { rpc, pairing } from './pairing.js?v=1.7.0';


const cacheKey = 'plant-room:1';
let browserDB;
export async function api(path, options={}) {
  if (pagesEdition && path==='todoist') return Response.json(await rpc('todoist',JSON.parse(options.body)));
  let response;
  try {
    response = await fetch('./api/' + path, { ...options, credentials:'same-origin' });
  } catch {
    throw new Error('Connection interrupted. Try again when you’re online.');
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || (response.status === 401 ? 'Sign in to open your plant records.' : 'Plant Room could not complete that. Try again.'));
  }
  return response;
}
export async function read() {
  if (pagesEdition) {
    const result=await rpc('state');
    previewRows=result.previewRows??{};
    return result;
  }
  if (hosted) return (await api('state')).json();
  const saved = JSON.parse(localStorage.getItem(cacheKey) || 'null');
  return {state:saved || structuredClone(seed), todoist:false};
}
export function apply(state, change) {
  const items = state[change.collection];
  if (change.remove) return {...state,[change.collection]:items.filter(item=>item.id!==change.id)};
  const match = items.some(item=>item.id===change.id);
  return {...state,[change.collection]:match ? items.map(item=>item.id===change.id?change.item:item) : [change.item,...items]};
}
export async function write(state,change) {
  if (pagesEdition) return (await rpc('write',{change})).state;
  if (hosted) {
    return (await api('state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(change)})).json();
  }
  const current = (await read()).state;
  const before = state[change.collection].find(item=>item.id===change.id);
  const existing = current[change.collection].find(item=>item.id===change.id);
  if (JSON.stringify(before??null)!==JSON.stringify(existing??null)) throw new Error('This item changed in another tab. Refresh before editing.');
  const updated = apply(current,change);
  localStorage.setItem(cacheKey,JSON.stringify(updated));
  return updated;
}
export async function retagPhotos(state,selection,plantId,mode){
  const ids=new Map(selection.map(item=>[item.id,item.tags]));
  let updated;
  if(pagesEdition){
    updated=(await rpc('photo-tags',{selection,plantId,mode})).photos;
  }else{
    const current=(await read()).state;
    const photos=current.photos.filter(photo=>ids.has(photo.id));
    if(photos.length!==ids.size||photos.some(photo=>JSON.stringify(photo.tags)!==JSON.stringify(ids.get(photo.id)))){
      throw new Error('Plant tags changed elsewhere. Refresh the gallery and try again.');
    }
    state=current;
    updated=photos.map(photo=>({id:photo.id,tags:mode==='replace'?[plantId]:[...new Set([...photo.tags,plantId])]}));
  }
  const tags=new Map(updated.map(photo=>[photo.id,photo.tags]));
  const next={...state,photos:state.photos.map(photo=>tags.has(photo.id)?{...photo,tags:tags.get(photo.id)}:photo)};
  if(!pagesEdition)localStorage.setItem(cacheKey,JSON.stringify(next));
  return next;
}
function database() {
  browserDB ??= new Promise((resolve,reject)=>{
    const request = indexedDB.open('plant-room-photos',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('photos');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(new Error('Photo storage is unavailable in this browser.'));
  });
  return browserDB;
}
async function browserPhoto(method,id,value) {
  const db=await database();
  return new Promise((resolve,reject)=>{
    const read=method==='get';
    const transaction=db.transaction('photos',read?'readonly':'readwrite');
    const store=transaction.objectStore('photos');
    const operation=method==='put'?store.put(value,id):store[method](id);
    transaction.oncomplete=()=>resolve(operation.result);
    transaction.onerror=()=>reject(new Error('Photo storage is full or unavailable.'));
    transaction.onabort=()=>reject(new Error('Could not store the photo.'));
  });
}
export async function upload(id,photo) {
  if (hosted) {
    await api('photo/'+id,{method:'PUT',headers:{'Content-Type':photo.type},body:photo});
    return;
  }
  await browserPhoto('put',id,photo);
}
export async function removeLocalPhoto(id) {
  if (!hosted&&!pagesEdition) await browserPhoto('delete',id);
  for(const key of [id,'preview:'+id]) {
    const url=photoURLs.get(key);
    if(url) URL.revokeObjectURL(url);
    photoURLs.delete(key);
  }
  if(pagesEdition){
    const access=await previewCacheAccess();
    await access?.cache.delete(previewRequest(id)).catch(()=>{});
  }
}
const photoURLs=new Map();
const previewRequests=new Map();
const previewCacheName='plant-room-private-previews-v1';
const previewRetention=30*86400000;
const maxSavedPreviews=1000;
let previewGeneration=0;
let previewRows={};
let previewAccess;
let previewWrites=0;
const previewRequest=id=>new URL('./.preview/'+encodeURIComponent(id),location.href).href;
function previewCacheAccess(){
  const token=pairing();
  if(!token||!globalThis.caches||!globalThis.crypto?.subtle)return null;
  if(previewAccess?.token!==token)previewAccess={token,result:openPreviewCache(token)};
  return previewAccess.result;
}
async function openPreviewCache(token){
  try{
    const material=new TextEncoder().encode('Plant Room thumbnails '+token);
    const digest=await crypto.subtle.digest('SHA-256',material);
    const key=await crypto.subtle.importKey('raw',digest,'AES-GCM',false,['encrypt','decrypt']);
    return {cache:await caches.open(previewCacheName),key};
  }catch{return null;}
}
async function cachedPreview(access,id){
  if(!access)return;
  try{
    const response=await access.cache.match(previewRequest(id));
    if(!response||Date.now()-Number(response.headers.get('stored-at'))>previewRetention)return;
    const bytes=new Uint8Array(await response.arrayBuffer());
    const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},access.key,bytes.slice(12));
    return new Blob([clear],{type:response.headers.get('content-type')||'image/jpeg'});
  }catch{return;}
}
async function storePreviews(access,photos,generation){
  try{
    await Promise.all(photos.map(async ([id,photo])=>{
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},access.key,await photo.arrayBuffer());
      if(generation!==previewGeneration)return;
      await access.cache.put(previewRequest(id),new Response(new Blob([iv,bytes]),{
        headers:{'content-type':photo.type,'stored-at':String(Date.now())}
      }));
    }));
    if(generation!==previewGeneration)return;
    previewWrites+=photos.length;
    if(previewWrites<40)return;
    previewWrites=0;
    const keys=await access.cache.keys();
    await Promise.all(keys.slice(0,Math.max(0,keys.length-maxSavedPreviews)).map(key=>access.cache.delete(key)));
  }catch{}
}
async function previewBatch(ids,deliver){
  const generation=previewGeneration;
  const access=await previewCacheAccess();
  const missing=(await Promise.all(ids.map(async id=>{
    const blob=await cachedPreview(access,id);
    if(blob)deliver(id,blob);
    return blob?null:id;
  }))).filter(Boolean);
  if(!missing.length||generation!==previewGeneration)return;
  try{
    const rows=Object.fromEntries(missing.filter(id=>previewRows[id]).map(id=>[id,previewRows[id]]));
    const {photos}=await rpc('photo-previews',{ids:missing,rows});
    const updates=photos.map(photo=>[photo.id,photoBytes(photo)]);
    for(const [id,blob] of updates)deliver(id,blob);
    if(access&&generation===previewGeneration)void storePreviews(access,updates,generation);
  }catch{}
}
function photoURLFor(key,blob){
  if(!blob)return undefined;
  const old=photoURLs.get(key);
  if(old)return old;
  const url=URL.createObjectURL(blob);
  photoURLs.set(key,url);
  if(photoURLs.size>128){
    const [first,expired]=photoURLs.entries().next().value;
    photoURLs.delete(first);
    URL.revokeObjectURL(expired);
  }
  return url;
}
export function clearPhotoPreviews(){
  for(const url of photoURLs.values())URL.revokeObjectURL(url);
  photoURLs.clear();
  previewRequests.clear();
  previewAccess=undefined;
  previewRows={};
  previewWrites=0;
  previewGeneration++;
  if(pagesEdition&&globalThis.caches)void caches.delete(previewCacheName).catch(()=>{});
}
export async function photoPreviews(ids,show){
  const unique=[...new Set(ids)];
  if(!pagesEdition){
    const matches=await Promise.allSettled(unique.map(async id=>{
      const url=await photoURL(id);
      if(url)show?.(id,url);
      return [id,url];
    }));
    return new Map(matches.filter(value=>value.status==='fulfilled').map(value=>value.value));
  }
  const needed=unique.filter(id=>!photoURLs.has('preview:'+id)&&!previewRequests.has(id));
  if(needed.length){
    const generation=previewGeneration;
    const resolvers=new Map();
    for(const id of needed){
      const pending=new Promise(resolve=>resolvers.set(id,resolve)).finally(()=>{
        if(previewRequests.get(id)===pending)previewRequests.delete(id);
      });
      previewRequests.set(id,pending);
    }
    void previewBatch(needed,(id,blob)=>{
      if(generation===previewGeneration)resolvers.get(id)?.(photoURLFor('preview:'+id,blob));
    }).catch(()=>{}).finally(()=>resolvers.forEach(resolve=>resolve()));
  }
  const matches=await Promise.allSettled(unique.map(async id=>{
    const url=photoURLs.get('preview:'+id)||await previewRequests.get(id);
    if(url)show?.(id,url);
    return [id,url];
  }));
  return new Map(matches.filter(value=>value.status==='fulfilled').map(value=>value.value));
}
export async function photoURL(id,thumbnail=false){
  if(hosted)return './api/photo/'+id;
  if(pagesEdition&&thumbnail)return (await photoPreviews([id])).get(id);
  return photoURLs.get(id)||photoURLFor(id,await photoBlob(id));
}
function photoBase64(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',')[1]);
    reader.onerror=()=>reject(new Error('Could not open that photo.'));
    reader.readAsDataURL(blob);
  });
}
export async function writePhoto(item,photo,preview) {
  const [image,thumbnail]=await Promise.all([photoBase64(photo),preview?photoBase64(preview):'']);
  const result=await rpc('upload',{item,image,preview:thumbnail});
  if(preview)photoURLFor('preview:'+item.id,preview);
  return result.state;
}
function photoBytes({image,mimeType}){
  const bytes=Uint8Array.fromBase64?.(image)??Uint8Array.from(atob(image),c=>c.charCodeAt(0));
  return new Blob([bytes],{type:/^image\/(jpeg|png|webp|gif)$/.test(mimeType)?mimeType:'image/jpeg'});
}
export async function photoBlob(id,thumbnail=false) {
  if(pagesEdition)return photoBytes(await rpc('photo',{id,thumbnail}));
  return hosted ? (await api('photo/'+id)).blob() : browserPhoto('get',id);
}
export async function videoPlayback(id){
  const result=await rpc('video',{id});
  return {originalUrl:result.originalUrl,
    url:result.image?URL.createObjectURL(new Blob([Uint8Array.fromBase64?.(result.image)??Uint8Array.from(atob(result.image),c=>c.charCodeAt(0))],{type:'video/mp4'})):''};
}
export async function optimisePhoto(file,withPreview=false) {
  if (file.size > 40*1024*1024) throw new Error('Choose an image under 40 MB.');
  const url=URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src=url;
    await image.decode().catch(()=>{throw new Error('This image could not be opened. Use JPEG, PNG or WebP.');});
    function resize(limit,quality){
      const scale=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      return new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    }
    const photo=withPreview&&file.type==='image/jpeg'&&file.size<=5*1024*1024?file:await resize(1800,.86);
    if(!photo)throw new Error('Could not prepare the image.');
    let preview=withPreview?await resize(360,.78):null;
    if(preview?.size>32000)preview=await resize(280,.69);
    return {photo,preview:preview?.size<=32000?preview:null};
  } finally {
    URL.revokeObjectURL(url);
  }
}
