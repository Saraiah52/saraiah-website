import { Buffer } from "node:buffer";
const OWNER="Saraiah52",REPO="saraiah-website",ROOT="saraiah-github-ready/public/";
const env=name=>Netlify.env.get(name)||"";
function authorized(req){
  const username=env("CMS_USERNAME"),password=env("CMS_PASSWORD"),header=req.headers.get("authorization")||"";
  if(!username||!password||!header.startsWith("Basic "))return false;
  let actual="";try{actual=Buffer.from(header.slice(6),"base64").toString("utf8")}catch{return false}
  const a=Buffer.from(actual),b=Buffer.from(username+":"+password);if(a.length!==b.length||!a.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
const json=(body,status=200)=>Response.json(body,{status,headers:{"cache-control":"no-store"}});
async function gh(path,method="GET",body){
  const response=await fetch("https://api.github.com"+path,{method,headers:{"accept":"application/vnd.github+json","authorization":"Bearer "+env("GITHUB_TOKEN"),"x-github-api-version":"2022-11-28",...(body?{"content-type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error("GitHub rejected the publishing request ("+response.status+"). Check the token's repository Contents permission.");
  return data;
}
function validPath(path){return path==="js/reviews-data.js"||path==="js/tbr-data.js"||path==="js/site-data.js"||/^reviews\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path)}
export default async function cmsPublish(request){
  if(request.method!=="POST")return json({error:"Use POST to publish."},405);
  if(!authorized(request))return json({error:"Sign-in required. Refresh the editor page and sign in again."},401);
  const token=env("GITHUB_TOKEN"),branch=env("CMS_GITHUB_BRANCH");
  if(!token||!branch)return json({error:"The secure publishing connection is not fully configured in Netlify yet."},503);
  const length=Number(request.headers.get("content-length")||"0");if(length>1500000)return json({error:"Publishing data is too large. Covers must be uploaded separately."},413);
  let body;try{body=await request.json()}catch{return json({error:"The publishing request was not valid JSON."},400)}
  const files=body?.files,assets=body?.assets||[];
  if(!Array.isArray(files)||files.length<1||files.length>30||!Array.isArray(assets)||assets.length>30)return json({error:"The publishing package has an invalid file list."},400);
  const seen=new Set(),treeEntries=[];
  try{
    const ref=await gh("/repos/"+OWNER+"/"+REPO+"/git/ref/heads/"+branch.split("/").map(encodeURIComponent).join("/"));
    const parent=ref.object?.sha;if(!parent)throw new Error("Could not read the target branch.");
    const commit=await gh("/repos/"+OWNER+"/"+REPO+"/git/commits/"+parent);
    const baseTree=commit.tree?.sha;if(!baseTree)throw new Error("Could not read the target branch tree.");
    for(const file of files){
      if(!file||typeof file.path!=="string"||typeof file.content!=="string"||!validPath(file.path)||seen.has(file.path))return json({error:"A file path or file entry was not allowed."},400);
      if(file.content.length>400000||file.content.includes("data:image/"))return json({error:"A file is too large or still contains embedded image data. Try publishing again so covers can be stored separately."},413);
      seen.add(file.path);
      const blob=await gh("/repos/"+OWNER+"/"+REPO+"/git/blobs","POST",{content:file.content,encoding:"utf-8"});
      treeEntries.push({path:ROOT+file.path,mode:"100644",type:"blob",sha:blob.sha});
    }
    for(const asset of assets){
      if(!asset||typeof asset.path!=="string"||typeof asset.sha!=="string"||!/^assets\/covers\/uploads\/[a-f0-9]{64}\.(png|jpg|webp|gif)$/.test(asset.path)||!/^[a-f0-9]{40}$/.test(asset.sha)||seen.has(asset.path))return json({error:"A cover image entry was not valid."},400);
      seen.add(asset.path);treeEntries.push({path:ROOT+asset.path,mode:"100644",type:"blob",sha:asset.sha});
    }
    const tree=await gh("/repos/"+OWNER+"/"+REPO+"/git/trees","POST",{base_tree:baseTree,tree:treeEntries});
    const next=await gh("/repos/"+OWNER+"/"+REPO+"/git/commits","POST",{message:"Publish Saraiah website updates",tree:tree.sha,parents:[parent]});
    await gh("/repos/"+OWNER+"/"+REPO+"/git/refs/heads/"+branch.split("/").map(encodeURIComponent).join("/"),"PATCH",{sha:next.sha,force:false});
    return json({ok:true,commit:next.sha,files:files.length,covers:assets.length});
  }catch(error){console.error("Saraiah CMS publish failed:",error);return json({error:error.message||"Publishing failed. Your editor data is still saved."},502)}
}
