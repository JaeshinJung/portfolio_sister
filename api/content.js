import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { get, put } from '@vercel/blob';

const path = 'portfolio/content.json';
const cookie = '__Host-hailey';
const lifetime = 4 * 3600;
const projects = ['trinity','baths','cube','residence','hantz','chemistry','studio'];
const limits = {city:100, year:60, info:160, headline:200, text:3000, role:2000, brief:1500};

function valid(data) {
  const record = x => x && typeof x === 'object' && !Array.isArray(x);
  return record(data) && Object.entries(data).every(([id, fields]) => {
    const allowed = id === 'about' ? {bio:2000, availability:500, credentials:1000} : limits;
    return (projects.includes(id) || id === 'about') && record(fields) &&
      Object.entries(fields).every(([key, value]) => Object.hasOwn(allowed,key) &&
        typeof value === 'string' && value.length <= allowed[key]);
  });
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
      const file = await get(path,{access:'private',useCache:false});
      if (file && file.statusCode !== 200) return fail(503);
      const data = file ? await new Response(file.stream).json() : {};
      if (!valid(data) || (file && !file.blob.etag)) return fail(503);
      return res.json({data,version:file?.blob.etag || '',loggedIn:authenticated(req)});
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
    if (action !== 'save' || !valid(data) || typeof version !== 'string' || version.length > 200) return fail(400);
    const result = await put(path,JSON.stringify(data),{access:'private',contentType:'application/json',
      addRandomSuffix:false,allowOverwrite:!!version,...(version ? {ifMatch:version} : {})});
    return res.json({version:result.etag});
  } catch(error) {
    return fail(/Precondition|already exists/i.test(error.name+' '+error.message) ? 409 : 503);
  }
}
