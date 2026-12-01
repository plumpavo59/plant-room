import {icon,plantArt,plantListIcon,plantIcon} from './icons.js?v=1.7.0';
import {heroScene} from './hero.js?v=1.7.0';
import {hosted,pagesEdition,version,todoistProject as defaultTodoistProject} from './config.js?v=1.7.0';
import {api,read,write,retagPhotos,upload,removeLocalPhoto,photoURL,photoPreviews,clearPhotoPreviews,photoBlob,optimisePhoto,writePhoto,videoPlayback} from './data.js?v=1.7.0';
import {pairing,PairingError,lifeHqStorageKeys} from './pairing.js?v=1.7.0';

const pages=[
  ['overview','Today','home'],['plants','My plants','leaf'],['pests','Pest control','bug'],
  ['care','Care tasks','calendar'],['history','History','history'],['photos','Photos','image'],
  ['guides','Care guides','book'],['supplies','Supplies','box'],['potting','Potting','box'],['search','Search','search']
];
const groups=['Houseplants','Succulents','Herbs','Propagation','Other'];
const statuses=['Recorded','Doing well','To review','Recovering','Historical'];
const kinds=['Observation','Watering','Feeding','Repotting','Pest','Treatment','Propagation','Acquisition','Note'];
const shell=document.querySelector('#shell');
const dialog=document.querySelector('#editor');
const toast=document.querySelector('#toast');
let state=null;
let todoist=false;
let todoistProject=defaultTodoistProject;
let loadError='';
let accessDenied=false;
let readGeneration=0;
let mobileOpen=false;
let archivePlants=false;
let backlogFilter='Open';
const plantWidthKey='plant-room:directory-width';
const minPlantWidth=218;
const preferredPlantWidth=298;
let directoryWidth=preferredPlantWidth;
try{directoryWidth=Number(localStorage.getItem(plantWidthKey))||preferredPlantWidth;}catch{}
let search='';
let photoFilter='';
let issueFilter='';
let mediaFilter='';
const mediaTags=['Thrips','Spider mites','Mealybugs','Pest signs','Leaf damage','Infestation'];
let photoOrder='newest';
let photoLimit=24;
let selectingPhotos=false;
let pastMixesOpen=false;
const selectedPhotos=new Set();
let careFilter='Open';
let timer;
let saving=false;
let previousFocus;
const esc=(value='')=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const dateLabel=value=>value && !Number.isNaN(Date.parse(value)) ? dateFormat.format(new Date(value)) : '';
const londonDate=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
function today(){
  const parts=Object.fromEntries(londonDate.formatToParts(new Date()).map(p=>[p.type,p.value]));
  return [parts.year,parts.month,parts.day].join('-');
}
const photoTime=p=>p.date;
const questionKinds=['Question','Reviewed question'];
const isQuestion=r=>questionKinds.includes(r.kind);
const isMix=r=>r.kind==='Potting mix';
const pottingKind=s=>s?.id.match(/^potting-(ingredient|container)-/)?.[1];
const lifeHq='/life-hq/';
const backlogDone=i=>['Done','Archived'].includes(i.status);
const sortPlants=(a,b)=>a.name.localeCompare(b.name,'en-GB');
const sessionTaskPrefix='thrips-2026-';
const sessionTask=t=>t.id.startsWith(sessionTaskPrefix);
const byDate=(a,b)=>(b.date||b.addedAt||'').localeCompare(a.date||a.addedAt||'');
const plant=id=>state?.plants.find(p=>p.id===id);
const find=(key,id)=>state?.[key].find(x=>x.id===id);
const plantName=id=>plant(id)?.name??'Collection';
const scientificName=p=>p.latin?.trim().replace(/\s+spp?\.$/i,' · species unknown')||'Species unknown';
const route=(page,id='')=>'#'+page+(id?'/'+encodeURIComponent(id):'');
const pin=p=>plantIcon(p,'plant-tile plant-icon');
const badge=(label,cls='')=>`<span class="badge ${cls}">${esc(label)}</span>`;
const statusBadge=status=>badge(status,status==='To review'?'review':status==='Historical'?'historical':'');
function btn(label,action,glyph='',cls='',id=''){
  return `<button class="button ${cls}" type="button" data-action="${action}" data-id="${esc(id)}">${glyph?icon(glyph,17):''}<span>${esc(label)}</span></button>`;
}
function link(label,href,glyph='',cls='',external=false){
  return `<a class="button ${cls}" href="${esc(href)}"${external?' target="_blank" rel="noopener noreferrer"':''}>${glyph?icon(glyph,17):''}<span>${esc(label)}</span></a>`;
}
function empty(title,copy='',art='basil'){
  return `<div class="empty">${plantArt(art)}<strong>${esc(title)}</strong>${copy?`<p>${esc(copy)}</p>`:''}</div>`;
}
function section(title,glyph='',right='',tint=''){
  return `<div class="section-head"><div class="section-title">${glyph?`<span class="icon-box ${tint}">${icon(glyph,19)}</span>`:''}<h2>${esc(title)}</h2></div>${right}</div>`;
}
function pageIntro(title,copy='',actions=''){
  return `<div class="page-intro"><div><h1>${esc(title)}</h1>${copy?`<p class="lede">${esc(copy)}</p>`:''}</div>${actions?`<div class="actions">${actions}</div>`:''}</div>`;
}
function currentRoute(){
  const [key,id='']=location.hash.slice(1).split('/');
  let decoded='';
  try{decoded=decodeURIComponent(id);}catch{}
  if(key==='mixes')return ['potting','history'];
  return [pages.some(p=>p[0]===key)||['plant','ideas','settings','notes'].includes(key)?key==='notes'?'history':key:'plants',decoded];
}
function notify(message){
  clearTimeout(timer);
  toast.textContent=message;
  timer=setTimeout(()=>{toast.textContent='';},4000);
}
function sidebar(page){
  const nav=(id,label,glyph)=>`<a class="nav-link" href="${route(id)}" ${page===id||(id==='plants'&&page==='plant')?'aria-current="page"':''}>${icon(glyph,19)}<span>${label}</span></a>`;
  return `<aside id="sidebar" class="sidebar${mobileOpen?' is-open':''}">${pagesEdition?`<a class="life-back" href="${lifeHq}">‹ Life HQ</a>`:''}<a class="brand" href="#overview">${plantIcon('fern','plant-tile brand-icon')}<strong>Plant Room</strong></a>
  <nav aria-label="Plant Room">${[['overview','Today','sun'],['plants','My plants','leaf'],['care','Care tasks','calendar'],['pests','Pest control','bug'],['photos','Photos','image']].map(args=>nav(...args)).join('')}</nav>
  <nav class="side-footer" aria-label="More"><p class="nav-caption">More</p>${nav('potting','Potting','box')}${nav('history','History','history')}${nav('ideas','Backlog','bulb')}${nav('settings','Settings','settings')}</nav></aside>`;
}
function render(){
  const [page,id]=currentRoute();
  const label=page==='plant'?(plant(id)?.name||'Plant profile'):pages.find(x=>x[0]===page)?.[1]??(page==='ideas'?'Backlog':'Settings');
  const screen = state ? ({overview,plants,plant:id=>plants(id),pests:pestPage,history:id=>recordPage(id==='pests'),care,photos,guides,supplies,ideas,settings,potting,search:searchPage}[page])(id) : openingPage(page);
  const plantWorkspace=state&&(page==='plant'||page==='plants');
  const routeKey=route(page,id);
  const oldMain=shell.querySelector('#main');
  const samePage=oldMain?.dataset.route===routeKey;
  const mainOffset=samePage?oldMain.scrollTop:0;
  const detailOffset=samePage?(shell.querySelector('.plant-detail')?.scrollTop||0):0;
  const listOffset=shell.querySelector('.plant-list')?.scrollTop||0;
  shell.innerHTML=`<div class="frame">${sidebar(page)}<div class="workspace"><header class="topbar">
  <div class="crumb"><button type="button" class="button icon-only mobile-menu" data-action="menu" aria-label="Menu" aria-controls="sidebar" aria-expanded="${mobileOpen}">${icon('menu',20)}</button>${pagesEdition?`<a class="life-back mobile-life-back" href="${lifeHq}">‹ Life HQ</a>`:''}<strong class="crumb-label">${esc(label)}</strong></div>
  <div class="top-actions"><form class="global-search" role="search">${icon('search',17)}<input type="search" name="query" maxlength="160" aria-label="Search Plant Room" placeholder="Search plants and notes" value="${page==='search'?esc(id):''}" ${state?'':'disabled'}></form><a class="button icon-only help-link" href="#guides" aria-label="Care guides" title="Care guides">?</a><button class="button primary" type="button" data-action="quick" ${state?'':'disabled'}>${icon('plus',17)}<span>Quick log</span></button></div></header>
  <main class="main${plantWorkspace?' plant-workspace':''}" data-route="${esc(routeKey)}" id="main" tabindex="-1">${screen}</main></div></div>`;
  const list=shell.querySelector('.plant-list');
  if(list)list.scrollTop=listOffset;
  const detail=shell.querySelector('.plant-detail');
  if(detail)detail.scrollTop=detailOffset;
  shell.querySelector('#main').scrollTop=mainOffset;
  hydratePhotos(shell);
  updatePhotoSelection();
}
shell.addEventListener('submit',event=>{
  if(!event.target.matches('.global-search'))return;
  event.preventDefault();
  const query=String(new FormData(event.target).get('query')||'').trim();
  location.hash=route('search',query);
});
let photoObserver;
const photoQueue=[];
let previewBatches=0;
function showPreview(img,url){
  if(!img.isConnected||!url||img.closest('.full-resolution'))return;
  img.src=url;
  img.parentElement.classList.add('has-photo');
}
function fillPhotoQueue(){
  while(previewBatches<2&&photoQueue.length){
    const nodes=photoQueue.splice(0,16).filter(img=>img.isConnected);
    if(!nodes.length)continue;
    previewBatches++;
    photoPreviews(nodes.map(img=>img.dataset.photo),(id,url)=>{
      for(const img of nodes)if(img.dataset.photo===id)showPreview(img,url);
    }).finally(()=>{
      previewBatches--;
      fillPhotoQueue();
    });
  }
}
function hydratePhotos(container){
  if(container===dialog){
    for(const img of dialog.querySelectorAll('img[data-photo]')){
      photoURL(img.dataset.photo,true).then(url=>showPreview(img,url)).catch(()=>{});
    }
    return;
  }
  photoObserver?.disconnect();
  photoQueue.length=0;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      photoQueue.push(entry.target.querySelector('img[data-photo]'));
    }
    fillPhotoQueue();
  },{rootMargin:'110px'});
  photoObserver=observer;
  for(const img of container.querySelectorAll('img[data-photo]'))observer.observe(img.parentElement);
}
function photoTile(id){
  return `<span class="photo-surface">${icon('image',23)}<img data-photo="${esc(id)}" alt="" decoding="async"></span>`;
}
function cover(p){
  const images=state.photos.filter(image=>image.mediaType!=='video'&&image.tags.includes(p.id));
  return images.find(image=>image.id===p.coverPhotoId)||images
    .filter(image=>!(image.caption||'').toLowerCase().includes('close-up')).sort(byDate)[0]||images[0];
}
function plantCover(p,cls){
  const best=cover(p);
  return `<span class="${cls}">${best?photoTile(best.id):`<span class="photo-surface no-photo">${plantIcon(p,'plant-tile cover-icon')}</span>`}</span>`;
}
function overview(){
  const open=state.tasks.filter(t=>!t.done&&!sessionTask(t)).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  const sections=sortedPestPlan();
  const plan=sections.find(s=>tasksFor(s.id).some(t=>!t.done))||sections[0];
  const priority=state.pestChecks.filter(c=>c.status==='Priority').slice(0,3);
  const checks=state.pestChecks.filter(c=>['Priority','Check'].includes(c.status)).length;
  const day=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/London'}).format(new Date());
  const current=state.plants.filter(p=>p.status!=='Historical').sort(sortPlants);
  const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
  return `<section class="hero daily-hero" aria-label="Today">${heroScene()}
    <div class="hero-copy"><p class="hand hero-kicker">Plant Room</p><h1>${esc(day)}</h1>
    <p class="hero-line">${open.length?plural(open.length,'care task')+' to do':'Nothing to do today'}</p>
    <div class="hero-chips">${checks?`<a class="chip warn" href="#pests/plants">${plural(checks,'plant')} to check</a>`:''}<a class="chip" href="#care">All care tasks</a></div></div></section>
    <div class="overview-grid">
      <section class="panel today-care">${section('Today’s care','',`<span class="hand count">${open.length?open.length+' to go':''}</span>`)}
      ${open.length?open.slice(0,6).map(t=>taskRow(t,true)).join(''):empty('No open tasks','','basil')}${btn('Add task','task-new','plus','subtle mini')}</section>
      <section class="sticky-note daily-pests"><h2>Pest watch</h2>
      <p>${esc(plan?.summary||'Open the plan to review your plants.')}</p>
      <div class="note-plants">${priority.map(c=>`<a href="${route('plant',c.plantId)}">${plantIcon(plant(c.plantId),'plant-tile mini-tile')}<span>${esc(plantName(c.plantId))}</span></a>`).join('')}</div>
      <div class="tools">${link('Open plan',route('pests',plan?.id),'','mini')}${link('Plant findings','#pests/plants','','subtle mini')}</div></section>
    </div>
    <section class="section-gap shelf-section">${section('My plants','',link(`All ${current.length}`,'#plants','','subtle mini'))}
    <div class="shelf">${current.slice(0,16).map(p=>`<a href="${route('plant',p.id)}">${plantIcon(p)}<span>${esc(p.name)}</span></a>`).join('')}</div></section>`;
}
function plantCard(p){
  return `<a class="plant-card" href="${route('plant',p.id)}">${plantCover(p,'plant-card-visual')}<div class="plant-card-body"><div class="plant-name">${esc(p.name)}</div><div class="scientific">${esc(scientificName(p))}</div></div></a>`;
}
function plantResults(id){
  const query=search.toLocaleLowerCase().trim();
  const visible=state.plants.filter(p=>(p.status==='Historical')===archivePlants).sort(sortPlants);
  const matches=visible.filter(p=>[p.name,scientificName(p),p.location].some(x=>String(x||'').toLocaleLowerCase().includes(query)));
  if(!matches.length)return '<p class="muted plant-list-empty">No matching plants.</p>';
  const shown=new Set(matches.map(p=>p.id));
  const byId=new Map(visible.map(p=>[p.id,p]));
  for(const p of matches){
    for(let parent=byId.get(p.parentPlantId);parent&&!shown.has(parent.id);parent=byId.get(parent.parentPlantId))shown.add(parent.id);
  }
  const children=new Map();
  for(const p of visible.filter(p=>shown.has(p.id)&&shown.has(p.parentPlantId))){
    const siblings=children.get(p.parentPlantId)||[];
    siblings.push(p);
    children.set(p.parentPlantId,siblings);
  }
  const rendered=new Set();
  function rows(p,depth=0){
    if(rendered.has(p.id))return '';
    rendered.add(p.id);
    return `<a class="plant-list-row${depth?' plant-child':''}" style="--branch:${Math.min(depth,3)}" href="${route('plant',p.id)}" ${p.id===id?'aria-current="page"':''}>
      ${plantListIcon(p)}<span>${esc(p.name)}</span>${icon('chevron',14)}</a>${(children.get(p.id)||[]).map(child=>rows(child,depth+1)).join('')}`;
  }
  return groups.map(group=>{
    const items=visible.filter(p=>shown.has(p.id)&&!shown.has(p.parentPlantId)&&(groups.includes(p.group)?p.group:'Other')===group);
    return items.length?`<section class="plant-list-group"><h2>${esc(group)}</h2>${items.map(p=>rows(p)).join('')}</section>`:'';
  }).join('');
}
function plants(id){
  const p=plant(id);
  const width=Math.min(475,Math.max(minPlantWidth,directoryWidth));
  return `<div class="plant-browser${p?' with-selection':''}" style="--directory-width:${width}px">
    <aside class="plant-directory" aria-label="My plants"><div class="plant-directory-head"><h1>My plants</h1>${btn('Add','plant-new','plus','mini')}</div>
    <label class="field-search">${icon('search',18)}<input data-filter="search" type="search" aria-label="Search plants" placeholder="Search plants" value="${esc(search)}"></label>
    <nav class="plant-list" id="plant-results" aria-label="${archivePlants?'Historical plants':'Current plants'}" tabindex="0">${plantResults(p?.id)}</nav>
    ${btn(archivePlants?'Show current plants':'Show historical plants','plant-archive','','subtle mini')}
    </aside>
    <div class="plant-splitter" role="separator" tabindex="0" aria-label="Plant list width" aria-orientation="vertical" aria-controls="plant-results"
      aria-valuemin="${minPlantWidth}" aria-valuemax="475" aria-valuenow="${width}" title="Drag to resize · use arrow keys"></div>
    <div class="plant-detail" role="region" aria-label="Plant details" tabindex="0">${p?profile(p):'<p class="plant-start muted">Select a plant to see its photos and details.</p>'}</div>
    </div>`;
}
function recordRow(r,showPlant=true){
  return `<article class="timeline-item"><div class="timeline-meta">${badge(r.kind,['Pest','Treatment'].includes(r.kind)?'pest':'')}<small>${esc(dateLabel(r.date)||'Date unknown')}${showPlant&&r.plantId?' · <a href="'+route('plant',r.plantId)+'">'+esc(plantName(r.plantId))+'</a>':''}</small>${btn('Edit','record-edit','','subtle mini',r.id)}</div><h3>${esc(r.title)}</h3>${r.body?`<p>${esc(r.body)}</p>`:''}</article>`;
}
function plantTimeline(p,log){
  const events=log.filter(r=>r.kind==='Acquisition'||r.kind==='Repotting'||r.kind==='Propagation'||(/^repotted\b|\bplant repotted\b/i.test(r.title)));
  if(!events.some(r=>r.kind==='Acquisition')&&(p.acquired||p.acquiredApprox)){
    events.push({date:p.acquired,title:'Acquired',kind:'Acquisition',approx:p.acquiredApprox});
  }
  if(!events.length)return '';
  const glyph={Acquisition:'leaf',Repotting:'box',Propagation:'leaf'};
  return `<section class="panel plant-milestones">${section('Timeline','history')}<ol>${events.sort(byDate).map(r=>`
    <li><span class="milestone-pin">${icon(glyph[r.kind]||'box',15)}</span><div><h3>${esc(r.title)}</h3><small>${esc(dateLabel(r.date)||r.approx||'Date unknown')}</small>${r.body?`<p>${esc(r.body)}</p>`:''}</div></li>`).join('')}</ol></section>`;
}
function profile(p){
  const id=p.id;
  const log=state.records.filter(r=>r.plantId===id&&!isQuestion(r)).sort(byDate);
  const questions=state.records.filter(r=>r.plantId===id&&isQuestion(r)).sort(byDate);
  const notes=log.filter(r=>r.kind==='Note');
  const parent=plant(p.parentPlantId);
  const cuttings=state.plants.filter(child=>child.parentPlantId===id);
  const tasks=state.tasks.filter(t=>t.plantId===id&&!t.done&&!sessionTask(t));
  const images=state.photos.filter(f=>f.tags.includes(id));
  return `<a class="button subtle mini plant-back" href="#plants">All plants</a><section class="profile-head">
    ${plantCover(p,'profile-art')}<div><h1>${esc(p.name)}</h1><p class="lede">${esc(scientificName(p))}</p><div class="profile-status">${statusBadge(p.status)}${badge(p.group)}</div>${p.summary?`<p class="plant-summary">${esc(p.summary)}</p>`:''}</div></section>
    <div class="tools profile-actions">${btn('Log','quick','plus','primary',id)}${btn('Photo','photo-new','image','',id)}${btn('Task','task-new','calendar','',id)}${btn('Edit','plant-edit','note','subtle',id)}</div>
    <div class="profile"><div class="stack"><section class="panel">${section('Photos and videos','image')}${gallery(images,id)}</section>
    ${plantTimeline(p,log)}<section class="panel"><details class="plant-history"><summary>History · ${log.length} entries</summary>${log.map(r=>recordRow(r,false)).join('')||empty('No observations yet')}</details></section></div>
    <div class="stack"><section class="panel">${section('Plant details','leaf')}<dl class="detail-list">
    <div><dt>Acquired</dt><dd>${esc(dateLabel(p.acquired)||p.acquiredApprox||'Unknown')}</dd></div>
    <div><dt>Location</dt><dd>${esc(p.location||'Unrecorded')}</dd></div>
    ${parent?`<div><dt>Parent plant</dt><dd><a href="${route('plant',parent.id)}">${esc(parent.name)}</a></dd></div>`:''}
    ${cuttings.length?`<div><dt>Cuttings</dt><dd>${cuttings.map(child=>`<a href="${route('plant',child.id)}">${esc(child.name)}</a>`).join(' · ')}</dd></div>`:''}
    </dl></section><section class="panel">${section('Notes','note',btn('Add note','note-new','plus','mini',id))}${p.notes?`<p class="preserve">${esc(p.notes)}</p>`:''}${notes.map(r=>recordRow(r,false)).join('')||(!p.notes?'<p class="muted">No notes yet.</p>':'')}</section>
    <section class="panel">${section('Questions for AI','note',btn('Add question','question-new','plus','mini',id))}
    ${questions.map(q=>`<article class="timeline-item"><div class="timeline-meta">${badge(q.kind==='Question'?'Open':'Reviewed')}${btn('Edit','question-edit','','subtle mini',q.id)}</div><h3>${esc(q.title)}</h3>${q.body?`<p>${esc(q.body)}</p>`:''}</article>`).join('')||'<p class="muted">No questions yet.</p>'}</section>
    <section class="panel">${section('Open care tasks','calendar')}${tasks.map(t=>taskRow(t,true)).join('')||'<p class="muted">No open tasks.</p>'}</section></div></div>`;
}
function sortedPestPlan(){
  return [...state.pestPlan].sort((a,b)=>a.order-b.order);
}
function tasksFor(id){
  return state.tasks.filter(t=>t.id.startsWith(sessionTaskPrefix+id+'-')).sort((a,b)=>a.id.localeCompare(b.id));
}
function pestPage(id){
  const plan=sortedPestPlan();
  const first=plan.find(item=>tasksFor(item.id).some(t=>!t.done))||plan[0];
  const selected=plan.find(section=>section.id===id)||first;
  const showPlants=id==='plants'||!first;
  const tabs=[...plan.map(s=>[s.id,s.title]),['plants','Plant findings']];
  const active=showPlants?'plants':selected.id;
  return `
  <section class="pest-header"><div><h1>Pest control</h1><p>Thrips treatment sessions</p></div></section>
  <nav class="pest-nav" aria-label="Treatment sessions">
    ${tabs.map(([k,title])=>`<a class="pill" href="${route('pests',k)}" ${k===active?'aria-current="page"':''}>${esc(title)}</a>`).join('')}
  </nav>
  ${showPlants?pestPlantList():pestSection(selected,plan)}
  <div class="tools pest-history">${link('Pest history','#history/pests','history','subtle')}${btn('Log treatment or sighting','pest-new','plus','subtle')}</div>`;
}
function pestSection(item,plan){
  const steps=item.steps.split('\n').filter(Boolean);
  const tasks=tasksFor(item.id);
  let source='';
  try{if(new URL(item.source).protocol==='https:')source=item.source;}catch{}
  const next=plan[plan.indexOf(item)+1];
  return `<section class="panel pest-plan">
    ${section(item.title,'bug',btn('Edit','pest-plan-edit','','subtle mini',item.id),'peach')}
    <p class="pest-summary">${esc(item.summary)}</p>
    ${tasks.length?`<div class="session-checklist"><div class="session-checklist-head"><h3>Checklist</h3><span>${tasks.filter(t=>t.done).length} of ${tasks.length} done</span></div>
      ${tasks.map(t=>`<div class="session-task">
        <button type="button" class="task-check" aria-pressed="${t.done}" aria-label="${t.done?'Reopen':'Complete'} ${esc(t.title)}" data-action="task-toggle" data-id="${esc(t.id)}">${t.done?icon('check',17):''}</button>
        <div><strong>${esc(t.title)}</strong><p>${esc(t.note)}</p></div>
      </div>`).join('')}</div>`:''}
    <details class="session-details" ${tasks.length?'':'open'}><summary>How to do it</summary><ol class="pest-steps">${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></details>
    <div class="tools">${next?link(next.title,route('pests',next.id),'chevron','mini'):''}
    ${source?link('Ladybird guide',source,'link','subtle mini',true):''}</div>
  </section>`;
}
const checkStatuses=['Priority','Check','Suspected','Monitor','Clear'];
function pestPlantList(){
  const checks=[...state.pestChecks].sort((a,b)=>checkStatuses.indexOf(a.status)-checkStatuses.indexOf(b.status));
  return `<section class="pest-plants">
    ${section('Plant findings','leaf',btn('Add plant check','pest-check-new','plus',''))}
    <div class="pest-cards">${checks.map(c=>`<article class="panel pest-plant">
      <div class="pest-plant-head">${pin(plant(c.plantId))}<div><h3><a href="${route('plant',c.plantId)}">${esc(plantName(c.plantId))}</a></h3><p>${esc(c.issue)}</p></div>
        ${badge(c.status,c.status==='Priority'?'pest':c.status==='Suspected'?'review':'')}</div>
      <p>${esc(c.evidence)}</p><p class="pest-next"><strong>Follow-up</strong> ${esc(c.next||'Add a next step')}</p>
      <footer><small>${esc(dateLabel(c.checked)||'Date unknown')}</small>${btn('Update','pest-check-edit','','subtle mini',c.id)}</footer>
    </article>`).join('')||empty('No plants added')}</div></section>`;
}
function recordPage(pest){
  const records=state.records.filter(r=>!isQuestion(r)&&!isMix(r)&&(!pest||['Pest','Treatment'].includes(r.kind))).sort(byDate);
  return pageIntro(pest?'Pest history':'History','',btn('Quick log','quick','plus','primary'))+
    `<nav class="tools" aria-label="History filters">${link('All records','#history','','mini')}${link('Pests and treatments','#history/pests','','mini')}</nav>`+
    `<section class="panel">${records.map(r=>recordRow(r)).join('')||empty(pest?'No pest records':'No observations yet')}</section>`;
}
function taskRow(t,compact=false){
  return `<div class="task-row${t.done?' done':''}"><button type="button" class="task-check" aria-pressed="${t.done}" aria-label="${t.done?'Reopen':'Complete'} ${esc(t.title)}" data-action="task-toggle" data-id="${esc(t.id)}">${t.done?icon('check',17):''}</button>${t.plantId&&plant(t.plantId)?pin(plant(t.plantId)):''}
  <div class="row-copy"><strong class="task-title">${esc(t.title)}</strong><small>${esc([plantName(t.plantId),t.due?dateLabel(t.due):''].filter(Boolean).join(' · '))}</small>
  ${!compact?`${t.note?`<p class="preserve muted">${esc(t.note)}</p>`:''}<div class="task-buttons">${btn('Edit','task-edit','','subtle mini',t.id)}${t.todoistId ? badge('Sent to Todoist') : !t.done ? btn(todoist?'Send to Todoist':'Copy for Todoist',todoist?'todoist-send':'todoist-copy','link','mini',t.id):''}</div>`:''}</div></div>`;
}
function care(){
  const tasks=state.tasks.filter(t=>!sessionTask(t)&&(careFilter==='All'||(careFilter==='Done'?t.done:!t.done))).sort((a,b)=>String(a.due||'9999').localeCompare(b.due||'9999'));
  return pageIntro('Care tasks','One-off jobs for individual plants, such as repotting. The outbreak checklist is in Pest control.',(todoistProject?link('Open Plants in Todoist',todoistProject,'link','',true):'')+btn('Add care task','task-new','plus','primary'))+
  `<div class="tools">${['Open','Done','All'].map(f=>`<button type="button" class="pill" data-action="care-filter" data-id="${f}" aria-pressed="${f===careFilter}">${f}</button>`).join('')}</div>
  <div class="panel">${tasks.map(t=>taskRow(t)).join('')||empty('No tasks to show','Add a care task to keep it on the list.')}</div>`;
}
function photoCard(p){
  const date=dateLabel(photoTime(p));
  const video=p.mediaType==='video';
  const action=selectingPhotos?'photo-select':'photo-edit';
  const selected=selectedPhotos.has(p.id);
  return `<button type="button" class="photo-card${video?' video-card':''}" data-action="${action}" data-id="${esc(p.id)}" aria-label="${esc((selectingPhotos?'Select ':'Open ')+(video?'video':'photo')+(date?' from '+date:''))}" ${selectingPhotos?`aria-pressed="${selected}"`:''}>
    ${photoTile(p.id)}${video?'<span class="video-flag">▶ Video</span>':''}${selectingPhotos?`<span class="photo-selected-mark">${icon('check',15)}</span>`:''}
    ${date?`<time datetime="${esc(p.date)}">${esc(date)}</time>`:'<span class="undated">Date unknown</span>'}
    ${p.issues?.length?`<span class="media-tags">${p.issues.map(tag=>badge(tag,'peach')).join('')}</span>`:''}</button>`;
}
function gallery(images,plantId=''){
  if(!images.length)return '<p class="muted">No photos or videos here.</p>';
  const sorted=[...images].sort((a,b)=>{
    if(!a.date||!b.date)return Number(!a.date)-Number(!b.date);
    return photoOrder==='newest'?b.date.localeCompare(a.date):a.date.localeCompare(b.date);
  });
  const shown=sorted.slice(0,photoLimit);
  return `<div class="photo-controls"><span>${images.length} ${images.length===1?'item':'items'}</span>
    <div class="gallery-options"><label><span class="sr-only">Sort photos</span><select data-filter="photo-order">${option('newest','Newest first',photoOrder)}${option('oldest','Oldest first',photoOrder)}</select></label>
    ${!hosted&&!selectingPhotos?btn('Select','photo-select-start','','mini'):''}</div></div>
    ${selectingPhotos?`<div class="photo-batch-bar">
      <span data-selected-total role="status">${selectedPhotos.size} selected</span>
      ${btn('Select shown','photo-select-shown','','mini')}${btn('Cancel','photo-select-cancel','','mini')}
      ${btn('Tag selected','photo-tag-selected','','primary mini')}</div>`:''}
    <div class="photo-grid" data-gallery-plant="${esc(plantId)}">${shown.map(photoCard).join('')}</div>
    ${images.length>shown.length?`<div class="tools">${btn('Show more photos','more-photos','','mini')}</div>`:''}`;
}
function updatePhotoSelection(){
  const total=shell.querySelector('[data-selected-total]');
  if(!total)return;
  total.textContent=selectedPhotos.size+' selected';
  shell.querySelector('[data-action="photo-tag-selected"]').disabled=!selectedPhotos.size;
  for(const item of shell.querySelectorAll('[data-action="photo-select"]')){
    item.setAttribute('aria-pressed',String(selectedPhotos.has(item.dataset.id)));
  }
}
function resetPhotoSelection(){
  selectingPhotos=false;
  selectedPhotos.clear();
}
function batchTagForm(){
  const selection=state.photos.filter(item=>selectedPhotos.has(item.id)).map(({id,tags})=>({id,tags}));
  if(!selection.length)return;
  const options=[['','Choose a plant'],...[...state.plants].sort(sortPlants).map(p=>[p.id,p.name])];
  editor('Tag '+selection.length+' selected '+(selection.length===1?'item':'items'),
    select('Plant','plantId',options,'',true)+select('Plant tags','mode',[
      ['replace','Set this as the only plant'],['add','Add this plant to existing tags']
    ],'replace'),async form=>{
      const plantId=String(form.get('plantId')||'');
      const mode=String(form.get('mode')||'');
      state=await retagPhotos(state,selection,plantId,mode);
      resetPhotoSelection();
      return selection.length+' '+(selection.length===1?'item':'items')+' tagged for '+plantName(plantId)+'.';
    });
}
function photos(){
  const images=state.photos.filter(p=>(!photoFilter||(photoFilter==='untagged'?!p.tags.length:p.tags.includes(photoFilter)))&&
    (!issueFilter||p.issues?.includes(issueFilter))&&(!mediaFilter||(p.mediaType||'photo')===mediaFilter));
  return pageIntro('Photos and videos','',btn('Add photo','photo-new','plus','primary',plant(photoFilter)?photoFilter:''))+
  `<div class="tools"><label class="field-label">Filter by plant<select data-filter="photos"><option value="">All plants</option><option value="untagged" ${photoFilter==='untagged'?'selected':''}>Untagged</option>
  ${[...state.plants].sort(sortPlants).map(p=>option(p.id,p.name,photoFilter)).join('')}</select></label>
  <label class="field-label">Media<select data-filter="media">${[['','All media'],['photo','Photos'],['video','Videos']].map(([id,label])=>option(id,label,mediaFilter)).join('')}</select></label>
  <label class="field-label">Issue<select data-filter="issue">${['',...mediaTags].map(tag=>option(tag,tag||'All issues',issueFilter)).join('')}</select></label></div>
  ${gallery(images,plant(photoFilter)?photoFilter:'')}`;
}
function guides(){
  const cards=[
    ['alocasia','Pest checks','Record the date, plant and what you actually saw. A close-up of the underside and a photo of the whole plant give you two views to compare later.'],
    ['maranta','Progress photos','Use a similar angle and lighting for repeat shots. Add the photo date and tag every identifiable plant.'],
    ['tradescantia','Propagation notes','Log the parent plant, date and medium. Use a separate plant entry when a cutting becomes a pot you want to track in its own right.'],
    ['papyrus','Pot and medium','Write down the pot size, drainage and substrate after a change. A dated repotting entry makes later observations easier to interpret.'],
    ['jade','Mark a concern resolved','Add a dated follow-up with what changed. Update the plant status when you’ve checked it again.'],
    ['basil','One-off care jobs','Put a specific action in the Care tasks. Give it a date when there’s a day you want to do it.']
  ];
  return pageIntro('Care guides','Short references for keeping consistent plant records.')+
    `<div class="guide-grid">${cards.map(([art,title,body])=>`<article class="panel">${plantArt(art)}<h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`;
}
function supplies(){
  return pageIntro('Supplies','Keep a note of what you have and what you need to buy.',btn('Add supply','supply-new','plus','primary'))+
    `<section class="panel">${state.supplies.filter(s=>!pottingKind(s)).map(s=>`<div class="plain-row"><span class="icon-box">${icon('box',18)}</span><div class="row-copy"><strong>${esc(s.name)}</strong><small>${esc([s.status,s.notes].filter(Boolean).join(' · '))}</small></div>${btn('Edit','supply-edit','','subtle mini',s.id)}</div>`).join('')||empty('No supplies recorded')}</section>`;
}
function potting(id){
  const recipes=state.records.filter(isMix).sort((a,b)=>a.title.localeCompare(b.title,'en-GB'));
  const stock=(kind,title,label)=>`<section class="panel potting-stock">${section(title,'',btn(label,'potting-add','','mini',kind))}
    <dl>${state.supplies.filter(item=>pottingKind(item)===kind).sort((a,b)=>a.name.localeCompare(b.name,'en-GB')).map(s=>`<div class="potting-row">
      <dt>${esc(s.name)}</dt><dd><span class="${s.status==='Out of stock'?'stock-out':''}">${esc(s.status)}</span>${s.notes?`<small>${esc(s.notes)}</small>`:''}</dd>
      <button class="button subtle mini" type="button" data-action="supply-edit" data-id="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button></div>`).join('')||'<div class="potting-row"><dt>Nothing recorded yet</dt><dd></dd></div>'}</dl></section>`;
  return pageIntro('Potting')+
    `<div class="potting-layout">${stock('ingredient','Ingredients','Add ingredient')}${stock('container','Mix boxes','Add box')}</div>
      <details class="panel potting-history" ${id==='history'||pastMixesOpen?'open':''}><summary>Past potting mixes <span>${recipes.length}</span></summary>
        <div class="tools">${btn('Add mix recipe','mix-new','plus','mini')}</div>
        <div class="guide-grid mix-grid">${recipes.map(r=>`<article class="panel" id="mix-${esc(r.id)}"><div class="section-head"><h2>${esc(r.title)}</h2>${btn('Edit','mix-edit','','subtle mini',r.id)}</div><p class="preserve">${esc(r.body)}</p></article>`).join('')||'<p class="muted">No mixes saved.</p>'}</div>
      </details>`;
}
function searchPage(query){
  const terms=query.toLocaleLowerCase('en-GB').split(/\s+/).filter(Boolean);
  const matches=(...fields)=>terms.every(term=>fields.join(' ').toLocaleLowerCase('en-GB').includes(term));
  const button=btn('Add note','note-new','plus','primary');
  if(!terms.length)return pageIntro('Search','Search plant names, places, notes and mixes.',button);
  const plants=state.plants.filter(p=>matches(p.name,p.latin,p.location,p.summary,p.notes)).sort(sortPlants);
  const notes=state.records.filter(r=>matches(plant(r.plantId)?.name,r.kind,r.title,r.body)).sort(byDate);
  return pageIntro('Search',`Results for “${query}”`,button)+`<div class="stack">
    ${plants.length?`<section class="panel">${section('Plants','leaf')}${plants.map(p=>`<article class="timeline-item"><h3><a href="${route('plant',p.id)}">${esc(p.name)}</a></h3><p>${esc([p.location,p.summary].filter(Boolean).join(' · '))}</p>${p.notes?`<p class="muted search-excerpt">${esc(p.notes)}</p>`:''}</article>`).join('')}</section>`:''}
    ${notes.length?`<section class="panel">${section('Notes and records','note')}${notes.map(r=>isMix(r)?`<article class="timeline-item"><small>Potting mix</small><h3><a href="#potting/history">${esc(r.title)}</a></h3><p>${esc(r.body)}</p></article>`:isQuestion(r)?`<article class="timeline-item"><small>Question for AI · ${esc(plantName(r.plantId))}</small><h3><a href="${route('plant',r.plantId)}">${esc(r.title)}</a></h3><p>${esc(r.body)}</p></article>`:recordRow(r)).join('')}</section>`:''}
    ${!plants.length&&!notes.length?'<p class="muted">No matches.</p>':''}</div>`;
}
function ideas(){
  const visible=state.ideas.filter(i=>backlogFilter==='All'||(backlogFilter==='Completed'?backlogDone(i):!backlogDone(i))).sort(byDate);
  return pageIntro('Backlog','',btn('Suggest','idea','bulb','primary'))+
    `<div class="tools" aria-label="Backlog status">${['Open','Completed','All'].map(f=>`<button type="button" class="pill" data-action="backlog-filter" data-id="${f}" aria-pressed="${f===backlogFilter}">${f}</button>`).join('')}</div>
    <section class="panel">${visible.map(i=>`<article class="timeline-item"><div class="timeline-meta">${badge(i.status,'idea')} <small>${esc(dateLabel(i.addedAt))}</small>${btn('Edit','idea-edit','','subtle mini',i.id)}</div><h3>${esc(i.title)}</h3><p>${esc(i.details)}</p></article>`).join('')||'<p class="muted">No suggestions in this view.</p>'}</section>`;
}
function settings(){
  return pageIntro('Settings')+`<div class="stack">
  <section class="panel">${section('Todoist','calendar')}<p class="lede">${todoist?'Direct sending is available for the Plants project. The two task lists track completion independently.':'Copy a care task from the Care tasks and paste it into the Plants project. Direct sending requires a private Todoist API token configured on the host.'}</p><div class="tools">${(todoistProject?link('Open Plants in Todoist',todoistProject,'link','',true):'')}</div></section>
  <section class="panel">${section('Your data','box')}<p class="lede">${pagesEdition?'Records are stored in Google Sheets. Photos are stored in your private Drive folder.':hosted?'Plant records and photos are saved to your private Plant Room and are available on signed-in devices.':'Records and photos are stored in this browser. Export them before moving to another device.'}</p><div class="tools">${btn('Export records','export','upload')}${btn('Export photos with records','export-all','image')}</div><p class="help">Plant Room v${version}</p></section>
  <section class="panel">${section('Optional tools','box')}<div class="tools">${link('Supplies inventory','#supplies','box')}</div></section>
  ${pagesEdition?`<section class="panel">${section('Access','link')}
  <p class="lede">This device’s access is managed in Life HQ.</p>
  <div class="tools">${link('Life HQ device settings','/life-hq/settings.html','link')}</div></section>`:''}</div>`;
}

const option=(value,label,current)=>`<option value="${esc(value)}" ${current===value?'selected':''}>${esc(label)}</option>`;
function field(label,name,value='',type='text',max=150,required=false){
  return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${type==='text'?'maxlength="'+max+'"':''} ${required?'required':''}></label>`;
}
function area(label,name,value='',max=3000,required=false){
  return `<label>${label}<textarea name="${name}" maxlength="${max}" ${required?'required':''}>${esc(value)}</textarea></label>`;
}
function select(label,name,values,current,required=false){
  return `<label>${label}<select name="${name}" ${required?'required':''}>${values.map(x=>Array.isArray(x)?option(...x,current):option(x,x,current)).join('')}</select></label>`;
}
const plantOptions=()=>[['','Collection-wide'],...state.plants.map(p=>[p.id,p.name])];
function editor(title,content,commit,remove,layout=''){
  if(dialog.open) return;
  previousFocus=document.activeElement;
  dialog.className=layout;
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button class="button icon-only" type="button" data-action="close" aria-label="Close">${icon('close',18)}</button></div>
  <form>${content}<p class="form-error" role="alert" hidden></p><div class="dialog-footer">${remove?btn('Remove','remove','','subtle'):''}
  ${btn('Cancel','close')}<button class="button primary" type="submit">Save</button></div></form>`;
  const form=dialog.querySelector('form');
  const error=form.querySelector('.form-error');
  async function perform(callback){
    if(saving) return;
    saving=true;
    [...form.querySelectorAll('button'),dialog.querySelector('.dialog-head button')].forEach(b=>{b.disabled=true;});
    error.hidden=true;
    try{
      const message=await callback();
      dialog.close();
      render();
      notify(message||'Saved');
    }catch(e){
      error.textContent=e.message;
      error.hidden=false;
    }finally{
      saving=false;
      [...form.querySelectorAll('button'),dialog.querySelector('.dialog-head button')].forEach(b=>{b.disabled=false;});
    }
  }
  form.addEventListener('submit',e=>{e.preventDefault();perform(()=>commit(new FormData(form)));});
  dialog.querySelector('[data-action="remove"]')?.addEventListener('click',()=>{
    if(window.confirm('Remove this record?')) perform(remove);
  });
  dialog.showModal();
  hydratePhotos(dialog);
}
dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault();});
dialog.addEventListener('close',()=>previousFocus?.isConnected&&previousFocus.focus());
function values(form,keys){
  return Object.fromEntries(keys.map(key=>[key,String(form.get(key)||'').trim()]));
}
async function change(collection,id,item,remove=false){
  const previous=find(collection,id)??null;
  state=await write(state,{collection,id,item,remove,previous});
}
function removeRecord(collection,id){
  return async()=>{await change(collection,id,null,true);return 'Removed';};
}
function plantForm(p){
  const id=p?.id??crypto.randomUUID();
  const fields=['name','latin','group','status','location','acquired','acquiredApprox','art','summary','notes'];
  editor(p?'Edit plant':'Add plant',
    field('Plant name','name',p?.name,'text',100,true)+field('Botanical name','latin',p?.latin,'text',120)+
    `<div class="split-fields">${select('Group','group',groups,p?.group||'Houseplants')}${select('Status','status',statuses,p?.status||'Recorded')}</div>`+
    field('Location','location',p?.location,'text',120)+
    (pagesEdition?select('Parent plant (for a cutting)','parentPlantId',[['','None'],...state.plants.filter(candidate=>candidate.id!==id).sort(sortPlants).map(candidate=>[candidate.id,candidate.name])],p?.parentPlantId||''):'')+
    `<div class="split-fields">${field('Acquired date','acquired',p?.acquired,'date')}${field('Approximate date or period','acquiredApprox',p?.acquiredApprox,'text',80)}</div>`+
    field('Short summary','summary',p?.summary,'text',240)+area('Notes','notes',p?.notes),
    async form=>{
      const item={id,...values(form,fields),art:p?.art||'basil',...(pagesEdition?{parentPlantId:String(form.get('parentPlantId')||''),...(p?.coverPhotoId?{coverPhotoId:p.coverPhotoId}:{})}:{})};
      if(!item.name) throw new Error('Enter a plant name.');
      await change('plants',id,item);
      if(!p) location.hash=route('plant',id);
      return 'Plant saved';
    }
  );
}
function recordForm(r,plantId='',pest=false,kind='Observation'){
  const id=r?.id??crypto.randomUUID();
  const fields=['plantId','date','kind','title','body'];
  editor(r?'Edit record':pest?'Log pest or treatment':kind==='Note'?'Add note':'Log observation',
    select('Plant','plantId',plantOptions(),r?.plantId??plantId)+
    `<div class="split-fields">${field('Date','date',r?.date??today(),'date')}${select('Type','kind',pest?['Pest','Treatment']:kinds,r?.kind||(pest?'Pest':kind))}</div>`+
    field('Title','title',r?.title,'text',140,true)+area('Details','body',r?.body),
    async form=>{
      const item={id,...values(form,fields)};
      if(!item.title) throw new Error('Enter a title.');
      await change('records',id,item);
      return 'Record saved';
    },
    r&&removeRecord('records',id)
  );
}
function mixForm(r){
  const id=r?.id??crypto.randomUUID();
  editor(r?'Edit potting mix':'Add potting mix',field('Name','title',r?.title,'text',140,true)+area('Recipe and where it’s used','body',r?.body,3000,true),async form=>{
    await change('records',id,{id,plantId:'',kind:'Potting mix',date:today(),...values(form,['title','body'])});
    return 'Potting mix saved';
  },r&&removeRecord('records',id));
}
function questionForm(q,plantId){
  const id=q?.id??crypto.randomUUID();
  editor(q?'Edit question':'Add a question for AI',
    field('Question','title',q?.title,'text',140,true)+area('Details','body',q?.body)+
    select('Status','kind',[['Question','Open'],['Reviewed question','Reviewed']],q?.kind||'Question'),
    async form=>{
      const item={id,plantId:q?.plantId??plantId,date:q?.date||today(),...values(form,['title','body','kind'])};
      if(!item.title)throw new Error('Enter a question.');
      await change('records',id,item);
      return 'Question saved';
    },
    q&&removeRecord('records',id));
}
function taskForm(t,plantId=''){
  const id=t?.id??crypto.randomUUID();
  const fields=['title','plantId','due','note'];
  editor(t?'Edit care task':'Add care task',
    field('Task','title',t?.title,'text',140,true)+select('Plant','plantId',plantOptions(),t?.plantId??plantId)+
    field('Due date','due',t?.due,'date')+area('Notes','note',t?.note,1800),
    async form=>{
      const item={...t,id,done:t?.done??false,...values(form,fields)};
      if(!item.title) throw new Error('Enter a task name.');
      await change('tasks',id,item);
      return 'Care task saved';
    },
    t&&removeRecord('tasks',id)
  );
}
function photoForm(p,plantId=''){
  const id=p?.id??crypto.randomUUID();
  const tags=p?.tags??(plantId?[plantId]:[]);
  const video=p?.mediaType==='video';
  const coverPlant=pagesEdition&&!video&&p?.tags.includes(plantId)?plant(plantId):null;
  let uploadedFile;
  const choices=[...state.plants].sort((a,b)=>Number(tags.includes(b.id))-Number(tags.includes(a.id))||sortPlants(a,b));
  const checks=choices.map(x=>`<label data-tag-name="${esc(x.name.toLocaleLowerCase())}"><input type="checkbox" name="tags" value="${esc(x.id)}" ${tags.includes(x.id)?'checked':''}><span>${esc(x.name)}${x.status==='Historical'?' · Historical':''}</span></label>`).join('');
  editor(video?'Video':p?'Photo':'Add photo',
    `<div class="photo-editor-layout"><div class="photo-editor-main">
      ${p?`<div class="photo-editor-preview">${photoTile(id)}</div>
        <div class="tools">${video?btn('Play video','video-play','','mini',id):btn('Open full size','photo-original','image','mini',id)}
        ${coverPlant&&coverPlant.coverPhotoId!==id?btn('Use as cover','photo-cover','leaf','mini',id):''}</div>`:
      '<label>Image<input name="image" type="file" accept="image/*" required></label>'}
      ${p?.caption&&!/\.(?:jpe?g|png|mov|mp4)$/i.test(p.caption)?`<p class="muted">${esc(p.caption)}</p>`:''}
      ${pagesEdition?`<fieldset class="issue-tags"><legend>Issue tags</legend>${mediaTags.map(tag=>`<label><input type="checkbox" name="issues" value="${tag}" ${p?.issues?.includes(tag)?'checked':''}>${tag}</label>`).join('')}</fieldset>`:''}
      ${field('Date taken','date',p?p.date:today(),'date')}</div>
    <fieldset class="tag-field"><legend>Plant tags</legend>
    <label class="field-search">${icon('search',17)}<input type="search" data-tag-search aria-label="Search plant tags" placeholder="Search plants"></label>
    <div class="tag-select">${checks||'<span class="help">Add a plant to use tags.</span>'}</div></fieldset></div>`,
    async form=>{
      const item={id,caption:p?.caption||'',...values(form,['date']),tags:form.getAll('tags'),addedAt:p?.addedAt||new Date().toISOString(),...(pagesEdition?{issues:form.getAll('issues'),mediaType:p?.mediaType||'photo'}:{})};
      if(!p){
        item.date||=today();
        const file=form.get('image');
        if(!file?.size)throw new Error('Select a photo.');
        const signature=[file.name,file.size,file.lastModified].join(':');
        if(uploadedFile!==signature){
          const {photo,preview}=await optimisePhoto(file,pagesEdition);
          if(pagesEdition){state=await writePhoto(item,photo,preview);return 'Photo saved';}
          await upload(id,photo);
          uploadedFile=signature;
        }
      }
      await change('photos',id,item);
      return 'Photo saved';
    },
    p&&(async()=>{await change('photos',id,null,true);await removeLocalPhoto(id).catch(()=>{});return 'Photo removed';}),
    'photo-editor'
  );
}
function ideaForm(i){
  const id=i?.id??crypto.randomUUID();
  editor(i?'Edit suggestion':'Suggest a change',
    field('Title','title',i?.title,'text',150,true)+area('Describe the change','details',i?.details,3000,true)+
    (i?select('Status','status',['New','Planned','In progress','Done','Archived'],i.status):''),
    async form=>{
      const item={id,...values(form,['title','details']),status:String(form.get('status')||'New'),addedAt:i?.addedAt||new Date().toISOString()};
      if(!item.title||!item.details) throw new Error('Add a title and a description.');
      await change('ideas',id,item);
      return 'Suggestion saved to the backlog';
    },
    i&&removeRecord('ideas',id)
  );
}
function supplyForm(s,kind=pottingKind(s)){
  const label=kind==='ingredient'?'ingredient':kind==='container'?'box':'supply';
  const id=s?.id??(kind?'potting-'+kind+'-':'')+crypto.randomUUID();
  const status=kind?field(kind==='ingredient'?'Amount or stock status':'Contents or quantity','status',s?.status,'text',30):
    select('Status','status',['On hand','Running low','To buy'],s?.status||'On hand');
  editor((s?'Edit ':'Add ')+label,field('Name','name',s?.name,'text',120,true)+status+area('Notes','notes',s?.notes,1500),
    async form=>{
      const item={id,...values(form,['name','status','notes'])};
      if(!item.name) throw new Error('Enter a name.');
      await change('supplies',id,item);
      return 'Saved';
    },
    s&&removeRecord('supplies',id)
  );
}
function quickForm(plantId=''){
  const id=crypto.randomUUID();
  const options=state.plants.filter(p=>p.status!=='Historical').map(p=>[p.id,p.name]);
  const types=[['Note','Note'],['Watering','Watered'],['Pest','Pest sighting'],['Treatment','Treated'],['Observation','Checked']];
  editor('Quick log',
    select('Plant','plantId',[['','Whole collection'],...options],plantId)+
    select('What happened?','kind',types,'Note')+area('Note','body','',800)+field('Date','date',today(),'date'),
    async form=>{
      const item={id,...values(form,['plantId','kind','body','date'])};
      item.title=types.find(([key])=>key===item.kind)[1];
      if(item.kind==='Note'&&!item.body) throw new Error('Enter a short note.');
      await change('records',id,item);
      return 'Added to history';
    });
}
function pestPlanForm(item){
  editor('Edit '+item.title,
    field('Title','title',item.title,'text',100,true)+area('Summary','summary',item.summary,600)+
    area('Steps · one per line','steps',item.steps,3000)+field('Reference link','source',item.source,'text',300)+
    field('Updated date','updatedOn',today(),'date'),
    async form=>{
      const fields=values(form,['title','summary','steps','source','updatedOn']);
      await change('pestPlan',item.id,{...item,...fields});
      return 'Pest plan updated';
    });
}
function pestCheckForm(check){
  const id=check?.id??crypto.randomUUID();
  editor(check?'Update plant check':'Add plant check',
    select('Plant','plantId',plantOptions().filter(([id])=>id),check?.plantId,true)+
    select('Priority','status',checkStatuses,check?.status||'Check')+
    field('Pest or issue','issue',check?.issue,'text',100,true)+area('What you saw','evidence',check?.evidence,500)+
    area('Next step','next',check?.next,500)+field('Checked date','checked',today(),'date'),
    async form=>{
      const item={id,...values(form,['plantId','status','issue','evidence','next','checked'])};
      await change('pestChecks',id,item);
      return 'Plant check saved';
    },check&&removeRecord('pestChecks',id));
}
function openingPage(page){
  const canConnect=!pagesEdition||Boolean(pairing())&&!accessDenied;
  if(canConnect&&!loadError)return `<div class="loading-workspace${page==='plants'||page==='plant'?' loading-directory':''}" aria-busy="true">
    <div class="loading-paper" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="opening-card" role="status">
      <svg class="seedling" viewBox="0 0 120 120" width="128" height="128" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="103" rx="34" ry="6" fill="#e4d9c7"/>
        <path d="M60 84V40q0-12 8-20" stroke="#426849" stroke-width="3" stroke-linecap="round"/>
        <g class="seedling-sway"><path d="M60 53C44 53 31 44 30 32c17-3 31 7 30 21Z" fill="#779364"/><path d="M61 41c2-15 12-26 29-26-1 15-13 25-29 26Z" fill="#56774f"/><path d="M61 56c7-9 18-12 28-7-5 11-17 14-29 11Z" fill="#9cae71"/></g>
        <path d="M40 77h40l-7 23H47Z" fill="#bb7858" stroke="#9f5f46" stroke-width="2" stroke-linejoin="round"/>
        <rect x="36" y="72" width="48" height="8" rx="4" fill="#d08d6a"/>
        <path class="seedling-spark" d="M28 55v8m-4-4h8m62-26v10m-5-5h10" stroke="#af6a28" stroke-width="1.5" stroke-linecap="round"/>
      </svg><p>Opening your plants…</p>
    </div></div>`;
  return `<section class="panel opening-card"><img src="./favicon.svg" alt="" width="52" height="52">
    <h1>Plant Room</h1><p role="status">${esc(loadError||'Connect this device in Life HQ to open your plants.')}</p>
    <div class="tools">${pagesEdition?link('Open Life HQ',lifeHq,'','primary'):''}
    ${canConnect?btn('Try again','refresh','history'):''}</div></section>`;
}
function download(filename,blob){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function exportData(withPhotos){
  const backup={format:'plant-room',version,exportedAt:new Date().toISOString(),state};
  if(withPhotos){
    backup.images={};
    for(const p of state.photos){
      if(p.mediaType==='video')continue;
      const blob=await photoBlob(p.id);
      if(!blob) throw new Error('A photo could not be included. Try exporting again.');
      backup.images[p.id]=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('A photo could not be read.'));
        reader.readAsDataURL(blob);
      });
    }
  }
  download('plant-room-'+today()+(withPhotos?'-with-photos':'')+'.json',new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
  notify('Export downloaded');
}
function copyTodoist(t){
  const title=t.title+(t.plantId?' — '+plantName(t.plantId):'')+(t.due?' '+dateLabel(t.due):'')+' #Plants';
  editor('Copy care task to Todoist',
    '<p class="help">Copy this line into Todoist Quick Add. The task remains in Plant Room too.</p>'+
    `<label>Task text<input value="${esc(title)}" readonly></label><p class="help">${esc(t.note||'')}</p>${(todoistProject?link('Open Plants in Todoist',todoistProject,'link','',true):'')}`,
    async ()=>{
      await navigator.clipboard.writeText(title).catch(()=>{throw new Error('Clipboard unavailable. Select the task text and copy it manually.');});
      return 'Copied for Todoist';
    }
  );
  dialog.querySelector('[type=submit]').textContent='Copy task';
}
function resetAccess(message='',denied=false){
  readGeneration++;
  state=null;
  loadError=message;
  accessDenied=denied;
  clearPhotoPreviews();
  if(dialog.open)dialog.close();
  render();
}
async function openState(){
  if(pagesEdition&&!pairing()){
    resetAccess();
    return;
  }
  const generation=++readGeneration;
  loadError='';
  accessDenied=false;
  if(!state)render();
  try{
    const result=await read();
    if(generation!==readGeneration)return;
    state=result.state;
    todoist=result.todoist;
    todoistProject=result.todoistProject??defaultTodoistProject;
  }catch(error){
    if(generation!==readGeneration)return;
    if(error instanceof PairingError){resetAccess(error.message,true);return;}
    loadError=error.message;
  }
  render();
}
const actions={
  close:()=>dialog.close(),menu:(_,el)=>{
    mobileOpen=!mobileOpen;
    shell.querySelector('.sidebar').classList.toggle('is-open',mobileOpen);
    el.setAttribute('aria-expanded',String(mobileOpen));
  },
  refresh:openState,
  quick:quickForm,'pest-plan-edit':id=>pestPlanForm(find('pestPlan',id)),
  'pest-check-new':()=>pestCheckForm(),'pest-check-edit':id=>pestCheckForm(find('pestChecks',id)),
  'plant-new':()=>plantForm(), 'plant-edit':id=>plantForm(plant(id)),
  'record-new':id=>recordForm(null,id), 'pest-new':()=>recordForm(null,'',true), 'record-edit':id=>recordForm(find('records',id)),
  'note-new':id=>recordForm(null,id,false,'Note'),
  'mix-new':()=>mixForm(), 'mix-edit':id=>mixForm(find('records',id)),
  'task-new':id=>taskForm(null,id), 'task-edit':id=>taskForm(find('tasks',id)),
  'photo-new':id=>photoForm(null,id),
  'photo-edit':(id,button)=>photoForm(find('photos',id),button.closest('[data-gallery-plant]')?.dataset.galleryPlant),
  'photo-select-start':()=>{
    selectingPhotos=true;
    render();
    shell.querySelector('[data-action="photo-select"]')?.focus({preventScroll:true});
  },
  'photo-select':id=>{
    if(selectedPhotos.has(id))selectedPhotos.delete(id);
    else selectedPhotos.add(id);
    updatePhotoSelection();
  },
  'photo-select-shown':()=>{
    for(const item of shell.querySelectorAll('[data-action="photo-select"]'))selectedPhotos.add(item.dataset.id);
    updatePhotoSelection();
  },
  'photo-select-cancel':()=>{
    resetPhotoSelection();
    render();
    shell.querySelector('[data-action="photo-select-start"]')?.focus({preventScroll:true});
  },
  'photo-tag-selected':batchTagForm,
  'video-play':async(id,button)=>{
    const label=button.querySelector('span');
    label.textContent='Loading video…';
    let result;
    try{result=await videoPlayback(id);}finally{label.textContent='Play video';}
    if(!button.isConnected||!dialog.open){if(result.url)URL.revokeObjectURL(result.url);return;}
    const preview=dialog.querySelector('.photo-editor-preview');
    if(result.url){
      const player=document.createElement('video');
      player.controls=true;
      player.playsInline=true;
      player.src=result.url;
      preview.replaceChildren(player);
      dialog.addEventListener('close',()=>URL.revokeObjectURL(result.url),{once:true});
    }
    button.outerHTML=link('Open original in Drive',result.originalUrl,'link','mini',true);
  },
  'photo-original':async(id,button)=>{
    const label=button.querySelector('span');
    label.textContent='Loading full size…';
    let url;
    try{url=await photoURL(id);}finally{label.textContent='Open full size';}
    if(!url||!button.isConnected||!dialog.open||button.closest('form')!==dialog.querySelector('form'))return;
    const preview=dialog.querySelector('.photo-editor-preview');
    showPreview(preview.querySelector('img'),url);
    preview.classList.add('full-resolution');
    button.outerHTML=link('Full-size file',url,'link','mini',true);
  },
  'photo-cover':async id=>{
    const p=plant(currentRoute()[0]==='plant'?currentRoute()[1]:photoFilter);
    const image=find('photos',id);
    if(!p||!image?.tags.includes(p.id))return;
    await change('plants',p.id,{...p,coverPhotoId:id});
    dialog.close();
    render();
    notify('Cover photo saved');
  },
  'more-photos':()=>{
    photoLimit+=24;
    render();
  },
  'supply-new':()=>supplyForm(), 'supply-edit':id=>supplyForm(find('supplies',id)),
  'potting-add':kind=>supplyForm(null,kind),
  idea:()=>ideaForm(), 'idea-edit':id=>ideaForm(find('ideas',id)),
  'question-new':id=>questionForm(null,id),'question-edit':id=>questionForm(find('records',id)),
  'backlog-filter':id=>{backlogFilter=id;render();shell.querySelector('[data-action="backlog-filter"][aria-pressed="true"]')?.focus();},
  'plant-archive':()=>{archivePlants=!archivePlants;search='';render();},
  'care-filter':id=>{careFilter=id;render();shell.querySelectorAll('[data-action="care-filter"]').forEach(b=>{if(b.dataset.id===id)b.focus();});},
  export:()=>exportData(false), 'export-all':()=>exportData(true),
  'task-toggle':async id=>{
    const t=find('tasks',id);
    const section=t.id.slice(sessionTaskPrefix.length).replace(/-\d+$/,'');
    if(sessionTask(t)&&currentRoute()[0]==='pests'&&!currentRoute()[1])history.replaceState(null,'',route('pests',section));
    await change('tasks',id,{...t,done:!t.done});
    render();
    notify(t.done?'Task reopened':'Task completed');
  },
  'todoist-copy':id=>copyTodoist(find('tasks',id)),
  'todoist-send':async id=>{
    const result=await (await api('todoist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})})).json();
    state=result.state;
    render();
    notify('Sent to Plants in Todoist');
  }
};
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-action]');
  if(!el||el.disabled||!actions[el.dataset.action]||(!state&&!['menu','refresh','close'].includes(el.dataset.action)))return;
  if(el.tagName==='BUTTON')el.disabled=true;
  try{await actions[el.dataset.action](el.dataset.id||'',el);}
  catch(error){notify(error.message);}
  finally{if(el.isConnected)el.disabled=false;}
});
shell.addEventListener('input',e=>{
  if(e.target.dataset.filter==='search'){
    search=e.target.value;
    shell.querySelector('#plant-results').innerHTML=plantResults(currentRoute()[0]==='plant'?currentRoute()[1]:'');
  }
});
shell.addEventListener('change',e=>{
  const filter=e.target.dataset.filter;
  if(!['photos','photo-order','media','issue'].includes(filter))return;
  resetPhotoSelection();
  if(filter==='photos')photoFilter=e.target.value;
  else if(filter==='media')mediaFilter=e.target.value;
  else if(filter==='issue')issueFilter=e.target.value;
  else photoOrder=e.target.value;
  photoLimit=24;
  render();
  shell.querySelector('[data-filter="'+filter+'"]').focus();
});
dialog.addEventListener('input',e=>{
  if(!e.target.matches('[data-tag-search]'))return;
  const query=e.target.value.toLocaleLowerCase().trim();
  for(const tag of dialog.querySelectorAll('[data-tag-name]'))tag.hidden=!tag.dataset.tagName.includes(query);
});
function enterPage(){
  mobileOpen=false;
  photoLimit=24;
  resetPhotoSelection();
  pastMixesOpen=false;
  render();
  if(!location.hash)window.scrollTo({top:0,behavior:'instant'});
  document.querySelector('#main')?.focus({preventScroll:true});
}
shell.addEventListener('toggle',e=>{
  if(e.target.matches('details.potting-history')&&e.target.isConnected)pastMixesOpen=e.target.open;
},true);
shell.addEventListener('click',e=>{
  if(e.target.closest('a[href^="#"]')?.getAttribute('href')===location.hash&&!e.target.closest('[data-action]')) enterPage();
});
function setDirectoryWidth(handle,next){
  const browser=handle.closest('.plant-browser');
  const max=Math.max(minPlantWidth,Math.min(475,browser.clientWidth-265));
  directoryWidth=Math.round(Math.max(minPlantWidth,Math.min(max,next)));
  browser.style.setProperty('--directory-width',directoryWidth+'px');
  handle.setAttribute('aria-valuenow',String(directoryWidth));
  try{localStorage.setItem(plantWidthKey,String(directoryWidth));}catch{}
}
shell.addEventListener('pointerdown',e=>{
  const handle=e.target.closest('.plant-splitter');
  if(!handle||e.button!==0)return;
  e.preventDefault();
  handle.focus({preventScroll:true});
  handle.setPointerCapture(e.pointerId);
  handle.classList.add('dragging');
});
shell.addEventListener('pointermove',e=>{
  const handle=e.target.closest('.plant-splitter.dragging');
  if(handle&&handle.hasPointerCapture(e.pointerId)){
    setDirectoryWidth(handle,e.clientX-handle.closest('.plant-browser').getBoundingClientRect().left);
  }
});
shell.addEventListener('lostpointercapture',e=>e.target.classList.remove('dragging'));
shell.addEventListener('keydown',e=>{
  const handle=e.target.closest('.plant-splitter');
  if(!handle||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const width=handle.closest('.plant-browser').querySelector('.plant-directory').offsetWidth;
  setDirectoryWidth(handle,e.key==='Home'?minPlantWidth:e.key==='End'?475:width+(e.key==='ArrowRight'?16:-16));
});
window.addEventListener('hashchange',enterPage);
window.addEventListener('focus',async()=>{
  if(!state||dialog.open||saving)return;
  const generation=readGeneration;
  try{
    const result=await read();
    if(generation!==readGeneration||dialog.open||saving)return;
    if(JSON.stringify(result.state)!==JSON.stringify(state)||todoist!==result.todoist||todoistProject!==(result.todoistProject??defaultTodoistProject)){
      state=result.state;
      todoist=result.todoist;
      todoistProject=result.todoistProject??defaultTodoistProject;
      render();
    }
  }catch(error){
    if(generation===readGeneration&&error instanceof PairingError)resetAccess(error.message,true);
  }
});
if(pagesEdition){
  window.addEventListener('plant-room:access-lost',e=>resetAccess(e.detail,true));
  window.addEventListener('storage',e=>{
    if(e.key!==null&&!lifeHqStorageKeys.includes(e.key))return;
    resetAccess();
    if(pairing())openState();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)openState();});
}
openState();
