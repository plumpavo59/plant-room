import {icon,plantArt,artNames} from './icons.js';
import {hosted,pagesEdition,version,todoistProject as defaultTodoistProject} from './config.js';
import {api,read,write,upload,removeLocalPhoto,photoURL,photoBlob,optimisePhoto,writePhoto} from './data.js';
import {pairing,PairingError,pairBrowser,clearPairing,rpc} from './pairing.js';

const pages=[
  ['overview','Today','home'],['plants','My plants','leaf'],['pests','Pest control','bug'],
  ['care','Care plan','calendar'],['history','History','history'],['photos','Photos','image'],
  ['guides','Care guides','book'],['supplies','Supplies','box']
];
const groups=['Houseplants','Herbs','Succulents','Propagation','Other'];
const statuses=['Recorded','Doing well','To review','Recovering','Historical'];
const kinds=['Observation','Watering','Feeding','Repotting','Pest','Treatment','Propagation','Acquisition','Note'];
const shell=document.querySelector('#shell');
const dialog=document.querySelector('#editor');
const toast=document.querySelector('#toast');
let state=null;
let todoist=false;
let todoistProject=defaultTodoistProject;
let loadError='';
let mobileOpen=false;
let selectedGroup='All';
let search='';
let photoFilter='';
let careFilter='Open';
let timer;
let saving=false;
let previousFocus;
const esc=(value='')=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const dateLabel=value=>value && !Number.isNaN(Date.parse(value)) ? dateFormat.format(new Date(value)) : '';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const photoTime=p=>p.date || p.addedAt;
const byDate=(a,b)=>(b.date||b.addedAt||'').localeCompare(a.date||a.addedAt||'');
const plant=id=>state?.plants.find(p=>p.id===id);
const find=(key,id)=>state?.[key].find(x=>x.id===id);
const plantName=id=>plant(id)?.name??'Collection';
const scientificName=p=>p.latin?.trim().replace(/\s+spp?\.$/i,' · species unknown')||'Species unknown';
const route=(page,id='')=>'#'+page+(id?'/'+encodeURIComponent(id):'');
const pin=(p)=>`<span class="plant-icon" data-art="${esc(p?.art||'basil')}">${plantArt(p?.art)}</span>`;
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
  return [pages.some(p=>p[0]===key)||['plant','ideas','settings','notes'].includes(key)?key==='notes'?'history':key:'overview',id];
}
function notify(message){
  clearTimeout(timer);
  toast.textContent=message;
  timer=setTimeout(()=>{toast.textContent='';},4000);
}
function sidebar(page){
  const nav=(id,label,glyph)=>`<a class="nav-link" href="${route(id)}" ${page===id||(id==='plants'&&page==='plant')?'aria-current="page"':''}>${icon(glyph,19)}<span>${label}</span></a>`;
  return `<aside id="sidebar" class="sidebar${mobileOpen?' is-open':''}"><a class="brand" href="#overview"><img src="./favicon.svg" alt=""><div><strong>Plant Room</strong><small>Personal plant journal</small></div></a>
  <nav aria-label="Plant Room"><div class="nav-group"><span class="nav-caption">GARDEN</span>${pages.slice(0,6).map(p=>nav(...p)).join('')}</div>
  <div class="nav-group"><span class="nav-caption">RESOURCES</span>${pages.slice(6).map(p=>nav(...p)).join('')}${nav('ideas','Backlog','bulb')}</div></nav>
  <div class="side-footer">${nav('settings','Settings','settings')}<p class="version">Plant Room v${version}</p></div></aside>`;
}
function render(){
  if(pagesEdition&&!state){shell.innerHTML=pairingScreen();return;}
  const [page,id]=currentRoute();
  const label=page==='plant'?(plant(id)?.name||'Plant profile'):pages.find(x=>x[0]===page)?.[1]??(page==='ideas'?'Backlog':'Settings');
  const screen = state ? ({overview,plants,plant:profile,pests:pestPage,history:id=>recordPage(id==='pests'),care,photos,guides,supplies,ideas,settings}[page])(id) :
    loadError ? `<div class="banner-status" role="alert">${esc(loadError)}</div>${btn('Try again','refresh','history')}` : empty('Opening Plant Room…');
  shell.innerHTML=`<div class="frame">${sidebar(page)}<div class="workspace"><header class="topbar">
  <div class="crumb"><button type="button" class="button icon-only mobile-menu" data-action="menu" aria-label="Menu" aria-controls="sidebar" aria-expanded="${mobileOpen}">${icon('menu',20)}</button><span class="crumb-name">Plant Room</span>${icon('chevron',13)}<strong>${esc(label)}</strong></div>
  <div class="top-actions"><button class="button" type="button" data-action="idea" aria-label="Suggest a feature">${icon('bulb',17)}<span class="label-compact">Suggest</span></button><button class="button primary" type="button" data-action="quick">${icon('plus',17)}<span>Quick log</span></button></div></header>
  <main class="main" id="main" tabindex="-1">${screen}</main></div></div>`;
  hydratePhotos(shell);
}
let photoObserver;
const photoQueue=[];
let activePhotoRequests=0;
async function loadPhoto(img,thumbnail){
  if(!img.isConnected)return;
  try{
    const url=await photoURL(img.dataset.photo,thumbnail);
    if(!url||!img.isConnected)return;
    img.src=url;
    const fullSize=img.parentElement.querySelector('[data-full-size]');
    if(fullSize){fullSize.href=url;fullSize.hidden=false;}
  }catch{img.alt='Photo unavailable';}
}
function fillPhotoQueue(){
  while(activePhotoRequests<3&&photoQueue.length){
    const img=photoQueue.shift();
    if(!img.isConnected)continue;
    activePhotoRequests++;
    loadPhoto(img,true).finally(()=>{
      activePhotoRequests--;
      fillPhotoQueue();
    });
  }
}
function hydratePhotos(container){
  if(container===shell){
    photoObserver?.disconnect();
    photoQueue.length=0;
  }
  const thumbnails=container.querySelectorAll('img[data-preview]');
  if(thumbnails.length){
    photoObserver=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        photoObserver.unobserve(entry.target);
        photoQueue.push(entry.target);
      }
      fillPhotoQueue();
    },{rootMargin:'160px'});
    for(const img of thumbnails)photoObserver.observe(img);
  }
  container.querySelectorAll('img[data-photo]:not([data-preview])').forEach(img=>loadPhoto(img,false));
}
function overview(){
  const open=state.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  const plan=sortedPestPlan()[0];
  const priority=state.pestChecks.filter(c=>c.status==='Priority').slice(0,3);
  return `<section class="hero daily-hero" aria-label="Today">
    <img class="hero-img" src="./plant-room-hero.webp" alt="">
    <div class="hero-copy"><h1>Plant Room</h1>
    ${btn('Quick log','quick','plus','primary')}${link('My plants','#plants','leaf','subtle')}</div></section>
    <div class="overview-grid">
      <section class="panel daily-pests">${section('Pest control','bug',link('Open plan','#pests','','subtle mini'),'peach')}
      <p>${esc(plan?.summary||'Open the plan to review your plants.')}</p>
      <div class="tools">${priority.map(c=>link(plantName(c.plantId),route('plant',c.plantId),'','mini')).join('')}</div>
      ${link('Plants to check','#pests/plants','leaf','mini')}</section>
      <section class="panel">${section('Care plan','calendar',link('All tasks','#care','','subtle mini'),'lavender')}
      ${open.length?open.slice(0,4).map(t=>taskRow(t,true)).join(''):empty('No open tasks')}${btn('Add task','task-new','plus','subtle mini')}</section>
    </div>
    <section class="section-gap">${section('My plants','',link('View collection','#plants','','subtle mini'))}<div class="collection-preview">${state.plants.slice(0,4).map(plantCard).join('')}</div></section>`;
}
function plantCard(p){
  return `<a class="plant-card" href="${route('plant',p.id)}"><div class="plant-card-visual">${plantArt(p.art)}${p.status==='To review'||p.status==='Historical'?statusBadge(p.status):''}</div><div class="plant-card-body"><div class="plant-name">${esc(p.name)}</div><div class="scientific">${esc(scientificName(p))}</div></div></a>`;
}
function plantMatches(){
  const query=search.toLocaleLowerCase().trim();
  return state.plants.filter(p=>{
    const groupOK=selectedGroup==='All'||(selectedGroup==='To review'?p.status==='To review':p.group===selectedGroup);
    return groupOK&&[p.name,scientificName(p),p.location,p.summary].some(x=>String(x||'').toLocaleLowerCase().includes(query));
  });
}
function plantResults(){
  const matches=plantMatches();
  return `<p class="result-count" aria-live="polite">${matches.length} ${matches.length===1?'plant':'plants'}</p>${matches.length?`<div class="plant-grid">${matches.map(plantCard).join('')}</div>`:empty('No matching plants','Try a different name, location or filter.')}`;
}
function plants(){
  return pageIntro('My plants','',btn('Add plant','plant-new','plus','primary'))+
    `<div class="tools"><label class="field-search">${icon('search',18)}<input data-filter="search" type="search" aria-label="Search plants" placeholder="Search plants…" value="${esc(search)}"></label>
    ${['All',...groups,'To review'].map(g=>`<button type="button" class="pill" data-action="group" data-id="${esc(g)}" aria-pressed="${selectedGroup===g}">${esc(g)}</button>`).join('')}</div><div id="plant-results">${plantResults()}</div>`;
}
function recordRow(r,showPlant=true){
  return `<article class="timeline-item"><div class="timeline-meta">${badge(r.kind,['Pest','Treatment'].includes(r.kind)?'pest':'')}<small>${esc(dateLabel(r.date)||'Date unknown')}${showPlant&&r.plantId?' · <a href="'+route('plant',r.plantId)+'">'+esc(plantName(r.plantId))+'</a>':''}</small>${btn('Edit','record-edit','','subtle mini',r.id)}</div><h3>${esc(r.title)}</h3>${r.body?`<p>${esc(r.body)}</p>`:''}</article>`;
}
function profile(id){
  const p=plant(id);
  if(!p) return empty('Plant not found')+link('My plants','#plants','leaf');
  const log=state.records.filter(r=>r.plantId===id).sort(byDate);
  const tasks=state.tasks.filter(t=>t.plantId===id&&!t.done);
  const images=state.photos.filter(f=>f.tags.includes(id)).sort(byDate);
  return `${link('My plants','#plants','leaf','subtle mini')}<section class="profile-head">
    <div class="profile-art">${plantArt(p.art)}</div><div><h1>${esc(p.name)}</h1><p class="lede">${esc(scientificName(p))}</p><div class="profile-status">${statusBadge(p.status)}${badge(p.group)}</div></div></section>
    <div class="tools">${btn('Quick log','quick','plus','primary',id)}${btn('Add photo','photo-new','image','',id)}${btn('Add task','task-new','calendar','',id)}${btn('Edit plant','plant-edit','note','',id)}</div>
    <div class="profile"><div class="stack"><section class="panel">${section('Photos','image')}${images.length?`<div class="photo-grid">${images.map(photoCard).join('')}</div>`:empty('No photos tagged')}</section>
    <section class="panel"><details class="plant-history"><summary>History · ${log.length} entries</summary>${log.map(r=>recordRow(r,false)).join('')||empty('No observations yet')}</details></section></div>
    <div class="stack"><section class="panel">${section('Plant details','leaf')}<dl class="detail-list">
    <div><dt>Acquired</dt><dd>${esc(dateLabel(p.acquired)||p.acquiredApprox||'Unknown')}</dd></div>
    <div><dt>Location</dt><dd>${esc(p.location||'Unrecorded')}</dd></div>
    <div><dt>Summary</dt><dd>${esc(p.summary||'No summary yet')}</dd></div>
    </dl></section><section class="panel">${section('Notes','note')}${p.notes?`<p class="preserve">${esc(p.notes)}</p>`:'<p class="muted">No notes yet.</p>'}</section>
    <section class="panel">${section('Open care tasks','calendar')}${tasks.map(t=>taskRow(t,true)).join('')||'<p class="muted">No open tasks.</p>'}</section></div></div>`;
}
function sortedPestPlan(){
  return [...state.pestPlan].sort((a,b)=>a.order-b.order);
}
function pestPage(id){
  const plan=sortedPestPlan();
  const first=plan[0]?.id;
  const selected=plan.find(section=>section.id===(id||first));
  const showPlants=id==='plants'||(!first&&!selected);
  const newest=[...plan.map(s=>s.updatedOn),...state.pestChecks.map(c=>c.checked)].filter(Boolean).sort().at(-1);
  const selectedId=showPlants?'plants':selected?.id||first||'plants';
  const tabs=[...plan.map(s=>[s.id,s.title])];
  tabs.splice(first?1:0,0,['plants','Plants to check']);
  return `
  <section class="pest-header">
    <div><p class="pest-date">${newest?'Last updated '+esc(dateLabel(newest)):'Care plan'}</p><h1>Pest control</h1>
    <p>Room-wide checks and treatment plan</p></div>
    ${plantArt('alocasia')}
  </section>
  <nav class="pest-nav" aria-label="Pest control sections">
    ${tabs.map(([k,title])=>`<a class="pill" href="${route('pests',k)}" ${k===selectedId?'aria-current="page"':''}>${esc(title)}</a>`).join('')}
  </nav>
  ${showPlants?pestPlantList():pestSection(selected||plan[0])}
  <div class="tools pest-history">${link('Pest history','#history/pests','history','subtle')}${btn('Log treatment or sighting','pest-new','plus','subtle')}</div>`;
}
function pestSection(item){
  if(!item)return empty('No pest plan yet');
  const steps=item.steps.split('\n').filter(Boolean);
  let source='';
  try{if(new URL(item.source).protocol==='https:') source=item.source;}catch{}
  return `<section class="panel pest-plan">
    ${section(item.title,'bug',btn('Edit','pest-plan-edit','','subtle mini',item.id),'peach')}
    <p class="pest-summary">${esc(item.summary)}</p>
    <ol class="pest-steps">${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
    <div class="tools">${item.id==='now'?link('Plants to check','#pests/plants','leaf','primary'):''}
    ${source?link('Reference',source,'link','subtle mini',true):''}</div>
  </section>`;
}
const checkStatuses=['Priority','Check','Suspected','Monitor','Clear'];
function pestPlantList(){
  const checks=[...state.pestChecks].sort((a,b)=>checkStatuses.indexOf(a.status)-checkStatuses.indexOf(b.status));
  return `<section class="pest-plants">
    ${section('Plants to check','leaf',btn('Add plant check','pest-check-new','plus',''))}
    <div class="pest-cards">${checks.map(c=>`<article class="panel pest-plant">
      <div class="pest-plant-head">${pin(plant(c.plantId))}<div><h3><a href="${route('plant',c.plantId)}">${esc(plantName(c.plantId))}</a></h3><p>${esc(c.issue)}</p></div>
        ${badge(c.status,c.status==='Priority'?'pest':c.status==='Suspected'?'review':'')}</div>
      <p>${esc(c.evidence)}</p><p class="pest-next"><strong>Next check</strong> ${esc(c.next||'Add a next step')}</p>
      <footer><small>${esc(dateLabel(c.checked)||'Date unknown')}</small>${btn('Update','pest-check-edit','','subtle mini',c.id)}</footer>
    </article>`).join('')||empty('No plants added')}</div></section>`;
}
function recordPage(pest){
  const records=state.records.filter(r=>!pest||['Pest','Treatment'].includes(r.kind)).sort(byDate);
  return pageIntro(pest?'Pest history':'History','',btn('Quick log','quick','plus','primary'))+
    `<nav class="tools" aria-label="History filters">${link('All records','#history','','mini')}${link('Pests and treatments','#history/pests','','mini')}</nav>`+
    `<section class="panel">${records.map(r=>recordRow(r)).join('')||empty(pest?'No pest records':'No observations yet')}</section>`;
}
function taskRow(t,compact=false){
  return `<div class="task-row${t.done?' done':''}"><button type="button" class="task-check" aria-pressed="${t.done}" aria-label="${t.done?'Reopen':'Complete'} ${esc(t.title)}" data-action="task-toggle" data-id="${esc(t.id)}">${t.done?icon('check',17):''}</button>
  <div class="row-copy"><strong class="task-title">${esc(t.title)}</strong><small>${esc([plantName(t.plantId),t.due?dateLabel(t.due):''].filter(Boolean).join(' · '))}</small>
  ${!compact?`${t.note?`<p class="preserve muted">${esc(t.note)}</p>`:''}<div class="task-buttons">${btn('Edit','task-edit','','subtle mini',t.id)}${t.todoistId ? badge('Sent to Todoist') : !t.done ? btn(todoist?'Send to Todoist':'Copy for Todoist',todoist?'todoist-send':'todoist-copy','link','mini',t.id):''}</div>`:''}</div></div>`;
}
function care(){
  const tasks=state.tasks.filter(t=>careFilter==='All'||(careFilter==='Done'?t.done:!t.done)).sort((a,b)=>String(a.due||'9999').localeCompare(b.due||'9999'));
  return pageIntro('Care plan','Keep track of the jobs that need doing next.',(todoistProject?link('Open Plants in Todoist',todoistProject,'link','',true):'')+btn('Add care task','task-new','plus','primary'))+
  `<div class="tools">${['Open','Done','All'].map(f=>`<button type="button" class="pill" data-action="care-filter" data-id="${f}" aria-pressed="${f===careFilter}">${f}</button>`).join('')}</div>
  <div class="panel">${tasks.map(t=>taskRow(t)).join('')||empty('No tasks to show','Add a care task to keep it on the list.')}</div>`;
}
function photoCard(p){
  return `<article class="photo-card"><button type="button" class="photo-trigger" data-action="photo-edit" data-id="${esc(p.id)}" aria-label="Open photo ${esc(p.caption||dateLabel(photoTime(p)))}"><img data-photo="${esc(p.id)}" alt="${esc(p.caption||'Plant photo')}" loading="lazy" data-preview></button>
    <footer><strong>${esc(p.caption||'Plant photo')}</strong><div class="scientific">${esc(dateLabel(photoTime(p)))}</div><div class="photo-tags">
    ${p.tags.map(id=>plant(id)?`<a class="badge" href="${route('plant',id)}">${esc(plantName(id))}</a>`:'').join('')||badge('Untagged','historical')}</div></footer></article>`;
}
function photos(){
  const images=state.photos.filter(p=>!photoFilter||(photoFilter==='untagged'?!p.tags.length:p.tags.includes(photoFilter))).sort(byDate);
  return pageIntro('Photos','Upload a photo once and tag every plant it shows.',btn('Add photo','photo-new','plus','primary'))+
  `<div class="tools"><label class="field-label">Filter by plant<select data-filter="photos"><option value="">All photos</option><option value="untagged" ${photoFilter==='untagged'?'selected':''}>Untagged</option>
  ${state.plants.map(p=>`<option value="${esc(p.id)}" ${photoFilter===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label></div>
  ${images.length?`<div class="photo-grid">${images.map(photoCard).join('')}</div>`:empty('No photos here','Add a picture from your phone or computer. You can fill in the tags now or later.','pothos')}`;
}
function guides(){
  const cards=[
    ['alocasia','Pest checks','Record the date, plant and what you actually saw. A close-up of the underside and a photo of the whole plant give you two views to compare later.'],
    ['maranta','Progress photos','Use a similar angle and lighting for repeat shots. Add the photo date and tag every identifiable plant.'],
    ['tradescantia','Propagation notes','Log the parent plant, date and medium. Use a separate plant entry when a cutting becomes a pot you want to track in its own right.'],
    ['papyrus','Pot and medium','Write down the pot size, drainage and substrate after a change. A dated repotting entry makes later observations easier to interpret.'],
    ['jade','Mark a concern resolved','Add a dated follow-up with what changed. Update the plant status when you’ve checked it again.'],
    ['basil','One-off care jobs','Put a specific action in the Care plan. Give it a date when there’s a day you want to do it.']
  ];
  return pageIntro('Care guides','Short references for keeping consistent plant records.')+
    `<div class="guide-grid">${cards.map(([art,title,body])=>`<article class="panel">${plantArt(art)}<h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`;
}
function supplies(){
  return pageIntro('Supplies','Keep a note of what you have and what you need to buy.',btn('Add supply','supply-new','plus','primary'))+
    `<section class="panel">${state.supplies.map(s=>`<div class="plain-row"><span class="icon-box">${icon('box',18)}</span><div class="row-copy"><strong>${esc(s.name)}</strong><small>${esc([s.status,s.notes].filter(Boolean).join(' · '))}</small></div>${btn('Edit','supply-edit','','subtle mini',s.id)}</div>`).join('')||empty('No supplies recorded')}</section>`;
}
function ideas(){
  return pageIntro('Backlog','Your saved suggestions for Plant Room.',btn('Suggest','idea','bulb','primary'))+
    `<section class="panel">${[...state.ideas].sort(byDate).map(i=>`<article class="timeline-item"><div class="timeline-meta">${badge(i.status,'idea')} <small>${esc(dateLabel(i.addedAt))}</small>${btn('Edit','idea-edit','','subtle mini',i.id)}</div><h3>${esc(i.title)}</h3><p>${esc(i.details)}</p></article>`).join('')||empty('No suggestions yet','Use Suggest whenever you think of a change or spot a problem.','oxalis')}</section>`;
}
function settings(){
  return pageIntro('Settings')+`<div class="stack">
  <section class="panel">${section('Todoist','calendar')}<p class="lede">${todoist?'Direct sending is available for the Plants project. The two task lists track completion independently.':'Copy a care task from the Care plan and paste it into the Plants project. Direct sending requires a private Todoist API token configured on the host.'}</p><div class="tools">${(todoistProject?link('Open Plants in Todoist',todoistProject,'link','',true):'')}</div></section>
  <section class="panel">${section('Your data','box')}<p class="lede">${pagesEdition?'Records are stored in Google Sheets. Photos are stored in your private Drive folder.':hosted?'Plant records and photos are saved to your private Plant Room and are available on signed-in devices.':'Records and photos are stored in this browser. Export them before moving to another device.'}</p><div class="tools">${btn('Export records','export','upload')}${btn('Export photos with records','export-all','image')}</div><p class="help">Plant Room v${version}</p></section>
  ${pagesEdition?`<section class="panel">${section('Access','link')}
  <div class="tools">${btn('Paired browsers','devices','link')}${btn('Forget this browser','forget','')}</div></section>`:''}</div>`;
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
function editor(title,content,commit,remove){
  if(dialog.open) return;
  previousFocus=document.activeElement;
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
    `<div class="split-fields">${field('Acquired date','acquired',p?.acquired,'date')}${field('Approximate date or period','acquiredApprox',p?.acquiredApprox,'text',80)}</div>`+
    select('Illustration','art',artNames.map(x=>[x,state.plants.find(p=>p.art===x)?.name||x]),p?.art||'basil')+
    field('Short summary','summary',p?.summary,'text',240)+area('Notes','notes',p?.notes),
    async form=>{
      const item={id,...values(form,fields)};
      if(!item.name) throw new Error('Enter a plant name.');
      await change('plants',id,item);
      if(!p) location.hash=route('plant',id);
      return 'Plant saved';
    }
  );
}
function recordForm(r,plantId='',pest=false){
  const id=r?.id??crypto.randomUUID();
  const fields=['plantId','date','kind','title','body'];
  editor(r?'Edit record':pest?'Log pest or treatment':'Log observation',
    select('Plant','plantId',plantOptions(),r?.plantId??plantId)+
    `<div class="split-fields">${field('Date','date',r?.date??today(),'date')}${select('Type','kind',pest?['Pest','Treatment']:kinds,r?.kind||(pest?'Pest':'Observation'))}</div>`+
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
  let uploadedFile;
  const checks=state.plants.map(x=>`<label><input type="checkbox" name="tags" value="${esc(x.id)}" ${tags.includes(x.id)?'checked':''}>${esc(x.name)}</label>`).join('');
  editor(p?'Photo and plant tags':'Add photo',
    (p?`<div><img class="photo-full" data-photo="${esc(id)}" alt="${esc(p.caption||'Plant photo')}"><a class="button subtle mini" data-full-size target="_blank" rel="noopener" hidden>Open full size</a></div>`:
      '<label>Image<input name="image" type="file" accept="image/*" required></label><p class="help">JPEG, PNG and WebP work across devices. The app saves a smaller copy for your gallery.</p>')+
    field('Caption','caption',p?.caption,'text',160)+field('Date taken','date',p?.date,'date')+
    `<fieldset><legend>Plant tags</legend><div class="tag-select">${checks||'<span class="help">Add a plant to use tags.</span>'}</div></fieldset>`,
    async form=>{
      const item={id,...values(form,['caption','date']),tags:form.getAll('tags'),addedAt:p?.addedAt||new Date().toISOString()};
      if(!p){
        const file=form.get('image');
        if(!file?.size) throw new Error('Select a photo.');
        const signature=[file.name,file.size,file.lastModified].join(':');
        if(uploadedFile!==signature){
          const photo=await optimisePhoto(file);
          if(pagesEdition){state=await writePhoto(item,photo);return 'Photo saved';}
          await upload(id,photo);
          uploadedFile=signature;
        }
      }
      await change('photos',id,item);
      return 'Photo saved';
    },
    p&& (async()=>{await change('photos',id,null,true);await removeLocalPhoto(id).catch(()=>{});return 'Photo removed';})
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
function supplyForm(s){
  const id=s?.id??crypto.randomUUID();
  editor(s?'Edit supply':'Add supply',field('Name','name',s?.name,'text',120,true)+
    select('Status','status',['On hand','Running low','To buy'],s?.status||'On hand')+area('Notes','notes',s?.notes,1500),
    async form=>{
      const item={id,...values(form,['name','status','notes'])};
      if(!item.name) throw new Error('Enter a name.');
      await change('supplies',id,item);
      return 'Supply saved';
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
function pairingScreen(){
  return `<main class="pair-screen" id="main"><section class="panel pair-panel">
    <img src="./favicon.svg" alt="" width="52" height="52"><h1>Plant Room</h1>
    <p>${loadError?esc(loadError):'Pair this browser to open your plants.'}</p>
    <div class="tools">${btn('Pair browser','pair','link','primary')}${pairing()?btn('Try again','refresh','history'):''}</div>
  </section></main>`;
}
function pairForm(){
  editor('Pair this browser',
    '<p class="help">Run Plant Room Apps Script’s pairNewBrowser function. Copy the full setup code from the execution log.</p>'+
    field('Setup code','code','','password',700,true)+field('Browser name','label','','text',50,true),
    async form=>{
      const {code,label}=values(form,['code','label']);
      await pairBrowser(code,label);
      await openState();
      return 'Browser paired';
    });
  dialog.querySelector('[type=submit]').textContent='Pair';
}
async function devices(){
  const result=await rpc('devices');
  editor('Paired browsers',
    select('Revoke access for','id',result.devices.map(d=>[d.id,d.label+(d.current?' (this browser)':'')]),undefined,true),
    async form=>{
      const id=String(form.get('id'));
      const device=result.devices.find(d=>d.id===id);
      if(!device) throw new Error('Select a browser.');
      await rpc('revoke',{id});
      if(device.current){clearPairing();state=null;loadError='';}
      return 'Browser access removed';
    });
  dialog.querySelector('[type=submit]').textContent='Revoke access';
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
async function openState(){
  loadError='';
  try{
    const result=await read();
    state=result.state;
    todoist=result.todoist;
    todoistProject=result.todoistProject??defaultTodoistProject;
  }catch(error){if(error instanceof PairingError){clearPairing();state=null;}loadError=error.message;}
  render();
}
const actions={
  close:()=>dialog.close(),menu:(_,el)=>{
    mobileOpen=!mobileOpen;
    shell.querySelector('.sidebar').classList.toggle('is-open',mobileOpen);
    el.setAttribute('aria-expanded',String(mobileOpen));
  },
  refresh:openState,pair:pairForm,devices,
  forget:()=>{clearPairing();state=null;loadError='';render();},
  quick:quickForm,'pest-plan-edit':id=>pestPlanForm(find('pestPlan',id)),
  'pest-check-new':()=>pestCheckForm(),'pest-check-edit':id=>pestCheckForm(find('pestChecks',id)),
  'plant-new':()=>plantForm(), 'plant-edit':id=>plantForm(plant(id)),
  'record-new':id=>recordForm(null,id), 'pest-new':()=>recordForm(null,'',true), 'record-edit':id=>recordForm(find('records',id)),
  'task-new':id=>taskForm(null,id), 'task-edit':id=>taskForm(find('tasks',id)),
  'photo-new':id=>photoForm(null,id), 'photo-edit':id=>photoForm(find('photos',id)),
  'supply-new':()=>supplyForm(), 'supply-edit':id=>supplyForm(find('supplies',id)),
  idea:()=>ideaForm(), 'idea-edit':id=>ideaForm(find('ideas',id)),
  group:id=>{selectedGroup=id;render();shell.querySelectorAll('[data-action="group"]').forEach(b=>{if(b.dataset.id===id)b.focus();});},
  'review-filter':()=>{selectedGroup='To review';search='';},
  'care-filter':id=>{careFilter=id;render();shell.querySelectorAll('[data-action="care-filter"]').forEach(b=>{if(b.dataset.id===id)b.focus();});},
  export:()=>exportData(false), 'export-all':()=>exportData(true),
  'task-toggle':async id=>{
    const t=find('tasks',id);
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
  if(!el||el.disabled||!actions[el.dataset.action]||(!state&&!['menu','refresh','pair','close'].includes(el.dataset.action)))return;
  if(el.tagName==='BUTTON')el.disabled=true;
  try{await actions[el.dataset.action](el.dataset.id||'',el);}
  catch(error){notify(error.message);}
  finally{if(el.isConnected)el.disabled=false;}
});
shell.addEventListener('input',e=>{
  if(e.target.dataset.filter==='search'){
    search=e.target.value;
    shell.querySelector('#plant-results').innerHTML=plantResults();
  }
});
shell.addEventListener('change',e=>{
  if(e.target.dataset.filter==='photos'){
    photoFilter=e.target.value;
    render();
    shell.querySelector('[data-filter="photos"]').focus();
  }
});
function enterPage(){
  mobileOpen=false;
  render();
  window.scrollTo({top:0,behavior:'instant'});
  document.querySelector('#main')?.focus({preventScroll:true});
}
shell.addEventListener('click',e=>{
  if(e.target.closest('a[href^="#"]')?.getAttribute('href')===location.hash&&!e.target.closest('[data-action]')) enterPage();
});
window.addEventListener('hashchange',enterPage);
window.addEventListener('focus',async()=>{
  if(!state||dialog.open||saving)return;
  try{
    const result=await read();
    if(dialog.open||saving)return;
    if(JSON.stringify(result.state)!==JSON.stringify(state)||todoist!==result.todoist||todoistProject!==(result.todoistProject??defaultTodoistProject)){
      state=result.state;
      todoist=result.todoist;
      todoistProject=result.todoistProject??defaultTodoistProject;
      render();
    }
  }catch(error){if(error instanceof PairingError){clearPairing();state=null;loadError=error.message;render();}}
});
render();
openState();
