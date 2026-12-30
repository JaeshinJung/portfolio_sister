import { handleUpload } from '@vercel/blob/client';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { get, put } from '@vercel/blob';

const path = 'portfolio/content.json';
const cookie = '__Host-hailey';
const lifetime = 4 * 3600;
const projects = ['trinity','baths','cube','residence','hantz','chemistry','studio'];
const limits = {title:90,city:100, year:60, info:160, headline:200, text:3000, role:2000, brief:1500};

const types={jpg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',mesh:'application/octet-stream'};
function mediaType(key){
 return typeof key==='string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp|pdf|mesh)$/.test(key)
   ? types[key.split('.')[1]] : '';
}
function valid(data) {
 const record=x=>x && typeof x==='object' && !Array.isArray(x);
 const isProject=id=>typeof id==='string'&&(projects.includes(id)||/^p-[a-f0-9]{32}$/.test(id));
 const image=k=>mediaType(k).startsWith('image/');
 const string=(v,n)=>typeof v==='string'&&v.length<=n;
 const file=f=>record(f)&&Object.keys(f).length===2&&string(f.name,120)&&(image(f.key)||mediaType(f.key)==='application/pdf');
 if(!record(data)||JSON.stringify(data).length>400000)return false;
 const order=data.order??projects;
 if(!Array.isArray(order)||!order.length||order.length>60||new Set(order).size!==order.length||
    !order.every(id=>isProject(id)&&(projects.includes(id)||data[id]?.title?.trim?.()&&image(data[id].cover))))return false;
 return Object.entries(data).every(([id,fields])=>{
  if(id==='resume')return file(fields)&&mediaType(fields.key)==='application/pdf';
  if(id==='order')return Array.isArray(fields);
  const allowed=id==='about'?{bio:2000,availability:500,credentials:1000}:limits;
  return (isProject(id)||id==='about')&&record(fields)&&Object.entries(fields).every(([key,value])=>{
   if(id!=='about'){
    if(key==='cover')return image(value);
    if(key==='model')return value===false||mediaType(value)==='application/octet-stream';
    if(key==='files')return Array.isArray(value)&&value.length<=80&&value.every(file);
   }
   return Object.hasOwn(allowed,key)&&string(value,allowed[key]);
  });
 });
}
async function readContent(){
 const file=await get(path,{access:'private',useCache:false});
 if(file && file.statusCode!==200)throw Error('Read failed');
 const data=file?await new Response(file.stream).json():{};
 if(!valid(data)||(file&&!file.blob.etag))throw Error('Invalid content');
 return {data,version:file?.blob.etag||''};
}
async function isResume(key){
 const file=await get('media/'+key,{access:'private',useCache:false});
 if(file?.statusCode!==200||file.blob.size>10*1024*1024)return false;
 const reader=file.stream.getReader();
 try{
  let header='';
  while(header.length<5){
   const {value,done}=await reader.read();
   if(done)return false;
   header+=Buffer.from(value.subarray(0,5-header.length)).toString('latin1');
  }
  return header==='%PDF-';
 }finally{await reader.cancel()}
}
async function serve(key,req,res){
 const type=mediaType(key);
 if(!type)return res.status(404).end();
 if(!authenticated(req)){
  const {data}=await readContent();
  if(data.resume?.key!==key&&!(data.order||projects).some(id=>{
   const p=data[id];
   return p&&(p.cover===key||p.model===key||p.files?.some(f=>f.key===key));
  }))return res.status(404).end();
 }
 const file=await get('media/'+key,{access:'private'});
 if(file?.statusCode!==200)return res.status(404).end();
 res.setHeader('Content-Type',type);
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'self'");
 res.setHeader('Cache-Control','private, max-age=300');
 return pipeline(Readable.fromWeb(file.stream),res);
}

function equal(a,b) {
  return a.length === b.length && timingSafeEqual(a,b);
}
function sign(expiry) {
  return createHmac('sha256',process.env.BLOB_READ_WRITE_TOKEN)
    .update('editor-v1:'+expiry+':'+process.env.EDITOR_PASSWORD_HASH).digest('hex');
}
function authenticated(req) {
  const token = (req.headers.cookie || '').split(/; */).find(s=>s.startsWith(cookie+'='));
  const match = token?.slice(cookie.length+1).match(/^(\d{13})\.([a-f0-9]{64})$/);
  return !!match && +match[1] > Date.now() && equal(Buffer.from(match[2]),Buffer.from(sign(match[1])));
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  const fail = status => res.status(status).json({ok:false});
  const hash = process.env.EDITOR_PASSWORD_HASH;
  if (!/^[a-f0-9]{64}$/.test(hash || '') || !process.env.BLOB_READ_WRITE_TOKEN) return fail(503);
  try {
    if (req.method === 'GET') {
      if(req.query?.resume==='1'||req.query?.resume==='default'){
        const {data}=await readContent();
        if(req.query.resume==='default'&&!authenticated(req))return fail(401);
        if(data.resume&&req.query.resume==='1'){
          res.setHeader('Location','/api/content?media='+data.resume.key);
          return res.status(302).end();
        }
        const pdf=Buffer.from(process.env.DEFAULT_RESUME_PDF_BASE64||'','base64');
        if(pdf.subarray(0,5).toString()!=='%PDF-')return fail(503);
        res.setHeader('Content-Type','application/pdf');
        res.setHeader('Content-Disposition','inline; filename="HaileyJung-Resume.pdf"');
        return res.end(pdf);
      }
      if(req.query?.media!==undefined)return await serve(req.query.media,req,res);
      return res.json({...await readContent(),loggedIn:authenticated(req)});
    }
    if (req.method !== 'POST') return fail(405);
    if (req.headers.origin !== 'https://haileyjung.vercel.app' ||
        !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(403);
    const {action,password,data,version} = req.body || {};
    if (action === 'login' || action === 'logout') {
      const login = action === 'login';
      if (login && (typeof password !== 'string' || password.length > 128 ||
          !equal(createHash('sha256').update(password).digest(),Buffer.from(hash,'hex')))) return fail(401);
      const expiry = Date.now()+lifetime*1000;
      const value = login ? expiry+'.'+sign(expiry) : '';
      res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(login?lifetime:0));
      return res.json({ok:true});
    }
    if (!authenticated(req)) return fail(401);
    if(req.body?.type==='blob.generate-client-token'){
      const result=await handleUpload({request:req,body:req.body,onBeforeGenerateToken:async pathname=>{
        const type=pathname.startsWith('media/') && mediaType(pathname.slice(6));
        if(!type)throw Error('Invalid filename');
        return {allowedContentTypes:[type],maximumSizeInBytes:40*1024*1024,
          validUntil:Date.now()+15*60*1000,addRandomSuffix:false,allowOverwrite:false};
      }});
      return res.json(result);
    }
    if (action !== 'save' || !valid(data) || typeof version !== 'string' || version.length > 200) return fail(400);
    if(data.resume&&!await isResume(data.resume.key))return fail(400);
    const result = await put(path,JSON.stringify(data),{access:'private',contentType:'application/json',
      addRandomSuffix:false,allowOverwrite:!!version,...(version ? {ifMatch:version} : {})});
    return res.json({version:result.etag});
  } catch(error) {
    if(res.headersSent)return res.end();
    return fail(/Precondition|already exists/i.test(error.name+' '+error.message) ? 409 : 503);
  }
}
