const app=document.querySelector('#app'), num=i=>String(i+1).padStart(2,'0'),src=k=>k.includes('.')?mediaURL(k):'assets/'+k+'.jpg';
const photo=(k,t)=>'<button class="photo" data-photo="'+k+'" aria-label="Enlarge '+t+'"><img loading="lazy" src="'+src(k)+'" alt="'+t+'"><span>'+t+' <b>↗</b></span></button>';
let current=0,dispose=()=>{};
function landing(){
 app.innerHTML='<section id="hero" aria-label="Featured projects"></section><section id="work"><div class="row"><h2>Selected work</h2><div class="micro">' + num(works.length-1) + ' PROJECTS</div></div><div class="grid">'+works.map(([id,title,city,year,pic,info],i)=>`<a class="card" href="#${id}"><div><img loading="lazy" class="${pic}" src="${src(pic)}" alt="${title}"></div><div class="row"><span class="micro">${num(i)}</span><h3>${title}</h3><span>↗</span></div><small>${info} &nbsp; / &nbsp; ${year}</small></a>`).join('')+'</div></section>'+about();
 setupShow();
}
// Each title has its own spatial rhythm. The coordinates share the image's 1600 x 900 frame.
let content={};
const modelFor=id=>content[id]?.model??originalModels[id];
const spreads=[
 ['walk','Circulation','01 / Entry stair',[['Trinity',78,375,622],['Bath',350,577,378],['house',774,577,538,-.44]]],
 ['inside','Aperture','02 / Corner window',[['Small-',80,326,486],['Scale',80,480,430],['Residence',80,634,810]]],
 ['hantz','Horizon','03 / Raised floor',[['Hantz',86,410,655],['House',772,410,716]]],
 ['apart','Section','04 / Shared model',[['Comparative',76,354,931],['Analysis',900,696,616]]],
 ['cube','Rotation','05 / Central core',[['Digital',88,380,587,.19],['Intensive',457,680,899,-.19]]]
];
function titleArt(i,title){
 const lines=spreads[i][3];
 const letters=lines.map(([word,x,y,w,s=0],j)=>{
 const h=[205,170,265,168,206][i];
 // The last word in Trinity rises from the landing then levels off.
 if(!i&&j===2)return '<g class="word w2" transform="translate(728 577)"><g transform="matrix(1 0 0 1 0 0)"><text textLength="118" lengthAdjust="spacingAndGlyphs">h</text></g><g transform="matrix(1 -.59 0 1 117 0)"><text textLength="239" lengthAdjust="spacingAndGlyphs">ou</text></g><text x="355" y="-141" textLength="212" lengthAdjust="spacingAndGlyphs">se</text></g>';
 return `<g transform="translate(${x} ${y}) matrix(1 ${s} 0 1 0 0)"><text class="word w${j}" style="font-size:${h}px" textLength="${w}" lengthAdjust="spacingAndGlyphs">${word}</text></g>`
 }).join('');
 return `<svg class="lettering" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">${letters}</svg>`
}
const header=document.querySelector('header');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches, timer, inView=false;
function syncHeader(){
 header.classList.toggle('scrolled',scrollY>16);
}
addEventListener('scroll',syncHeader,{passive:true});
syncHeader();

function scheduleSlide(){
 clearTimeout(timer);
 const hero=document.querySelector('#hero');
 if(!hero||paused||document.hidden||!inView||works.length<2)return;
 if(hero.querySelector('.frame:focus-within, .steps :focus-visible, .controls a:focus-visible'))return;
 timer=setTimeout(()=>slide(current+1),7000);
}
function updatePlayback(){
 const button=document.querySelector('.playback');
 if(!button)return;
 const label=paused?'Play slideshow':'Pause slideshow';
 button.title=label;
 button.setAttribute('aria-label',label);
 const path=paused?'M5 2L17 10 5 18Z':'M4 3H8V17H4ZM12 3H16V17H12Z';
 button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+path+'"/></svg>';
 scheduleSlide();
}
motion.addEventListener('change',()=>{paused=motion.matches;updatePlayback()});
document.addEventListener('visibilitychange',scheduleSlide);
function setupShow(){
 const hero=document.querySelector('#hero'),count=Math.min(works.length,5);
 hero.innerHTML=`<div class="controls"><div class="steps micro"><span class="count"></span> ${works.slice(0,5).map((w,j)=>`<button aria-label="Show ${w[1]}" onclick="slide(${j})"></button>`).join('')} ${num(count-1)}</div><a href="#work" class="micro down">↓ &nbsp; PROJECT INDEX</a><div><button class="playback"></button><button onclick="slide(current-1)" aria-label="Previous project">←</button><button onclick="slide(current+1)" aria-label="Next project">→</button></div></div>`;
 const playback=hero.querySelector('.playback');
 if(count===1)playback.parentElement.remove();
 else playback.onclick=()=>{paused=!paused;updatePlayback()};
 hero.onfocusin=scheduleSlide;
 hero.onfocusout=()=>queueMicrotask(scheduleSlide);
 const observer=new IntersectionObserver(([entry])=>{
  if(!hero.isConnected)return;
  inView=entry.intersectionRatio>=.5;
  scheduleSlide();
 },{threshold:.5});
 observer.observe(hero);
 dispose=()=>{observer.disconnect();clearTimeout(timer);inView=false};
 updatePlayback();
 slide(current);
}
function slideBackground(row){
 const [id,,,,pic]=row;
 return content[id]?.cover||spreads[originalModels[id]-1]?.[0]||pic;
}
function slide(i){
 const count=Math.min(works.length,5);
 const direction=Math.sign(i-current);
 const hero=document.querySelector('#hero');
 const previous=hero.querySelector('.frame:not([inert])');
 const next=(i+count)%count;
 if(previous&&next===current)return;
 current=next;
 const [id,title,city,year]=works[current], art=originalModels[id]-1;
 const custom=!spreads[art]||content[id]?.title;
 const [,idea,,lines]=spreads[art]||[null,'Project'];
 const background=slideBackground(works[current]);
 const frame=document.createElement('div');
 frame.className='frame';
 frame.dataset.work=id;
 frame.innerHTML=`<div class="field"><img src="${src(background)}" alt="" fetchpriority="high"></div>
 <div class="guides" aria-hidden="true"><i></i><i></i><i></i></div>
 <div class="folio micro"><span>FIG. ${num(current)} &nbsp; / &nbsp; ${idea}</span><span>${city} &nbsp; / &nbsp; ${year}</span></div>
 <a class="poster" href="#${id}" aria-label="Explore ${title}">${custom?`<strong class="customTitle">${title}</strong>`:`${titleArt(art,title)}
 <h1 aria-label="${title}">${lines.map(([w],j)=>`<span class="word w${j}">${w}</span>`).join('')}</h1>`}</a>
 <div class="actions"><a href="#${id}" class="cta">Explore project <span>↗</span></a>${modelFor(id)?`<a class="modelLink" href="#${id}/model"><svg width="19" height="19" viewBox="0 0 22 22" fill="none" stroke="currentColor"><path d="M11 1 21 6V16L11 21 1 16V6Z M1 6 11 11 21 6 M11 11V21"/></svg>View 3D</a>`:''}</div>
`;
 // Keep the controls stationary and finish any interrupted transition.
 hero.querySelector('.frame[inert]')?.remove();
 hero.prepend(frame);
 if(previous){
  previous.getAnimations().forEach(animation=>animation.cancel());
  previous.inert=true;
  if(motion.matches)previous.remove();
  else{
   const options={duration:780,easing:'cubic-bezier(.65,0,.22,1)'};
   const offset=sign=>'translateX('+(sign*100)+'%)';
   frame.animate([{transform:offset(direction)},{transform:'none'}],options);
   const exit=previous.animate([{transform:'none'},{transform:offset(-direction)}],{...options,fill:"forwards"});
   exit.onfinish=()=>previous.remove();
  }
 }
 if(count>1&&!navigator.connection?.saveData){
  const upcoming=new Image();
  upcoming.fetchPriority='low';
  upcoming.src=src(slideBackground(works[(current+1)%count]));
 }
 hero.querySelector('.count').textContent=num(current);
 hero.querySelectorAll('.steps button').forEach((button,j)=>button.setAttribute('aria-pressed',j===current));
 scheduleSlide();
}
document.addEventListener('keydown',e=>{
 const hero=document.querySelector('#hero');
 if(!hero||hero.getBoundingClientRect().bottom<innerHeight*.5||dlg.open)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')slide(current+(e.key==='ArrowLeft'?-1:1))
});
let resumeURL='/resume.pdf';
function about(){return `<section id="about"><img loading="lazy" src="assets/hailey.jpg" alt="Hailey Jung"><div><div class="micro eyebrow">ABOUT &nbsp; / &nbsp; TEXAS A&M UNIVERSITY</div><h2>Hailey Jung</h2><p>${profile.bio}</p><p>${profile.availability}</p><p class="bio">${profile.credentials}</p><a class="cta" target="_blank" href="${resumeURL}" rel="noopener">Résumé ↗</a> <a class="modelLink" target="_blank" rel="noopener" href="https://www.linkedin.com/in/hayoon-jung-8a8b2b455/">LinkedIn ↗</a></div></section>`}
function detail(i){
 const [id,title,city,year,pic,info,headline,text,role,pics]=works[i],next=works[(i+1)%works.length];
 const model=modelFor(id),files=content[id]?.files||[],hasStudy=id==='trinity'||id==='residence';
 app.innerHTML=`<article><a href="#work" class="micro">← ALL WORK &nbsp; / &nbsp; ${num(i)}</a><h1>${title}</h1><div class="row meta">${city} &nbsp; / &nbsp; ${year} &nbsp; / &nbsp; ${info} ${model?`<a class="cta" href="#${id}/model">View 3D ↓</a>`:''}</div>
 <section class="story">${photo(pic,title)}<div><h2>${headline}</h2><p>${text}</p>${role?`<div class="micro">CONTRIBUTION</div><p>${role}</p>`:''}${works[i][10]?`<div class="micro">PROJECT REQUIREMENTS</div><p>${works[i][10]}</p>`:""}</div></section>
 ${model?'<section id="model"><div class="row"><h2>Model study</h2><a class="micro" href="#'+id+'">↑ TOP</a></div><div id="viewer"></div></section>':''}
 ${hasStudy?'<section id="study"><h2>'+(id==='residence'?'Seasonal light':'Selected plans')+'</h2><div id="tabs"></div><div id="plate"></div></section>':''}
 ${id==='trinity'?`<section id="boards"><h2>Presentation boards</h2><p>Team drawings and views. Board layouts by Hailey Jung.</p><div class="grid">${photo('trinity-board-01','01 / Site and floor plans')}${photo('trinity-board-02','02 / Sections, elevations and views')}${photo('trinity-board-03','03 / Diagrams and perspective views')}</div></section>`:''}
 ${sheets[id]?`<h2>Architectural drawings</h2><div class="grid drawings">${sheets[id].map(([n,label])=>photo("sheet-"+n,label)).join("")}</div>`:""}
 ${files.length||pics?`<h2>Project archive</h2><div class="grid gallery">${files.map(attachment).join('')}${pics.split('|').filter(Boolean).map(s=>photo(...s.split(':'))).join('')}</div>`:''}
 <a class="next" href="#${next[0]}"><span class="micro">NEXT PROJECT</span><h2>${next[1]} ↗</h2></a></article>`;
 if(hasStudy){const tabs=id==='residence'?['summer:Summer solstice','equinox:Equinox','winter:Winter solstice']:['ground:Ground','one:Level 01','two:Level 02','three:Level 03','five:Level 05'];
 const choose=j=>{document.querySelector('#plate').innerHTML=photo(...tabs[j].split(':'));document.querySelectorAll('#tabs button').forEach((b,k)=>b.setAttribute('aria-pressed',j===k))};
 tabs.forEach((s,j)=>{let b=document.createElement('button');b.textContent=s.split(':')[1];b.onclick=()=>choose(j);document.querySelector('#tabs').append(b)});choose(0)}
 if(model)dispose=typeof model==="string"?viewer(6,mediaURL(model)):viewer(model)
}
let activeProject;
function route(){
 const [key,part]=location.hash.slice(1).split('/'),i=works.findIndex(w=>w[0]===key);
 document.title=(i<0?'Hailey Jung':works[i][1]+' — Hailey Jung')+' / Architecture';
 document.body.classList.toggle('project',i>=0);
 if(activeProject!==i){
  dispose();dispose=()=>{};
  if(i>=0)detail(i);else landing();
  activeProject=i;
 }
 const target=document.getElementById(i>=0?part:key);
 if(target)target.scrollIntoView();else scrollTo(0,0)
}
const dlg=document.querySelector('dialog');
app.onclick=e=>{const b=e.target.closest('[data-photo]');if(!b)return;let img=dlg.querySelector('img');dlg.dataset.photo=b.dataset.photo;img.src=src(b.dataset.photo);img.alt=b.querySelector('img').alt;dlg.querySelector('p').textContent=img.alt;dlg.showModal()};
dlg.onclick=e=>{if(e.target.tagName==='IMG')dlg.classList.toggle('large');else dlg.close()};dlg.onclose=()=>dlg.classList.remove('large');
// Repeated clicks on the current route do not fire hashchange.
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||link.hash!==location.hash||e.defaultPrevented||e.button!==0||
    e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
 e.preventDefault();
 route();
});

const sheets={
 residence:[[0,'First floor plan'],[2,'Second floor plan'],[4,'Third floor plan'],[1,'First floor reflected ceiling plan'],[3,'Second floor reflected ceiling plan'],[5,'Third floor reflected ceiling plan'],[7,'Longitudinal section'],[10,'Transverse section'],[6,'East elevation'],[8,'North elevation'],[9,'South elevation'],[11,'West elevation']],
 hantz:[[18,'Basement plan'],[20,'First floor plan'],[15,'Reflected ceiling plan'],[14,'Longitudinal section'],[17,'Transverse section'],[12,'East elevation'],[22,'North elevation'],[23,'South elevation'],[24,'West elevation']]
};
function display(value){
 const node=document.createElement('span');
 node.textContent=value;
 return node.innerHTML.replaceAll('"','&quot;').replaceAll("'","&#39;").replaceAll('\n','<br>');
}
function attachment({key,name}){
 const label=display(name);
 return key.endsWith('.pdf')
   ? `<a class="pdf" target="_blank" rel="noopener" href="${mediaURL(key)}"><small>PDF ↗</small><strong>${label}</strong></a>`
   : photo(key,label);
}
async function boot(){
 try{
  if(parent!==window&&location.search==='?preview'&&document.referrer.startsWith(location.origin+'/admin')){
   content=parent.portfolioDraft;
   resumeURL=content.resume?mediaURL(content.resume.key):'/api/content?resume=default';
   header.querySelector('a[href="resume.pdf"]').href=resumeURL;
  }else{
   const response=await fetch('/api/content',{cache:'no-store',signal:AbortSignal.timeout(5500)});
   if(response.ok)content=(await response.json()).data;
  }
  const list=(content.order||works.map(w=>w[0])).map(id=>{
   const row=works.find(w=>w[0]===id)||[id,'','','','','','','','',''];
   for(const [key,index] of Object.entries(positions)){
    const value=content[id]?.[key];
    if(typeof value==='string')row[index]=display(value);
   }
   if(content[id]?.cover)row[4]=content[id].cover;
   return row;
  });
  works.splice(0,works.length,...list);
  for(const key of Object.keys(profile))profile[key]=display(content.about?.[key]??profile[key]);
 }catch{ /* Keep the bundled portfolio available offline. */ }
 onhashchange=route;
 route();
}
boot();
