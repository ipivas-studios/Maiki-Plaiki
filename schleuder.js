/* Finale: Maikis Schleuder. Seitenansicht mit echter Physik (planck.js, 2D), gezeichnet in 3D.
   Verschossen wird alles aus seiner Geschichte: Schuh, Mittelfinger, Hearthstone-Karte, Glas, Fässer, Jolles Karre und die Emo-Zeit.
   Ziel: alle Augen der Illuminaten. Geht die Munition aus, gibt es Nachschub, verlieren kann man nicht */
var SL={an:false};var schleuderStart,schleuderTick,schleuderTaste,schleuderLicht,schleuderPad;
(()=>{
const S_=SL,X0=-400,PX=0,PY=2.75,ZUG=2.7,VMAX=18.5,GRAV_=10;
const V=(x,y)=>new planck.Vec2(x,y);
/* ---------- Bausteine ---------- */
const TPL={},vorl=(n,f)=>{if(!TPL[n]){const g=new T.Group(),B=new Bau();f(B);B.fertig(g);g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});TPL[n]=g}return TPL[n].clone()};
const TIEF=1.3,ART_={stein:{d:1.5,hp:95,r:.75},holz:{d:.8,hp:46,r:.6},glas:{d:.7,hp:17,r:.35},gold:{d:1.5,hp:120,r:.6}};
const klotz=(m,w,h)=>vorl([m,w,h].join('_'),B=>{if(m==='holz'){B.add('holz',rbox(w,h,TIEF,.04,1),null,'#c89058');const q=w>h;for(const s of[-1,1])B.add('metall',q?box(.09,h+.03,TIEF+.03):box(w+.03,.09,TIEF+.03),q?mat4(s*(w/2-.16),0,0):mat4(0,s*(h/2-.16),0),'#4a4a52')}
 else if(m==='glas'){B.add('glas_',box(w,h,TIEF),null,'#58b8e8');for(const s of[-1,1]){B.add('lack',box(w,.05,.05),mat4(0,s*(h/2-.025),TIEF/2),'#d8f4ff');B.add('lack',box(.05,h,.05),mat4(s*(w/2-.025),0,TIEF/2),'#d8f4ff')}}
 else if(m==='gold'){B.add('metall',rbox(w,h,TIEF,.05,1),null,'#e0a83a')}
 else{B.add('fels',rbox(w,h,TIEF,.05,1),null,'#b8a094');const n=Math.max(1,Math.round(Math.max(w,h)/.7));for(let i=1;i<n;i++)B.add('putz',w>h?box(.03,h+.012,TIEF+.012):box(w+.012,.03,TIEF+.012),w>h?mat4(-w/2+w*i/n,0,0):mat4(0,-h/2+h*i/n,0),'#5a4a48')}});
/* ---------- Geschosse ---------- */
// Der Mittelfinger: geballte Faust, nur einer steht. Spitze zeigt nach +x
const fingerO=()=>vorl('finger',B=>{const h='#e8b090',k=(a,b,r)=>B.add('stoff',rohr([[...a,r],[...b,r*.94]],12),null,h),kug=(x,y,z,r)=>B.add('stoff',ball(r,14,10),mat4(x,y,z),h);
 B.add('stoff',rbox(.62,.34,.66,.14,3),mat4(-.12,0,0),h);for(const[z,f]of[[-.24,0],[-.08,1],[.08,0],[.24,0]]){if(f){k([.12,.06,z],[.52,.08,z],.095);kug(.52,.08,z,.092);k([.52,.08,z],[.88,.08,z],.088);kug(.88,.08,z,.083);k([.88,.08,z],[1.10,.07,z],.08);kug(1.10,.07,z,.076);B.add('lack',ball(.05,10,8),mat4(1.12,.125,z,0,0,-.2,1.3,.4,.9),'#f8d8c8')}else{kug(.20,.10,z,.098);k([.20,.10,z],[.24,-.10,z],.092);kug(.24,-.12,z,.09);k([.24,-.12,z],[.04,-.20,z],.085)}}
 k([-.18,-.10,.32],[.14,-.16,.34],.095);kug(.14,-.16,.34,.09);k([.14,-.16,.34],[.26,-.20,.12],.085);kug(.26,-.20,.12,.08);
 B.add('stoff',cyl(.25,.27,.5,18),mat4(-.62,0,0,0,0,1.5708),h);B.add('stoff',cyl(.33,.36,.42,18),mat4(-.86,0,0,0,0,1.5708),'#16161c');for(let i=0;i<8;i++){const a=i*.785;B.add('metall',new T.ConeGeometry(.045,.12,6),mat4(-.76,Math.cos(a)*.36,Math.sin(a)*.36,Math.sin(a)*1.57,0,0),'#d8d8e0')}});
const glasG=()=>vorl('spucke',B=>{B.add('glas_',new T.CylinderGeometry(.42,.34,.95,22,1,true),mat4(0,0,0),'#d8f0ff');B.add('glas_',cyl(.34,.34,.06,22),mat4(0,-.45,0),'#d8f0ff');B.add('licht',cyl(.385,.325,.55,22),mat4(0,-.14,0),hell(.7,2.6,.5));B.add('stoff',ball(.15,10,8),mat4(.08,.16,.1),'#e8f8d8');B.add('stoff',ball(.11,10,8),mat4(-.12,.15,-.06),'#e8f8d8')});
const GESCH={
 schuh:{n:'Schuh',k:'v2',w:'R',d:2.6,b:[.46,.24],o:()=>{const g=new T.Group(),q=schuhO();q.rotation.y=1.5708;q.position.y=-.18;g.add(q);return g},t:'Tipp: Kick nach vorne'},
 finger:{n:'Mittelfinger',k:'v3',w:'L',d:4.2,b:[.88,.28],o:()=>{const g=new T.Group(),q=fingerO();q.rotation.x=1.5708;q.scale.setScalar(1.35);g.add(q);return g},dreh:1,auf:1.25,t:'Tipp: Vollgas geradeaus'},
 karte:{n:'Karte',k:'v4',d:2.6,b:[.5,.62],o:karteO,t:'Tipp: Aus einer Karte werden drei'},
 glas:{n:'Spuckeglas',k:'v1',w:'K',d:1.6,b:[.36,.46],o:glasG,t:'Zerplatzt und löst Steine auf'},
 fass:{n:'Fass',k:'v9',d:1.9,r:.62,o:fassO,t:'Tipp: Explodiert sofort'},
 karre:{n:'Karre',k:'b8',w:'U',d:3.4,b:[1.25,.48],o:()=>{const g=new T.Group(),q=karreO();q.scale.multiplyScalar(.52);q.rotation.y=1.5708;g.add(q);return g},dreh:1,t:'Tipp: Turbo'},
 emo:{n:'Emo-Maiki',k:'v5',d:3.0,r:.62,o:null,t:'Tipp: Schrei mit Druckwelle'}};
/* ---------- Burgen: [Material, x, y, Breite, Höhe], Augen: [x, y, Größe] ---------- */
const BURG=[
 {b:[['stein',0,.7,.5,1.4],['stein',2.6,.7,.5,1.4],['holz',1.3,1.55,3.5,.3],['holz',.35,2.4,.35,1.4],['holz',2.25,2.4,.35,1.4],['glas',1.3,3.25,2.8,.3]],a:[[1.3,.32,.5],[1.3,2.02,.5]],m:['schuh','finger','karte']},
 {b:[['stein',0,.8,.55,1.6],['holz',1.7,.8,.35,1.6],['holz',.85,1.75,2.4,.3],['glas',.1,2.6,.3,1.4],['glas',1.6,2.6,.3,1.4],['holz',.85,3.45,2.3,.3],['stein',4.2,.8,.55,1.6],['holz',6.0,.8,.35,1.6],['holz',5.1,1.75,2.6,.3],['stein',4.4,2.4,.4,1.0],['stein',5.8,2.4,.4,1.0],['stein',5.1,3.05,2.2,.3]],a:[[.95,.32,.5],[.85,2.22,.5],[5.1,2.22,.5],[2.95,.32,.5]],m:['glas','fass','karre','finger']},
 {b:[['stein',0,.75,.6,1.5],['stein',7.2,.75,.6,1.5],['holz',1.7,.75,.35,1.5],['holz',5.5,.75,.35,1.5],['stein',.95,1.68,2.6,.36],['stein',6.25,1.68,2.6,.36],['glas',3.6,.35,2.4,.7],['gold',3.6,.95,2.8,.5],['holz',.9,2.56,.35,1.4],['holz',6.3,2.56,.35,1.4],['stein',2.0,2.56,.4,1.4],['stein',5.2,2.56,.4,1.4],['holz',1.45,3.41,1.9,.3],['holz',5.75,3.41,1.9,.3],['glas',1.7,4.16,.3,1.2],['glas',5.5,4.16,.3,1.2],['holz',3.6,4.92,4.6,.32]],a:[[.95,.32,.5],[6.25,.32,.5],[3.6,2.04,1.35],[3.6,5.4,.5]],m:['emo','fass','finger','karre','karte','glas']}];
let buehne=null,welt=null,koerper_=[],band=null,punkte_=null,riese=null,halle=null;
const hp3=o=>o.isMesh&&(o.castShadow=o.receiveShadow=true);
function bauBuehne(){buehne=new T.Group();buehne.position.set(X0,0,0);const B=new Bau();
 B.add('asphalt',new T.PlaneGeometry(150,46,75,23).rotateX(-1.5708),mat4(16,0,-9),flecken('#a88a80','#5a4648'));B.add('fels',box(150,6,3),mat4(16,-3.02,14.4),'#6a5650');B.add('holz',rbox(9,.3,9,.05,1),mat4(-4.4,.10,-1),'#8a6448');for(let i=0;i<13;i++)B.add('holz',box(.04,.32,8.9),mat4(-8.6+i*.7,.105,-1),'#4a342c');
 // Die Schleuder: eine Astgabel, so groß wie Maiki
 for(const z of[-.42,.42])B.add('holz',rohr(kurve([[0,1.35,0],[.02,1.8,z*.8],[0,2.45,z*1.05],[-.02,3.05,z*1.15]],12,t=>.20-t*.05),12),null,'#9a6840');B.add('holz',rohr([[.05,0,0,.30],[0,.7,0,.23],[0,1.45,0,.22]],12),null,'#9a6840');for(const z of[-1,1])for(let i=0;i<3;i++)B.add('stoff',new T.TorusGeometry(.19,.035,8,18).rotateX(1.5708),mat4(-.01,2.72+i*.08,z*.47),'#c03030');for(let i=0;i<4;i++)B.add('stoff',new T.TorusGeometry(.245,.04,8,20).rotateX(1.5708),mat4(0,.95+i*.09,0),'#e8c040');
 // Hintergrund: Boxentürme, Säulen, Feuerschalen, Fahnen
 for(let i=0;i<9;i++)boxen(B,-16+i*7.4,-17-(i%2)*2.5,0,4+(i*7)%3);for(let i=0;i<7;i++){const x=-12+i*9.4;B.stelle(x,-12.4);B.add('fels',cyl(.5,.6,4+(i*5)%4,12),mat4(0,2+((i*5)%4)/2,0),'#7a6058');B.add('fels',box(1.5,.4,1.5),mat4(0,.2,0),'#7a6058')}B.stelle(0,0);
 for(const x of[-9.4,8,29]){B.add('fels',cyl(.2,.34,1.2,8),mat4(x,.6,-7),'#7a6058');B.add('metall',cyl(.6,.26,.36,16),mat4(x,1.36,-7),'#5a4038');B.add('licht',cyl(.5,.5,.05,16),mat4(x,1.53,-7),hell(5,1.6,.3))}
 B.fertig(buehne);buehne.children.forEach(o=>{o.frustumCulled=false;hp3(o)});
 // Pyramide mit dem großen Auge schaut zu
 {const P_=new Bau();P_.add('fels',new T.ConeGeometry(34,42,4,6).rotateY(.7854),mat4(22,15,-74),'#8a6a58');for(const s of[-1,1])P_.add('licht',rohr([[22+s*23.6,-6,-50.4,.2],[22,36.2,-74,.1]],6),null,hell(4,1.6,.4));P_.fertig(buehne);riese=augeBau(9);riese.position.set(22,18,-60);riese.rotation.x=-.45;buehne.add(riese)}
 // Gummiband und Flugbahn
 const gm=new T.MeshStandardMaterial({color:0xb02828,roughness:.6});band=[0,1].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.055,.055,1,8).translate(0,.5,0),gm);m.castShadow=true;m.frustumCulled=false;buehne.add(m);return m});
 punkte_=new T.InstancedMesh(new T.SphereGeometry(.11,10,8),new T.MeshBasicMaterial({color:new T.Color(3,2.6,1.6),transparent:true,opacity:.9}),26);punkte_.frustumCulled=false;punkte_.count=0;buehne.add(punkte_);scene.add(buehne)}
/* ---------- Physik ---------- */
const FX=()=>innerWidth<innerHeight?9.2:12.5;
function burgBauen(n){for(const k of koerper_)k.g.removeFromParent();koerper_=[];welt=new planck.World({gravity:V(0,-GRAV_)});const bo=welt.createBody();bo.createFixture({shape:new planck.Edge(V(-60,0),V(120,0)),friction:.75});S_.boden=bo;S_.grenze=[];const x0=S_.fx=FX();
 for(const[m,x,y,w,h]of BURG[n].b){const A=ART_[m],b=welt.createBody({type:'dynamic',position:V(x0+x,y),angularDamping:.6,linearDamping:.05});b.createFixture({shape:new planck.Box(w/2,h/2),density:A.d,friction:A.r,restitution:.03});neuK({t:'k',m,b,w,h,hp:A.hp,max:A.hp,g:klotz(m,w,h)})}
 for(const[x,y,r]of BURG[n].a){const gr=r>1,b=welt.createBody({type:'dynamic',position:V(x0+x,y),angularDamping:2.2});b.createFixture({shape:new planck.Polygon([V(0,r),V(-r*.95,-r*.62),V(r*.95,-r*.62)].reverse().map(p=>V(p.x,p.y))),density:gr?.9:.8,friction:.8,restitution:.05});
  const g=new T.Group(),a=augeBau(r),B=new Bau();B.add('metall',new T.CylinderGeometry(r*1.02,r*1.02,.5,3).rotateX(1.5708).rotateZ(Math.PI).scale(1.05,.98,1),mat4(0,r*-.02,-.02),'#c8922e');B.fertig(g);g.children.forEach(hp3);a.position.z=.27;g.add(a);neuK({t:'a',b,r,gr,hp:gr?55:11,max:gr?55:11,g,a,zu:rnd(1,4)})}
 welt.on('post-solve',(c,im)=>{const A=c.getFixtureA().getBody().getUserData(),B_=c.getFixtureB().getBody().getUserData();let s=0;for(const q of im.normalImpulses)s+=q||0;if(S_.ruhe>0||s<1.4)return;for(const[k,q]of[[A,B_],[B_,A]]){if(!k||k.t==='p'){if(k){k.traf??=S_.t;if(s>4&&S_.t-(k.kl||0)>.12){k.kl=S_.t;S_.laut.push(Math.min(1.4,s/16))}}continue}const f=(q?.t==='p'?1.25*(q.kraft||1):k.t==='a'?1.15:.62);const n=(s-1.4)*f*2.1;S_.schad.push([k,n])}});S_.ruhe=1.1;S_.schad=[];S_.laut=[]}
function neuK(k){k.b.setUserData(k);buehne.add(k.g);koerper_.push(k);k.g.position.set(k.b.getPosition().x,k.b.getPosition().y,0);return k}
const FARBE={stein:['#b8a094','#8a7a74'],holz:['#c89058','#8a5c38'],glas:['#d8f4ff','#9ad8f0'],gold:['#ffd060','#c8922e'],auge:['#ffd060','#ffffff']};
function weg_(k,laut=1){if(k.weg)return;k.weg=1;const p=k.b.getPosition(),x=X0+p.x,f=FARBE[k.t==='a'?'auge':k.m]||['#fff','#ccc'],n=k.t==='a'?34:18;for(let i=0;i<n;i++)teil(x+rnd(-.5,.5)*(k.w||k.r*1.4),p.y+rnd(-.5,.5)*(k.h||k.r*1.2),rnd(-.5,.7),rnd(-5,5),rnd(0,6),rnd(-1,4),rnd(.5,1.1),f[i%2],rnd(.12,.34),7);
 if(k.t==='a'){stern(x,p.y,1,k.gr?11:5,'#ffe0a0',.3);S.pling();S.hell();kick.w=k.gr?.25:.07;S_.augen--;S_.sprT=0;D.ects+=k.gr?50:10;S_.lob=1;riese.userData.wackel=1;if(k.gr){lupe=.7;lupeF=.3;S.bruell(1)}}else if(laut){if(k.m==='glas')zisch(5200,2400,.18,.3);else if(ac)knall(.7,k.m==='holz'?'holz':'')}
 welt.destroyBody(k.b);k.g.removeFromParent();koerper_.splice(koerper_.indexOf(k),1);S_.anz=1}
function schaden(k,n){if(k.weg||k.t==='p')return;k.hp-=n;if(k.hp<=0)S_.tot.push(k)}
/* ---------- Schuss ---------- */
function laden(a){S_.akt=a;const G=GESCH[a];if(S_.halt_){S_.halt_.removeFromParent();S_.halt_=null}if(S_.emoB)S_.emoB.g.visible=false;if(a==='emo'){emoDa();S_.halt_=null}else{S_.halt_=G.o();S_.halt_.traverse(o=>{hp3(o);o.frustumCulled=false});buehne.add(S_.halt_)}S_.ph='ziel';S_.zx=S_.zy=0;S.klack?.();
 if(!S_.sagt[a]){S_.sagt[a]=1;reden(G.k);if(G.w&&NPC[G.w]?.da)NPC[G.w].spiele('winken',{d:1.4,fade:.12})}leiste()}
function emoDa(){if(!S_.emoF){S_.emoF=gast('welt',X0,0,1.5708);S_.emoB=S_.emoF.b;S_.emoF.an=false;S_.emoB.stufe?.(0)}S_.emoB.g.visible=true;S_.emoB.stopp(0)}
const rest=()=>S_.mun.filter(m=>!m.weg);
function schiess(){const l=Math.hypot(S_.zx,S_.zy);if(l<.5){S_.zx=S_.zy=0;return}const a=S_.akt,G=GESCH[a],v=VMAX*l/ZUG,p=pocket(),vx=-S_.zx/l*v,vy=-S_.zy/l*v;const k=proj(a,p[0],p[1],vx,vy);S_.pj=[k];const m=S_.mun.find(m=>m.a===a&&!m.weg);if(m)m.weg=1;S_.schuss++;if(S_.halt_){S_.halt_.removeFromParent();S_.halt_=null}S_.ph='flug';S_.ft=0;S_.tip=0;S_.zx=S_.zy=0;S_.schw=.4;S_.vorA=S_.augen;S.schwung();ton('sawtooth',150,420,.22,.2,0,1400);ich.spiele('hieb3',{d:.6,von:.34,bis:.8,fade:.05});hinw(G.t,2.2);leiste();if(a==='karre')ton('sawtooth',70,190,1.0,.22,0,900)}
function proj(a,x,y,vx,vy,o={}){const G=GESCH[a],b=welt.createBody({type:'dynamic',bullet:true,position:V(x,y),angle:G.dreh?Math.atan2(vy,vx):0,linearVelocity:V(vx,vy),angularVelocity:G.dreh?0:-5});b.createFixture({shape:G.r?new planck.Circle(G.r):new planck.Box(...G.b),density:G.d,friction:.6,restitution:a==='fass'?.15:.2});let g;if(a==='emo'){g=new T.Group()}else{g=G.o();g.traverse(o=>{hp3(o);o.frustumCulled=false})}return neuK({t:'p',a,b,g,kraft:a==='finger'?1.5:a==='karre'?1.1:1,dreh:G.dreh,auf:G.auf,hp:1e9,...o})}
// zweiter Tipp im Flug
function extra(){if(S_.ph!=='flug'||S_.tip||!S_.pj[0]||S_.pj[0].weg)return;const k=S_.pj[0],b=k.b,p=b.getPosition(),v=b.getLinearVelocity(),x=X0+p.x;if(S_.ft<.12)return;S_.tip=1;
 if(k.a==='schuh'){b.setLinearVelocity(V(Math.max(13,v.x*1.5),v.y*.4+1));S.schwung();puffS(x,p.y,'#ffffff')}
 if(k.a==='finger'){const l=Math.hypot(v.x,v.y)||1,w=v.x>0?[v.x/l,v.y/l]:[1,0];b.setLinearVelocity(V(w[0]*27,w[1]*27));k.kraft=2.3;k.gerade=.5;git('a0',.8);zisch(500,2600,.4,.4,0,'bandpass');puffS(x,p.y,'#ffd080')}
 if(k.a==='karte'){for(const e of[-1,1])S_.pj.push(proj('karte',p.x-e*.1,p.y+e*1.35,v.x*1.05,v.y+e*2.4));S.pling();puffS(x,p.y,'#a0c8ff')}
 if(k.a==='fass')knallen(k,3.2,60,'#ff8a30');if(k.a==='glas')saeure(k);
 if(k.a==='karre'){b.setLinearVelocity(V(Math.max(19,v.x*1.5),Math.min(1.5,v.y)));k.kraft=1.6;ton('square',392,392,.35,.13,0,1600);ton('square',494,494,.35,.13,0,1600);ton('sawtooth',90,260,1,.22,0,1000);puffS(x,p.y,'#ff7030')}
 if(k.a==='emo'){S.bruell(.8);schock(x,0,0,true,9,16);welle(p.x,p.y,5,11,26);S_.emoB.spiele('winken',{d:.8,fade:.05})}}
const puffS=(x,y,f)=>{for(let i=0;i<20;i++)teil(x,y,rnd(-.3,.5),rnd(-4,0),rnd(-2,2),rnd(-1,2),.5,f,rnd(.1,.3),1)};
function welle(x,y,r,kr,sch){for(const k of[...koerper_]){if(k.t==='p')continue;const p=k.b.getPosition(),dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);if(d>r)continue;const f=1-d/r*.7,m=k.b.getMass();k.b.applyLinearImpulse(V(dx/(d||1)*kr*f*m*.55,(dy/(d||1)*kr*.5+kr*.4)*f*m*.55),p,true);schaden(k,sch*f)}}
function knallen(k,r,sch,f){if(k.weg)return;const p=k.b.getPosition(),x=X0+p.x;S.stapf(1.2);if(ac)knall(1.7,'holz');S.crash();stern(x,p.y,1,9,f,.3);kick.w=.16;for(let i=0;i<60;i++){const a=rnd(6.28),v=rnd(1,8);teil(x,p.y,rnd(0,.6),Math.cos(a)*v,Math.sin(a)*v+1,rnd(-1,3),rnd(.4,1),['#ff7a1f','#b01848','#ffc040'][i%3],rnd(.2,.6),3)}const px=p.x,py=p.y;S_.tot.push(k);welle(px,py,r,12,sch)}
function saeure(k){if(k.weg)return;const p=k.b.getPosition(),px=p.x,py=p.y;zisch(4800,1800,.3,.4);zisch(900,300,1.1,.2,.1);for(let i=0;i<70;i++){const a=rnd(6.28),v=rnd(.5,6);teil(X0+px,py,rnd(0,.7),Math.cos(a)*v,Math.sin(a)*v+1.5,rnd(-1,2),rnd(.6,1.4),i%3?'#a8f060':'#e8ffd0',rnd(.12,.36),6)}S_.tot.push(k);for(const q of koerper_){if(q.t==='p')continue;const o=q.b.getPosition(),d=Math.hypot(o.x-px,o.y-py)-Math.max(q.w||0,q.h||0)*.3;if(d<2.7)q.saeu=1.3}}
/* ---------- Zielen ---------- */
const pocket=()=>[PX+S_.zx*.62-.05,PY+S_.zy*.62];
function zieh(dx,dy){let l=Math.hypot(dx,dy);const m=ZUG;if(l>m){dx*=m/l;dy*=m/l}S_.zx=clamp(dx,-ZUG,.3);S_.zy=clamp(dy,-ZUG,ZUG*.55)}
{const w=document.createElement('div');w.id='slW';w.hidden=true;const h=document.createElement('div');h.id='sl';h.hidden=true;h.innerHTML='<div id="slA"></div><p id="slH" hidden></p><div id="slM"></div><button id="slP" aria-label="Pause">II</button>';$('hud').before(w);$('hud').after(h);$('slP').onclick=()=>zustand==='schl'&&!offen()&&menuZeig('pause');let id=null,x=0,y=0;
 w.addEventListener('pointerdown',e=>{e.preventDefault();tonAn();if(S_.ph==='flug')return extra();if(S_.ph!=='ziel'||S_.start>0)return;id=e.pointerId;x=e.clientX;y=e.clientY;S_.zieht=1;try{w.setPointerCapture(id)}catch{}});
 w.addEventListener('pointermove',e=>{if(e.pointerId!==id||S_.ph!=='ziel')return;const s=ZUG/(Math.min(innerWidth,innerHeight)*.30);const a=Math.round(S_.zx*4);zieh((e.clientX-x)*s,-(e.clientY-y)*s);if(a!==Math.round(S_.zx*4)&&ac)ton('triangle',120-S_.zx*50,130-S_.zx*50,.05,.05)});
 for(const n of['pointerup','pointercancel'])w.addEventListener(n,e=>{if(e.pointerId!==id)return;id=null;S_.zieht=0;if(S_.ph==='ziel'){if(n==='pointerup')schiess();else S_.zx=S_.zy=0}})}
schleuderTaste=function(e){const k=e.code;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter'].includes(k))e.preventDefault();if(['Space','Enter','KeyJ'].includes(k)){if(e.repeat)return;if(S_.ph==='flug')extra();else if(S_.ph==='ziel'&&!(S_.start>0)){if(Math.hypot(S_.zx,S_.zy)<.5)S_.zx=-2,S_.zy=-.9;else schiess()}return}const n=+k.replace('Digit','');if(n&&S_.ph==='ziel'){const m=rest()[n-1];if(m)laden(m.a)}};
schleuderPad=w=>{if(S_.ph==='flug')extra();else if(S_.ph==='ziel'&&w==='sprung')schiess()};
let hT=0;function hinw(t,s=3){$('slH').textContent=t;$('slH').hidden=false;hT=s}
const reden=k=>{if(S_.red.length<2)S_.red.push(k)};
function leiste(){const n={};for(const m of rest())n[m.a]=(n[m.a]||0)+1;$('slM').innerHTML=Object.keys(n).map(a=>`<button data-a="${a}" class="${a===S_.akt&&S_.ph==='ziel'?'an':''}">${GESCH[a].n}${n[a]>1?' ×'+n[a]:''}</button>`).join('');$('slM').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(S_.ph==='ziel'&&b.dataset.a!==S_.akt)laden(b.dataset.a)});$('slA').innerHTML='Burg '+(S_.n+1)+' von 3 <b>'+'<i></i>'.repeat(Math.max(0,S_.augen))+'</b>'}
/* ---------- Ablauf ---------- */
function burg(n){S_.n=n;burgBauen(n);S_.augen=BURG[n].a.length;S_.mun=BURG[n].m.map(a=>({a}));S_.nach=0;S_.schuss=0;S_.pj=[];S_.tot=[];S_.ph='zeig';S_.phT=n?2.2:3.0;S_.cx=null;gross(n===2?'Die letzte Burg':'Burg '+(n+1),1.8);leiste();if(n===0)S_.red=['sl4','sl1'];if(n===1)S_.red=['v10'];if(n===2)S_.red=['v11','v6']}
schleuderStart=function(){raeum();alleWeg();D.fin=1;sichern();for(const o of[SONNE,VOL,LICHTG,DUNST])o.burg=o.null;ST.burg??=st_(['#2a1210','#8a3a18','#ff5a1c','#3a1712','#140806','#f09050','#402018','#ffb080'],[70,420,4.0,2.3,.3,0,.3,1.32,1.02],[.35,.55,.62],[.010,.0,.010],[1.05,1,.95]);FARB.burg??=FARB.null;LUT.burg??=LUT.null;HDR.burg=HDR.null??himmelU.hA.value;himL.burg=himL.null??Promise.resolve(HDR.burg);
 Object.assign(S_,{an:true,t:0,sagt:{},red:[],zx:0,zy:0,akk:0,schw:0,start:.4,halt_:null,pj:[],emoF:null,emoB:null,lob:0,dane:0,sprT:0,fertig:0});bauBuehne();lvG.visible=false;loch.visible=false;stZ='burg';stimmung(1,1);zustand='schl';document.body.classList.remove('kino');document.body.classList.add('schl');$('touch').hidden=true;$('auge').hidden=true;$('wach').hidden=true;$('sl').hidden=$('slW').hidden=false;lidZ=null;epiL=0;musikArt='finale';
 elke.visible=true;figuren.maiki.g.visible=true;Object.assign(ich,{x:X0-1.7,z:.2,y:.25,yaw:1.35,ri:1.35,sp:0,blickZ:null});ich.stopp(0);ich.steh='stehen';ich.nach=null;ich.mim={boese:.3};ich.k.rotation.set(0,0,0);
 const F=(k,x,z,w,o={})=>{const m=stelle(k,X0+x,z,w,o);m.y=.25;m.fest=1;m.blickZ={x:X0+14,y:3,z:0};return m};F('T',-2.9,-.9,1.4,{gr:.93});F('K',-3.7,.7,1.2);F('R',-4.7,-.4,1.35,{gr:1});F('Q',-5.6,.8,1.3,{gr:1});F('L',-6.3,-.7,1.4);F('U',-7.0,.5,1.35,{gr:1});F('J',-7.7,-.9,1.4).joint.visible=false;F('B',-8.3,.3,1.35);
 cam.cine=kamS;cam.neu=0;mausLos();burg(0)};
function aus(){if(!S_.an)return;S_.an=false;for(const k of koerper_)k.g.removeFromParent();koerper_=[];S_.halt_?.removeFromParent();if(S_.emoF){S_.emoF.b.g.visible=false;S_.emoF.b.k.rotation.set(0,0,0);S_.emoF.an=false}scene.remove(buehne);const V_=new Set(Object.values(TPL).flatMap(t=>t.children.map(c=>c.geometry)));buehne.traverse(o=>{if(o.isMesh&&!V_.has(o.geometry))o.geometry.dispose()});buehne=null;welt=null;document.body.classList.remove('schl');$('sl').hidden=$('slW').hidden=true;$('touch').hidden=!touch;satzT=0;$('sub').hidden=true;lvG.visible=true;ich.y=0;ich.blickZ=null;ich.mim={};cam.cine=null}
S_.aus=aus;
// Sieg über die letzte Burg: das große Auge geht aus, dann das Gruppenbild
function sieg(){S_.fertig=1;S_.red=[];satzT=0;$('sub').hidden=true;S_.ph='sieg';S_.phT=99;musikArt='';let i=0;const tl=()=>{if(!S_.an)return;stern(X0+22+rnd(-7,7),18+rnd(-7,7),-58,rnd(14,26),'#ffe0a0',.45);S.crash();kick.w=.16;for(let j=0;j<26;j++)teil(X0+22+rnd(-8,8),18+rnd(-7,7),-57,rnd(-12,12),rnd(-4,12),rnd(2,12),rnd(.8,1.8),['#ffb040','#ff5a2a','#fff0d0'][j%3],rnd(.6,1.8),5);if(++i<9)setTimeout(tl,230)};S.bruell(1);riese.userData.weg=1;tl();for(const k in NPC)if(NPC[k].da){NPC[k].spiele('winken',{d:1.6,fade:.1,loop:true});NPC[k].mim={laecheln:1}}ich.mim={laecheln:1};
 setTimeout(()=>{if(!S_.an)return;for(const k in NPC)NPC[k].stopp?.();const nah=t=>[X0-.2,1.95,2.5-t*.06,X0-2.2,1.62,-.2];$('sl').hidden=$('slW').hidden=true;Object.assign(ich,{x:X0-1.7,yaw:.35,ri:.35});NPC.T.yaw=.7;NPC.T.blickZ=ich;szene([{k:'v7',cam:nah},{k:'v8',cam:t=>[X0-1.25,1.95,1.5-t*.03,X0-1.7,1.86,.2],tu:()=>{ich.mim={laecheln:1,reden:.3};NPC.T.mim={laecheln:1}}},{t:1.2,cam:nah,tu:()=>S.sieg()}],()=>{zustand='warte';document.body.classList.add('kino');D.fin=0;blende(()=>{aus();foto()},'#fff',1500)},{})},3000)}
const sichtW=()=>{const hv=Math.tan(camera.fov*Math.PI/360)/(blick.zoom||1);return[hv*camera.aspect,hv]};
function kamS(){const[hw,hv]=sichtW(),hoch=innerWidth<innerHeight,BR=BURG[S_.n].b.reduce((m,b)=>Math.max(m,b[1]+b[3]/2),0),re=S_.fx+BR+1.2;let x0=hoch?-3.4:-5.2,x1=re,y=2.9,mn=hoch?11:8.6;
 if(S_.ph==='zeig'){if(S_.phT>.9){x0=S_.fx-2;y=2.7;mn=7.5}}else if(S_.ph==='flug'){const k=S_.pj.find(k=>!k.weg);const px=k?clamp(k.b.getPosition().x,0,re):S_.lx??S_.fx+2;if(k)S_.lx=px;const h=hoch?6.2:9;x0=px>S_.fx-3||S_.ft>1.6?S_.fx-2.6:px-h;x1=px>S_.fx-3||S_.ft>1.6?re:px+h;y=Math.max(2.9,k?k.b.getPosition().y*.62:0);mn=hoch?9.5:7.5}else if(S_.ph==='sieg'){x0=-4;x1=re+8;y=8;mn=21}
 const d=Math.max((x1-x0)/2/hw,mn/2/hv),cx=(x0+x1)/2;if(hoch&&S_.ph!=='sieg')y=Math.max(y,hv*d*.40);const z=[cx-d*.05,y+d*.10+(hoch&&S_.ph!=='sieg'?0:.2),d];const T_=[...z,cx,y];if(!S_.cx)S_.cx=T_;else{const k=1-Math.exp(-S_.dt*(S_.ph==='flug'?4.2:3.2));S_.cx=S_.cx.map((v,i)=>v+(T_[i]-v)*k)}const c=S_.cx;return[X0+c[0],c[1],c[2],X0+c[3],c[4],0]}
schleuderLicht=()=>{leuchte(X0-1,5.5,5,0xffe8d0,SZ?80:240,20);leuchte(X0+S_.fx+3,7,6.5,0xfff0dc,560,28);leuchte(X0+S_.fx+3,3,-5,0xff6a30,60,16)};
const _q=new T.Quaternion(),_u=new T.Vector3(0,1,0),_a=new T.Vector3(),_b=new T.Vector3(),_m=new T.Matrix4();
schleuderTick=function(dt){S_.t+=dt;S_.dt=dt;if(S_.start>0)S_.start-=dt;if(S_.schw>0)S_.schw-=dt;
 // Tasten und Stick ziehen das Gummi
 if(S_.ph==='ziel'&&!S_.zieht){const tx=(taste.ArrowRight||taste.KeyD?1:0)-(taste.ArrowLeft||taste.KeyA?1:0),ty=(taste.ArrowUp||taste.KeyW?1:0)-(taste.ArrowDown||taste.KeyS?1:0);if(tx||ty)zieh(S_.zx+tx*dt*1.8,S_.zy+ty*dt*1.8);if(Math.hypot(joy.x,joy.y)>.2){zieh(joy.x*ZUG,-joy.y*ZUG)}}
 // Physik in festen Schritten
 if(S_.ruhe>0)S_.ruhe-=dt;S_.akk=Math.min(.1,S_.akk+dt);while(S_.akk>=1/60){S_.akk-=1/60;for(const k of S_.pj){if(k.weg)continue;const v=k.b.getLinearVelocity();if(k.gerade>0){k.gerade-=1/60;k.b.applyForceToCenter(V(0,GRAV_*k.b.getMass()),true)}if(k.dreh&&k.traf===undefined&&Math.hypot(v.x,v.y)>2){const w=Math.atan2(v.y,v.x);k.b.setAngle(w);k.b.setAngularVelocity(0)}}
  welt.step(1/60,8,4);for(const[k,n]of S_.schad)schaden(k,n);S_.schad.length=0;for(const l of S_.laut){if(ac)knall(l*.7,l>.6?'holz':'');kick.w=Math.max(kick.w,l*.05)}S_.laut.length=0;
  for(const k of koerper_)if(k.saeu>0){k.saeu-=1/60;schaden(k,.9);if(rnd()<.3){const p=k.b.getPosition();teil(X0+p.x+rnd(-.5,.5),p.y+rnd(-.3,.4),.7,0,rnd(.4,1.4),0,.7,'#b8ff70',.16,-.4)}}
  for(const k of S_.pj)if(!k.weg&&k.traf!==undefined){const z=S_.t-k.traf;if(k.a==='glas'&&z>=0)saeure(k);if(k.a==='fass'&&z>.45)knallen(k,3.2,60,'#ff8a30')}
  for(const k of new Set(S_.tot))weg_(k);S_.tot.length=0}
 // Bilder folgen der Physik
 for(const k of koerper_){const p=k.b.getPosition(),w=k.b.getAngle();k.g.position.set(p.x,p.y,0);if(k.auf){if(S_.tip||k.traf!==undefined)k.auf=Math.max(0,k.auf-dt*9)}k.g.rotation.z=w+(k.auf||0);if(k.t==='a'){const z=S_.pj.find(q=>!q.weg)?.b.getPosition();k.a.userData.iris.position.x=z?clamp((z.x-p.x)*.12,-.9,.9):Math.sin(S_.t*.9+k.zu)*.7;const s=k.hp<k.max*.5?1+Math.sin(S_.t*22)*.03:1;k.a.scale.setScalar(k.r*s)}if(p.y<-3||p.x>S_.fx+34)S_.tot.push(k)}
 riese.userData.iris.position.x=Math.sin(S_.t*.4)*.5+(riese.userData.wackel>0?rnd(-.6,.6):0);riese.userData.wackel=Math.max(0,(riese.userData.wackel||0)-dt);if(riese.userData.weg){riese.scale.multiplyScalar(1-dt*.7);riese.rotation.z+=dt*2.2}
 // Geschoss in der Schleuder, Gummi, Flugbahn
 const po=pocket(),l=Math.hypot(S_.zx,S_.zy);if(S_.halt_){S_.halt_.visible=S_.ph==='ziel';S_.halt_.position.set(po[0],po[1],0);S_.halt_.rotation.z=(l>.3?Math.atan2(-S_.zy,-S_.zx):0)+(GESCH[S_.akt].auf||0)}
 if(S_.emoB&&S_.akt==='emo'){const b=S_.emoB,k=S_.pj.find(k=>k.a==='emo'&&!k.weg);b.g.visible=S_.ph==='ziel'||!!k;if(b.g.visible){const p=k?k.b.getPosition():{x:po[0],y:po[1]},w=k?k.b.getAngle():l>.3?Math.atan2(-S_.zy,-S_.zx)-1.2:0;b.sp=0;b.yaw=1.5708;b.x=X0+p.x+Math.sin(w)*.85;b.z=0;b.y=p.y-Math.cos(w)*.85;b.k.rotation.set(-w,0,0);b.anim(dt)}}
 const bx=S_.ph==='ziel'?po[0]-.3:PX-.05+(S_.schw>0?Math.sin(S_.schw*60)*S_.schw*1.6:0),by=S_.ph==='ziel'?po[1]:PY+.12;band.forEach((m,i)=>{const z=i?.49:-.49;_a.set(-.02,2.86,z);_b.set(bx,by,z*.35);const d=_b.sub(_a).length();m.position.copy(_a);m.quaternion.setFromUnitVectors(_u,_b.normalize());m.scale.set(1,Math.max(.05,d),1)});
 let n=0;if(S_.ph==='ziel'&&l>.5){const v=VMAX*l/ZUG,vx=-S_.zx/l*v,vy=-S_.zy/l*v;for(let i=1;i<=22;i++){const t=i*.075,y=po[1]+vy*t-GRAV_*t*t/2;if(y<.1)break;const s=1.25-i*.035;punkte_.setMatrixAt(n++,_m.makeScale(s,s,s).setPosition(po[0]+vx*t,y,0))}}punkte_.count=n;punkte_.instanceMatrix.needsUpdate=true;
 // Phasen
 if(S_.ph==='zeig'){if((S_.phT-=dt)<=0){laden(rest()[0].a);if(S_.n===0)hinw(touch?'Irgendwo ziehen und loslassen':'Maus ziehen und loslassen. Oder Pfeile und Leertaste',6)}}
 else if(S_.ph==='flug'){S_.ft+=dt;const L=S_.pj.filter(k=>!k.weg);let still=true;for(const k of L){const v=k.b.getLinearVelocity(),p=k.b.getPosition();if(Math.hypot(v.x,v.y)>.5&&p.x<S_.fx+20&&p.x>-14)still=false;if(!k.traf&&rnd()<dt*50)teil(X0+p.x,p.y,0,0,0,0,.45,k.a==='finger'?'#ffd080':k.a==='glas'?'#b8ff70':'#e8dcd0',.18,0)}
  if(still)S_.stT=(S_.stT||0)+dt;else S_.stT=0;if(S_.stT>.9&&S_.ft>1||S_.ft>7.5){for(const k of L){const p=k.b.getPosition();puffS(X0+p.x,p.y,'#e8e0d8');weg_(k,0)}S_.stT=0;if(S_.augen>0){const tr=S_.vorA>S_.augen;S_.dane=tr?0:S_.dane+1;if(tr){if(S_.t-(S_.lT||-99)>14){S_.lT=S_.t;reden('sl5')}}else reden(['sl3','sl6'][S_.dane%2]);const r=rest();if(!r.length){S_.nach++;S_.mun=BURG[S_.n].m.map(a=>({a}));for(const k of koerper_)if(k.t==='a')k.hp*=.55;gross('Nachschub!',1.4);if(S_.nach===1)reden('sl2')}laden(rest()[0].a)}}}
 if(S_.augen<=0&&S_.ph!=='fertig'&&S_.ph!=='sieg'&&!S_.fertig){S_.ph='fertig';S_.phT=2.4;S_.zx=S_.zy=0;S_.halt_?.removeFromParent();S_.halt_=null;const gut=S_.schuss<=BURG[S_.n].m.length?S_.schuss<=2?3:2:1,bo=gut*20;D.ects+=bo;leiste();S.sieg();if(S_.n<2)gross(['','Geschafft!','Stark!','Perfekt!'][gut],2);for(const k in NPC)if(NPC[k].da)NPC[k].spiele('winken',{d:1.5,fade:.1});if(S_.n===2)sieg()}
 if(S_.ph==='fertig'&&(S_.phT-=dt)<=0){S_.ph='warte';const n=S_.n+1;blende(()=>{if(S_.an)burg(n)})}
 if(S_.anz){S_.anz=0;leiste()}
 if(satzT<=0&&S_.red.length)sag(S_.red.shift());
 if(rnd()<dt*30)for(const x of[-9.4,8,29])teil(X0+x+rnd(-.3,.3),1.6,-7+rnd(-.3,.3),rnd(-.1,.1),rnd(1.2,2.4),0,rnd(.5,.9),rnd()<.5?'#ff7a20':'#ffc040',rnd(.3,.55),-1);
 // Leute
 ich.x=lerp(ich.x,X0-1.7+(S_.ph==='ziel'?S_.zx*.45:0),Math.min(1,dt*10));ich.sp=0;ich.blickZ={x:X0+14,y:3+(S_.ph==='ziel'?-S_.zy:0),z:0};ich.anim(dt);npcTick(dt);if(hT>0&&(hT-=dt)<=0)$('slH').hidden=true};
S_.burg=burg;S_.sieg=()=>{for(const k of[...koerper_])if(k.t==='a')weg_(k)};
S_.test={BURG,GESCH,K:()=>koerper_,zieh,schiess,extra,laden,rest};
})();
