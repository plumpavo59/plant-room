import { hosted, pagesEdition } from './config.js';
const seed = {};
import { rpc } from './pairing.js';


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
  if (pagesEdition) return rpc('state');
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
}
const photoURLs=new Map();
export async function photoURL(id,thumbnail=false) {
  if (hosted) return './api/photo/' + id;
  const key=pagesEdition&&thumbnail?'preview:'+id:id;
  if (!photoURLs.has(key)) {
    const blob=await photoBlob(id,thumbnail);
    if (blob) photoURLs.set(key,URL.createObjectURL(blob));
  }
  return photoURLs.get(key);
}
export async function writePhoto(item,blob) {
  const data=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',')[1]);
    reader.onerror=()=>reject(new Error('Could not open that photo.'));
    reader.readAsDataURL(blob);
  });
  return (await rpc('upload',{item,image:data})).state;
}
export async function photoBlob(id,thumbnail=false) {
  if(pagesEdition){
    const {image,mimeType}=await rpc('photo',{id,thumbnail});
    return new Blob([Uint8Array.from(atob(image),c=>c.charCodeAt(0))],{type:/^image\/(jpeg|png|webp|gif)$/.test(mimeType)?mimeType:'image/jpeg'});
  }
  return hosted ? (await api('photo/'+id)).blob() : browserPhoto('get',id);
}
export async function optimisePhoto(file) {
  if (file.size > 40*1024*1024) throw new Error('Choose an image under 40 MB.');
  const url=URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src=url;
    await image.decode().catch(()=>{throw new Error('This image could not be opened. Use JPEG, PNG or WebP.');});
    const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(image.naturalWidth*scale);
    canvas.height=Math.round(image.naturalHeight*scale);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const result=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.86));
    if(!result) throw new Error('Could not prepare the image.');
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}
