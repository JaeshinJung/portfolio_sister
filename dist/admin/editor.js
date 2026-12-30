const byId=id=>document.getElementById(id);
const login=byId('login'),editor=byId('editor'),logout=byId('logout'),select=byId('project'),save=byId('save'),notice=byId('notice');
const labels={
 city:['Location',100],year:['Term',60],info:['Course / team',160],headline:['Headline',200],
 text:['Introduction',3000,5],role:['Contribution',2000,5],brief:['Project requirements (optional)',1500,4],
 bio:['About',2000,5],availability:['Availability',500,3],credentials:['Education, tools and languages',1000,4]
};
let data,version,current,dirty=false;
async function request(body){
 const res=await fetch('/api/content',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 if(!res.ok)throw Error(({401:body?.action==='login'?'Incorrect password.':'Session expired. Copy your edits before reloading to sign in.',409:'Another edit was published. Copy your changes and reload before saving.'})[res.status]||'Cannot reach storage. Please retry.');
 return res.json();
}
function show(id){
 current=id;
 const row=works.find(w=>w[0]===id);
 byId('cover').src='/assets/'+(row?row[4]:'hailey')+'.jpg';
 byId('view').href='/#'+id;
 const fields=byId('fields');
 fields.replaceChildren();
 for(const key of Object.keys(row?positions:profile)){
  const [label,max,rows]=labels[key];
  const field=document.createElement('div'),title=document.createElement('label'),input=document.createElement(rows?'textarea':'input');
  if(rows)input.rows=rows;
  if(!['city','year'].includes(key))field.className='wide';
  title.textContent=label;
  title.htmlFor=input.id=input.name=key;
  input.maxLength=max;
  input.required=!['brief','availability'].includes(key);
  input.value=data[id]?.[key]??(row?row[positions[key]]:profile[key])??'';
  input.oninput=()=>{dirty=true;save.disabled=false;notice.textContent='Unpublished changes';};
  field.append(title,input);
  fields.append(field);
 }
 dirty=false;save.disabled=true;notice.textContent='';
}
async function loadEditor(){
 const state=await request();
 login.hidden=state.loggedIn;
 editor.hidden=logout.hidden=!state.loggedIn;
 notice.textContent='';
 if(state.loggedIn){
  data=state.data;version=state.version;
  show(select.value);
 }
}
function report(e){notice.textContent=e.message}
for(const [id,name] of [...works,['about','About Hailey']])select.add(new Option(name,id));
const discard=()=>!dirty||confirm('Discard unpublished edits?');
select.onchange=()=>{if(discard())show(select.value);else select.value=current};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
login.onsubmit=async e=>{
 e.preventDefault();
 try{
  await request({action:'login',password:byId('password').value});
  login.reset();await loadEditor();
 }catch(err){report(err)}
};
logout.onclick=async()=>{
 if(!discard())return;
 try{await request({action:'logout'});dirty=false;location.reload()}catch(err){report(err)}
};
editor.onsubmit=async e=>{
 e.preventDefault();
 const next={...data,[current]:Object.fromEntries(new FormData(editor))};
 const controls=[...editor.elements,logout];
 controls.forEach(c=>c.disabled=true);
 notice.textContent='Publishing…';
 try{
  const result=await request({action:'save',data:next,version});
  data=next;version=result.version;dirty=false;
  notice.textContent='Published successfully.';
 }catch(err){report(err)}
 finally{controls.forEach(c=>c.disabled=false);save.disabled=!dirty}
};
loadEditor().catch(report);
