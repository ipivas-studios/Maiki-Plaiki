/* Das Maisfeld: Maiki rennt mit nur einem Schuh vor den Illuminaten weg. Drei Spuren, springen, ducken, Leistungspunkte einsammeln.
   Zwei Strecken: vor und nach dem Glas mit der Spucke. Danach kann er doppelt springen */
var RN={an:false};var rennStart,rennTick,rennTaste,rennAus,rennLicht;
(()=>{
const R_=RN,X0=500,SP=2.15,GR_=27,SPRUNG=9.6,LG={1:600,2:690},SEG=24,NS=6;
const xs=s=>X0-s*SP; // Spur -1 links, 0 Mitte, 1 rechts (Blick nach +z)
/* ---------- Dinge auf der Strecke ---------- */
const TPL={};const vorl=(n,f)=>{if(!TPL[n]){const g=new T.Group(),B=new Bau();f(B);B.fertig(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=true}});TPL[n]=g}return TPL[n].clone()};
const stroh=()=>flecken('#ffd98a','#c89a4c');
const BAU_={
 ballen:()=>vorl('ballen',B=>{B.add('stoff',cyl(.5,.5,1.75,22),mat4(0,.5,0,0,0,1.5708),stroh());for(const e of[-.5,0,.5])B.add('stoff',new T.TorusGeometry(.505,.014,6,26),mat4(e,.5,0,0,1.5708),'#f0e4c8')}),
 stapel:()=>vorl('stapel',B=>{for(let y=0;y<4;y++)for(const e of y%2?[0]:[-.45,.45])B.add('stoff',rbox(y%2?1.75:.86,.55,1.0,.05,1),mat4(e,.28+y*.56,(y%2)*.06,0,(y*1.3%.12)-.05),stroh());for(let y=0;y<4;y++)B.add('stoff',box(1.8,.03,1.03),mat4(0,.28+y*.56,(y%2)*.06),'#e8dcc0')}),
 balken:()=>vorl('balken',B=>{for(const s of[-1,1])B.add('holz',cyl(.10,.12,2.3,9),mat4(s*.98,1.15,0),'#7a5840');B.add('holz',box(2.15,.34,.16),mat4(0,1.42,0),'#b8794a');B.add('holz',box(2.15,.2,.12),mat4(0,1.86,0),'#9a6640');for(let i=0;i<4;i++)B.add('lack',box(.26,.35,.17),mat4(-.78+i*.52,1.42,0,0,0,.35),i%2?'#f4ecd8':'#d83a2a')}),
 scheuche:()=>vorl('scheuche',B=>{B.add('holz',cyl(.05,.06,2.2,8),mat4(0,1.1,0),'#5a4030');B.add('holz',cyl(.035,.035,1.7,8),mat4(0,1.5,0,0,0,1.5708),'#5a4030');B.add('stoff',cyl(.24,.38,.9,10),mat4(0,1.2,0),'#6a3a4a');for(const s of[-1,1]){B.add('stoff',cyl(.11,.13,.55,9),mat4(s*.5,1.5,0,0,0,1.5708),'#6a3a4a');for(let i=0;i<4;i++)B.add('stoff',cyl(.008,.012,.3,4),mat4(s*.86,1.46+i*.03,(i-1.5)*.03,0,0,1.5708+s*(i-1.5)*.2),'#e8c878')}B.add('stoff',ball(.23,16,12),mat4(0,1.95,0),'#d8b880');B.add('stoff',new T.ConeGeometry(.24,.34,16),mat4(0,2.24,0,.1),'#4a3020');B.add('stoff',cyl(.38,.38,.03,20),mat4(0,2.09,0,.1),'#4a3020');for(const s of[-1,1])B.add('licht',ball(.035,8,6),mat4(s*.085,1.98,-.205),hell(.8,4,1.6));B.add('licht',new T.TorusGeometry(.13,.012,4,3),mat4(0,1.25,-.36,.12,0,.5236),hell(.6,3.2,1.3))}),
 stoppel:()=>vorl('stoppel',B=>{B.add('stoff',PLN(1.95,1.7),mat4(0,.02,0),'#b88a44');for(let i=0;i<64;i++){const x=-.88+(i%8)*.25+Math.sin(i*7)*.05,z=-.74+(i>>3)*.21+Math.cos(i*5)*.05,h=.16+.1*Math.abs(Math.sin(i*3));B.add('stoff',cyl(.012,.026,h,5),mat4(x,h/2,z,Math.sin(i)*.2,0,Math.cos(i*2)*.2),i%3?'#ffe08a':'#f0c060')}}),
 trecker:()=>vorl('trecker',B=>{const r='#b8322a';B.add('lack',rbox(.86,.72,1.7,.1,2),mat4(0,1.12,-.95),r);B.add('metall',box(.7,.5,.05),mat4(0,1.12,-1.82),'#2a2c32');B.add('lack',rbox(1.2,.2,1.4,.06,1),mat4(0,.86,.55),r);B.add('lack',box(1.1,1.05,.06),mat4(0,1.85,-.1),'#2a3a4a');for(const s of[-1,1]){B.add('lack',box(.07,1.25,.07),mat4(s*.55,1.85,-.1),r);B.add('lack',box(.07,1.25,.07),mat4(s*.55,1.85,1.1),r);B.add('gummi',cyl(.68,.68,.42,24),mat4(s*.80,.68,.75,0,0,1.5708),'#17171a');B.add('lack',cyl(.34,.34,.44,16),mat4(s*.81,.68,.75,0,0,1.5708),'#e8b030');B.add('gummi',cyl(.4,.4,.28,20),mat4(s*.62,.4,-1.3,0,0,1.5708),'#17171a');B.add('lack',cyl(.2,.2,.3,14),mat4(s*.62,.4,-1.3,0,0,1.5708),'#e8b030');B.add('licht',ball(.13,12,8),mat4(s*.28,1.22,-1.84),hell(6,5,2.8));B.add('licht',ball(.09,10,8),mat4(s*.45,2.56,-.1),hell(6,2.6,.3))}B.add('lack',rbox(1.34,.1,1.5,.04,1),mat4(0,2.5,.5),r);B.add('metall',cyl(.05,.05,.9,8),mat4(.28,1.85,-1.2),'#3a3c42')}),
 wagen:()=>vorl('wagen',B=>{ // Heuwagen mit Rampe: 3 m Rampe, 9 m Fläche
  B.add('holz',box(1.95,.1,3.3),mat4(0,.70,-4.5,-.445),'#c08a5a');for(let i=0;i<6;i++)B.add('holz',box(1.95,.05,.08),mat4(0,.26+i*.23,-5.55+i*.48,-.445),'#8a5c3a');B.add('holz',box(2.0,.16,9),mat4(0,1.36,1.5),'#a8744a');for(let i=0;i<15;i++)B.add('holz',box(1.96,.03,.52),mat4(0,1.455,-2.7+i*.6),i%2?'#c8925e':'#b88452');for(const s of[-1,1]){B.add('lack',box(.06,.3,9),mat4(s*.99,1.28,1.5),'#b03a30');for(const e of[-1.6,.2,3.8,5.2]){B.add('gummi',cyl(.5,.5,.24,20),mat4(s*.80,.5,e,0,0,1.5708),'#18181a');B.add('lack',cyl(.24,.24,.26,14),mat4(s*.81,.5,e,0,0,1.5708),'#d8a830')}}B.add('holz',box(1.5,.7,8.4),mat4(0,.95,1.6),'#5a3e2c')})
};
const PLN=(w,d)=>new T.PlaneGeometry(w,d).rotateX(-1.5708);
const muenzG=(()=>{let g;return()=>g??=T.mergeGeometries([new T.CylinderGeometry(.27,.27,.07,20).rotateX(1.5708).toNonIndexed(),new T.TorusGeometry(.27,.035,6,20).toNonIndexed(),new T.OctahedronGeometry(.13,0).scale(1,1.3,.55)].map(q=>{for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);q.clearGroups?.();return q}))})();
const muenzM=new T.MeshStandardMaterial({color:0xffc83a,emissive:0xff9a10,emissiveIntensity:.85,metalness:.6,roughness:.3});
/* ---------- Kulisse der Strecke ---------- */
let buehne=null,segs=[],mz=null,tor=null;
function bauen(L){buehne=new T.Group();segs=[];const B=new Bau();B.stelle(X0,L/2+20);B.add('erde',new T.PlaneGeometry(7.6,L+130,6,Math.ceil((L+130)/3)).rotateX(-1.5708),null,flecken('#a08468','#6a5244'));B.stelle(X0,L/2+20,0,0,-.03);for(const s of[-1,1])B.add('erde',PLN(34,L+130),mat4(s*20.6,0,0),'#5a4a34');
 for(const s of[-1,0,1])for(const e of[-.42,.42]){B.stelle(xs(s)+e,L/2+20);B.add('erde',PLN(.26,L+130),mat4(0,.008,0),'#4e3c32')}B.fertig(buehne);buehne.children.forEach(o=>{o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false});
 // Mais links und rechts: Abschnitte, die immer wieder nach vorne wandern
 const n=[62,110,170,240][QI]||62;for(let i=0;i<NS;i++){const g=new T.Group();for(const s of[-1,1]){const o=new T.InstancedMesh(maisG,maisM,n);for(let k=0;k<n;k++){const t=rnd();o.setMatrixAt(k,mat4(s*(4.35+t*t*6.5),-.04,rnd(SEG),rnd(-.08,.08),rnd(6.28),rnd(-.08,.08),1.12,rnd(.95,1.4),1.12))}o.computeBoundingSphere();o.receiveShadow=true;o.castShadow=QI>1;g.add(o)}
  const D_=new Bau();for(const s of[-1,1]){D_.stelle(s*3.95,s>0?6:18);D_.add('holz',cyl(.05,.07,1.7,7),mat4(0,.85,0,0,0,s*.05),'#6a4c38');D_.add('metall',cyl(.10,.13,.24,8),mat4(-s*.02,1.72,0),'#3a3438');D_.add('licht',ball(.085,10,8),mat4(-s*.02,1.72,-.06),hell(5,2.6,.7))}D_.fertig(g);g.position.set(X0,0,(i-1)*SEG);g.userData.i=i-1;buehne.add(g);segs.push(g)}
 // Höfe, Silos und Windräder hinter dem Mais
 const hof=k=>vorl('hof'+k,B=>{if(k===0){B.add('holz',box(10,6,8),mat4(0,3,0),'#a03a30');B.add('holz',new T.CylinderGeometry(5.9,5.9,9,3).rotateX(1.5708).rotateZ(3.1416).scale(1,.62,1),mat4(0,7.6,0),'#5a3a38');for(const s of[-1,1])B.add('licht',box(1.2,1.2,.08),mat4(s*2.4,4.4,-4.03),hell(3,1.7,.5));B.add('metall',cyl(1.6,1.6,10,20),mat4(8,5,0),'#a0a8b4');B.add('metall',ball(1.6,18,10),mat4(8,10,0,0,0,0,1,.6,1),'#8a929e')}else{for(const a of[0,1,2,3])B.add('metall',rohr([[Math.cos(a*1.57+.78)*1.6,0,Math.sin(a*1.57+.78)*1.6,.08],[0,11,0,.06]],6),null,'#8a8a96');for(let i=0;i<10;i++){const a=i*.628;B.add('metall',box(.5,1.9,.05),mat4(Math.sin(a)*1.5,11+Math.cos(a)*1.5,-.3,0,.35,-a),i%2?'#c04a3a':'#d8d8dc')}}});
 for(let i=0,z=40;z<L+60;i++,z+=62){const g=hof(i%3===1?1:0),s=i%2?-1:1;g.position.set(X0+s*(i%3===1?15:23),-.2,z);g.rotation.y=s*.5;buehne.add(g)}
 // Ziel: leuchtendes Dreieck über dem Weg
 {const g=new T.Group(),b=new Bau();for(let i=0;i<3;i++){const a=i*2.0944+1.5708,c=a+2.0944;b.add('licht',rohr([[Math.cos(a)*5,3.2+Math.sin(a)*5,0,.12],[Math.cos(c)*5,3.2+Math.sin(c)*5,0,.12]],8),null,hell(.8,4.2,1.8))}b.fertig(g);g.position.set(X0,0,L);buehne.add(g);tor=g}
 mz=new T.InstancedMesh(muenzG(),muenzM,60);mz.frustumCulled=false;mz.castShadow=false;buehne.add(mz);scene.add(buehne)}
function abbau(){if(!buehne)return;scene.remove(buehne);for(const c of buehne.children)if(!Object.values(TPL).some(t=>t.children[0]?.geometry===c.children?.[0]?.geometry))c.traverse(o=>{if(o.isMesh&&o.geometry!==maisG&&o!==mz)o.geometry.dispose()});mz.dispose();for(const s of segs)s.children.forEach(o=>o.dispose?.());buehne=null;segs=[];mz=null}
/* ---------- Strecke auslosen: es gibt immer einen Weg ---------- */
const HART_={ballen:{h:.95,l:.9},stapel:{h:2.3,l:1},balken:{u:1.22,l:.3},scheuche:{h:2.3,l:.5},stoppel:{h:.22,l:1.5},trecker:{h:2.6,l:3.4,v:-6.5},wagen:{h:1.47,l:12}};
function hin(t,s,z){R_.o.push({t,s,x:xs(s),z,...HART_[t],g:null,hit:0})}
const muenze=(s,z,y=.75)=>R_.c.push({x:xs(s),z,y,da:1});
const reihe=(s,z,n=6,y=.75)=>{for(let i=0;i<n;i++)muenze(s,z+i*1.7,y)};
const bogen=(s,z)=>{for(let i=-2;i<3;i++)muenze(s,z+i*1.5,.9+1.35*Math.cos(i*.62))};
function strecke(nr,L){R_.o=[];R_.c=[];R_.e=[];const mi=()=>[-1,0,1].sort(()=>rnd()-.5);let z=44;const alle=(t,q)=>{for(const s of[-1,0,1])hin(t,s,q)};
 if(nr===1){hin('stapel',0,60);reihe(-1,50,8);alle('ballen',94);bogen(0,94);alle('balken',128);reihe(0,122,8,.5);alle('stoppel',162);bogen(1,162);z=186}else{hin('trecker',0,70);reihe(1,46,8);z=74}
 let letzt=-1;const M=nr===1?['a','b','c','d','e','f','a','b','g']:['a','b','c','d','e','f','g','h','g','h','b'];
 while(z<L-40){const p=z/L,[a,b,c]=mi();let k;do k=M[rnd(M.length)|0];while(k===letzt);letzt=k;const ab=lerp(23,nr===1?19:17.5,p);
  if(k==='a'){hin(rnd()<.5?'stapel':'scheuche',a,z);hin(rnd()<.5?'stapel':'scheuche',b,z);reihe(c,z-5,7)}
  if(k==='b'){alle('ballen',z);bogen(a,z)}
  if(k==='c'){alle('balken',z);reihe(a,z-4,6,.5)}
  if(k==='d'){for(const s of[-1,0,1])hin('stoppel',s,z);bogen(b,z)}
  if(k==='e'){hin('stapel',a,z);hin('ballen',b,z);hin('balken',c,z);bogen(b,z)}
  if(k==='f'){hin('wagen',a,z+6);reihe(a,z+4,6,2.2);hin(rnd()<.5?'stapel':'scheuche',b,z+3);reihe(c,z-2,4);hin('ballen',c,z+11);z+=12}
  if(k==='g'){hin('trecker',a,z+12);hin('stoppel',b,z);reihe(c,z-3,6)}
  if(k==='h'){hin('trecker',a,z+10);hin('trecker',b,z+22);reihe(c,z-4,9);z+=8}
  z+=ab}
 // Extras: Mate macht wach, der Magnet zieht alles an, dazu die versteckten Goldstücke
 const ex=(art,p,id)=>{const q=p*L;let s=[-1,0,1].find(s=>!R_.o.some(o=>o.s===s&&Math.abs(o.z-q)<o.l/2+3))??0,y=R_.o.some(o=>o.s===s&&Math.abs(o.z-q)<o.l/2+3)?2.6:.9;R_.e.push({art,x:xs(s),z:q,y,id,g:null})};
 ex('mate',.33);ex('mate',.62);ex('mate',.86);ex('magnet',nr===1?.5:.22);if(nr===2)ex('magnet',.7);
 for(const[id,p]of nr===1?[['k3x',.42],['k3y',.74]]:[['k3z',.55]])if(!D.plek.includes(id))ex('gold',p,id);
 R_.o.sort((a,b)=>a.z-b.z);R_.nC=R_.c.length}
const exG=art=>{if(art==='mate')return vorl('mate',B=>{B.add('lack',cyl(.13,.13,.42,18),mat4(0,0,0),'#9a5a1a');B.add('lack',cyl(.05,.125,.24,16),mat4(0,.33,0),'#9a5a1a');B.add('lack',cyl(.055,.055,.05,14),mat4(0,.47,0),'#e8c030');B.add('stoff',cyl(.134,.134,.2,18),mat4(0,0,0),'#f4d848');B.add('licht',new T.TorusGeometry(.36,.018,6,32),null,hell(4,2.8,.6))});if(art==='gold'){const h=PLEK.length;plek('x',0,0);const p=PLEK.splice(h,1)[0];lvG.remove(p.o);p.o.scale.setScalar(1.5);return p.o}return vorl('magnet',B=>{B.add('lack',new T.TorusGeometry(.24,.085,10,20,3.1416),mat4(0,.05,0),'#8a50e0');for(const s of[-1,1]){B.add('lack',cyl(.085,.085,.2,12),mat4(s*.24,-.04,0),'#8a50e0');B.add('licht',cyl(.088,.088,.11,12),mat4(s*.24,-.18,0),hell(3.4,2.4,5))}})};
/* ---------- Anfang, Ende ---------- */
const JAG=[];
function holJ(){const L=[];for(let i=0;i<3;i++){const f=hole('stu');f.an=true;L.push(f)}for(const f of L)f.an=false;JAG.length=0;JAG.push(...L);JAG.forEach((f,i)=>{const b=f.b;b.un.loes.value=0;b.g.visible=true;b.k.rotation.set(0,0,0);b.k.position.set(0,0,0);b.stopp(0);b.stufe(0);b.y=0;b.steh='stehen';f.off=[[-1.5,0],[1.5,.5],[0,1.4]][i]})}
rennStart=function(nr){const L=LG[nr];rennAus();R_.id=(R_.id||0)+1;raeum();alleWeg();Object.assign(R_,{an:true,nr,L,z:0,s:0,sv:0,lx:0,y:0,vy:0,rut:0,luft:0,nah:4,iv:0,hits:0,n:0,mag:0,w:100,t:0,ph:'auf',phT:2.1,cp:0,mild:0,sp:[],pf:'',pfT:0,kI:0,naT:0,bremse:0,erw:0,gI:0});
 strecke(nr,L);bauen(L);holJ();lvG.visible=false;zustand='renn';document.body.classList.add('renn');$('touch').hidden=true;$('auge').hidden=true;$('wach').hidden=true;$('rn').hidden=false;$('rnW').hidden=false;musikArt=nr===1?'kampf1':'kampf2';elke.visible=true;ich.g.visible=true;ich.mim={staunen:.5};ich.stopp(0);P.akt='';P.lp=lpM();ich.steh='stehen';ich.k.rotation.set(0,0,0);ich.blickZ=null;P.wut=0;P.ziel=null;for(const k in taste)taste[k]=0;stellen();cam.neu=0;cam.cine=kamR;
 gross(nr===1?'Lauf!':'Weiter!',1.7);R_.sp=nr===1?['m5']:['lf8'];hinweisR(touch?'Wischen: links, rechts, hoch zum Springen, runter zum Ducken':'Pfeile oder WASD: Spur wechseln, springen, ducken',6);mausLos()};
const KPOS={1:[[46,'lf1'],[88,'lf2'],[122,'lf3'],[156,'lf4'],[245,'lf6','lf7'],[360,'h14'],[460,'h12'],[555,'lf9']],2:[[52,'lf5'],[125,'lf10'],[250,'lf6'],[370,'h15','h21'],[480,'h19'],[610,'lf9']]};
function stellen(){Object.assign(ich,{x:X0-R_.lx,z:R_.z,y:R_.y,yaw:0,ri:0})}
rennAus=function(){if(!R_.an)return;R_.an=false;for(const f of JAG){f.b.g.visible=false;f.an=false}JAG.length=0;for(const o of[...R_.o,...R_.e])o.g?.removeFromParent();R_.o=[];R_.e=[];R_.c=[];abbau();npcWeg('K');lvG.visible=true;document.body.classList.remove('renn');$('touch').hidden=!touch;$('rn').hidden=true;$('rnW').hidden=true;lidZ=null;cam.cine=null;cam.neu=0;ich.stopp(0);ich.y=0;ich.mim={};satzT=0;$('sub').hidden=true;zustand='spiel'};
function ziel(){R_.ph='ziel';R_.phT=2.2;const q=R_.nC?R_.n/R_.nC:1,n=clamp(5-Math.min(3,R_.hits)-(q<.3?1:0),1,5),bo=30+n*12;D.noten.push(n);D.ects+=bo;gross('Note '+NOTEN[n][0],2.2);meld(NOTEN[n][1]+', +'+bo+' Leistungspunkte');S.sieg();R_.nah=0;const id=R_.id;
 setTimeout(()=>{if(!R_.an||R_.id!==id)return;blende(()=>{if(!R_.an||R_.id!==id)return;const nr=R_.nr;rennAus();D.k++;sichern();muedeNeu();platz();klengDa();musikArt='ruhe';himHol(LV.zeit);if(nr===1)zeig('Da vorne am Feuer sitzt Klengbert',4)})},1700)}
/* ---------- Treffer ---------- */
function stolper(o){if(R_.iv>0||R_.ph!=='lauf')return;R_.hits++;R_.iv=1.5;S.aua();if(ac)knall(.7,'holz');ruck(Math.PI,.8);$('rot').style.opacity=.7;ich.un.blitz=.05;for(let i=0;i<20;i++)teil(ich.x+rnd(-.4,.4),rnd(.2,1.4),ich.z+.5,rnd(-3,3),rnd(1,5),rnd(0,5),rnd(.4,.9),o?.t==='stapel'||o?.t==='ballen'||o?.t==='stoppel'?(i%2?'#e8c878':'#c8a050'):(i%2?'#a87850':'#c8b8a0'),rnd(.08,.2),6);
 if(o?.t==='stoppel'&&!R_.fuss){R_.fuss=1;R_.sp.unshift('lf11')}
 if(R_.nah>0){R_.ph='erw';R_.phT=1.7;ich.spiele('fallen',{d:1,halt:true,fade:.06});gross('Erwischt!',1.7);S.tod();D.tode++;R_.erw++;return}
 R_.nah=Math.max(3.5,7.5-R_.erw*1.5);R_.bremse=.55;ich.spiele('stolpern',{d:.5,bis:.6,fade:.04});if(!R_.naT++)hinweisR('Vorsicht! Noch ein Treffer und sie haben dich',3)}
function nochmal(){const z=R_.z>R_.L*.66?R_.L*.62:R_.z>R_.L*.36?R_.L*.33:0,id=R_.id;blende(()=>{if(!R_.an||R_.id!==id)return;Object.assign(R_,{z,s:0,lx:0,y:0,vy:0,rut:0,ph:'lauf',nah:0,iv:2,w:Math.max(R_.w,80),bremse:0,mag:0,pf:''});for(const o of R_.o){o.hit=0;if(o.v)o.z=o.z0??o.z;if(o.g){o.g.removeFromParent();o.g=null}}R_.o=R_.o.filter(o=>o.z+o.l/2<z-4||o.z-o.l/2>z+26);ich.stopp(0);cam.neu=0;gross('Weiter!',1)})}
/* ---------- Eingabe ---------- */
function tun(w){if(R_.ph!=='lauf'||offen())return;if(w==='l'||w==='r'){const n=clamp(R_.s+(w==='r'?1:-1),-1,1);if(n!==R_.s){R_.sv=R_.s;R_.s=n;S.schwung()}return}
 if(w==='h'){const g=grund();if(R_.y<=g+.05||R_.vy<=0&&R_.y<g+.3){R_.vy=SPRUNG;R_.y=Math.max(R_.y,g+.02);R_.rut=0;R_.luft=1;ich.stopp(.05);S.rolle()}else if(R_.nr===2&&R_.luft===1){R_.luft=2;R_.vy=SPRUNG*.95;S.pling();ich.spiele('rolle',{d:.45,von:.1,bis:.9,fade:.05});for(let i=0;i<16;i++)teil(ich.x,ich.y+.2,ich.z,rnd(-2,2),rnd(-1,1),rnd(-2,2)+8,.5,i%2?'#b8ff60':'#a080ff',.16,0)}else{R_.pf='h';R_.pfT=.16}return}
 if(w==='d'){if(R_.y>grund()+.1){R_.vy=-15;R_.pf='d';R_.pfT=.3}else rutsch()}}
function rutsch(){R_.rut=.72;ich.spiele('rolle',{d:.72,von:.08,bis:.95,fade:.04});S.rolle();for(let i=0;i<8;i++)teil(ich.x+rnd(-.3,.3),.1,ich.z,rnd(-1,1),rnd(.5,1.6),rnd(3,8),.5,'#a08870',.22,1)}
RN.tu=w=>tun({sprung:'h',leicht:'h',dash:'d',schwer:'d'}[w]);
rennTaste=function(e){const w={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'h',KeyW:'h',Space:'h',ArrowDown:'d',KeyS:'d',ShiftLeft:'d'}[e.code];if(!w)return false;e.preventDefault();tun(w);return true};
{const rn=document.createElement('div');rn.id='rn';rn.hidden=true;rn.innerHTML='<div id="rnB"><i></i></div><div id="rnN"><b>0</b><small>LP</small></div><div id="rnX"></div><p id="rnH" hidden></p><button id="rnP" aria-label="Pause">II</button>';const w=document.createElement('div');w.id='rnW';w.hidden=true;$('hud').before(w);$('hud').after(rn);$('rnP').onclick=()=>zustand==='renn'&&!offen()&&menuZeig('pause');let id=null,x=0,y=0;
 w.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;x=e.clientX;y=e.clientY});addEventListener('pointermove',e=>{if(!R_.an||e.pointerId!==id)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;id=null;tun(Math.abs(dx)>Math.abs(dy)?dx>0?'r':'l':dy>0?'d':'h')});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>id=null)}
let hT=0;function hinweisR(t,s){const e=$('rnH');e.textContent=t;e.hidden=false;hT=s}
/* ---------- Ein Bild ---------- */
// Höhe des Bodens unter Maiki: Heuwagen haben eine Rampe
const hoehe=(o,z)=>{const q=z-(o.z-o.l/2);return q<0||q>o.l?0:Math.min(1.47,q/3*1.47)};
function grund(){let h=0;for(const o of R_.o)if(o.t==='wagen'&&Math.abs(X0-R_.lx-o.x)<1.25){const k=hoehe(o,R_.z);if(k>h&&R_.y>=k-.55)h=k}return h}
const kamR=()=>{const p=innerWidth<innerHeight,x=X0-R_.lx,y=R_.y;if(R_.ph==='auf'){const k=smooth(1.1,.1,R_.phT);return[lerp(X0+1.5,x*.8+X0*.2,k),lerp(1.35,3.2,k),lerp(R_.z+5.2,R_.z-5,k),X0-R_.lx*.7,1.25,lerp(R_.z-1,R_.z+7,k)]}if(R_.ph==='erw')return[x+1.6,2.2,R_.z-4.2,x,.7,R_.z+.2];const h=(p?4.2:3.15)+y*.55,d=p?6.4:5.1;return[X0-R_.lx*.8,h,R_.z-d,X0-R_.lx*.72,(p?1.0:1.25)+y*.6,R_.z+(p?7:6.5)]};
rennLicht=()=>{leuchte(ich.x+.4,3.1,R_.z-1.6,0xf0e8ff,26,13);leuchte(X0,3.6,R_.z+10,0xffdca8,64,19);const t=R_.o.find(o=>o.t==='trecker'&&o.g&&o.z>R_.z-2);if(t)leuchte(t.x,1.4,t.z-3.4,0xfff0c0,60,14);else if(R_.mag>0)leuchte(ich.x,1.2,ich.z,0xa060ff,30,7);if(R_.L-R_.z<70)leuchte(X0,4,R_.L-2,0x60ffb0,80,22)};
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(1,1,1);
rennTick=function(dt){R_.t+=dt;{const j=Math.abs(joy.x)>.55?Math.sign(joy.x):0,k=joy.y>.7?1:0;if(j&&j!==R_.jx)tun(j>0?'r':'l');if(k&&!R_.jy)tun('d');R_.jx=j;R_.jy=k}const p=R_.z/R_.L;let v=lerp(10.2,R_.nr===1?13.6:15.2,Math.min(1,p*1.1))*(1-.06*Math.min(3,R_.erw));
 if(R_.bremse>0){R_.bremse-=dt;v*=.55}if(R_.ph==='erw')v=Math.max(0,(R_.phT-1.1)*8);
 if(R_.ph==='auf'){v=8.5;if((R_.phT-=dt)<=0)R_.ph='lauf'}else if(R_.ph==='erw'&&(R_.phT-=dt)<0){R_.ph='warte';nochmal()}
 if(R_.ph==='warte')v=0;const zv=R_.z;R_.z+=v*dt;R_.v=v;if(R_.iv>0)R_.iv-=dt;if(R_.nah>0&&R_.ph!=='auf')R_.nah-=dt;
 const zl=R_.s*SP,dl=zl-R_.lx;R_.lx+=Math.sign(dl)*Math.min(Math.abs(dl),dt*13.5);
 // Höhe
 const g=grund();if(R_.y>g||R_.vy>0){R_.vy-=GR_*dt;R_.y+=R_.vy*dt;if(R_.y<=g&&R_.vy<=0){R_.y=g;R_.vy=0;R_.luft=0;S.tapp();for(let i=0;i<5;i++)teil(ich.x,g+.05,ich.z,rnd(-1.4,1.4),.6,rnd(2,5),.35,'#a08870',.14,1);if(R_.pf&&R_.pfT>0){const w=R_.pf;R_.pf='';tun(w)}}}else{R_.y=g;R_.vy=0}
 if(R_.pfT>0)R_.pfT-=dt;else R_.pf='';if(R_.rut>0)R_.rut-=dt;
 // Müde werden: ohne Mate fallen die Augen zu
 if(R_.ph==='lauf')R_.w=Math.max(0,R_.w-dt*2.6);lidZ=Math.max(0,(48-R_.w)/48)*.17*(1+.3*Math.sin(U.uT.value*1.7));MU.lid+=(lidZ-MU.lid)*Math.min(1,dt*9);{const h=(MU.lid*100).toFixed(1)+'vh';if(MU.lh!==h){MU.lh=h;$('lidO').style.height=$('lidU').style.height=h}}
 // Hindernisse
 const px=X0-R_.lx;for(const o of R_.o){if(o.v&&o.z-R_.z<62&&o.z>R_.z-12&&R_.ph!=='warte'){o.z0??=o.z;o.z+=o.v*dt}const d=o.z-R_.z,s=d<92&&d>-14-o.l;if(s&&!o.g){o.g=BAU_[o.t]();o.g.position.set(o.x,0,o.z);buehne.add(o.g)}else if(!s&&o.g){o.g.removeFromParent();o.g=null}if(!o.g)continue;if(o.v){o.g.position.z=o.z;o.g.position.y=Math.abs(Math.sin(R_.t*16))*.02}
  if(o.hit||R_.ph!=='lauf'||Math.abs(px-o.x)>1.28)continue;const lz=Math.abs(d)-o.l/2;if(lz>.32)continue;
  if(o.t==='wagen'){if(R_.y<hoehe(o,R_.z)-.55){o.hit=1;setTimeout(()=>o.hit=0,500);R_.s=R_.sv;stolper(o)}continue}
  const zu=o.t==='balken'?!(R_.rut>0)&&R_.y<1.75:R_.y<o.h-.14;if(zu){if(R_.iv<=0)o.hit=1;stolper(o)}}
 // Leistungspunkte
 let n=0;const dreh_=U.uT.value*4;if(R_.mag>0){R_.mag-=dt;if(rnd()<dt*30){const a=rnd(6.28);teil(ich.x+Math.cos(a)*1.2,ich.y+.9+Math.sin(a)*1.2,ich.z,-Math.cos(a)*3,-Math.sin(a)*3,v,.35,'#b080ff',.14,0)}}
 for(const c of R_.c){if(!c.da)continue;const d=c.z-R_.z;if(d<-3||d>70)continue;const dx=px-c.x,dy=R_.y+.8-c.y;if(R_.mag>0&&d<9&&d>-2){const k=Math.min(1,dt*11);c.x+=dx*k;c.y+=dy*k;c.z+=(R_.z+.4-c.z)*k*.6}if(Math.abs(d)<.75&&Math.abs(dx)<.95&&Math.abs(dy)<1.05){c.da=0;R_.n++;D.ects++;if(R_.t-(R_.tT||0)>.05){R_.kI=R_.t-(R_.tT||0)<.5?Math.min(R_.kI+1,14):0;R_.tT=R_.t;if(ac){const f=660*2**([0,2,4,5,7,9,11,12,14,16,17,19,21,23,24][R_.kI]/12);ton('triangle',f,f,.16,.10)}}for(let i=0;i<4;i++)teil(c.x,c.y,c.z,rnd(-2,2),rnd(0,3),v+rnd(-2,2),.35,'#ffe080',.1,2);continue}
  if(n<60){_e.set(0,dreh_+c.z*.3,0);mz.setMatrixAt(n++,_m.compose(_p.set(c.x,c.y+Math.sin(dreh_+c.z)*.05,c.z),_q.setFromEuler(_e),_s))}}
 mz.count=n;mz.instanceMatrix.needsUpdate=true;
 for(const e of R_.e){if(e.weg)continue;const d=e.z-R_.z;if(d<80&&d>-6&&!e.g){e.g=exG(e.art);buehne.add(e.g)}if(!e.g)continue;e.g.position.set(e.x,e.y+Math.sin(U.uT.value*3)*.1,e.z);e.g.rotation.y+=dt*2.6;if(d<-6){e.g.removeFromParent();e.weg=1;continue}if(R_.mag>0&&d<9)e.x+=(px-e.x)*Math.min(1,dt*8);if(Math.abs(d)<.9&&Math.abs(px-e.x)<1.05&&Math.abs(R_.y+.8-e.y)<1.5){e.weg=1;e.g.removeFromParent();if(e.art==='mate'){R_.w=100;R_.nah=0;S.trink();S.heil();gross('Hellwach!',1)}else if(e.art==='magnet'){R_.mag=8;S.hell();gross('Gravitation!',1)}else{D.plek.push(e.id);D.ects+=25;S.pling();S.fund?.();gross('Goldstück '+D.plek.length+' von 12',1.3)}for(let i=0;i<20;i++)teil(e.x,e.y,e.z,rnd(-3,3),rnd(0,4),v+rnd(-3,3),.6,e.art==='magnet'?'#b080ff':'#ffd86a',.16,2)}}
 // Mais wandert mit
 for(const s of segs){if((s.userData.i+1)*SEG<R_.z-9){s.userData.i+=NS;s.position.z=s.userData.i*SEG}}
 // Maiki
 const yw=clamp(-dl*.32,-.5,.5);stellen();ich.yaw=dreh(ich.yaw,yw,Math.min(1,dt*14));ich.x=px;ich.k.rotation.z=lerp(ich.k.rotation.z,clamp(dl*.06,-.14,.14),Math.min(1,dt*10));ich.sp=R_.ph==='warte'||R_.ph==='erw'?0:v*.62;const sp=ich.sp,lu=R_.y>g+.05;ich.anim(lu&&!ich.ob?dt*.4:dt);ich.sp=sp;if((R_.stT=(R_.stT||0)-dt*v)<0&&!lu&&v>2){R_.stT=2.5;S.tapp();teil(ich.x,g+.05,ich.z,rnd(-.6,.6),.8,rnd(2,4),.4,'#a08870',.16,1)}
 // Verfolger: nah dran, wenn er gerade gestolpert ist
 const hinten=R_.ph==='erw'||R_.ph==='warte'?1.1:R_.ph==='auf'?4.2:R_.nah>0?2.5:10;R_.jz=lerp(R_.jz??5,hinten,Math.min(1,dt*(hinten<5?2.6:1.1)));if(zv===0&&R_.t<.1)R_.jz=4.2;for(const f of JAG){const b=f.b,[ox,oz]=f.off;b.x=lerp(b.x>400?b.x:X0+ox,X0+clamp(ox-R_.lx*.55,-2.9,2.9),Math.min(1,dt*3));b.z=R_.z-R_.jz-oz;b.y=0;b.yaw=0;b.sp=R_.ph==='warte'||v<1?0:v*.62;b.g.visible=R_.jz<8.5;if(b.g.visible)b.anim(dt)}
 // Klengbert steht schon wieder am Rand und weiß alles
 const K=KPOS[R_.nr];while(R_.gI<K.length&&K[R_.gI][0]<R_.z+4)R_.gI++;const k=K[R_.gI];if(k&&k[0]-R_.z<58&&R_.kA!==k){R_.kA=k;k.neu=0;const s=R_.gI%2?-1:1;const m=stelle('K',X0+s*3.75,k[0],Math.PI+s*.5);m.fest=0}if(R_.kA&&!R_.kA['g'+R_.nr+R_.erw]&&R_.kA[0]-R_.z<34&&R_.ph==='lauf'){R_.kA['g'+R_.nr+R_.erw]=1;R_.sp.push(...R_.kA.slice(1));NPC.K?.spiele('winken',{d:1.4,fade:.12})}if(NPC.K?.da&&NPC.K.z<R_.z-9)npcWeg('K');
 if(satzT<=0&&R_.sp.length){if(R_.sp.length>2)R_.sp=R_.sp.slice(-2);sag(R_.sp.shift())}npcTick(dt);if(P.wut)P.wut=0;
 if(R_.nr===2&&!R_.dp&&R_.z>108){R_.dp=1;hinweisR(touch?'Zweimal hoch wischen: Doppelsprung':'Zweimal springen: Doppelsprung',4)}
 tor.rotation.z=Math.sin(U.uT.value*.8)*.05;if(R_.z>=R_.L&&R_.ph==='lauf')ziel();
 // Anzeige
 if(hT>0&&(hT-=dt)<=0)$('rnH').hidden=true;const HU_=R_.hu??={},se=(k,v,f)=>{if(HU_[k]!==v){HU_[k]=v;f(v)}};se('b',Math.round(clamp(p,0,1)*200)/2,v=>$('rnB').firstChild.style.width=v+'%');se('n',R_.n,v=>$('rnN').firstChild.textContent=v);const x=R_.mag>0?'Gravitation '+Math.ceil(R_.mag):R_.nah>0&&R_.ph==='lauf'?'Sie sind dicht hinter dir!':R_.w<30?'Müde! Schnapp dir eine Mate':'';se('x',x,v=>$('rnX').textContent=v)};
})();
