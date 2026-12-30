const works=[
['trinity','Trinity Bathhouse','Dallas, TX','Fall 2026','tower','ARCH 205 · Team of four',
'The trail continues under the building.',
'We raised the bathhouse above the Trinity River trail so walkers could rest in the shade without entering the baths. From that open ground floor, red stairs trace a route toward increasingly private spaces.',
'I designed the entrance and interior circulation, drew five floor plans and the bubble diagram, created the perspective views and laid out all three presentation boards. I developed the building form with Joshua Lopez, Angel Segura and Ailene Del Cid. My teammates drew the longitudinal and transverse sections on Board 02.',
'front:Section model / pool levels|stairs:Approach to the stair|shade:Shaded ground floor|site:Model in context|bubble:Vertical circulation|walk:Entry perspective'],
['baths','Comparative Analysis','Panticosa, Spain','Fall 2026','hybrid','ARCH 205 · Team of four',
'Four bathhouses in one model.',
'I studied Termas de Tiberio by Moneo Brock. Its ribbon walls follow the hillside and draw light into the baths. Our team combined four different precedents in one stacked model.',
'I translated the ribbon walls into the second level and drew the solids and voids study. Joshua Lopez, Ailene Del Cid and Angel Segura designed levels one, three and four respectively.',
'apart:Physical model / opened|void:Inside the shared model|ribbon:Termas de Tiberio / site section|solid:Solids and voids / Hailey Jung'],
['cube','Digital Intensive','College Station, TX','Fall 2026','cube','ARCH 205 · Form study',
'Three floors turn around a fixed core.',
'Ailene Del Cid and I developed a shared system for a cube with three independently rotating levels. My version uses scalloped cuts to change how the edges line up as the floors turn.',
'I modeled the rotating plates in Rhino and built a physical prototype. Colored panels mark the initial orientation of each face.',
'cubereal:Physical prototype|core:Exploded assembly|form:Rotation study|cubeplan:First and second floor plans|cube-section:Section and elevation'],
['residence','Small-Scale Residence','Bryan, TX','Spring 2026','house','ARCH 106 · Individual',
'A quiet room above Main Street.',
'I placed the rooms for eating and gathering at street level, the bedroom one floor up and a retreat at the top. A curved window borrows a detail from my study of Hantz House. It opens a view around the corner of a thick limestone wall.',
'I designed the house, modeled the envelope and studied how timber shades and louvers change the light entering the rooms.',
'corner:Street elevation / perspective|inside:Corner window|arch:Arched opening and louvers|plans:Ground floor plan|assembly:Building assembly|wall:Exterior wall layers'],
['hantz','Hantz House','Fayetteville, AR','Spring 2026','hantz','ARCH 106 · Precedent study',
'Where does the wall end?',
'I used a digital reconstruction to study how glazing carries a view across a corner. Separating the roof, enclosing walls and glass made it easier to see where daylight could reach the interior.',
'My study includes a digital model, architectural drawings and a daylight diagram. I returned to the corner window in my design for a house in Bryan.',
'light:Natural light and openings|hplan:Main level plan|facade:Exterior study|room:Interior view'],
['chemistry','Chemistry Building','College Station, TX','Spring 2026','chem','ARCH 106 · Precedent study',
'Light at the top of the stair.',
'I followed the staircase from its entrance to the upper landing, comparing the section with a model of the light falling down the stairwell.',
'I drew the stair and lobby in plan and section, then studied the materials and the view from the landing.',
'entry:Stair landing|chem-plan:Stair and lobby floor plan|cut:Stair section|material:Material analysis'],
['studio','Studio Renovation','College Station, TX','ARCH 212','research','Research · Team of three',
'Where can students focus?',
'Our team surveyed 17 first-year architecture students about comfort, concentration and productivity in their studio. We proposed separate areas for quiet work and group discussion, with movable partitions and changes to lighting.',
'With Soren Petersen and Andrea Morales, I studied student feedback and helped develop a proposed layout. The poster compares the existing studio with our proposal.',
'research:Research poster / open for details']
];
const app=document.querySelector('#app'), num=i=>'0'+(i+1),src=k=>'assets/'+k+'.jpg';
const photo=(k,t)=>'<button class="photo" data-photo="'+k+'" aria-label="Enlarge '+t+'"><img loading="lazy" src="'+src(k)+'" alt="'+t+'"><span>'+t+' <b>↗</b></span></button>';
let current=0,dispose=()=>{};
function landing(){
 app.innerHTML='<section id="hero" aria-label="Featured projects"></section><section id="work"><div class="row"><h2>Selected work</h2><div class="micro">2025 — 2026 &nbsp; / &nbsp; 07</div></div><div class="grid">'+works.map(([id,title,city,year,pic,info],i)=>`<a class="card" href="#${id}"><div><img loading="lazy" class="${pic}" src="${src(pic)}" alt="${title}"></div><div class="row"><span class="micro">${num(i)}</span><h3>${title}</h3><span>↗</span></div><small>${info} &nbsp; / &nbsp; ${year}</small></a>`).join('')+'</div></section>'+about();
 slide(current)
}
// Each title has its own spatial rhythm. The coordinates share the image's 1600 x 900 frame.
const modelByProject={trinity:1,residence:2,hantz:3,baths:4,cube:5};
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
function slide(i){
 current=(i+5)%5;
 const [id,title,city,year]=works[current], art=modelByProject[id]-1, [bg,idea,caption,lines]=spreads[art];
 const hero=document.querySelector('#hero');
 hero.dataset.work=id;
 hero.innerHTML=`<div class="field"><img src="${src(bg)}" alt="" fetchpriority="high"></div>
 <div class="guides" aria-hidden="true"><i></i><i></i><i></i></div>
 <div class="folio micro"><span>FIG. ${num(current)} &nbsp; / &nbsp; ${idea}</span><span>${city} &nbsp; / &nbsp; ${year}</span></div>
 <a class="poster" href="#${id}" aria-label="Explore ${title}">${titleArt(art,title)}
 <h1 aria-label="${title}">${lines.map(([w],j)=>`<span class="word w${j}">${w}</span>`).join('')}</h1></a>
 <div class="actions"><a href="#${id}" class="cta">Explore project <span>↗</span></a><a class="modelLink" href="#${id}/model"><svg width="19" height="19" viewBox="0 0 22 22" fill="none" stroke="currentColor"><path d="M11 1 21 6V16L11 21 1 16V6Z M1 6 11 11 21 6 M11 11V21"/></svg>View 3D</a></div>
 <div class="controls"><div class="steps micro">${num(current)} ${works.slice(0,5).map((w,j)=>`<button aria-label="Show ${w[1]}" aria-pressed="${j===current}" onclick="slide(${j})"></button>`).join('')} 05</div><a href="#work" class="micro down">↓ &nbsp; PROJECT INDEX</a><div><button onclick="slide(current-1)" aria-label="Previous project">←</button><button onclick="slide(current+1)" aria-label="Next project">→</button></div></div>`;
}
document.addEventListener('keydown',e=>{
 const hero=document.querySelector('#hero');
 if(!hero||hero.getBoundingClientRect().bottom<innerHeight*.5||dlg.open)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')slide(current+(e.key==='ArrowLeft'?-1:1))
});
function about(){return `<section id="about"><img loading="lazy" src="assets/hailey.jpg" alt="Hailey Jung"><div><div class="micro eyebrow">ABOUT &nbsp; / &nbsp; TEXAS A&M UNIVERSITY</div><h2>Hailey Jung</h2><p>I’m an architecture student in College Station, Texas. I use drawings and physical models to study how people move through buildings, from a trail beneath a bathhouse to a stair inside a narrow home.</p><p>I'm seeking architecture internships for summer and fall 2027.</p><p class="bio">B.S. in Architecture · Expected 2029<br>Rhino 8, SketchUp, Illustrator, InDesign, Bambu Studio<br>English and Korean</p><a class="cta" target="_blank" href="resume.pdf">Résumé ↗</a> <a class="modelLink" target="_blank" rel="noopener" href="https://www.linkedin.com/in/hayoon-jung-8a8b2b455/">LinkedIn ↗</a></div></section>`}
function detail(i){
 const [id,title,city,year,pic,info,headline,text,role,pics]=works[i],next=works[(i+1)%works.length];
 const model=modelByProject[id],hasStudy=id==='trinity'||id==='residence';
 app.innerHTML=`<article><a href="#work" class="micro">← ALL WORK &nbsp; / &nbsp; ${num(i)}</a><h1>${title}</h1><div class="row meta">${city} &nbsp; / &nbsp; ${year} &nbsp; / &nbsp; ${info} ${model?`<a class="cta" href="#${id}/model">View 3D ↓</a>`:''}</div>
 <section class="story">${photo(pic,title)}<div><h2>${headline}</h2><p>${text}</p><div class="micro">CONTRIBUTION</div><p>${role}</p></div></section>
 ${model?'<section id="model"><div class="row"><h2>Model study</h2><a class="micro" href="#'+id+'">↑ TOP</a></div><div id="viewer"></div></section>':''}
 ${hasStudy?'<section id="study"><h2>'+(id==='residence'?'Seasonal light':'Selected plans')+'</h2><div id="tabs"></div><div id="plate"></div></section>':''}
 ${id==='trinity'?`<section id="boards"><h2>Presentation boards</h2><p>Team drawings and views. Board layouts by Hailey Jung.</p><div class="grid">${photo('trinity-board-01','01 / Site and floor plans')}${photo('trinity-board-02','02 / Sections, elevations and views')}${photo('trinity-board-03','03 / Diagrams and perspective views')}</div></section>`:''}
 <h2>Project archive</h2><div class="grid gallery">${pics.split('|').map(s=>photo(...s.split(':'))).join('')}</div>
 <a class="next" href="#${next[0]}"><span class="micro">NEXT PROJECT</span><h2>${next[1]} ↗</h2></a></article>`;
 if(hasStudy){const tabs=id==='residence'?['summer:Summer solstice','equinox:Equinox','winter:Winter solstice']:['ground:Ground','one:Level 01','two:Level 02','three:Level 03','five:Level 05'];
 const choose=j=>{document.querySelector('#plate').innerHTML=photo(...tabs[j].split(':'));document.querySelectorAll('#tabs button').forEach((b,k)=>b.setAttribute('aria-pressed',j===k))};
 tabs.forEach((s,j)=>{let b=document.createElement('button');b.textContent=s.split(':')[1];b.onclick=()=>choose(j);document.querySelector('#tabs').append(b)});choose(0)}
 if(model)dispose=viewer(model)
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
onhashchange=route;route();
