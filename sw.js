// 홈 화면 앱을 인터넷 없이도 열 수 있게 앱 파일을 저장해 둠
const CACHE='buyeo-prompter-1.1.0-1796781499';
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/jszip.min.js','lib/pako.min.js','lib/pdf.min.js','lib/pdf.worker.min.js','guide.html','guide/1-home.png','guide/2-start.png','guide/3-key.png','guide/4-key-ok.png','guide/5-write.png','guide/6-options.png','guide/7-prompter.png','guide/8-settings.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(u.pathname.includes('/downloads/')) return; // 설치 파일은 저장해 두지 않음
  if(u.origin===location.origin){
    // 앱 화면: 인터넷이 되면 새 버전을, 안 되면 저장해 둔 것을
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  } else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // 글꼴: 한 번 받으면 저장해 두고 씀
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return res;})));
  }
});
