// Der Treffer in fünf Schritten: 1 Blitz, 2 Sound, 3 Teilchen, 4 Rückstoß, 5 Ruck und Standbild.
// Jeder Schritt hat einen Regler (REG), 1 = Vorgabe, 0 = aus.
const REG0={blitz:1,ton:1,funken:1,stoss:1,ruck:1,frost:1,parry:1,musik:.7,stimme:1,ruck:1,empf:1,umk:0},REG={...REG0};
try{Object.assign(REG,JSON.parse(localStorage.getItem('maiki.regler')||'{}'))}catch{}
let stopp=0,lupe=0,lupeF=.3,zoomK=0;const kick={x:0,y:0,z:0,vx:0,vy:0,vz:0,w:0};

/* ---------- Schritt 2: der Knall, Einsatz ohne Anlauf genau im Trefferbild ---------- */
let knallBus=null;
function knallBau(){if(knallBus||!ac)return knallBus;const w=ac.createWaveShaper(),n=1024,k=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;k[i]=Math.tanh(x*2.6)}w.curve=k;const g=ac.createGain();g.gain.value=.85;w.connect(g);g.connect(ac.destination);const h=ac.createGain();h.gain.value=.10;w.connect(h);h.connect(hall);return knallBus=w}
function stoss(v,d,t=0){const g=ac.createGain(),a=ac.currentTime+t;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0006,a+d);g.connect(knallBau());return[g,a]}
function knRausch(typ,f0,f1,q,v,d,t=0){const[g,a]=stoss(v,d,t),s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=rausch;b.type=typ;b.Q.value=q;b.frequency.setValueAtTime(f0,a);b.frequency.exponentialRampToValueAtTime(f1,a+d);s.connect(b);b.connect(g);s.start(a,Math.random()*1.5,d+.02)}
function knTon(typ,f0,f1,v,d,t=0){const[g,a]=stoss(v,d,t),o=ac.createOscillator();o.type=typ;o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+d*.7);o.connect(g);o.start(a);o.stop(a+d+.02)}
function knall(kraft,art){if(!ac||REG.ton<=0)return;const r=REG.ton,j=rnd(.92,1.09),k=clamp(kraft,.2,1.8);
 knRausch('highpass',3800*j,2200,.7,.95*r,.028);knRausch('bandpass',1500*j,420,1.1,1.5*r,.07+.03*k);knTon('sine',(250-60*k)*j,52,.95*r*(.6+.4*k),.11+.08*k);
 if(k>.7){knTon('sine',88*j,30,1.0*r*k*.8,.30);knRausch('lowpass',700,110,.8,.9*r*k*.7,.20)}
 if(k>1.1)for(let i=0;i<4;i++)knRausch('bandpass',rnd(600,2400),300,3,.55*r,.04,.012+i*.019);
 if(art==='holz')knTon('triangle',880*j,610,.5*r,.06);
 if(art==='pfanne'){for(const[f,v,d]of[[612,.42,.55],[1467,.25,.42],[2210,.16,.3],[3380,.08,.2]])knTon('sine',f*j,f*j*.995,v*r,d)}
 if(art==='hellbird'){knTon('triangle',2300*j,1900,.18*r,.25);knRausch('highpass',5200,7600,.8,.25*r,.16)}}
const panzer=()=>{if(!ac)return;knTon('triangle',1900,1700,.35*REG.ton,.16);knRausch('highpass',5000,3000,.8,.5*REG.ton,.05)};

/* ---------- Schritt 3: Funken und Splitter fliegen in Schlagrichtung ---------- */
const FN=220,fk=[...Array(FN)].map(()=>({l:0})),funkO=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),FN);funkO.frustumCulled=false;funkO.castShadow=false;let fI=0;funkO.setColorAt(0,new T.Color());scene.add(funkO);
const _fm=new T.Matrix4(),_fq=new T.Quaternion(),_fp=new T.Vector3(),_fs=new T.Vector3(),_fd=new T.Vector3(),_fz=new T.Vector3(0,0,1),_fco=new T.Color();
function funke(x,y,z,vx,vy,vz,l,farbe,hell,dick,lang,g=14){const p=fk[fI];const b=boden(x,z);Object.assign(p,{b,x,y:y+b,z,vx,vy,vz,l,m:l,dick,lang,g});funkO.setColorAt(fI,_fco.set(farbe).multiplyScalar(hell));funkO.instanceColor.needsUpdate=true;fI=(fI+1)%FN}
function funkenTick(dt){for(let i=0;i<FN;i++){const p=fk[i];if(p.l<=0){_fm.makeScale(0,0,0);funkO.setMatrixAt(i,_fm);continue}p.l-=dt;const w=Math.exp(-dt*3.2);p.vx*=w;p.vz*=w;p.vy=p.vy*w-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.b+.02){p.y=p.b+.02;p.vy*=-.4}
  _fd.set(p.vx,p.vy,p.vz);const v=_fd.length()||1;_fq.setFromUnitVectors(_fz,_fd.divideScalar(v));const q=Math.min(1,p.l/p.m*1.6);_fm.compose(_fp.set(p.x,p.y,p.z),_fq,_fs.set(p.dick*q,p.dick*q,Math.min(.55,Math.max(p.dick,p.lang*v*.022))*q));funkO.setMatrixAt(i,_fm)}funkO.instanceMatrix.needsUpdate=true}
function funken(x,y,z,dir,kraft,art,krit){if(REG.funken<=0)return;const n=Math.round((10+22*kraft)*REG.funken),dx=Math.sin(dir),dz=Math.cos(dir);
 for(let i=0;i<n;i++){const s=rnd(-1,1)*.62,v=rnd(4,11)*(.7+.55*kraft),a=dir+s,hoch=rnd(-.5,4.2)*(.7+.4*kraft);funke(x,y,z,Math.sin(a)*v,hoch,Math.cos(a)*v,rnd(.16,.42),krit?'#fff0b8':i%3?'#ffc061':'#fff4dc',krit?6:4,rnd(.010,.020)*(1+.35*kraft),3.4)}
 const m=Math.round((4+10*kraft)*REG.funken);for(let i=0;i<m;i++){const a=dir+rnd(-.8,.8),v=rnd(2,6.5)*(.7+.5*kraft);funke(x,y,z,Math.sin(a)*v,rnd(1,5),Math.cos(a)*v,rnd(.5,1),['#7a5a44','#4d3a30','#a5815e'][i%3],1,rnd(.03,.07),.2,18)}
 for(let i=0;i<5+8*kraft;i++)teil(x+rnd(-.1,.1),y+rnd(-.2,.2),z+rnd(-.1,.1),dx*rnd(1,4)+rnd(-1,1),rnd(.2,1.6),dz*rnd(1,4)+rnd(-1,1),rnd(.25,.55),'#6a5348',rnd(.25,.55)*(.7+.4*kraft),0)}
// heller Stern am Trefferpunkt, steht nur wenige Bilder
const sterne=[...Array(6)].map(()=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:{a:{value:1},w:{value:0},f:{value:new T.Color(1,1,1)}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float a,w;uniform vec3 f;void main(){float r=length(u),t=atan(u.y,u.x)+w;float z=pow(abs(cos(t*3.)),22.)*.75+pow(abs(cos(t*2.+.7)),40.)*.45;float s=smoothstep(1.,0.,r/(.18+z*.82));float k=smoothstep(.34,0.,r);float ring=smoothstep(.06,0.,abs(r-a*.9))*.5;gl_FragColor=vec4(f*(s*s*2.6+k*4.+ring)*(1.-a),1.);}'});const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.visible=false;o.renderOrder=9;scene.add(o);return{o,m,t:1,d:1}});let stI=0;
function stern(x,y,z,g,f,d=.13){const s=sterne[stI];stI=(stI+1)%6;s.o.position.set(x,y+boden(x,z),z);s.o.scale.setScalar(g);s.t=0;s.d=d;s.m.uniforms.f.value.set(f).multiplyScalar(1.6);s.m.uniforms.w.value=rnd(6);s.o.visible=true}
function sterneTick(dt){for(const s of sterne)if(s.o.visible){s.t+=dt;const a=s.t/s.d;if(a>=1){s.o.visible=false;continue}s.m.uniforms.a.value=a;s.o.quaternion.copy(camera.quaternion)}}

/* ---------- Schritt 5: gerichteter Ruck, danach federt die Kamera zurück ---------- */
function ruck(dir,kraft){const k=REG.ruck*(ruhig?.15:1);kick.vx+=Math.sin(dir)*kraft*2.6*k;kick.vz+=Math.cos(dir)*kraft*2.6*k;kick.vy-=kraft*1.1*k;kick.w=Math.max(kick.w,kraft*.055*k);zoomK=Math.max(zoomK,kraft*.045*k)}
function ruckTick(dt){const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++)for(const a of['x','y','z']){kick['v'+a]+=(-kick[a]*420-kick['v'+a]*26)*h;kick[a]+=kick['v'+a]*h}kick.w*=Math.exp(-dt*13);zoomK*=Math.exp(-dt*11)}
const frost=s=>{stopp=Math.max(stopp,s*REG.frost)};

/* alles zusammen */
function einschlag(f,o){const k=o.kraft;f.blitz=REG.blitz>0?(.045+.028*k)*REG.blitz:0;f.zitt=1;
 knall(k,o.art);funken(o.x,o.y,o.z,o.dir,k,o.art,o.krit);if(REG.funken>0)stern(o.x,o.y,o.z,(.75+.85*k)*Math.min(1.4,REG.funken),o.krit?'#ffd87a':'#fff1d6',.10+.05*k);
 ruck(o.dir,k);frost(.042+.058*k);if(o.krit){lupe=.42;lupeF=.28}}

/* ---------- Schweif der Waffe ---------- */
const SN=64,swP=new Float32Array(SN*6),swA=new Float32Array(SN*2),swG=new T.BufferGeometry();{swG.setAttribute('position',new T.BufferAttribute(swP,3));swG.setAttribute('al',new T.BufferAttribute(swA,1));const e=new Float32Array(SN*2),I=[];for(let i=0;i<SN;i++){e[i*2+1]=1;if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}swG.setAttribute('rand',new T.BufferAttribute(e,1));swG.setIndex(I)}
const swM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{f:{value:new T.Color(1,.8,.5)}},vertexShader:'attribute float al,rand;varying float a,r;void main(){a=al;r=rand;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a,r;uniform vec3 f;void main(){float k=a*a*(.12+.88*pow(r,2.2))*smoothstep(1.,.93,r);gl_FragColor=vec4(f*k,1.);}'}),schweif=new T.Mesh(swG,swM);schweif.frustumCulled=false;scene.add(schweif);let spur_=[];
function schweifTick(dt,an,w,laenge,farbe){for(const s of spur_)s.t+=dt;spur_=spur_.filter(s=>s.t<.15);if(an&&w){w.updateWorldMatrix(true,false);const a=new T.Vector3(0,laenge*.3,0).applyMatrix4(w.matrixWorld),b=new T.Vector3(0,laenge,0).applyMatrix4(w.matrixWorld);if(dt>0)spur_.push({a,b,t:0});swM.uniforms.f.value.set(farbe).multiplyScalar(1.5)}
 const n=spur_.length;schweif.visible=n>2;if(n<3)return;const cr=(p,k,t,o)=>{const q=i=>p[clamp(i,0,n-1)][k],i=Math.floor(t),f=t-i,a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);for(const e of['x','y','z'])o[e]=.5*(2*b[e]+(c[e]-a[e])*f+(2*a[e]-5*b[e]+4*c[e]-d[e])*f*f+(3*b[e]-a[e]-3*c[e]+d[e])*f*f*f);return o};
 for(let i=0;i<SN;i++){const t=i/(SN-1)*(n-1);cr(spur_,'a',t,_fp).toArray(swP,i*6);cr(spur_,'b',t,_fp).toArray(swP,i*6+3);const j=Math.min(n-1,Math.round(t)),al=clamp(1-spur_[j].t/.15,0,1)*Math.min(1,i/6);swA[i*2]=swA[i*2+1]=al}for(const k of['position','al'])swG.attributes[k].needsUpdate=true}
