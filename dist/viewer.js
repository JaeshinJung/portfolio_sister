window.models={};
function viewer(id,url){
 const wrap=document.querySelector('#viewer'),canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
 let dead=false,observer;
 const fallback=()=>{wrap.innerHTML='<p>Interactive view unavailable. View the model photographs and drawings below.</p>'};
 if(!gl){fallback();return ()=>{}}
 function start(){
 if(dead)return;
 try{
 const program=gl.createProgram();
 function shader(type,src){
 let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh);gl.deleteShader(sh)}
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec3 pos;
 uniform vec4 view;uniform vec2 shift;out vec3 world;out vec3 normalSpace;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
 vec3 p=pos/30000.;p.xy=rot(shift.x)*p.xy;p.z+=shift.y;world=p;
 p.xy=rot(view.x)*p.xy;
 vec2 d=rot(view.y)*p.yz;
 normalSpace=vec3(p.x,d.x,d.y);
 gl_Position=vec4(p.x*view.z,d.y*view.w,d.x*.45,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 world;in vec3 normalSpace;uniform vec3 tint;uniform vec2 plane;out vec4 color;
 void main(){
 vec3 n=normalize(cross(dFdx(normalSpace),dFdy(normalSpace)));
 if(world.x*plane.x>plane.y)discard;
 float l=0.53+0.42*max(0.,dot(n,normalize(vec3(-.45,-.55,.8))))+.14*abs(n.z);
 color=vec4(tint*l,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const loc=k=>gl.getUniformLocation(program,k),view=loc('view'),shift=loc('shift'),tint=loc('tint'),plane=loc('plane');
 const initialYaw=[0,-.65,.88,-.6,-.65,.6,-.65][id];
 // Cut from the side facing the initial camera. Keep the plane fixed as the camera orbits.
 const side=-Math.sign(initialYaw);
 let extent=0, towerMin=Infinity, towerMax=-Infinity;
 const buffers=(url?[[0,custom]]:models[id]).map(([layer,s])=>{const data=url?s:Uint8Array.from(atob(s),c=>c.charCodeAt(0)),buf=gl.createBuffer();
 const vertices=new Int16Array(data.buffer);
 for(let i=0;i<vertices.length;i+=3)extent=Math.max(extent,id===5?Math.hypot(vertices[i],vertices[i+1]):Math.abs(vertices[i]));
 // Trinity's occupied tower sits off-center on a long site. Use its frame to center the slider.
 if(id===1&&layer===6)for(let i=0;i<vertices.length;i+=3){
  towerMin=Math.min(towerMin,vertices[i]);towerMax=Math.max(towerMax,vertices[i]);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return [layer,buf,data.length/6]});
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.89,.89,.865,1);gl.enableVertexAttribArray(0);
 const label=['','Highlight route','Hide exterior walls','Hide roof','Highlight level 2'][id];
 const modes=['Auto','Orbit','Lower','Middle','Upper'];
 const action=url?"":id===5?'<div class="levels" role="group" aria-label="Drag mode">'+modes.map(name=>'<button>'+name+'</button>').join('')+'</div>':'<button id="feature" aria-pressed="false">'+label+'</button>';
 wrap.innerHTML='<div class="tools">'+action+'<button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>Reset</button><label>Vertical section <input type="range" min="-95" max="100" value="100"></label><small>Drag to rotate · Scroll or pinch to zoom</small></div>';
 canvas.tabIndex=0;canvas.setAttribute('aria-label','3D architectural model. Drag or use arrow keys to rotate.');wrap.prepend(canvas);
 const feature=wrap.querySelector('#feature'),levels=wrap.querySelectorAll('.levels button');
 let mode=-1,active=0,pinching=false;
 function select(index){
  mode=index;
  active=Math.max(0,index);
  levels.forEach((b,i)=>b.setAttribute('aria-pressed',i===index+1));
  const hint=index<0?'Drag a floor to turn it. Drag empty space to orbit.':index===0?'Drag to orbit the entire model.':'Drag left or right to turn the '+modes[index+1].toLowerCase()+' floor.';
  wrap.querySelector('small').textContent=hint+' Pinch or scroll to zoom.';
  canvas.setAttribute('aria-label',hint+' Use arrow keys to rotate.');
 }
 const angles=[0,0,0,0];
 const [minus,plus,reset]=wrap.querySelectorAll('.tools > button:not(#feature)'),range=wrap.querySelector('input');
 let yaw,pitch,zoom,focus;
 function sectionPosition(){
  const t=range.value/100;
  if(t===1)return 2;
  if(id===1&&Number.isFinite(towerMin)){
   const center=(towerMin+towerMax)/2;
   return (center+t*(t>0?extent-center:center-towerMin))/30000;
  }
  return t*extent/30000;
 }
 function draw(picking=false){
 const aspect=canvas.width/canvas.height,scale=zoom*Math.min(1,aspect);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4f(view,yaw,pitch,scale/aspect,scale);gl.uniform2f(plane,side,sectionPosition());
 for(const [l,b,count] of buffers){
 if(focus&&((id===2&&l===0)||(id===3&&l===9)))continue;
 let col=({1:{1:'ee3624',3:'8eadbd',5:'fa3927',6:'20417e',7:'89c4dc',8:'bdbfc6'},2:{8:'43413e',9:'99b8c1',10:'995f41'},3:{1:'8fadb6',2:'875358',9:'565965'},4:{3:'c19878'},5:{0:'274170'},6:{}}[id])[l]||'f7f6ef';
 if(focus&&(id===1||id===4))col=(id===1?[1,5].includes(l):l===3)?'ff3017':'d6d6d4';
 if(id===5&&active&&l===active)col='b2d4ed';
 // Encode each floor in its own color channel during the hit test.
 if(picking===true)col=['000000','ff0000','00ff00','0000ff'][l];
 gl.uniform3fv(tint,col.match(/../g).map(x=>parseInt(x,16)/255));
 gl.uniform2f(shift,angles[l]||0,id===4&&focus&&l>3&&l<6?.21:0);
 gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,count);
 }}
 function floorAt(e){
  const rect=canvas.getBoundingClientRect(),pixel=new Uint8Array(4);
  const x=Math.floor((e.clientX-rect.left)*canvas.width/rect.width);
  const y=canvas.height-1-Math.floor((e.clientY-rect.top)*canvas.height/rect.height);
  gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,1,1);
  draw(true);
  gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  gl.disable(gl.SCISSOR_TEST);
  const rgb=pixel.subarray(0,3),peak=Math.max(...rgb);
  return peak-Math.min(...rgb)>50?rgb.indexOf(peak)+1:0;
 }
 reset.onclick=()=>{if(id===5)select(-1);yaw=initialYaw;angles.fill(0);pitch=.38;zoom=[0,1.24,1.08,1.16,1.18,1.05,1.0][id];focus=false;range.value=100;feature?.setAttribute('aria-pressed',false);draw()};
 levels.forEach((button,i)=>button.onclick=()=>{select(i-1);draw()});
 if(feature)feature.onclick=()=>{focus=!focus;feature.setAttribute('aria-pressed',focus);draw()};range.oninput=()=>draw();
 const size=f=>{zoom=Math.max(.45,Math.min(5,zoom*f));draw()};
 minus.onclick=()=>size(.84);plus.onclick=()=>size(1.19);
 function turn(dx,dy){if(active){angles[active]+=dx;draw();return}yaw+=dx;pitch=Math.max(-1.48,Math.min(1.54,pitch+dy));draw()}
 const pointers=new Map(),dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
  if(pointers.size>1){pinching=true;return}
  if(id===5&&mode<0){active=floorAt(e);draw()}
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId)||pointers.size)return;
  pinching=false;
  if(id===5&&mode<0){active=0;draw()}
 };
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const before=pointers.size===2?dist():0;pointers.set(e.pointerId,e);
  if(pinching){if(before&&dist())size(dist()/before);return}
  turn((e.clientX-old.clientX)*.011,(e.clientY-old.clientY)*.009)
 };
 canvas.onwheel=e=>{e.preventDefault();size(Math.exp(-e.deltaY*.001))};
 canvas.onkeydown=e=>{let dir={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(dir){e.preventDefault();turn(...dir)}};
 observer=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio,2);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;gl.viewport(0,0,canvas.width,canvas.height);draw()});observer.observe(canvas);reset.onclick()
 }catch(err){console.error(err);fallback()}
 }
 let custom;
 if(url){
  wrap.textContent='Loading model…';
  fetch(url).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(bytes=>{
   if(!bytes.byteLength||bytes.byteLength%18)throw Error();
   custom=new Uint8Array(bytes);start();
  }).catch(()=>{if(!dead)fallback()});
 }else if(models[id])start();else{wrap.textContent='Loading model…';let script=document.createElement('script');script.src='assets/m'+id+'.js';script.onload=start;script.onerror=fallback;document.head.append(script)}
 return ()=>{dead=true;observer?.disconnect();gl.getExtension('WEBGL_lose_context')?.loseContext()}
}

