// Gegner und Bosse. Jeder Gegner hat einen Körper (b) und einen Zustand (st)
/* ---------- Bewegungen von Maiki auf die Statisten übertragen ---------- */
const NEUTRAL=new T.Quaternion();
function leihe(von,nach,namen){const A=MO[von],B=MO[nach];if(B.geliehen)return;B.geliehen=1;const ra={},rb={};A.scene.traverse(o=>{if(o.isBone)ra[o.name]=o});B.scene.traverse(o=>{if(o.isBone)rb[o.name]=o});const h=o=>{let y=0;for(let p=o;p&&p.isBone;p=p.parent)y+=p.position.y;return Math.abs(y)||1},qa=new T.Quaternion(),q=new T.Quaternion();
 for(const n of namen){const c=A.animations.find(a=>a.name===n);if(!c||B.animations.some(a=>a.name===n))continue;const L=[];for(const t of c.tracks){const i=t.name.lastIndexOf('.'),k=t.name.slice(0,i),p=t.name.slice(i+1),a=ra[k],b=rb[k];if(!a||!b)continue;if(p==='quaternion'){qa.copy(a.quaternion).invert();const v=new Float32Array(t.values.length);for(let j=0;j<v.length;j+=4){q.fromArray(t.values,j).premultiply(qa).premultiply(b.quaternion);q.toArray(v,j)}L.push(new T.QuaternionKeyframeTrack(t.name,t.times,v))}else if(p==='position'){const v=new Float32Array(t.values.length);for(let j=0;j<v.length;j+=3){v[j]=b.position.x+t.values[j]-a.position.x;v[j+1]=b.position.y+t.values[j+1]-a.position.y;v[j+2]=b.position.z+t.values[j+2]-a.position.z}L.push(new T.VectorKeyframeTrack(t.name,t.times,v))}}B.animations.push(new T.AnimationClip(n,c.duration,L))}}
for(const n of['teen','roggo_g','queue_g','klengbert'])leihe('maiki',n,MO.maiki.animations.map(a=>a.name));
for(const n of['mann1','mann3','frau1'])leihe('maiki',n,['hieb1','hieb2','hieb3','stolpern','rolle','winken','umsehen','sitzen','fallen']);

/* ---------- Körper aus Bauteilen (Elektron, Photon, Klausur-Golem) ---------- */
class Ding{
 constructor(){this.g=new T.Group();this.k=new T.Group();this.g.add(this.k);this.un={loes:{value:0},glueh:{value:new T.Color()},haarF:{value:new T.Color()}};Object.assign(this,{x:0,y:0,z:0,yaw:0,sp:0,ph:rnd(6),gr:1});this.g.visible=false;scene.add(this.g)}
 teil(bau,ziel=this.k){const B=new Bau();bau(B);const g=new T.Group();B.fertig(g);g.traverse(o=>{if(!o.isMesh)return;if(o.material!==STOFF.licht&&o.material!==STOFF.glas_)o.material=figStoff(o.material,this.un,'x');o.frustumCulled=false});ziel.add(g);return g}
 stufe(){}
 setz(){this.g.position.set(this.x,this.y,this.z);this.g.rotation.y=this.yaw}
 spiele(){}stopp(){}
}
class Elektron extends Ding{constructor(){super();this.r=.3;this.h=.8;
  this.kern=this.teil(B=>B.add('licht',ball(.13,16,12),mat4(0,0,-.06),hell(1.6,.9,.3)));{const z=augeBau(.27);z.position.z=.08;this.kern.add(z)}
  this.rA=this.teil(B=>B.add('licht',new T.TorusGeometry(.34,.012,6,40),null,hell(.8,2.2,4)));this.rB=this.teil(B=>B.add('licht',new T.TorusGeometry(.38,.010,6,40),null,hell(.8,2.2,4)))}
 anim(dt){const t=U.uT.value+this.ph;this.rA.rotation.set(t*3,t*2,0);this.rB.rotation.set(t*-2.2,1,t*2.6);this.k.position.y=.55+Math.sin(t*4)*.08;this.kern.scale.setScalar(1+(this.lad||0)*.45+Math.sin(t*30)*.04*(1+3*(this.lad||0)));this.setz()}}
class Photon extends Ding{constructor(){super();this.r=.35;this.h=2;
  this.kern=grp(this.k,0,0,0);{const z=augeBau(.5);z.position.z=.05;const h=augeBau(.5);h.rotation.y=Math.PI;h.position.z=-.05;this.kern.add(z,h)}this.ri=this.teil(B=>{for(let i=0;i<3;i++)B.add('metall',new T.TorusGeometry(.52+i*.1,.018,8,48),mat4(0,0,0,i*.9,i*.7,0),'#d8b060')})}
 anim(dt){const t=U.uT.value+this.ph;this.kern.rotation.y=Math.sin(t*1.5)*.12;this.ri.rotation.set(t*.7,t*.9*(1+(this.lad||0)*5),0);this.k.position.y=1.55+Math.sin(t*1.7)*.15;this.kern.scale.setScalar(1+(this.lad||0)*.35);this.setz()}}
// Klausur: Riese aus Tafelstein und Papier. boss = Prüfungsausschuss mit drei Köpfen und Stempelarm
class Golem extends Ding{constructor(boss){super();this.boss=boss;this.gr=boss?2.1:1.25;this.r=.62*this.gr;this.h=2.2*this.gr;const f=boss?'#9a94a8':'#7f8a90',s=boss?20:3;this.k.scale.setScalar(this.gr);
  this.rumpf=grp(this.k,0,1.15,0);this.teil(B=>{B.add('fels',stein(.62,s,3,.3),mat4(0,.25,0,0,0,0,1.05,.95,.75),f);B.add('fels',stein(.4,s+1,3,.3),mat4(0,-.28,0),f);for(let i=0;i<14;i++)B.add('stoff',box(.42,.02,.3),mat4(zr(-.12,.12),.72+i*.024,zr(-.1,.05),0,zr(-.5,.5)),i%5?'#efe9d8':'#c84a3a',0);for(const q of[-1,1])B.add('fels',stein(.3,s+q+4,2,.35),mat4(q*.72,.5,0),f)},this.rumpf);
  {const z=augeBau(.3);z.position.set(0,.30,.52);this.rumpf.add(z)}
  this.kopf=grp(this.rumpf,0,boss?1.12:.98,.08);const kopf=(x,ry,i)=>this.teil(B=>{B.add('fels',stein(.25,s+9+i,3,.22),mat4(x,.12,0,0,ry,0,.9,1.25,.95),f);for(const e of[-1,1])B.add('licht',ball(.035,10,8),mat4(x+Math.cos(ry)*e*.09+Math.sin(ry)*.22,.17,Math.cos(ry)*.22-Math.sin(ry)*e*.09),boss?hell(1.2,3.0,4.5):hell(5,.7,.2));if(boss)for(const e of[-1,1])B.add('metall',new T.TorusGeometry(.07,.01,6,20),mat4(x+Math.cos(ry)*e*.09+Math.sin(ry)*.245,.17,Math.cos(ry)*.245-Math.sin(ry)*e*.09,0,ry,0),'#e0c060')},this.kopf);if(boss){kopf(-.44,-.5,1);kopf(0,0,2);kopf(.44,.5,3)}else kopf(0,0,1);
  this.arm={};for(const[n,q]of[['L',1],['R',-1]]){const a=grp(this.rumpf,q*.78,.46,0),u=grp(a,0,-.55,0);this.teil(B=>B.add('fels',stein(.2,s+q*3+12,2,.35),mat4(0,-.25,0,0,0,0,.9,1.6,.9),f),a);this.teil(B=>{B.add('fels',stein(.24,s+q*2+15,2,.35),mat4(0,-.22,0,0,0,0,1,1.5,1),f);if(boss&&q<0){B.add('holz',cyl(.09,.12,.5,18),mat4(0,-.62,0),'#7a3a20');B.add('holz',cyl(.3,.3,.14,26),mat4(0,-.92,0),'#5a2a18');B.add('licht',cyl(.27,.27,.04,26),mat4(0,-1.0,0),hell(2.6,.12,.08))}else B.add('fels',stein(.3,s+q+18,2,.4),mat4(0,-.62,0),f)},u);this.arm[n]={a,u}}
  this.bein={};for(const[n,q]of[['L',1],['R',-1]]){const a=grp(this.k,q*.3,.85,0);this.teil(B=>{B.add('fels',stein(.24,s+q+22,2,.35),mat4(0,-.3,0,0,0,0,1,1.4,1),f);B.add('fels',stein(.27,s+q+25,2,.3),mat4(0,-.68,.06,0,0,0,1,.65,1.25),f)},a);this.bein[n]=a}this.po={aL:0,aR:0,uL:-.3,uR:-.3,ru:0,rz:0,ry:0};this.zi={...this.po}}
 anim(dt){const t=U.uT.value,mv=clamp(this.sp/1.6,0,1);this.ph+=dt*this.sp*2.1/this.gr;for(const k in this.po)this.po[k]+=(this.zi[k]-this.po[k])*Math.min(1,dt*(this.schnell||9));const p=this.po,s=Math.sin(this.ph);this.bein.L.rotation.x=s*.5*mv;this.bein.R.rotation.x=-s*.5*mv;this.arm.L.a.rotation.set(p.aL-s*.3*mv,0,.14);this.arm.R.a.rotation.set(p.aR+s*.3*mv,0,-.14);this.arm.L.u.rotation.x=p.uL;this.arm.R.u.rotation.x=p.uR;this.rumpf.rotation.set(p.ru+Math.sin(t*1.5+this.ph)*.02,p.ry,p.rz+s*.05*mv);this.rumpf.position.y=1.15-Math.abs(s)*.04*mv;this.kopf.rotation.y=Math.sin(t*.7)*.15;const q=Math.floor(this.ph/Math.PI);if(q!==this.sch&&this.sp>.5){this.sch=q;S.stapf(this.boss?.7:.35);if(this.boss)kick.w=Math.max(kick.w,.02)}this.setz()}}

/* ---------- Arten ---------- */
const nah=(n,clip,o)=>({n,clip,...({hieb1:{von:0,aus:.05,nach:.68},hieb2:{von:0,aus:.03,nach:.68},hieb3:{von:.34,aus:.53,nach:.80}}[clip]),...o});
const ART={
 stu:{n:'Illuminat',hp:46,gew:1,ects:4,v:3.4,rad:2.0,A:[nah('schlag','hieb1',{ab:0,bis:2.6,h:.62,s:.24,tk:.09,v:4.5,rad:.75,vorn:.8,dmg:9}),nah('schwinger','hieb2',{ab:0,bis:2.8,h:.72,s:.24,tk:.09,v:5.5,rad:.8,vorn:.8,dmg:11}),nah('anlauf','hieb3',{ab:3.2,bis:6,h:.8,s:.5,tk:.3,v:8,rad:.85,vorn:.6,dmg:13})]},
 lang:{n:'Illuminat',hp:95,gew:1.7,ects:12,v:2.7,rad:2.4,panzer:1,A:[nah('keule','hieb3',{ab:0,bis:3.2,h:.95,s:.3,tk:.12,v:6,rad:1.15,vorn:1.2,dmg:22}),nah('doppel','hieb2',{ab:0,bis:3,h:.8,s:.26,tk:.1,v:6,rad:1.1,vorn:1.1,dmg:15,noch:1}),nah('rammen','hieb3',{ab:3.4,bis:8,h:.9,s:.62,tk:.1,v:10.5,rad:1,vorn:.6,dmg:20})]},
 ass:{n:'Illuminat',hp:42,gew:.9,ects:7,v:3.2,rad:7.5,fern:1,A:[nah('kreide','hieb1',{ab:3,bis:15,h:.75,s:.25,tk:.1,v:0,wurf:1,dmg:10}),nah('schubser','hieb2',{ab:0,bis:2.4,h:.6,s:.24,tk:.09,v:5,rad:.75,vorn:.8,dmg:8})]},
 ele:{n:'Elektron',hp:15,gew:.4,ects:2,v:5.2,rad:2.6,A:[{n:'stoss',ab:0,bis:4.2,h:.55,s:.38,tk:.05,v:9.5,rad:.45,vorn:.1,dmg:7}]},
 pho:{n:'Photon',hp:44,gew:.7,ects:8,v:2.6,rad:7,fern:1,A:[{n:'strahl',ab:0,bis:16,h:1.05,s:.35,tk:0,v:0,strahl:1,dmg:14}]},
 gol:{n:'Klausur',hp:230,gew:5,ects:40,v:1.7,rad:2.8,panzer:1,haltM:150,A:[{n:'faust',ab:0,bis:4,h:.95,s:.32,tk:.14,v:5,rad:1.6,vorn:1.7,dmg:24,pose:'faust'},{n:'stampf',ab:0,bis:5,h:1.1,s:.3,tk:.12,v:0,rad:2.3,vorn:.6,dmg:20,pose:'stampf',ring:1},{n:'fegen',ab:0,bis:3.6,h:.8,s:.55,tk:.05,v:0,rad:2.9,vorn:0,dmg:18,pose:'feg',kreis:1}]},
 rog:{n:'Roggo',hp:850,gew:5,ects:160,v:5.2,rad:3,panzer:1,haltM:200,boss:1},
 aus:{n:'Der Prüfungsausschuss',hp:2200,gew:12,ects:150,v:2.1,rad:3.6,panzer:1,haltM:300,boss:1},
 null:{n:'Der Illuminat',hp:2000,gew:6,ects:200,v:4.2,rad:3.4,panzer:1,haltM:230,boss:1},
 welt:{n:'Emo-Maiki',hp:1500,gew:6,ects:220,v:4.0,rad:3.6,panzer:1,haltM:230,boss:1},
 anti:{n:'Ikialp Ikiam',hp:3500,gew:6,ects:300,v:5.4,rad:3,panzer:1,haltM:230,boss:1}};
const feinde=[];
function koerper(typ){let b;const M=(n,o)=>{const m=new Mensch(n,o);m.r=.32*(o.gr||1);m.h=1.8*(o.gr||1);m.mensch=1;m.g.visible=false;return m},w=a=>a[Math.random()*a.length|0],fahl=m=>{m.stoffe(s=>{if(s.name==='haut')s.color.set('#8fa0b4');if(s.name==='auge'){s.emissive=new T.Color(.1,1.2,1.6);s.emissiveMap=null}});return m};
 if(typ==='stu'){const n=w(['mann1','frau1','mann3']);b=fahl(M(n,{farben:{stoff_oben:w(['#5a3540','#35506a','#3f5a48','#6a5a38','#4a4060']),stoff_unten:w(['#2a3040','#3a3a40','#4a4438'])},faust:.9}));maske(b,.13)}
 if(typ==='vog'){b=M('mann1',{farben:{stoff_oben:w(['#6a4a38','#4a4a38','#5a3a30']),stoff_unten:'#4a3c30',haar:'#c8a850'},faust:.7});b.stoffe(s=>{if(s.name==='haut')s.color.set('#c8a468')});maske(b,.17);const h=new T.Group(),B=new Bau();B.add('stoff',cyl(.27,.29,.03,20),mat4(0,0,0),'#8a6a3a');B.add('stoff',cyl(.09,.16,.2,16),mat4(0,.1,0),'#8a6a3a');B.fertig(h);anKnochen(b,'head',h,0,.15,.01,1)}
 if(typ==='lang'){b=fahl(M('mann1',{gr:1.18,farben:{stoff_oben:'#3a2430',stoff_unten:'#20242c',haar:'#5a4030'},faust:1}));const k=new T.Group(),B=new Bau();B.add('holz',rohr([[0,-.15,0,.02],[0,.5,0,.026],[0,.95,0,.05]],10),null,'#7a5232');B.add('stoff',box(.3,.42,.12),mat4(0,.92,0),'#8a2a2a',0);B.add('stoff',box(.28,.40,.13),mat4(.01,.92,0),'#efe8d4',0);B.fertig(k);b.halte(k,'R',.4);maske(b,.14)}
 if(typ==='ass'){b=fahl(M(w(['mann3','frau1']),{farben:{stoff_oben:'#d8dce4',stoff_unten:'#40444e'},faust:.8}));const k=new T.Group(),B=new Bau();B.add('licht',cyl(.022,.022,.16,10),null,hell(2.4,2.4,2.2));B.fertig(k);b.halte(k,'R',.3);maske(b,.12)}
 if(typ==='ele')b=new Elektron;if(typ==='pho')b=new Photon;if(typ==='gol')b=new Golem(false);if(typ==='aus')b=new Golem(true);
 if(typ==='null'){b=M('mann3',{gr:1.32,farben:{stoff_oben:'#23232b',stoff_unten:'#16161c',haar:'#e8e8f0'},faust:.9});b.stoffe(s=>{if(s.name==='auge'){s.emissive=new T.Color(1.6,1.6,2.4);s.emissiveMap=null}});const k=new T.Group(),B=new Bau();B.add('holz',rohr([[0,-.3,0,.016],[0,1.25,0,.006]],8),null,'#c8a070');B.add('licht',ball(.04,12,8),mat4(0,1.27,0),hell(1.2,1.2,5));B.fertig(k);b.halte(k,'R',.35);b.waffe=k;maske(b,.13)}
 if(typ==='rog'){b=M('roggo_g',{gr:.95,faust:1});b.stoffe(s=>{if(s.name==='schuh')s.color.set('#6a4a30');if(s.name==='stoff_unten')s.color.set('#8a7a60')});b.waffe=null}
 if(typ==='welt'){b=M('teen',{gr:1.5,faust:1});b.stoffe(s=>{if(s.name==='auge'){s.emissive=new T.Color(2.4,.5,3.4);s.emissiveMap=null}else if(s.name!=='haar')s.color.multiplyScalar(s.name==='haut'?.42:.3)});b.str=[];const M_=figStoff(STOFF.stoff,b.un,'x');M_.color.set('#0c0a12');const kf=new T.Group();anKnochen(b,'head',kf,0,.13,.02,1);for(let i=0;i<16;i++){const a=i/16*6.28,h=grp(kf,0,0,0),B=new Bau();B.add('stoff',rohr(kurve([[0,0,0],[.05,.03,0],[.13,-.05,0],[.17,-.24,.01],[.15,-.46,.03]],14,t=>.030*(1-t*.9)+.002),7),null,'#ffffff');B.fertig(h);h.traverse(o=>{if(o.isMesh){o.material=M_;o.frustumCulled=false}});h.rotation.y=a;b.str.push(h)}const al=b.anim;b.anim=function(dt){al.call(this,dt);const t=U.uT.value;this.str.forEach((h,i)=>h.rotation.z=.12+Math.sin(t*2+i*1.7)*.16+(this.wild||0)*.9)}}
 if(typ==='welt'&&typeof straehne==='function')straehne(b,{farbe:0x0c0a12,lang:1.3});if(typ==='anti'||typ==='spiegel'){b=M('maiki',{faust:.9});antiKleid(b)}
 return b}
function antiKleid(b){b.stoffe(s=>{if(s.name==='stoff_oben'){s.map=B_ANTI;s.needsUpdate=true}if(s.name==='stoff_unten')s.color.set('#d8d8e4');if(s.name==='haar')s.color.multiplyScalar(.45);if(s.name==='schuh')s.color.set('#d0d0d8');if(s.name==='auge'){s.emissive=new T.Color(1.4,.2,.2);s.emissiveMap=null}});
 // gerade Zähne: Lücke zuschieben
 for(const m of b.nah)if(m.material.name==='zahn'&&m.geometry.attributes.position.count>300){const g=m.geometry=m.geometry.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setX(i,x-Math.sign(x)*.0021)}}}
function hole(typ){let f=feinde.find(f=>f.typ===typ&&!f.an);if(f)return f;const a=ART[typ]||ART.stu;f={typ,b:koerper(typ),an:false,...a};f.fb=document.createElement('div');f.fb.className='fb';f.fb.innerHTML='<b></b><i></i>';f.fb.hidden=true;$('fbs').append(f.fb);feinde.push(f);return f}
let HART=1;
function rufe(typ,x,z,o={}){const f=hole(typ),b=f.b,a=ART[typ]||ART.stu;const hp=(o.hp||a.hp)*(a.boss?1.08:1.16+LV.i*.26)*(HART>1?1.25:1);Object.assign(f,a,{an:true,hp,hpM:hp,halt:a.haltM||60,haltM:a.haltM||60,st:'spawn',t:.7,cd:rnd(.7,2),vy:0,sto:null,stauch:0,kipp:0,blitz:0,zitt:0,zeig:0,sum:0,sumT:0,ph:1,ro:0,seite:rnd()<.5?1:-1,wZ:0,letzt:'',glut:0,juggle:0,noch:0,wank:0,...o});f.hp=f.hpM=hp;const p={x,z};collide(p,b.r+.1);Object.assign(b,{x:p.x,z:p.z,y:0,yaw:winkel(p,ich),sp:0});b.un.loes.value=1;b.g.visible=true;b.k.rotation.set(0,0,0);b.k.position.set(0,0,0);b.lad=0;if(b.zi)Object.assign(b.zi,{aL:0,aR:0,uL:-.3,uR:-.3,ru:0,rz:0,ry:0});if(b.mensch){b.stopp(0);b.steh='stehen';b.mim=typ==='anti'||typ==='null'?{boese:.6}:{}}
 for(let i=0;i<14;i++)teil(p.x+rnd(-.4,.4),rnd(0,1.8),p.z+rnd(-.4,.4),0,rnd(.5,2),0,.7,typ==='ele'?'#60c0ff':'#a080ff',.14,0);if(a.boss){f.t=1;P.ziel=f;$('boss').hidden=false;$('bname').textContent=a.n}return f}
function weg(f){f.an=false;f.b.g.visible=false;f.fb.hidden=true;if(P.ziel===f)P.ziel=null;if(ART[f.typ]?.boss)$('boss').hidden=true}
const lebt=f=>f.an&&f.st!=='tot';

/* ---------- Geschosse, Bodenmarken, Strahlen, Punkte ---------- */
const schuss=[];const schG=new T.CylinderGeometry(.05,.05,.3,8).rotateX(1.57),schM={kreide:new T.MeshBasicMaterial({color:new T.Color(2.6,2.6,2.4)}),akte:new T.MeshStandardMaterial({color:0xf0e8d0,roughness:.9,emissive:0x6a2010}),null:new T.MeshBasicMaterial({color:new T.Color(.9,.5,3.4)}),traene:new T.MeshBasicMaterial({color:new T.Color(.5,1.5,3.6)})},akG=new T.BoxGeometry(.42,.05,.56);
function geschoss(o){const m=new T.Mesh(o.art==='akte'?akG:schG,schM[o.art]);if(o.art==='null'||o.art==='traene')m.scale.set(3,3,1);scene.add(m);schuss.push({m,l:4,r:.35,...o})}
function schussTick(dt){for(let i=schuss.length-1;i>=0;i--){const s=schuss[i];s.l-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=(s.vy||0)*dt;s.m.position.set(s.x,s.y,s.z);s.m.rotation.y=Math.atan2(s.vx,s.vz);if(s.art==='akte')s.m.rotation.x+=dt*9;if(rnd()<dt*40)teil(s.x,s.y,s.z,0,0,0,.3,s.gut?'#ffd060':s.art==='null'?'#8a60ff':'#ffffff',.1,0);let aus=s.l<0||!irgend(s.x,s.z,-1.5)&&!LV.offen;
  if(s.gut){for(const f of feinde)if(lebt(f)&&Math.hypot(f.b.x-s.x,f.b.z-s.z)<f.b.r+.5){wunde(f,{n:s.dmg*4,kraft:.9,dir:Math.atan2(s.vx,s.vz),stagger:40});aus=true;break}}
  else if(Math.hypot(s.x-ich.x,s.z-ich.z)<s.r+.2&&Math.abs(ich.y+1-s.y)<1){if(aua(s.dmg,s,Math.atan2(s.vx,s.vz))!=='daneben')aus=true}
  if(aus){for(let k=0;k<6;k++)teil(s.x,s.y,s.z,rnd(-2,2),rnd(0,2),rnd(-2,2),.4,'#ffffff',.08);scene.remove(s.m);schuss.splice(i,1)}}}
const marken=[];const maG=new T.PlaneGeometry(2,2).rotateX(-1.5708);
function marke(x,z,r,d,fn,farbe=[3,.35,.15],art=0){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:art?T.NormalBlending:T.AdditiveBlending,uniforms:{a:{value:0},f:{value:new T.Color(...farbe)},s:{value:art}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float a,s;uniform vec3 f;void main(){float r=length(u);if(r>1.)discard;float k=smoothstep(.94,.985,r)+smoothstep(.02,.0,abs(r-a))*.8+(1.-step(a,r))*.22;gl_FragColor=s>.5?vec4(f*(k-.2*(1.-step(a,r))),clamp(k+.75*(1.-step(a,r)),0.,1.)):vec4(f*k,1.);}'});const o=new T.Mesh(maG,m);o.position.set(x,.03,z);o.scale.setScalar(r);scene.add(o);marken.push({o,m,x,z,r,t:0,d,fn});return marken.at(-1)}
function markenTick(dt){for(let i=marken.length-1;i>=0;i--){const k=marken[i];k.t+=dt;k.m.uniforms.a.value=clamp(k.t/k.d,0,1);if(k.t>=k.d){scene.remove(k.o);k.m.dispose();marken.splice(i,1);k.fn?.(k)}}}
const knallfeld=(k,dmg,f,farbe='#9a70ff')=>{stern(k.x,.8,k.z,k.r*1.7,farbe,.22);for(let i=0;i<26;i++){const a=rnd(6.28),v=rnd(2,6);teil(k.x+Math.sin(a)*k.r*.4,.15,k.z+Math.cos(a)*k.r*.4,Math.sin(a)*v,rnd(1,5),Math.cos(a)*v,rnd(.4,.9),farbe,rnd(.1,.3),6)}if(ac)knall(1.1,'');kick.w=Math.max(kick.w,.05);if(abst(k,ich)<k.r+.15&&ich.y<1.6)aua(dmg,f,winkel(k,ich))};
const ringe=[];function schock(x,z,dmg=14,gut=false,max=9,v=11){const o=new T.Mesh(new T.TorusGeometry(1,.06,8,72),new T.MeshBasicMaterial({color:gut?new T.Color(4,2.2,.6):new T.Color(3.4,.7,.25),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.rotation.x=1.5708;o.position.set(x,.16,z);scene.add(o);ringe.push({o,r:.6,x,z,dmg,gut,max,v,hit:false})}
function ringTick(dt){for(let i=ringe.length-1;i>=0;i--){const r=ringe[i];r.r+=dt*r.v;r.o.scale.set(r.r,r.r,1.8);r.o.material.opacity=1-r.r/r.max;if(!r.gut&&!r.hit&&Math.abs(Math.hypot(r.x-ich.x,r.z-ich.z)-r.r)<.45&&ich.y<.45){r.hit=true;aua(r.dmg,null,winkel(r,ich))}if(r.r>r.max){scene.remove(r.o);r.o.geometry.dispose();r.o.material.dispose();ringe.splice(i,1)}}}
const strG=new T.CylinderGeometry(1,1,1,12,1,true).rotateX(1.5708).translate(0,0,.5),strahlen=[...Array(5)].map(()=>{const o=new T.Mesh(strG,new T.MeshBasicMaterial({color:new T.Color(4,2.6,.8),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.visible=false;scene.add(o);return o});
function zeigStrahl(f,dick,hellk){const o=f.str??=strahlen.find(s=>!s.besitz);if(!o)return;o.besitz=f;o.visible=true;o.position.set(f.b.x,1.45,f.b.z);o.rotation.set(.045,f.sw,0,'YXZ');o.scale.set(dick,dick,18);o.material.opacity=hellk}
function strahlAus(f){if(f.str){f.str.visible=false;f.str.besitz=null;f.str=null}}
// Leistungspunkte: fliegen zu Maiki
const punkteL=[];const pkM=new T.InstancedMesh(new T.OctahedronGeometry(.075),new T.MeshBasicMaterial({color:new T.Color(3.4,2.3,.5)}),80);pkM.frustumCulled=false;pkM.count=0;scene.add(pkM);
function lp(x,y,z,n){for(;n>0;){const w=n>12?5:n>5?2:1;n-=w;if(punkteL.length>78){gewinn(w);continue}const a=rnd(6.28),v=rnd(1.5,4);punkteL.push({x,y:y+.3,z,vx:Math.sin(a)*v,vy:rnd(3,6),vz:Math.cos(a)*v,t:0,w})}}
function lpTick(dt){for(let i=punkteL.length-1;i>=0;i--){const p=punkteL[i];p.t+=dt;if(p.t<.55){p.vy-=14*dt;if(p.y<.12&&p.vy<0){p.y=.12;p.vy*=-.4}}else{const dx=ich.x-p.x,dy=ich.y+1-p.y,dz=ich.z-p.z,l=Math.hypot(dx,dy,dz)||1,v=6+p.t*14;p.vx=dx/l*v;p.vy=dy/l*v;p.vz=dz/l*v;if(l<.45){gewinn(p.w);punkteL.splice(i,1);continue}}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}pkM.count=punkteL.length;punkteL.forEach((p,i)=>pkM.setMatrixAt(i,mat4(p.x,p.y,p.z,p.t*5,p.t*4,0)));if(pkM.count)pkM.instanceMatrix.needsUpdate=true}

/* ---------- Treffer am Gegner ---------- */
function wunde(f,o){const b=f.b,boss=f.boss;if(!lebt(f)||f.unv)return;const dir=o.dir??winkel(ich,b),y=o.y??(b.y+Math.min(b.h*.6,1.5)),x=b.x-Math.sin(dir)*b.r*.7,z=b.z-Math.cos(dir)*b.r*.7,luft=b.y>.15;
 const n=o.n*P.scha*(f.st==='taumel'?1.45:1);f.hp-=n;f.zeig=4;f.sum=(f.sumT>0?f.sum:0)+n;f.sumT=1.4;einschlag(f,{kraft:o.kraft*(boss?.85:1),dir,x,y,z,art:o.art||'',krit:o.krit});if(o.stumm!==1)gewinnStil(o);P.en=Math.min(100,P.en+(o.en??2.2));
 f.stauch=Math.min(.3,.14*o.kraft/Math.sqrt(f.gew));f.kipp+=Math.min(.45,.26*o.kraft/f.gew)*(diff(dir,b.yaw)>1.57?-1:1);const st=o.kraft/f.gew;f.sto={t:0,w:dir,s:Math.min(4.5,(o.stoss??1)*st*(luft?.35:.8)),d:.14,z:0};
 if(boss&&f.schwelle?.(f))return;
 if(f.hp<=0)return stirbt(f,dir,o);
 // Nach dem roten Blitz bricht nur noch ein schwerer Schlag, eine Formel oder Wut den Angriff ab
 if(LV.i>0&&!boss&&(f.st==='holt'&&(f.jetzt||f.t<f.h*.55)||f.st==='schlag')&&o.kraft<.8&&!luft&&!(P.wut>0)){if(!D.zaeh){D.zaeh=1;zeig('Es blitzt rot: ausweichen oder schwer zuschlagen!',4)}return}
 if(f.panzer){if(f.st!=='taumel'){f.halt-=(o.stagger??o.kraft*13)*(HART>1?.85:1);if(f.halt<=0){f.st='taumel';f.t=boss?3.6:2.6;f.halt=f.haltM;strahlAus(f);f.glut=0;S.krit();git('quietsch',.35);if(b.mensch)b.spiele('stolpern',{d:.6,bis:.55,halt:true,fade:.08});if(b.zi)Object.assign(b.zi,{ru:.45,aL:.3,aR:.3,uL:-.1,uR:-.1});zeig('Aus dem Gleichgewicht! Draufhauen!')}}if(f.typ!=='lang'||f.st!=='taumel')return}
 strahlAus(f);
 if(o.hoch){f.st='flug';f.vy=o.hoch;f.juggle=0;f.sto.s*=.15;flugPose(f)}
 else if(o.runter&&luft){f.st='flug';f.vy=-16;f.auf=1;flugPose(f)}
 else if(luft){f.st='flug';f.juggle++;f.vy=Math.max(f.vy,o.halt??Math.max(1.2,3.1-f.juggle*.16));flugPose(f)}
 else if(o.weg||o.kraft>1.15){f.st='flug';f.vy=3.4;f.sto.s=Math.min(5.5,2.2*st*(o.stoss??1)+1.2);f.sto.d=.42;flugPose(f)}
 else{f.st='treffer';f.t=.34+.1*o.kraft;f.cd=LV.i>1?Math.min(f.cd,.55):Math.max(f.cd,.4);if(b.mensch)b.spiele('stolpern',{d:.5,von:rnd(.02,.10),bis:.55,fade:.03,halt:true})}}
function flugPose(f){const b=f.b;if(b.mensch){if(b.ob?.n!=='fallen')b.spiele('fallen',{d:.3,von:.18,bis:.42,halt:true,fade:.06})}else f.dreh=rnd(5,9)}
function stirbt(f,dir,o){if(f.boss)return bossTot(f,dir);f.st='tot';f.t=0;strahlAus(f);if(P.ziel===f)P.ziel=null;f.vy=Math.max(f.vy,2.6+1.4*o.kraft/Math.max(.7,f.gew));f.sto={t:0,w:dir,s:Math.min(5,(1.4+1.6*o.kraft)/Math.sqrt(f.gew)),d:.5,z:0};flugPose(f);lp(f.b.x,f.b.y+.8,f.b.z,f.ects);kills++;P.en=Math.min(100,P.en+4);
 if(!feinde.some(q=>q!==f&&lebt(q))&&kampf&&kampf.w>=kampf.d.w?.length){lupe=.8;lupeF=.22;git('a0',.6)}}
let kills=0;

/* ---------- Zeichen vor dem Angriff ---------- */
function warne(f){f.gew_=0;f.jetzt=false}
function blinke(f){f.jetzt=true;const b=f.b,h=b.y+Math.min(b.h*.86,3);stern(b.x+Math.sin(b.yaw)*.25,h,b.z+Math.cos(b.yaw)*.25,.7+.3*Math.sqrt(f.gew),'#ff5038',.15);if(ac&&abst(b,ich)<14){knTon('triangle',1500,1350,.12,.08);knRausch('highpass',5200,4200,.8,.08,.03)}}
const treffP=(f,a)=>{const b=f.b,x=b.x+Math.sin(b.yaw)*a.vorn,z=b.z+Math.cos(b.yaw)*a.vorn;return Math.hypot(x-ich.x,z-ich.z)<a.rad+.22&&Math.abs(ich.y-b.y)<(a.hoeh||1.35)};
function lauf(b,zx,zz,v,dt,w){b.yaw=dreh(b.yaw,Math.atan2(zx-b.x,zz-b.z),dt*w);b.sp+=(v-b.sp)*Math.min(1,dt*6);b.x+=Math.sin(b.yaw)*b.sp*dt;b.z+=Math.cos(b.yaw)*b.sp*dt}

/* ---------- Ein Gegner, ein Bild ---------- */
function feindTick(f,dt){if(!f.an)return;const b=f.b,wach=zustand==='spiel';f.t-=dt;f.zeig-=dt;f.sumT-=dt;
 if(f.sto){const s=f.sto,k=t=>1-(1-Math.min(1,t/s.d))**3,a=k(s.t);s.t+=dt;const e=k(s.t);b.x+=Math.sin(s.w)*s.s*(e-a);b.z+=Math.cos(s.w)*s.s*(e-a);if(collide(b,b.r)&&s.s>1.7&&!s.wand&&b.y<2){s.wand=1;if(ac)knall(.7,'');ruck(s.w,.3);for(let i=0;i<10;i++)teil(b.x,rnd(.3,1.6),b.z,rnd(-2,2),rnd(0,2),rnd(-2,2),.6,'#8a8090',.35,2);if(lebt(f)&&!f.boss){f.hp-=6*P.scha;f.sum+=6}}if(s.t>=s.d)f.sto=null}
 // Sog der Gravitation
 if(GRAV.an&&lebt(f)&&!f.boss){const dx=GRAV.x-b.x,dz=GRAV.z-b.z,l=Math.hypot(dx,dz)||1;if(l<8){const v=Math.min(l*5,(f.gew>3?2:9)*(1.3-l/8));b.x+=dx/l*v*dt;b.z+=dz/l*v*dt;if(f.gew<3){f.st='flug';f.vy=lerp(f.vy,(1.1-b.y)*5,Math.min(1,dt*9));flugPose(f);f.ro+=dt*5;f.b.y=Math.max(0,b.y+f.vy*dt);return koerperEnde(f,dt)}}}
 if(f.st==='spawn'){b.un.loes.value=clamp(f.t/.7,0,1);b.sp=0;if(f.t<=0){b.un.loes.value=0;f.st='jagd'}return koerperEnde(f,dt)}
 if(f.st==='tot'){f.t+=dt*2;b.sp=0;f.vy-=16*dt;b.y=Math.max(0,b.y+f.vy*dt);if(b.mensch){if(b.y<=0&&!f.auf2){f.auf2=1;b.spiele('fallen',{d:.25,von:.5,bis:1,halt:true,fade:.08});S.stapf(.3)}}else f.ro+=(f.dreh||6)*dt;const q=smooth(.55,1.5,f.t);b.un.loes.value=1.02*q;if(b.kern)b.k.scale.setScalar(1-q);if(q>.02&&rnd()<dt*50)teil(b.x+rnd(-.4,.4),b.y+rnd(.1,.8),b.z+rnd(-.4,.4),0,rnd(1,2),0,1,'#a8c8ff',.1,-1);koerperEnde(f,dt);if(f.t>1.6){f.auf2=0;b.k.scale.setScalar(b.gr>1&&!b.mensch?b.gr:1);weg(f)}return}
 if(f.st==='flug'){b.sp=0;f.vy-=(f.juggle>14?26:15.5)*dt;b.y+=f.vy*dt;f.ro+=((b.mensch?-.9:f.ro+1)-f.ro)*Math.min(1,dt*5);if(!b.mensch)f.ro+=dt*4;if(b.y<=0&&f.vy<0){b.y=0;const hart=f.vy<-9;f.ro=b.mensch?-.2:0;S.stapf(hart?.7:.35);for(let i=0;i<(hart?14:6);i++)teil(b.x,.1,b.z,rnd(-2,2),rnd(.2,1.4),rnd(-2,2),.5,'#8a8090',.3,0);if(f.auf&&hart){f.auf=0;kick.w=Math.max(kick.w,.05);f.vy=4.2;f.hp-=5*P.scha;if(f.hp<=0)return stirbt(f,rnd(6),{kraft:.6})}else{f.vy=0;f.juggle=0;f.st='liegt';f.t=f.gew<.6?.25:.6;if(b.mensch)b.spiele('fallen',{d:.22,von:.55,bis:1,halt:true,fade:.08})}}return koerperEnde(f,dt)}
 f.ro*=Math.exp(-dt*9);if(b.y>0){b.y=Math.max(0,b.y-dt*7)}
 if(f.st==='liegt'){b.sp=0;if(f.t<=0){f.st='steht';f.t=f.b.mensch?.75:.2;if(b.mensch)b.spiele('aufstehen',{d:.75,von:.12,bis:.95,fade:.12})}return koerperEnde(f,dt)}
 if(f.st==='steht'||f.st==='treffer'){b.sp*=Math.exp(-dt*8);if(f.t<=0){f.st='jagd';b.stopp();f.cd=LV.i>1?Math.min(.35,f.cd):Math.max(.25,f.cd)}return koerperEnde(f,dt)}
 if(f.st==='taumel'){b.sp*=Math.exp(-dt*8);if(rnd()<dt*16)teil(b.x+rnd(-.5,.5)*f.gew**.4,b.h+.2,b.z+rnd(-.5,.5),0,.5,0,.5,'#ffe04a',.12,0);if(f.t<=0){f.st='jagd';f.cd=.6;b.stopp();if(b.zi)Object.assign(b.zi,{ru:0,aL:0,aR:0,uL:-.3,uR:-.3})}return koerperEnde(f,dt)}
 if(f.boss)return bossTick(f,dt,wach);
 const e=abst(b,ich);
 if(f.st==='jagd'){f.cd-=dt;const L=f.A.filter(a=>e>=a.ab&&e<=a.bis),dran=feinde.filter(q=>q!==f&&q.an&&['holt','schlag'].includes(q.st)).length;f.wZ-=dt;if(f.wZ<0){f.wZ=rnd(1.2,2.8);if(rnd()<.45)f.seite*=-1}
  if(!wach){b.sp*=.9}
  else if(e>f.rad+1.7)lauf(b,ich.x,ich.z,f.v*(e>7&&!f.fern?1.35:1),dt,5);
  else{const zu=f.fern&&e<f.rad-2.5,a=winkel(ich,b)+f.seite*(f.fern?.3:.6),rr=f.rad*(zu?1.2:1),zx=ich.x+Math.sin(a)*rr,zz=ich.z+Math.cos(a)*rr,l=Math.hypot(zx-b.x,zz-b.z)||1,v=zu?f.v:1.7;b.x+=(zx-b.x)/l*v*dt;b.z+=(zz-b.z)/l*v*dt;b.sp+=(v*(f.fern?-1:.8)-b.sp)*Math.min(1,dt*5);b.yaw=dreh(b.yaw,winkel(b,ich),dt*7)}
  if(wach&&f.cd<=0&&L.length&&dran<(2.6+LV.i*.7+(HART>1?1:0))&&diff(winkel(b,ich),b.yaw)<.8){let a=L[Math.random()*L.length|0];if(a.n===f.letzt&&L.length>1)a=L[Math.random()*L.length|0];f.letzt=a.n;f.a=a;f.noch=a.noch||0;los(f,1)}}
 else if(f.st==='holt'){const a=f.a,q=1-Math.max(0,f.t)/f.h;b.sp*=Math.exp(-dt*9);if(!(a.strahl&&f.t<.38))b.yaw=dreh(b.yaw,winkel(b,ich),dt*(a.strahl?4:7));f.glut=q;b.lad=q;if(!f.jetzt&&f.t<.30)blinke(f);if(a.strahl){if(f.t>.38)f.sw=b.yaw;zeigStrahl(f,.012+.02*(f.t<.38?1:0),.25+.5*q)}
  if(f.t<=0){f.st='schlag';f.t=f.h=a.s;f.hit=false;S.schwung();if(b.mensch)b.spiele(a.clip,{d:a.s+.1,von:a.aus,bis:a.nach,halt:true,fade:.03});if(b.zi)golemHau(b,a);if(a.strahl){zisch(3000,900,.3,.3);ton('sawtooth',900,300,.3,.07)}if(a.ring)f.ringZ=a.tk}}
 else if(f.st==='schlag'){const a=f.a,q=f.h-f.t;if(a.v&&e>.8){b.sp=a.v*.6;b.x+=Math.sin(b.yaw)*a.v*dt;b.z+=Math.cos(b.yaw)*a.v*dt}if(a.kreis)b.yaw+=dt*6.283/a.s;
  if(a.wurf){if(!f.hit&&q>=a.tk){f.hit=true;const w=winkel(b,ich)+rnd(-.05,.05),v=11+LV.i;for(const d of LV.i>3?[-.16,0,.16]:[0])geschoss({art:'kreide',x:b.x+Math.sin(w)*.6,y:1.35,z:b.z+Math.cos(w)*.6,vx:Math.sin(w+d)*v,vz:Math.cos(w+d)*v,dmg:a.dmg,von:f});zisch(900,2600,.15,.14,0,'bandpass',0)}}
  else if(a.strahl){zeigStrahl(f,.11*(1-q/a.s)+.03,1);if(!f.hit){const dx=ich.x-b.x,dz=ich.z-b.z,v=dx*Math.sin(f.sw)+dz*Math.cos(f.sw),s=Math.abs(dx*Math.cos(f.sw)-dz*Math.sin(f.sw));if(v>0&&v<18&&s<.42&&ich.y<1.5){f.hit=true;aua(a.dmg,f,f.sw)}}}
  else if(!f.hit&&q>=a.tk){if(a.ring&&!f.rg){f.rg=1;schock(b.x+Math.sin(b.yaw)*1.4,b.z+Math.cos(b.yaw)*1.4,12);S.stapf(1.1);kick.w=.09;if(ac)knall(1.2,'')}if(wach&&treffP(f,a)){f.hit=true;aua(a.dmg,f,a.kreis?winkel(b,ich):b.yaw)}}
  if(f.t<=0){strahlAus(f);f.rg=0;if(f.noch-->0&&e<4)los(f,.62);else{f.st='pause';f.t=f.gew>3?1.1:f.gew<.6?.5:.65;f.cd=rnd(.6,1.7)*(1-LV.i*.09)}}}
 else{b.sp*=Math.exp(-dt*8);if(f.t<=0){f.st='jagd';b.stopp();if(b.zi)Object.assign(b.zi,{ru:0,aL:0,aR:0,uL:-.3,uR:-.3,ry:0})}}
 if(f.st!=='holt'&&f.st!=='schlag'){f.glut=0;b.lad=(b.lad||0)*Math.exp(-dt*8)}
 koerperEnde(f,dt)}
function los(f,k){const a=f.a,b=f.b;f.st='holt';f.t=f.h=a.h*k*rnd(.84,1.08)*(LV.i>1?.92:1);warne(f);if(b.mensch)b.spiele(a.clip,{d:f.h*.8,von:a.von,bis:a.aus,halt:true,fade:.14});if(b.zi)golemHolt(b,a)}
function golemHolt(b,a){b.schnell=7;Object.assign(b.zi,a.pose==='stampf'?{aL:-2.7,aR:-2.7,uL:-.5,uR:-.5,ru:-.25}:a.pose==='feg'?{aR:-1.2,uR:-.2,ry:-1,ru:.1}:{aR:-2.6,uR:-.9,ru:-.2,ry:-.35})}
function golemHau(b,a){b.schnell=22;Object.assign(b.zi,a.pose==='stampf'?{aL:-.7,aR:-.7,uL:-.1,uR:-.1,ru:.55}:a.pose==='feg'?{aR:-1.5,uR:0,ry:.6,ru:.25}:{aR:-.75,uR:-.1,ru:.5,ry:.3})}
function koerperEnde(f,dt){const b=f.b;for(const q of feinde)if(q!==f&&q.an&&q.st!=='tot'&&Math.abs(q.b.y-b.y)<1){const dx=b.x-q.b.x,dz=b.z-q.b.z,l=Math.hypot(dx,dz)||.01,m=b.r+q.b.r+.12;if(l<m){const k=q.gew/(q.gew+f.gew);b.x+=dx/l*(m-l)*k;b.z+=dz/l*(m-l)*k}}collide(b,b.r);b.blickZ=b.mensch&&f.st==='jagd'?ich:null;b.anim(dt);
 f.stauch*=Math.exp(-dt*11);f.kipp*=Math.exp(-dt*8);const c=Math.min(1,b.h*.5),ro=f.ro+f.kipp,k=b.k;k.rotation.x=ro;const gr=b.mensch?b.gr:1;k.position.z=-c*Math.sin(ro)/gr;const y=c*(1-Math.cos(ro))/gr;if(b.kern)k.position.y+=y*.2;else k.position.y=y}
// Aufblitzen und Zittern laufen in Echtzeit, auch im Standbild
function feindEcht(f,r){if(!f.an)return;f.blitz-=r;const g=f.b.un.glueh.value;if(f.blitz>0)g.setRGB(9,8.6,8);else{const q=f.glut||0,t=f.st==='taumel'?.2+.16*Math.sin(performance.now()*.012):0;g.setRGB(.24*q*q+t,.02*q+t*.8,.01*q+(f.typ==='stu'||f.typ==='lang'||f.typ==='ass'?.012:0)+(f.aura||0))}
 if(stopp>0&&f.zitt>0){const a=(Math.floor(performance.now()/24)%2?1:-1)*.028*Math.min(2,1/Math.sqrt(f.gew)+.4);f.b.g.position.x+=Math.cos(ich.yaw)*(a-(f.za||0));f.b.g.position.z-=Math.sin(ich.yaw)*(a-(f.za||0));f.za=a}else{f.za=0;if(stopp<=0)f.zitt=0}}

/* ---------- Bosse ---------- */
const wahl=(f,L)=>{let a=L[Math.random()*L.length|0];if(a===f.letzt)a=L[Math.random()*L.length|0];f.letzt=a;return a};
const bAtt=(f,a,h,s)=>{const k=(f.ph>1?.84:1)*(HART>1?.9:1);f.a=a;f.st='holt';f.t=f.h=h*k;f.sd=s;f.hit=false;f.jetzt=false;f.z=0};
const helfer=L=>L.forEach(t=>{const a=rnd(6.28),q=sperre||zonen[0];rufe(t,q.x+Math.sin(a)*q.r*.7,q.z+Math.cos(a)*q.r*.7,{helfer:1})});
function bossTick(f,dt,wach){({aus:ausTick,null:nullTick,welt:nullTick,rog:antiTick,anti:antiTick})[f.typ](f,dt,wach,abst(f.b,ich));if(f.an)koerperEnde(f,dt)}
function bossTot(f){f.st='tot';f.t=0;f.hp=0;f.glut=0;P.ziel=null;lupe=1.4;lupeF=.25;musikArt='';S.bruell(.7);git('a0',.8);marken.splice(0).forEach(k=>{scene.remove(k.o)});feinde.forEach(q=>{if(q!==f&&lebt(q)){q.hp=0;stirbt(q,rnd(6),{kraft:.5})}});lp(f.b.x,1.5,f.b.z,f.ects);f.vy=3;if(!f.b.mensch){f.b.schnell=3;Object.assign(f.b.zi,{ru:.9,aL:.4,aR:.4})}bossEnde(f)}

function ausTick(f,dt,wach,e){const b=f.b,z=winkel(b,ich),p2=f.ph>1;
 f.schwelle??=g=>{if(g.ph===1&&g.hp<g.hpM*.55){g.ph=2;g.st='wut';g.t=1.6;S.bruell(1);kick.w=.12;funk(['b4']);Object.assign(b.zi,{aL:-2.4,aR:-2.4,ru:-.3});helfer(['stu','stu','ele','ele']);return true}};
 if(!wach){b.sp*=.9;return}
 if(f.st==='jagd'){f.cd-=dt;b.schnell=6;if(e>4.2)lauf(b,ich.x,ich.z,f.v*(p2?1.35:1),dt,2.2);else{b.sp*=.9;b.yaw=dreh(b.yaw,z,dt*2.4)}if(f.cd<=0){const a=wahl(f,e<5.2?['stempel','stempel','feger','akten']:p2?['sprung','sprung','akten','stempel']:['akten','stempel','sprung']);if(a==='stempel'){bAtt(f,a,1.05,1.3);Object.assign(b.zi,{aR:-2.9,uR:-.5,ru:-.25,ry:-.2})}if(a==='feger'){bAtt(f,a,.9,.7);Object.assign(b.zi,{aL:-1.4,aR:-1.4,uL:0,uR:0,ry:-.8})}if(a==='akten'){bAtt(f,a,.8,p2?1.8:1.2);Object.assign(b.zi,{aL:-2.2,uL:-1,ru:-.15})}if(a==='sprung'){bAtt(f,a,.8,.95);Object.assign(b.zi,{ru:.4,aL:.5,aR:.5})}}}
 else if(f.st==='holt'){const q=1-f.t/f.h;f.glut=q;b.sp*=.85;b.yaw=dreh(b.yaw,z,dt*2.6);if(!f.jetzt&&f.t<.34)blinke(f);if(f.a==='stempel'&&!f.z&&f.t<.5){f.z=1;const w=winkel(b,ich),d=clamp(abst(b,ich),1.6,4.6);f.zx=b.x+Math.sin(w)*d;f.zz=b.z+Math.cos(w)*d;marke(f.zx,f.zz,2.1,f.t+.10,k=>{if(!lebt(f))return;knallfeld(k,26,f,'#ff6040');schock(k.x,k.z,14,false,p2?13:8);S.stapf(1.4);stempelBild(k.x,k.z)})}
  if(f.t<=0){f.st='schlag';f.t=f.h=f.sd;b.schnell=26;if(f.a==='stempel')Object.assign(b.zi,{aR:-.9,uR:0,ru:.62,ry:.15});if(f.a==='feger')S.schwung(),zisch(300,1200,.6,.3,0,'bandpass');if(f.a==='sprung'){f.vy=11.5;f.sx=(ich.x-b.x)/f.sd;f.sz=(ich.z-b.z)/f.sd;marke(ich.x,ich.z,3.2,f.sd,k=>{if(lebt(f)){knallfeld(k,28,f,'#ff6040');schock(k.x,k.z,14,false,11);S.stapf(1.6);kick.w=.15}})}}}
 else if(f.st==='schlag'){const q=1-f.t/f.h;f.glut*=.9;if(f.a==='feger'){b.yaw+=dt*6.283/f.h;if(!f.hit&&e<4.4&&ich.y<2.2){f.hit=true;aua(20,f,winkel(b,ich))}}
  if(f.a==='akten'){b.yaw=dreh(b.yaw,z,dt*2);f.z-=dt;if(f.z<=0){f.z=p2?.13:.2;const w=b.yaw+Math.sin(f.t*9)*.55;geschoss({art:'akte',x:b.x+Math.sin(w)*1.6,y:1.2,z:b.z+Math.cos(w)*1.6,vx:Math.sin(w)*9,vz:Math.cos(w)*9,dmg:10,von:f});zisch(1200,2400,.1,.08,0,'bandpass',0)}}
  if(f.a==='sprung'){b.y=Math.max(0,Math.sin(q*Math.PI)*3.4);b.x+=f.sx*dt;b.z+=f.sz*dt}
  if(f.t<=0){f.st='pause';f.t=f.a==='stempel'?.7:.9;f.cd=p2?rnd(.2,.8):rnd(.6,1.4);b.y=0}}
 else{b.sp*=.85;f.glut=0;b.schnell=6;if(f.t<=0){f.st='jagd';Object.assign(b.zi,{ru:0,aL:0,aR:0,uL:-.3,uR:-.3,ry:0})}}}
const stempelT=(()=>{let t;return()=>t??=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.rotate(-.2);g.strokeStyle=g.fillStyle='#c0140c';g.lineWidth=12;g.beginPath();g.arc(0,0,112,0,7);g.stroke();g.strokeRect(-116,-34,232,68);g.fillStyle='#000';g.globalCompositeOperation='destination-out';g.fillRect(-110,-28,220,56);g.globalCompositeOperation='source-over';g.fillStyle='#c0140c';g.font='900 40px Impact,sans-serif';g.textAlign='center';g.fillText('ABGELEHNT',0,15);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x})()})();
let stempelN=0;function stempelBild(x,z){const o=new T.Mesh(maG,new T.MeshBasicMaterial({map:stempelT(),transparent:true,depthWrite:false,opacity:.85}));o.position.set(x,.012+(stempelN++%8)*.0015,z);o.scale.setScalar(1.7);o.rotation.y=rnd(6);lvG.add(o)}

function puff(b,f='#8060ff'){for(let i=0;i<26;i++)teil(b.x+rnd(-.4,.4),b.y+rnd(0,2),b.z+rnd(-.4,.4),rnd(-2,2),rnd(-1,2),rnd(-2,2),rnd(.3,.7),f,rnd(.1,.3),0);stern(b.x,b.y+1.1,b.z,1.8,f,.16)}
function hiebBoss(f,clip,h){const s={hieb1:[0,.05,.68],hieb2:[0,.03,.68],hieb3:[.34,.53,.8]}[clip];f.clip=s;f.cn=clip;f.b.spiele(clip,{d:h*.8,von:s[0],bis:s[1],halt:true,fade:.1})}
function nullTick(f,dt,wach,e){const b=f.b,z=winkel(b,ich),p2=f.ph>1,Q_=sperre||zonen[0],wt=f.typ==='welt',FB=wt?'#6aa0ff':'#8060ff';f.aura=wt?.03:.05;b.wild=(b.wild||0)+((f.st==='schlag'?1:0)-(b.wild||0))*Math.min(1,dt*8);
 f.schwelle??=g=>{if(g.ph===1&&g.hp<g.hpM*.55){g.ph=2;g.st='wut';g.t=1.5;S.bruell(.6);kick.w=.12;funk(wt?['w6']:['n8']);helfer(['stu','stu']);puff(b);return true}};
 if(!wach){b.sp*=.9;return}
 if(f.st==='jagd'){f.cd-=dt;if(e>3.6)lauf(b,ich.x,ich.z,f.v,dt,4);else{b.sp*=.88;b.yaw=dreh(b.yaw,z,dt*6)}if(f.cd<=0){const a=wahl(f,e<3.8?['kombo','kombo','zonen','weg']:p2?['weg','kreide','zonen','sog']:['weg','kreide','zonen']);
   if(a==='kombo'){f.k=p2?3:2;bAtt(f,a,.62,.26);hiebBoss(f,'hieb1',.62)}if(a==='kreide'){bAtt(f,a,.7,.3);hiebBoss(f,'hieb2',.7)}if(a==='zonen'){bAtt(f,a,.7,p2?1.5:1);b.spiele('winken',{d:1.8,fade:.12})}if(a==='sog'){bAtt(f,a,.8,2.3);b.spiele('winken',{d:3,fade:.12})}
   if(a==='weg'){puff(b);S.klack();zisch(400,3000,.3,.3,0,'bandpass');const w=ich.yaw+Math.PI,p={x:ich.x+Math.sin(w)*2.2,z:ich.z+Math.cos(w)*2.2};collide(p,.5);b.x=p.x;b.z=p.z;b.yaw=winkel(b,ich);puff(b);f.k=p2?1:0;bAtt(f,'kombo',.72,.26);hiebBoss(f,'hieb3',.72)}}}
 else if(f.st==='holt'){f.glut=1-f.t/f.h;b.sp*=.85;b.yaw=dreh(b.yaw,z,dt*7);if(!f.jetzt&&f.t<.30)blinke(f);if(f.t<=0){f.st='schlag';f.t=f.h=f.sd;if(f.clip&&['kombo','kreide'].includes(f.a)){b.spiele(f.cn,{d:f.sd+.08,von:f.clip[1],bis:f.clip[2],halt:true,fade:.03});S.schwung()}
   if(f.a==='kreide'){const n=p2?9:5;for(let i=0;i<n;i++){const w=z+(i-(n-1)/2)*.17;geschoss({art:wt?'traene':'null',x:b.x+Math.sin(w)*.8,y:1.3,z:b.z+Math.cos(w)*.8,vx:Math.sin(w)*10,vz:Math.cos(w)*10,dmg:12,von:f})}zisch(700,2600,.25,.25,0,'bandpass')}
   if(f.a==='sog'){f.m=marke(b.x,b.z,5.6,2.3,k=>{if(lebt(f)){knallfeld(k,30,f);kick.w=.14}},[1.2,.7,4],1)}}}
 else if(f.st==='schlag'){const q=f.h-f.t;f.glut*=.9;
  if(f.a==='kombo'){if(q<.16&&e>1.1){b.x+=Math.sin(b.yaw)*9*dt;b.z+=Math.cos(b.yaw)*9*dt}if(!f.hit&&q>=.09&&treffP(f,{vorn:1.3,rad:1.25})){f.hit=true;aua(f.cn==='hieb3'?24:16,f,b.yaw)}}
  if(f.a==='zonen'){f.z-=dt;if(f.z<=0){f.z=p2?.24:.3;const vx=ich.sp*Math.sin(ich.ri)*.5,vz=ich.sp*Math.cos(ich.ri)*.5,p={x:ich.x+vx+rnd(-.8,.8),z:ich.z+vz+rnd(-.8,.8)};marke(p.x,p.z,1.55,1.0,k=>knallfeld(k,18,f),[1.4,.8,4.4],1);ton('sine',220,90,.4,.12)}}
  if(f.a==='sog'){const w=winkel(ich,b),v=(P.akt==='dash'?1.5:3.6)*(e>.8?1:0);if(ich.y<3){ich.x+=Math.sin(w)*v*dt;ich.z+=Math.cos(w)*v*dt}for(let i=0;i<2;i++){const a=rnd(6.28),r=rnd(3,6);teil(b.x+Math.sin(a)*r,rnd(.1,2),b.z+Math.cos(a)*r,-Math.sin(a)*6,0,-Math.cos(a)*6,.5,'#8a60ff',.12,0)}}
  if(f.t<=0){if(f.a==='kombo'&&f.k-->0&&e<5){const c=['hieb2','hieb1','hieb3'][f.k%3]||'hieb3';bAtt(f,'kombo',.36,.26);hiebBoss(f,c,.36)}else{f.st='pause';f.t=.75;f.cd=p2?rnd(.15,.6):rnd(.4,1)}}}
 else{b.sp*=.85;f.glut=0;if(f.t<=0){f.st='jagd';b.stopp()}}}

function antiTick(f,dt,wach,e){const b=f.b,z=winkel(b,ich),p2=f.ph>1;f.aura=.04;
 f.schwelle??=g=>{if(g.spiegel)return;if(g.typ==='rog'){if(g.ph===1&&g.hp<g.hpM*.5){g.ph=2;g.st='wut';g.t=1;funk(['f5']);S.bruell(.3);kick.w=.08;return true}return}};
 if(!wach){b.sp*=.9;return}
 // weicht manchmal aus, wenn Maiki zuschlägt
 if(f.st==='jagd'&&P.akt==='schlag'&&P.ph===1&&e<2.6&&!f.wich&&f.ph<3){f.wich=1;if(rnd()<.32){f.st='weich';f.t=.34;f.ww=winkel(ich,b)+f.seite*.7;b.spiele('rolle',{d:.42,von:.1,bis:.9,fade:.04});S.rolle()}}if(P.akt!=='schlag')f.wich=0;
 if(f.st==='weich'){b.x+=Math.sin(f.ww)*8.5*dt;b.z+=Math.cos(f.ww)*8.5*dt;if(f.t<=0){f.st='jagd';f.cd=Math.min(f.cd,.15);b.stopp()}return}
 if(f.st==='jagd'){f.cd-=dt;if(e>2.6)lauf(b,ich.x,ich.z,f.v,dt,6);else{b.sp*=.88;b.yaw=dreh(b.yaw,z,dt*8)}if(f.cd<=0){const a=wahl(f,e<3.2?['kombo','kombo','sprung']:['stoss','stoss','sprung',p2&&f.typ==='anti'?'grav':'stoss']);
   if(a==='kombo'){f.k=p2?4:3;bAtt(f,a,.52,.24);hiebBoss(f,'hieb1',.52)}if(a==='stoss'){bAtt(f,a,.6,.42);hiebBoss(f,'hieb2',.6)}if(a==='sprung'){bAtt(f,a,.5,.72);hiebBoss(f,'hieb3',.5)}if(a==='grav'){bAtt(f,a,.7,.4);b.spiele('winken',{d:1.4,fade:.1})}}}
 else if(f.st==='holt'){f.glut=1-f.t/f.h;b.sp*=.85;b.yaw=dreh(b.yaw,z,dt*9);if(!f.jetzt&&f.t<.27)blinke(f);if(f.t<=0){f.st='schlag';f.t=f.h=f.sd;if(f.a!=='grav'){b.spiele(f.cn,{d:f.sd+(f.a==='sprung'?0:.08),von:f.clip[1],bis:f.clip[2],halt:true,fade:.03});S.schwung()}if(f.typ==='anti')git('m'+(Math.random()*3|0),.28,.94);
   if(f.a==='sprung'){f.sx=(ich.x-b.x)/f.sd;f.sz=(ich.z-b.z)/f.sd;marke(ich.x,ich.z,2.2,f.sd,k=>{if(lebt(f)){knallfeld(k,22,f,'#ff5040');schock(k.x,k.z,12,false,p2?11:7);f.typ==='anti'&&git('a3',.35,.94)}})}
   if(f.a==='grav'){const w=z;for(let i=0;i<3;i++)marke(ich.x+Math.sin(w+i*2.1)*i*1.3,ich.z+Math.cos(w+i*2.1)*i*1.3,2,1.1+i*.25,k=>knallfeld(k,18,f,'#ff5040'),[4,.6,.4],1)}}}
 else if(f.st==='schlag'){const q=f.h-f.t;f.glut*=.9;
  if(f.a==='kombo'){if(q<.15&&e>1){b.x+=Math.sin(b.yaw)*10*dt;b.z+=Math.cos(b.yaw)*10*dt}if(!f.hit&&q>=.08&&treffP(f,{vorn:1.1,rad:1.1})){f.hit=true;aua(f.cn==='hieb3'?20:12,f,b.yaw);f.typ==='anti'&&git('a'+(Math.random()*4|0),.3,.94)}}
  if(f.a==='stoss'){b.x+=Math.sin(b.yaw)*14*dt;b.z+=Math.cos(b.yaw)*14*dt;b.sp=6;if(!f.hit&&treffP(f,{vorn:.7,rad:1})){f.hit=true;aua(18,f,b.yaw)}}
  if(f.a==='sprung'){b.y=Math.sin(clamp(q/f.h,0,1)*Math.PI)*2.6;b.x+=f.sx*dt;b.z+=f.sz*dt}
  if(f.t<=0){b.y=0;if(f.a==='kombo'&&f.k-->0&&e<4.5){const c=f.k?['hieb1','hieb2'][f.k%2]:'hieb3';bAtt(f,'kombo',f.k?.26:.5,.24);hiebBoss(f,c,f.k?.26:.5)}else{f.st='pause';f.t=.7;f.cd=p2?rnd(.1,.5):rnd(.3,.9)}}}
 else{b.sp*=.85;f.glut=0;if(f.t<=0){f.st='jagd';b.stopp()}}}
ART.vog={...ART.stu,n:'Vogelscheuche',hp:52,ects:5};
ART.spiegel={n:'Spiegelbild',hp:60,gew:1,ects:3,v:4.6,rad:2.2,A:ART.stu.A};
