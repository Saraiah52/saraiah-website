import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
const OWNER="Saraiah52",REPO="saraiah-website";
const env=name=>Netlify.env.get(name)||"";
function authorized(req){
  const username=env("CMS_USERNAME"),password=env("CMS_PASSWORD"),header=req.headers.get("authorization")||"";
  if(!username||!password||!header.startsWith("Basic "))return false;
  let actual="";try{actual=Buffer.from(header.slice(6),"base64").toString("utf8")}catch{return false}
  const a=Buffer.from(actual),b=Buffer.from(username+":"+password);if(a.length!==b.length||!a.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
const json=(body,status=200)=>Response.json(body,{status,headers:{"cache-control":"no-store"}});
export default async function cmsUploadCover(request){
  if(request.method!=="POST")return json({error:"Use POST to upload a cover."},405);
  if(!authorized(request))return json({error:"Sign-in required."},401);
  const token=env("GITHUB_TOKEN");if(!token)return json({error:"The GitHub publishing connection is not configured yet."},503);
  const mime=(request.headers.get("content-type")||"").toLowerCase(),exts={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif"},ext=exts[mime];
  if(!ext)return json({error:"Only PNG, JPG, WebP and GIF covers are supported."},415);
  const bytes=Buffer.from(await request.arrayBuffer());if(!bytes.length||bytes.length>4*1024*1024)return json({error:"Each cover image must be smaller than 4 MB."},413);
  const hash=createHash("sha256").update(bytes).digest("hex"),path="assets/covers/uploads/"+hash+"."+ext;
  if(new URL(request.url).searchParams.get("path")!==path)return json({error:"The cover path did not match the image."},400);
  try{
    const response=await fetch("https://api.github.com/repos/"+OWNER+"/"+REPO+"/git/blobs",{method:"POST",headers:{"accept":"application/vnd.github+json","authorization":"Bearer "+token,"x-github-api-version":"2022-11-28","content-type":"application/json"},body:JSON.stringify({content:bytes.toString("base64"),encoding:"base64"})});
    const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error("GitHub rejected the cover upload ("+response.status+"). Check the token's Contents permission.");
    return json({ok:true,path,sha:result.sha});
  }catch(error){console.error("Saraiah cover upload failed:",error);return json({error:error.message||"Cover upload failed."},502)}
}
