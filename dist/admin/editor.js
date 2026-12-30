const $=id=>document.getElementById(id);
const labels={
 title:['프로젝트 이름',90],city:['위치',100],year:['학기',60],info:['수업 · 팀 구성',160],
 headline:['한 줄 제목',200],text:['프로젝트 소개',3000,5],role:['내가 담당한 작업',2000,5],
 brief:['설계 조건',1500,4],bio:['자기소개',2000,5],availability:['구직 상태',500,3],credentials:['학력 · 도구 · 언어',1000,4]
};
let data,version,current,published,dirty=false,busy=false;
const draftKey='hailey-edit-v2';
const message=text=>$('notice').textContent=text;
const original=id=>works.find(row=>row[0]===id);
const title=id=>data[id]?.title??original(id)?.[1]??'';
const cover=id=>data[id]?.cover?mediaURL(data[id].cover):'/assets/'+original(id)[4]+'.jpg';
const button=(name,label,fn)=>{
 const b=document.createElement('button');b.textContent=name;b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b;
};
async function request(body){
 const res=await fetch('/api/content',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 if(!res.ok)throw Error(({401:body?.action==='login'?'비밀번호를 확인해 주세요.':'세션이 만료됐어요. 새로고침 후 다시 로그인해 주세요.',409:'다른 창에서 먼저 저장했어요. 수정 내용을 복사하고 새로고침해 주세요.',400:'입력한 내용과 파일 형식을 확인해 주세요.'})[res.status]||'저장소에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
 return res.json();
}
async function run(task){
 if(busy)return;
 busy=true;$('editor').inert=true;$('logout').disabled=true;
 try{await task()}catch(err){message(err.message||'처리하지 못했어요. 다시 시도해 주세요.')}
 finally{busy=false;$('editor').inert=false;$('logout').disabled=false}
}
function changed(){
 dirty=true;$('save').disabled=false;
 message('공개 전 변경 사항이 있어요. 이 탭에 임시 저장했어요.');
 try{sessionStorage.setItem(draftKey,JSON.stringify({data,version}))}catch{message('임시 저장 공간이 부족해요. 창을 닫지 마세요.')}
}
function clean(){
 dirty=false;$('save').disabled=true;sessionStorage.removeItem(draftKey);
}
function arrows(box,array,i,label,refresh){
 for(const [direction,icon,name] of [[-1,'↑','위로'],[1,'↓','아래로']]){
  const j=i+direction;
  const b=button(icon,label+' '+name,()=>{
   [array[i],array[j]]=[array[j],array[i]];
   changed();refresh();
  });
  b.disabled=j<0||j>=array.length;box.append(b);
 }
}
function list(){
 $('list').replaceChildren();
 data.order.forEach((id,i)=>{
  const box=document.createElement('div');box.className='item'+(id===current?' active':'');
  const open=button('',title(id),()=>show(id,true));open.className='open';
  const img=new Image();img.alt='';img.src=cover(id);
  open.append(img,document.createTextNode(String(i+1).padStart(2,'0')+'  '+title(id)));
  box.append(open);arrows(box,data.order,i,title(id),list);
  $('list').append(box);
 });
 $('about').classList.toggle('active',current==='about');
 $('number').textContent=current==='about'?'ABOUT':('PROJECT / '+String(data.order.indexOf(current)+1).padStart(2,'0'));
}
function files(){
 const p=data[current]||{},model=p.model??originalModels[current];
 $('cover').src=cover(current);
 $('resetCover').hidden=!original(current)||!p.cover;
 $('modelStatus').textContent=p.model?'새 모델 연결됨':model?'기존 모델 사용 중':'모델 없음';
 $('removeModel').hidden=!model;
 $('restore').hidden=!originalModels[current]||p.model===undefined;
 $('files').replaceChildren();
 p.files?.forEach((f,i)=>{
  const box=document.createElement('div');box.className='asset';
  const a=document.createElement('a');a.href=mediaURL(f.key);a.target='_blank';a.rel='noopener';
  if(f.key.endsWith('.pdf'))a.textContent='PDF ↗';
  else{const img=new Image();img.src=a.href;img.alt='사진 열기';a.append(img)}
  const input=document.createElement('input');input.value=f.name;input.maxLength=120;input.setAttribute('aria-label','자료 제목 '+(i+1));
  input.oninput=()=>{f.name=input.value;changed()};
  box.append(a,input);arrows(box,p.files,i,'자료 '+(i+1),files);
  box.append(button('×','자료 빼기',()=>{p.files.splice(i,1);changed();files()}));
  $('files').append(box);
 });
}
function show(id,scroll=false){
 current=id;list();
 const about=id==='about',row=original(id);
 $('heading').textContent=about?'About Hailey':title(id);
 $('media').hidden=$('remove').hidden=about;
 $('resumePanel').hidden=!about;
 if(about)renderResume();else files();
 $('fields').replaceChildren();
 for(const key of Object.keys(about?profile:positions)){
  const [name,max,rows]=labels[key],field=document.createElement('div'),label=document.createElement('label'),input=document.createElement(rows?'textarea':'input');
  if(rows)input.rows=rows;
  if(!['city','year'].includes(key))field.className='wide';
  label.textContent=name;label.htmlFor=input.id='edit-'+key;
  input.maxLength=max;
  const initial=about?profile[key]:row?.[positions[key]]??'';
  input.value=data[id]?.[key]??initial;
  input.oninput=()=>{
   const p=data[id]??={};
   if(input.value===initial)delete p[key];else p[key]=input.value;
   if(key==='title'){$('heading').textContent=input.value;list()}
   changed();
  };
  field.append(label,input);$('fields').append(field);
 }
 if(scroll)$('panel').scrollIntoView({block:'start'});
}
async function loadEditor(){
 const state=await request();
 $('login').hidden=state.loggedIn;
 $('editor').hidden=$('logout').hidden=!state.loggedIn;
 message('');
 if(!state.loggedIn)return;
 data=state.data;version=state.version;
 data.order??=works.map(row=>row[0]);
 published=structuredClone(data);
 const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null');
 if(draft&&draft.version===version&&confirm('이 탭에서 편집하던 내용을 복원할까요?')){
  data=draft.data;changed();
 }else clean();
 show(data.order[0]);
}
$('login').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{await request({action:'login',password:$('password').value});$('login').reset();await loadEditor()});
};
$('logout').onclick=()=>run(async()=>{
 if(dirty&&!confirm('미공개 변경을 모두 취소하고 로그아웃할까요?'))return;
 await request({action:'logout'});clean();location.reload();
});
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}};
$('about').onclick=()=>show('about',true);
$('add').onclick=()=>{
 if(data.order.length>=60)return message('프로젝트는 60개까지 등록할 수 있어요.');
 $('newForm').reset();$('create').showModal();
};
$('cancel').onclick=()=>$('create').close();
$('newForm').onsubmit=e=>{
 e.preventDefault();
 const name=$('title').value.trim(),file=$('first').files[0];
 if(!name)return $('title').focus();
 $('create').close();
 run(async()=>{
  const key=await upload(file,'대표 사진');
  const id='p-'+crypto.randomUUID().replaceAll('-','');
  data[id]={title:name,cover:key};data.order.unshift(id);changed();show(id,true);
 });
};
$('remove').onclick=()=>{
 if(data.order.length===1)return message('프로젝트를 하나 이상 남겨 주세요.');
 if(!confirm('“'+title(current)+'” 프로젝트를 목록에서 삭제할까요? 저장하면 사이트에서 사라져요.'))return;
 data.order.splice(data.order.indexOf(current),1);delete data[current];changed();show(data.order[0],true);
};
$('reset').onclick=()=>{
 if(!dirty||!confirm('모든 프로젝트의 변경을 취소하고 마지막 공개 상태로 돌아갈까요?'))return;
 data=structuredClone(published);clean();show(data.order[0]);message('마지막 공개 상태로 돌아왔어요.');
};
function ready(){
 const missing=data.order.find(id=>!title(id).trim());
 if(missing){show(missing,true);$('edit-title').focus();message('프로젝트 이름을 입력해 주세요.');return false}
 return true;
}
$('preview').onclick=()=>{
 if(!ready())return;
 window.portfolioDraft=structuredClone(data);
 $('frame').src='/?preview#'+current;$('proof').showModal();
};
$('close').onclick=()=>$('proof').close();
$('proof').onclose=()=>{$('frame').src='about:blank';delete window.portfolioDraft};
$('save').onclick=()=>run(async()=>{
 if(!ready()||!confirm('모든 변경 사항을 지금 사이트에 공개할까요?'))return;
 message('저장 중…');
 const result=await request({action:'save',data,version});
 version=result.version;published=structuredClone(data);clean();renderResume();message('공개했어요. 왼쪽 위 Hailey Jung을 눌러 확인하세요.');
});
async function upload(file,name){
 message(name+' 준비 중…');
 const {send}=await import('/admin/upload.js');
 return send(file,n=>message(name+' 업로드 중 '+n+'%'));
}
function renderResume(){
 const pending=data.resume?.key!==published.resume?.key;
 $('resumeState').textContent=(pending?'공개 대기 · ':'현재 공개 중 · ')+(data.resume?.name||'기본 이력서');
 $('resumeView').hidden=$('undoResume').hidden=!pending;
 $('resumeView').href=data.resume?mediaURL(data.resume.key):'/api/content?resume=default';
 $('defaultResume').hidden=!data.resume||pending;
}
function setResume(resume){
 if(resume)data.resume=resume;
 else delete data.resume;
 if(JSON.stringify(data)===JSON.stringify(published)){clean();message('이력서 변경을 취소했어요.')}
 else changed();
 renderResume();
}
$('pickResume').onclick=()=>$('resumeFile').click();
$('resumeFile').onchange=e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 run(async()=>{
  if(file.size>10*1024*1024)throw Error('이력서는 10 MB 이하로 올려 주세요.');
  if(!/\.pdf$/i.test(file.name)||await file.slice(0,5).text()!=='%PDF-')throw Error('올바른 PDF 파일을 선택해 주세요.');
  const key=await upload(file.slice(0,file.size,'application/pdf'),'이력서');
  setResume({key,name:file.name.slice(0,120)});
  message('새 이력서를 미리 보고 전체 저장 · 공개를 눌러 주세요.');
 });
};
$('undoResume').onclick=()=>setResume(published.resume);
$('defaultResume').onclick=()=>setResume(null);
function changeMedia(fn){
 fn(data[current]??={});changed();files();list();
}
$('pickCover').onclick=()=>$('coverFile').click();
$('coverFile').onchange=e=>{
 const file=e.target.files[0];e.target.value='';
 if(file)run(async()=>{const key=await upload(file,'대표 사진');changeMedia(p=>p.cover=key)});
};
$('resetCover').onclick=()=>changeMedia(p=>delete p.cover);
$('pickModel').onclick=()=>$('model').click();
$('model').onchange=e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 run(async()=>{
  message('3D 모델을 변환하고 있어요. 잠시 기다려 주세요.');
  const {convert}=await import('/admin/convert.js');
  const key=await upload(await convert(file),'3D 모델');
  changeMedia(p=>p.model=key);
 });
};
$('restore').onclick=()=>changeMedia(p=>delete p.model);
$('removeModel').onclick=()=>changeMedia(p=>p.model=false);
function addFiles(selected){
 run(async()=>{
  if((data[current]?.files?.length||0)+selected.length>80)throw Error('프로젝트당 자료는 80개까지 올릴 수 있어요.');
  for(const [i,file] of selected.entries()){
   if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))throw Error('사진 또는 PDF만 선택해 주세요.');
   const key=await upload(file,(i+1)+' / '+selected.length);
   changeMedia(p=>(p.files??=[]).push({key,name:file.name.replace(/\.[^.]+$/,'').slice(0,120)}));
  }
 });
}
const drop=$('drop');
drop.onclick=()=>$('archive').click();
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');addFiles([...e.dataTransfer.files])};
$('archive').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};
run(loadEditor);
