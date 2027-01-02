/* Scylio sans réseau : garde l'appli sur l'appareil pour qu'elle s'ouvre en mode avion ou au large.
   - Avec du réseau, la version en ligne passe toujours en premier et remplace la copie : rien à changer ici quand
     index.html est modifié.
   - Sans réseau, ou si la réponse met plus de ATTENTE ms (réseau faible), la copie est utilisée.
   - Seuls les fichiers de FICHIERS sont gardés. Tout nouveau fichier chargé par index.html est à ajouter à cette liste,
     sinon il manquera hors ligne. Prévisions, fonds de carte et synchro du carnet passent directement par le réseau.
   - Changer CACHE seulement si un fichier de fonts/ est modifié sans changer de nom. */
const CACHE='scylio-1';
const ATTENTE=3000;
const FICHIERS=[
 './','manifest.webmanifest','icons/favicon-32.png','icons/icon-192.png','icons/apple-touch-icon.png',
 'lib/scylio-git.min.js','lib/leaflet/leaflet.js','lib/leaflet/leaflet.css',
 ...['barlow-400','barlow-500','barlow-600','barlow-condensed-600','barlow-condensed-700'].flatMap(f=>[`fonts/${f}.woff2`,`fonts/${f}-ext.woff2`])
];
const RACINE=new URL('./',self.location).href;
const URLS=new Set(FICHIERS.map(f=>new URL(f,RACINE).href));

// tout ou rien : si un téléchargement échoue, le navigateur recommence à la prochaine ouverture
self.addEventListener('install',e=>{
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...URLS].map(u=>new Request(u,{cache:'no-cache'})))));
});
// d'autres sites peuvent partager gibetcsh.github.io : ne supprimer que les anciennes copies de Scylio
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('scylio-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search=u.hash='';
 const url=u.href===RACINE+'index.html'?RACINE:u.href;
 if(!URLS.has(url))return;
 e.respondWith(url.startsWith(RACINE+'fonts/')?police(url):fichier(url,e));
});
async function police(url){return await (await caches.open(CACHE)).match(url)||fetch(url)}
async function fichier(url,e){
 const c=await caches.open(CACHE),copie=await c.match(url);
 const reseau=(async()=>{
  const r=await fetch(url,{cache:'no-cache'});
  if(r.redirected)return Response.redirect(r.url);// dépôt renommé ou nouvelle adresse
  if(!r.ok)return copie||r;
  // attendre le fichier entier : un réseau qui coupe au milieu doit aussi faire passer à la copie
  const garde=r.clone();
  const corps=await r.arrayBuffer();
  await c.put(url,garde).catch(()=>{});// stockage plein : l'appli en ligne marche quand même
  return new Response(corps,{status:r.status,headers:r.headers});
 })();
 if(!copie)return reseau;
 e.waitUntil(reseau.catch(()=>{}));// la copie se met à jour même si elle vient d'être affichée
 return Promise.race([reseau.catch(()=>copie),new Promise(ok=>setTimeout(ok,ATTENTE,copie))]);
}
