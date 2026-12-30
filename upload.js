import { upload } from '@vercel/blob/client';

export async function send(file,progress){
 const extension={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','application/octet-stream':'mesh'}[file.type];
 if(!extension)throw Error('JPG, PNG, WebP, PDF 파일을 선택해 주세요.');
 if(file.size>40*1024*1024 || !file.size)throw Error('파일당 최대 크기는 40 MB입니다.');
 const key=crypto.randomUUID()+'.'+extension;
 const result=await upload('media/'+key,file,{
  access:'private',handleUploadUrl:'/api/content',contentType:file.type,
  multipart:file.size>5*1024*1024,onUploadProgress:p=>progress(Math.round(p.percentage))
 });
 if(result.pathname!=='media/'+key)throw Error('업로드 경로를 확인할 수 없습니다.');
 return key;
}
