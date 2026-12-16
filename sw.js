const PREFIX='english-kids-primary-open-'+self.registration.scope+'-';
const CACHE_NAME=PREFIX+'92-grade5-v1';
const AUDIO=[1,2,3,4].map(i=>'./review-audio/listen-'+i+'.mp3');
const ASSETS=['./','./index.html','./manifest.json','./icon-192.svg','./icon-512.svg',...AUDIO];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith(PREFIX)||k==='english-kids-primary-preview-v1')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function media(req){
  const cache=await caches.open(CACHE_NAME);
  const cached=await cache.match(req.url);
  if(!cached)return fetch(req);
  const range=req.headers.get('Range');
  if(!range)return cached;
  const data=await cached.arrayBuffer(), total=data.byteLength, m=/^bytes=(\d*)-(\d*)$/.exec(range);
  let start=m?.[1]?Number(m[1]):Math.max(0,total-Number(m?.[2]??0));
  let end=m?.[1]&&m?.[2]?Math.min(total-1,Number(m[2])):total-1;
  if(!m||(!m[1]&&!m[2])||start>end||start>=total)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+total,'Content-Length':String(end-start+1)}});
}
self.addEventListener('fetch',e=>{
  const request=e.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    e.respondWith(fetch(request).catch(()=>caches.open(CACHE_NAME).then(c=>c.match('./index.html'))));return;
  }
  if(AUDIO.some(path=>new URL(path,self.registration.scope).href===url.href)){e.respondWith(media(request));return;}
  e.respondWith(caches.open(CACHE_NAME).then(c=>c.match(request)).then(cached=>cached||fetch(request)));
});
