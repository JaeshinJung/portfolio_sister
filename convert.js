import { LoadingManager, Box3, Vector3, Mesh } from 'three';
import { Rhino3dmLoader } from 'three/addons/loaders/3DMLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

// Convert locally to the same Z-up, signed 16-bit triangle format as the viewer.
export async function convert(file){
 if(file.size>100*1024*1024)throw Error('원본 모델은 100 MB 이내로 줄여 주세요.');
 const ext=file.name.split('.').pop().toLowerCase();
 let root;
 if(ext==='3dm'){
  const manager=new LoadingManager();
  manager.setURLModifier(url=>{
   if(!/^\/admin\/rhino3dm\.(js|wasm)$/.test(url)&&!url.startsWith('data:'))throw Error('외부 파일은 포함할 수 없습니다.');
   return url;
  });
  const loader=new Rhino3dmLoader(manager);loader.setLibraryPath('/admin/');
  try{
   const bytes=await file.arrayBuffer();
   root=await new Promise((resolve,reject)=>loader.parse(bytes,resolve,reject));
  }finally{loader.dispose()}
 }else if(ext==='obj')root=new OBJLoader().parse(await file.text());
 else if(ext==='stl')root=new Mesh(new STLLoader().parse(await file.arrayBuffer()));
 else throw Error('3DM, OBJ, STL 파일만 지원합니다.');
 root.updateMatrixWorld(true);
 const parts=[],bounds=new Box3(),point=new Vector3();
 let count=0;
 root.traverseVisible(obj=>{
  if(!obj.isMesh)return;
  const g=obj.geometry,pos=g.getAttribute('position');
  if(!pos)return;
  count+=g.index?.count??pos.count;
  parts.push([pos,g.index,obj.matrixWorld]);
  for(let i=0;i<pos.count;i++)bounds.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld));
 });
 const center=bounds.getCenter(new Vector3()),diameter=bounds.getSize(new Vector3()).length();
 if(!count||count%3||!Number.isFinite(diameter)||!diameter)throw Error('표시할 면이 없습니다. Rhino에서 음영 보기로 저장하거나 메시를 OBJ로 내보내 주세요.');
 if(count>6000000)throw Error('면이 너무 많습니다. 200만 삼각형 이하로 줄여 주세요.');
 const vertices=new Int16Array(count*3);
 let n=0;
 for(const [pos,index,matrix] of parts){
  for(let i=0;i<(index?.count??pos.count);i++){
   point.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(matrix).sub(center).multiplyScalar(57000/diameter);
   vertices[n++]=Math.round(point.x);vertices[n++]=Math.round(point.y);vertices[n++]=Math.round(point.z);
  }
 }
 return new Blob([vertices],{type:'application/octet-stream'});
}
