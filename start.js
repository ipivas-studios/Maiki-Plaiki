// Handy: kein Zoom durch Doppeltipp oder zwei Finger. Der zweite schnelle Tipp zählt als normaler Knopfdruck
(()=>{let zeit=0,x=0,y=0;const o={passive:false,capture:true},halt=e=>e.cancelable&&e.preventDefault();
addEventListener('touchstart',e=>{const t=e.changedTouches[0];x=t.clientX;y=t.clientY},{passive:true,capture:true});
addEventListener('touchmove',e=>{if(e.touches.length>1)halt(e)},o);
addEventListener('touchend',e=>{const n=Date.now(),t=e.changedTouches[0],schnell=n-zeit<400;zeit=n;if(!schnell||!e.cancelable||e.target.closest?.('select,input'))return;e.preventDefault();if(Math.hypot(t.clientX-x,t.clientY-y)<12&&!e.touches.length)e.target.closest?.('button,a,label')?.click()},o);
for(const k of['gesturestart','gesturechange','dblclick'])addEventListener(k,halt,o)})();
// Startet die 3D-Bibliothek, lädt Modelle und Bilder und danach die Spieldateien der Reihe nach.
import * as DREI from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
window.THREE={...DREI,GLTFLoader,RoundedBoxGeometry,mergeGeometries,mergeVertices,klon:clone};
const T=window.THREE,B=window.BILD={},G=window.MODELL={};
/* Gerätestufe: 0 leicht (Handy, oder nach einem Abbruch), 1 normal, 2 hoch (nur wenn ausgesucht).
   Wächter: bleibt „laeuft" stehen, wurde die Seite beim letzten Mal vom Browser beendet */
const LS={g:k=>{try{return localStorage.getItem('maiki.'+k)}catch{return null}},s:(k,v)=>{try{v===null?localStorage.removeItem('maiki.'+k):localStorage.setItem('maiki.'+k,v)}catch{}}};
let ab=+(LS.g('abbruch')||0);if(LS.g('laeuft')){ab=Math.min(3,ab+1);LS.s('abbruch',ab)}
const mobil=matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory||8)<=4;
// Am PC kostet ein einzelner Abbruch nur eine Stufe und ist nach zwei ruhigen Minuten vergessen
const mild=!mobil&&ab===1;if(mild)ab=0;if(!mobil)setTimeout(()=>LS.s('abbruch',null),120000);window.ABBRUCH=ab;
const marke=()=>LS.s('laeuft',document.hidden?null:'1');marke();document.addEventListener('visibilitychange',marke);addEventListener('pagehide',()=>LS.s('laeuft',null));addEventListener('pageshow',marke);
const wq=LS.g('guete')||'auto';
// Welche Grafikkarte steckt im PC? Eigene Karte: Ultra, eingebaute Grafik: Mittel, unbekannt: Hoch
const karte=()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)).toLowerCase();g.getExtension('WEBGL_lose_context')?.loseContext();window.KARTE=n;
 if(/swiftshader|llvmpipe|basic render|software/.test(n))return 0;if(/geforce (mx|gt )|geforce [67]\d\d\b/.test(n))return 1;if(/geforce|rtx|gtx|quadro|radeon(\(tm\))? (rx|pro)|apple m\d|arc\W+(\(tm\) )?[ab]\d/.test(n))return 3;if(/intel|uhd|iris|radeon(\(tm\))? graphics|vega \d+ |mali|adreno/.test(n))return 1;return 2}catch{return 1}};
const ST_=window.STUFE=ab?0:wq==='auto'?(mobil?0:Math.max(0,karte()-(mild?1:0))):+wq;
const kap=(n,art)=>{const haupt=/^(maiki|teen|roggo_g|queue_g|klengbert)$/.test(n);if(ab>1)return art==='c'?(haupt?512:256):128;if(ST_===3)return art==='c'?2048:1024;if(ST_===0)return art==='c'?512:art==='n'?256:128;if(ST_===1)return art==='c'?(haupt||n==='bild'?1024:512):art==='n'?512:256;return art==='c'?(haupt?2048:1024):art==='n'?(haupt||n==='bild'?1024:512):n==='bild'?1024:512};
const frei=t=>{t.onUpdate=()=>{const i=t.image;t.onUpdate=null;if(i?.close)i.close();else if(i?.getContext)i.width=i.height=1}};
// verkleinern, nur Bilder ohne Transparenz (die mit sind schon klein)
function klein(t,max,halten){const i=t.image,w=i?.width,h=i?.height;if(w&&Math.max(w,h)>max){const k=max/Math.max(w,h),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d',{willReadFrequently:!!halten});g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);t.source=new T.Source(c);t.needsUpdate=true;i.close?.()}if(!halten)frei(t);return t}
const bilder=['wiese','erde','asphalt','platten','putz','holz','fels','ziegel'].flatMap(n=>[n,n+'_n',n+'_r']).concat('rauschen','himmel_stadt','himmel_leere','himmel_null','metall_n','metall_r','stoff_n','stoff_r');
const modelle='maiki teen roggo_g queue_g klengbert mann1 mann3 frau1 esche busch'.split(' ');
const balken=document.getElementById('ladebalken'),text=document.getElementById('load');let fertig=0;const alle=bilder.length+modelle.length;
const tick=()=>{fertig++;balken.style.width=fertig/alle*100+'%'};
async function mehrmals(f,n=3){for(let i=0;;i++)try{return await f()}catch(e){if(i>=n-1)throw e;await new Promise(r=>setTimeout(r,600*(i+1)))}}
try{
 const tl=new T.TextureLoader(),gl=new GLTFLoader();
 const modell=async n=>{const r=await fetch('modelle/'+n+'.json');if(!r.ok)throw new Error(n);const s=atob((await r.json()).daten),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return gl.parseAsync(b.buffer,'modelle/')};
 const geteilt=new Map();
 // dieselbe Bilddatei steckt in vielen Modellen: nur einmal behalten
 const sparen=(n,g)=>{const P=g.parser,J=P.json,neu=new Set();g.scene.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material)){if(neu.has(m))continue;neu.add(m);for(const[s,art]of[['map','c'],['normalMap','n'],['roughnessMap','r'],['emissiveMap','c']]){const t=m[s];if(!t)continue;const a=P.associations.get(t);let uri=t.name;if(a?.textures!==undefined)uri=J.images[J.textures[a.textures].source].uri||uri;const k=uri+s+t.colorSpace;let q=geteilt.get(k);if(!q){geteilt.set(k,q=t);const al=/\.png$/.test(uri)||(art==='c'&&/laub|feder|haar/.test(m.name));if(!al)klein(t,kap(n,art));else frei(t)}else if(q!==t){t.image?.close?.();m[s]=q}if(s==='roughnessMap')m.metalnessMap=null}}});return g};
 window.nachladen=async n=>{G[n]??=sparen(n,await mehrmals(()=>modell(n)));return G[n]};
 const schlange=[...bilder.map(n=>async()=>{if(/^himmel/.test(n)){const a=await mehrmals(()=>fetch('bilder/'+n+'.webp').then(r=>{if(!r.ok)throw new Error(n);return r.blob()}));B[n]=a;return}const t=await mehrmals(()=>tl.loadAsync('bilder/'+(ST_>1&&/^(wiese|erde|asphalt|platten|putz|holz|fels|ziegel)/.test(n)?'hd/':'')+n.replace(/_r$/,'_vr')+'.webp'));t.wrapS=t.wrapT=T.RepeatWrapping;if(!/_[nr]$|rauschen|himmel/.test(n))t.colorSpace=T.SRGBColorSpace;t.anisotropy=ST_>2?16:ST_?8:4;const boden=/^(wiese|erde|asphalt|platten)/.test(n);if(!/^(farn|palme|rauschen)/.test(n))klein(t,kap('bild',/_n$/.test(n)?'n':/_r$/.test(n)?'r':'c'),boden);B[n]=t}),...modelle.map(n=>async()=>{G[n]=sparen(n,await mehrmals(()=>modell(n)))})];
 await Promise.all([...Array(ST_?5:3)].map(async()=>{while(schlange.length){await schlange.shift()();tick()}}));
 for(const s of['zeilen','kleng','licht','welt','partikel','figuren','teile','klang','treffer','level','kulisse','gegner','freunde','champs','toplane','rennen','spiel','leben','karten','emo','ende','test'])await new Promise((ok,nein)=>{const e=document.createElement('script');e.src=s+'.js';e.onload=()=>{ok()};e.onerror=()=>nein(new Error(s));document.body.append(e)});
 await window.himmelStart;window.geladen=true;
}catch(e){console.error(e);text.textContent='Das Spiel konnte nicht vollständig geladen werden. Bitte die Seite neu laden.'}
