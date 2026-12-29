// Licht: Zeichner, Himmel, Stimmungen, Nachbearbeitung, Qualitätsstufen
const T=window.THREE,$=i=>document.getElementById(i);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const grob=matchMedia('(pointer:coarse)').matches;
// Alles, was die Schattierer gemeinsam brauchen
const U={uR:{value:-10},uC:{value:new T.Vector2()},uT:{value:0},uSR:{value:new T.Vector3(-.7,.3,-.62).normalize()},uSC:{value:new T.Color()},uGlut:{value:new T.Color()},uWind:{value:1},uIch:{value:new T.Vector3()},uNacht:{value:0},uSpT:{value:null},uSpM:{value:new T.Matrix4()},uSpA:{value:new T.Vector2()},uSG:{value:.016},uSM:{value:new T.Vector3(48,0,0)},uRausch:{value:window.BILD.rauschen},uFein:{value:1}};
/* Prozedurales Rauschen: wird für jeden Bildpunkt berechnet, wiederholt sich also nie.
   gn = Gradientenrauschen, fbm = mehrere Lagen übereinander, warp = in sich verdrehtes Rauschen, vn3 = räumlich */
const RAUSCHEN=`
vec2 pnH2(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy)*2.-1.;}
float pnH1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(pnH2(i),f),dot(pnH2(i+vec2(1.,0.)),f-vec2(1.,0.)),u.x),mix(dot(pnH2(i+vec2(0.,1.)),f-vec2(0.,1.)),dot(pnH2(i+1.),f-1.),u.x),u.y)*1.35;}
float fbm(vec2 p,int n){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<6;i++){if(i>=n)break;s+=gn(p)*a;p=m*p+17.3;a*=.5;}return s;}
float warp(vec2 p,int n){vec2 q=vec2(fbm(p+3.1,2),fbm(p+vec2(7.7,1.3),2));return fbm(p+q*1.9,n);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(pnH1(i),pnH1(i+vec3(1,0,0)),f.x),mix(pnH1(i+vec3(0,1,0)),pnH1(i+vec3(1,1,0)),f.x),f.y),mix(mix(pnH1(i+vec3(0,0,1)),pnH1(i+vec3(1,0,1)),f.x),mix(pnH1(i+vec3(0,1,1)),pnH1(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* Nebel: dichter am Boden, warm in Richtung Sonne */
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vNb;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvNb=mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear,fogFar;uniform vec3 uSR,uGlut;varying vec3 vNb;\n#endif';
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{vec3 nd=transpose(mat3(viewMatrix))*vNb;float nl=length(nd);float ny=cameraPosition.y+nd.y;float nk=max(0.,nl-fogNear)/(fogFar-fogNear);
float nf=1.-exp(-pow(nk*1.7,1.25));nf*=mix(1.,.35,smoothstep(3.,46.,ny));float ng=pow(max(dot(nd/max(nl,.001),uSR),0.),7.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uGlut*ng*.55,clamp(nf,0.,1.));}
#endif`;
/* Umgebungsverdeckung aus den Karten: Rotkanal der Roughness Map, 0 = offen, 1 = ganz verdeckt */
T.ShaderChunk.aomap_fragment=T.ShaderChunk.aomap_fragment.replace('#ifdef USE_AOMAP','#if defined(USE_AOMAP)||defined(FUGE)||defined(USE_ROUGHNESSMAP)').replace(/float ambientOcclusion = [^;]*;/,'\n#ifdef FUGE\nfloat ambientOcclusion=1.-clamp(FUGE,0.,1.);\n#elif defined(USE_ROUGHNESSMAP)\nfloat ambientOcclusion=1.-texelRoughness.r;\n#else\nfloat ambientOcclusion=texture2D(aoMap,vAoMapUv).r;\n#endif\nreflectedLight.directDiffuse*=mix(1.,ambientOcclusion,.35);');
/* Weiche Schatten (PCSS): erst suchen, wie weit der Schattenwerfer entfernt ist, dann entsprechend breit filtern.
   Direkt am Fuß scharf, mit dem Abstand immer weicher. uSG = scheinbare Größe der Lichtquelle, uSM = Kartenbreite in m, Suchproben, Filterproben */
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(','uniform float uSG;uniform vec3 uSM;\nfloat getShadowHart(').replace('vec2 cubeToUV(',`
vec2 vogel(float i,float n,float w){float r=sqrt((i+.5)/n),a=i*2.3999632+w;return r*vec2(cos(a),sin(a));}
float getShadow(sampler2D m,vec2 gr,float st,float bi,float ra,vec4 sc){
 if(uSM.y<.5)return getShadowHart(m,gr,st,bi,ra,sc);
 vec3 c=sc.xyz/sc.w;vec3 dx=dFdx(c),dy=dFdy(c);if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
 float det=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(det)>1e-12?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det:vec2(0.);float gm=length(g),mx=uSM.x/149.*4.5;g*=min(1.,mx/max(gm,1e-5));
 float w=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float z=c.z+bi*.6,tx=1./gr.x;
 float su=min(uSG*16.,1.)/uSM.x,s=0.,n=0.;int nb=int(uSM.y),nf=int(uSM.z);
 for(int i=0;i<16;i++){if(i>=nb)break;vec2 o=vogel(float(i),uSM.y,w)*su;float d=unpackRGBAToDepth(textureLod(m,c.xy+o,0.));float v=z+dot(g,o)-length(o)*.12;if(d<v){s+=d;n+=1.;}}
 if(n<.5)return 1.;
 float ab=max(0.,(z-s/n)*149.);float rf=clamp(ab*uSG/uSM.x,tx*1.3,su);float l=0.;
 for(int i=0;i<32;i++){if(i>=nf)break;vec2 o=vogel(float(i),uSM.z,w)*rf;float d=unpackRGBAToDepth(textureLod(m,c.xy+o,0.));l+=clamp((d-(z+dot(g,o)-length(o)*.10))*149./.05+1.,0.,1.);}
 return mix(1.,l/uSM.z,st);}
vec2 cubeToUV(`);
/* Spiegelungen auf ebenen Flächen: die Szene wird von unterhalb der Ebene noch einmal gezeichnet.
   spg(Weltort, Kräuselung, Unschärfe) holt das Spiegelbild, spf ist der Fresnel-Anteil */
const SPG=`uniform sampler2D uSpT;uniform mat4 uSpM;uniform vec2 uSpA;
vec3 spg(vec3 w,vec2 k,float un){vec4 s=uSpM*vec4(w,1.);vec2 q=s.xy/s.w+k;if(un<.0005)return min(textureLod(uSpT,q,0.).rgb,vec3(12.));vec3 c=vec3(0.);float j=6.283*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<8;i++){float a=float(i)*2.39996+j,r=sqrt((float(i)+.5)/8.)*un;c+=min(textureLod(uSpT,q+vec2(cos(a)*.7,sin(a)*1.5)*r,0.).rgb,vec3(6.));}return c/8.;}
float spf(float nv,float f0){return f0+(1.-f0)*pow(clamp(1.-nv,0.,1.),5.);}
`;
/* Subsurface Scattering. HAUTL: Licht läuft unter der Haut weiter, Rot am weitesten, deshalb eine weiche rote Schattenkante.
   HAUTD: Durchleuchten (Ohren, Finger, Nase), die Dicke kommt aus der Schattenkarte. BLATTL: Blätter und Halme lassen Licht von hinten durch */
const LPF=T.ShaderChunk.lights_physical_pars_fragment,LD='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';
const HAUTL=LPF.replace(LD,`{float nl=dot(geometryNormal,directLight.direction);vec3 w=vec3(.42,.16,.09);vec3 h=clamp((vec3(nl)+w)/(1.+w),0.,1.);h=h*h*(3.-2.*h)*.35+h*.65;h/=1.+w*.55;reflectedLight.directDiffuse+=directLight.color*h*BRDF_Lambert(material.diffuseColor);}`);
const HAUTD=`#include <lights_fragment_end>
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
{vec3 c=vDirectionalShadowCoord[0].xyz;vec3 sv=(viewMatrix*vec4(uSR,0.)).xyz;float nl=dot(normal,sv);if(nl<.45&&c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99){float d=0.;for(int i=0;i<4;i++)d+=max(0.,(c.z-unpackRGBAToDepth(textureLod(directionalShadowMap[0],c.xy+(vec2(float(i&1),float(i>>1))-.5)*.0006,0.)))*149.-.045);d*=.25;
 vec3 t=vec3(.95,.30,.14)*exp(-d*vec3(17.,48.,85.));float k=smoothstep(.45,-.25,nl)*(.55+.9*pow(max(dot(normalize(vViewPosition),-sv),0.),3.));reflectedLight.directDiffuse+=uSC*t*k*sqrt(material.diffuseColor)*RECIPROCAL_PI*.85;}}
#endif`;
const BLATTL=LPF.replace(LD,LD+`{float nl=dot(geometryNormal,directLight.direction),b=pow(max(dot(geometryViewDir,-directLight.direction),0.),3.);reflectedLight.directDiffuse+=directLight.color*(max(-nl,0.)*.75+b*.35+.05)*BRDF_Lambert(material.diffuseColor*vec3(1.15,1.05,.42))*BLATTK;}`);
const HAUTV=s=>{s.vertexShader=s.vertexShader.replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g,'(directionalLightShadows[ i ].shadowNormalBias+.028)'))};
const gemein=s=>{for(const k in U)s.uniforms[k]=U[k]};
T.Material.prototype.onBeforeCompile=gemein;T.Material.prototype.customProgramCacheKey=()=>'g';
const flick=(m,key,f)=>{m.onBeforeCompile=s=>{gemein(s);f(s)};m.customProgramCacheKey=()=>key;return m};

const renderer=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',stencil:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.info.autoReset=false;
const scene=new T.Scene();scene.fog=new T.Fog(0xb9d3dc,20,190);
const camera=new T.PerspectiveCamera(55,1,.08,900);

/* ---------- Himmel ---------- */
const himmelU={oben:{value:new T.Color()},unten:{value:new T.Color()},boden:{value:new T.Color()},wl:{value:new T.Color()},ws:{value:new T.Color()},menge:{value:.5},sterne:{value:0},uGlut:U.uGlut,uSR:U.uSR,uT:U.uT,rau:U.uRausch,uFein:U.uFein,scheibe:{value:1}};
/* HDR-Himmel: je Stimmung ein 360°-Bild, 4096x1024, selbst gerechnet (Volumenwolken, Sonne an der Stelle des Schattenlichts).
   Gespeichert als x=(c/(1+c))^(1/2.2), so passen Helligkeiten bis weit über 1 in ein normales Bild */
const SONNE={leere:0,null:0,stadt:.977,grau:0,nacht:.009,krater:.041,ruhe:.005,heimweg:.35,morgen:1,band:.10},HDR={},himL={},himR=[];
const himLeer=new T.DataTexture(new Uint8Array([150,150,150,255]),1,1);himLeer.needsUpdate=true;
// Himmelsbild erst entpacken, wenn die Stimmung kommt; höchstens drei liegen auf der Grafikkarte
function himHol(n){return himL[n]??=(async()=>{const b=window.BILD['himmel_'+n],kl=STUFE===0;let i;try{i=await createImageBitmap(b,kl?{resizeWidth:2048,resizeHeight:512,resizeQuality:'high'}:{})}catch{i=await createImageBitmap(b)}const t=new T.Texture(i);t.flipY=false;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;i.close?.()};HDR[n]=t;himR.push(n);while(himR.length>(STUFE?3:2)){const k=himR.findIndex(q=>q!==stZ&&HDR[q]!==himmelU.hA.value&&HDR[q]!==himmelU.hB.value);if(k<0)break;const q=himR.splice(k,1)[0];HDR[q].dispose();delete HDR[q];delete himL[q]}return t})()}
Object.assign(himmelU,{hA:{value:himLeer},hB:{value:himLeer},hM:{value:0}});
const himmelM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:himmelU,vertexShader:'varying vec3 p;void main(){p=position;vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=q.xyww;}',
fragmentShader:`varying vec3 p;uniform vec3 boden,uGlut,uSR;uniform float scheibe,hM;uniform sampler2D hA,hB;
vec3 hol(sampler2D t,vec2 q){vec3 x=pow(min(texture2D(t,vec2(q.x,1.-q.y)).rgb,vec3(.985)),vec3(2.2));return x/(1.-x);}
void main(){vec3 d=normalize(p);vec2 q=vec2(atan(d.z,d.x)/6.2831853+.5,pow(clamp(asin(clamp(d.y,-1.,1.))/1.5707963,0.,1.),.6666667));vec3 c=hol(hA,q);if(hM>.001)c=mix(c,hol(hB,q),hM);
 float sch=smoothstep(.99965,.9999,dot(d,uSR));c+=mix(uGlut,vec3(1.,.9,.75),.5)*sch*7.*scheibe;
 c=mix(c,boden,smoothstep(.0,-.06,d.y));gl_FragColor=vec4(c,1.);}`});
const LICHTG={leere:.022,null:.03,stadt:.016,grau:.06,nacht:.022,krater:.03,ruhe:.022,heimweg:.03,morgen:.014,band:.016};let himZ='',himS=0;
let himHart=true;
function himmel(dt,hart){const u=himmelU;if(hart)himHart=true;if(himZ!==stZ||(himHart&&u.hA.value!==HDR[stZ])){if(!HDR[stZ])himHol(stZ);else{if(himHart){u.hA.value=u.hB.value=HDR[stZ];u.hM.value=0;umZ=0;himHart=false}else{u.hA.value=u.hM.value>.5?u.hB.value:u.hA.value;u.hB.value=HDR[stZ];u.hM.value=0}himZ=stZ}}else himHart=false;if(u.hA.value!==u.hB.value){u.hM.value+=dt*.45;if(u.hM.value>=1){u.hA.value=u.hB.value;u.hM.value=0}}himS+=(SONNE[stZ]-himS)*(hart?1:1-Math.exp(-dt*2));u.scheibe.value=himS;{const[a,b]=VOL[stZ],k=hart?1:1-Math.exp(-dt);volD+=(a-volD)*k;volH+=(b-volH)*k}U.uSG.value+=(LICHTG[stZ]-U.uSG.value)*(hart?1:1-Math.exp(-dt))}
const sky=new T.Mesh(new T.SphereGeometry(800,48,32),himmelM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const umS=new T.Scene();{const m=new T.Mesh(sky.geometry,himmelM);umS.add(m)}const pmrem=new T.PMREMGenerator(renderer);let umT=null;
function umgebung(){himmelU.scheibe.value=0;const n=pmrem.fromScene(umS,.02,1,900);himmelU.scheibe.value=himS;scene.environment=n.texture;umT?.dispose();umT=n}

const hemi=new T.HemisphereLight(0xcfe6f5,0x6b5a3c,.4);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe2b0,3.1);sun.castShadow=true;sun.shadow.bias=-.00025;sun.shadow.normalBias=.012;scene.add(sun,sun.target);

/* ---------- Stimmungen ---------- */
// oben, unten, Glut, Nebel, Boden, Wolke hell, Wolke Schatten, Sonne | nah, fern, SonneI, UmgebungI, Menge, Sterne, Nacht, Belichtung, Sättigung, Schattenton(rgb), Lichtton(rgb) | Sonnenrichtung
const st_=(c,z,d,sch=[0,0,0],li=[1,1,1])=>({c,z,d:new T.Vector3(...d).normalize(),sch,li});
const ST={
 leere:st_(['#241c4a','#7a4aa0','#7a5cff','#2c2450','#120e26','#c090e0','#403060','#c8d4ff'],[20,170,3.6,2.3,.5,0,.55,1.30,1.04],[-.55,.62,-.42],[.004,.002,.018],[1.0,1.0,1.03]),
 null:st_(['#2a1210','#8a3a18','#ff5a1c','#3a1712','#140806','#f09050','#402018','#ffb080'],[18,170,4.0,2.3,.6,0,.7,1.32,1.02],[.35,.55,.62],[.010,.0,.010],[1.05,1,.95]),
 stadt:st_(['#3f6b96','#e8b37c','#ff9a48','#c9a585','#4a4030','#ffd9ae','#8a6f7a','#ffc384'],[24,280,7.2,1.75,.55,0,.12,1.26,1.10],[-.74,.27,-.62],[.004,.004,.016],[1.04,1,.94]),
 grau:st_(['#5f6c76','#b9b3a6','#e8c79a','#a7a49c','#3c3a34','#d9d4ca','#7d7f84','#ffe0b8'],[6,95,1.5,.9,.95,0,.3,1.0,.72],[-.6,.42,-.5],[.0,.004,.01],[1,1,.98]),
 nacht:st_(['#3c4a78','#d0a07c','#ff9450','#7a6460','#3a3028','#ecb890','#5a4c66','#ffb27c'],[12,185,6.4,3.8,.60,.12,.6,1.32,1.0],[-.66,.30,-.7],[.006,.002,.018],[1.04,1,.95]),
 krater:st_(['#141a2c','#6a3826','#ff6a30','#33272a','#141214','#8a5040','#1c1c28','#ffc09a'],[16,150,4.2,2.6,.85,.25,1,1.35,.98],[-.5,.42,-.6],[.0,.004,.016],[1.05,1,.95]),
 ruhe:st_(['#3d5a86','#e6b48c','#ff9a58','#8a7a80','#2a2624','#f0c4a0','#6a6680','#ffd0a0'],[14,190,4.6,1.9,.42,.3,1,1.28,1.02],[-.62,.34,-.6],[.0,.004,.014],[1.03,1,.97]),
 heimweg:st_(['#17365f','#b98c70','#ff8a48','#3c4860','#1a1a24','#d89a80','#34405e','#8fa6e0'],[12,180,1.5,1.15,.5,.55,1,1.4,1.0],[-.72,.34,-.55],[.0,.006,.026],[1.05,1,1]),
 morgen:st_(['#4a8fd0','#ffe1bd','#ffc78a','#e6d2bd','#6a624a','#fff2dc','#c8c4d0','#ffdfb4'],[34,380,5.8,1.35,.26,0,0,1.02,1.22],[.72,.30,-.52],[.006,.006,.012],[1.03,1.01,.97]),
 band:st_(['#5b86a8','#ffd9a4','#ffb868','#dcc09a','#5a5038','#ffe9c8','#a898a0','#ffd49a'],[18,230,5.6,1.5,.45,0,0,1.1,.95],[-.7,.42,-.5],[.02,.012,.02],[1.05,1,.9])};
const kopie=q=>({c:q.c.map(x=>new T.Color(x)),z:[...q.z],d:q.d.clone(),sch:[...q.sch],li:[...q.li]});
let stJ=kopie(ST.leere),stZ='leere',umZ=0,umAlt='',blitzL=1;const _fc=new T.Color();
function setzeStimmung(){const[a,b,g,n,bo,wl,ws,so]=stJ.c;himmelU.oben.value.copy(a);himmelU.unten.value.copy(b);U.uGlut.value.copy(g);scene.fog.color.copy(n);himmelU.boden.value.copy(bo);himmelU.wl.value.copy(wl);himmelU.ws.value.copy(ws);sun.color.copy(so);
 const z=stJ.z;scene.fog.near=z[0];scene.fog.far=z[1];sun.intensity=z[2]*blitzL;scene.environmentIntensity=z[3];hemi.intensity=z[3]*.5;hemi.color.copy(a).lerp(b,.5);himmelU.menge.value=z[4];himmelU.sterne.value=z[5];U.uNacht.value=z[6];U.uSR.value.copy(stJ.d);U.uSC.value.copy(so).multiplyScalar(z[2])}
function stimmung(dt,hart){const z=ST[stZ],k=hart?1:1-Math.exp(-dt*(stimmung.tempo||.9));z.c.forEach((v,i)=>stJ.c[i].lerp(_fc.set(v),k));z.z.forEach((v,i)=>stJ.z[i]+=(v-stJ.z[i])*k);stJ.d.lerp(z.d,k).normalize();for(let i=0;i<3;i++){stJ.sch[i]+=(z.sch[i]-stJ.sch[i])*k;stJ.li[i]+=(z.li[i]-stJ.li[i])*k}himmel(dt,hart);farbe(dt,hart);setzeStimmung();
 umZ-=dt;const w=stJ.c.slice(0,7).map(c=>c.getHexString()).join()+himZ+(himmelU.hA.value===himLeer?'x':'')+himmelU.hM.value.toFixed(1);if((umZ<=0||hart)&&w!==umAlt){umAlt=w;umZ=.7;umgebung()}}

/* ---------- Nachbearbeitung ---------- */
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),quadS=new T.Scene(),quadC=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;quadS.add(quad);
const VS='varying vec2 u,u0;void main(){u=u0=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:(fs.includes('u0')?'varying vec2 u0;\n':'varying vec2 u;\n')+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,fog:false});
const male=(m,z)=>{quad.material=m;renderer.setRenderTarget(z);renderer.render(quadS,quadC)};
const runterM=pass(`uniform sampler2D t;uniform vec2 px;uniform float erst;vec3 s(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(24.));return c;}
void main(){vec3 a=s(vec2(-1,-1)),b=s(vec2(1,-1)),c=s(vec2(-1,1)),d=s(vec2(1,1)),e=s(vec2(0.));if(erst>.5){float wa=1./(1.+dot(a,vec3(.3))),wb=1./(1.+dot(b,vec3(.3))),wc=1./(1.+dot(c,vec3(.3))),wd=1./(1.+dot(d,vec3(.3))),we=2./(1.+dot(e,vec3(.3)));gl_FragColor=vec4((a*wa+b*wb+c*wc+d*wd+e*we)/(wa+wb+wc+wd+we),1.);}else gl_FragColor=vec4((a+b+c+d)*.1875+e*.25,1.);}`,{t:{value:null},px:{value:new T.Vector2()},erst:{value:0}});
const hochM=pass(`uniform sampler2D t,k;uniform vec2 px;uniform float m;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*2.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(mix(texture2D(k,u).rgb,c/16.,m),1.);}`,{t:{value:null},k:{value:null},px:{value:new T.Vector2()},m:{value:.6}});
const TIEFE='uniform sampler2D tief;uniform vec2 nf;float lin(vec2 q){float z=textureLod(tief,q,0.).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}\n';
/* Umgebungsverdeckung im Bild (Horizontsuche nach GTAO): sucht je Bildpunkt in mehreren Schnitten den Horizont.
   Ergebnis: r = Offenheit, gb = Tiefe für die kantentreue Glättung */
const PACK='vec2 pk(float z){float v=clamp(z/90.,0.,.9999)*255.;return vec2(floor(v)/255.,fract(v));}float up(vec2 p){return (p.x*255.+p.y)/255.*90.;}\n';
const aoM=pass(TIEFE+PACK+`uniform vec2 px,pr,neb;uniform float ra;vec3 pos(vec2 q){float z=lin(q);return vec3((q*2.-1.)*pr*z,-z);}
void main(){vec2 u=(floor(u0/px)+.5)*px;float z=lin(u);if(z>75.){gl_FragColor=vec4(1.,pk(z),1.);return;}vec3 p=pos(u);
 vec3 r1=pos(u+vec2(px.x,0.))-p,l1=p-pos(u-vec2(px.x,0.)),o1=pos(u+vec2(0.,px.y))-p,b1=p-pos(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r1.z)<abs(l1.z)?r1:l1,abs(o1.z)<abs(b1.z)?o1:b1));
 vec3 V=normalize(-p);p+=n*.004*z;vec2 g=floor(gl_FragCoord.xy);float w=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715)))),j=fract(w*7.13+fract(dot(g,vec2(.7548777,.5698403))));
 vec2 rs=min(vec2(ra)/(2.*z*pr),vec2(.16*pr.y/pr.x,.16));float R=min(ra,rs.y*2.*z*pr.y);float sum=0.;
 for(int s=0;s<SCHNITTE;s++){float f=(float(s)+w)*3.14159265/float(SCHNITTE);vec2 o=vec2(cos(f),sin(f));vec3 D=vec3(o,0.),oD=D-dot(D,V)*V,ax=normalize(cross(D,V)),pn=n-ax*dot(n,ax);float pl=length(pn)+1e-5;float ga=sign(dot(oD,pn))*acos(clamp(dot(pn,V)/pl,-1.,1.));
  float h[2];for(int e=0;e<2;e++){float si=e==0?-1.:1.;float lo=cos(ga+si*1.5707963),c=lo;for(int i=0;i<SCHRITTE;i++){float t=(float(i)+j)/float(SCHRITTE);t=t*t;vec2 of=si*o*(t*rs+px*1.6);vec3 v=pos(u+of)-p;float L=length(v);float k=clamp(1.-(L-R*.35)/(R*.65),0.,1.);float ch=mix(lo,dot(v/L,V),k);c=ch>c?ch:mix(c,ch,.06);}h[e]=acos(clamp(c,-1.,1.));}
  float h0=ga+max(-h[0]-ga,-1.5707963),h1=ga+min(h[1]-ga,1.5707963);sum+=pl*.25*((cos(ga)+2.*h0*sin(ga)-cos(2.*h0-ga))+(cos(ga)+2.*h1*sin(ga)-cos(2.*h1-ga)));}
 float a=pow(clamp(sum/float(SCHNITTE)*1.02,0.,1.),2.3);float nk=max(0.,length(pos(u))-neb.x)/(neb.y-neb.x);a=mix(1.,a,exp(-pow(nk*1.7,1.25))*smoothstep(75.,45.,z));
 gl_FragColor=vec4(a,pk(z),1.);}`,{tief:{value:null},nf:{value:new T.Vector2()},px:{value:new T.Vector2()},pr:{value:new T.Vector2()},neb:{value:new T.Vector2()},ra:{value:1.7}});aoM.defines={SCHNITTE:2,SCHRITTE:4};
const aoG=pass(PACK+`uniform sampler2D a;uniform vec2 d;void main(){vec4 m=texture2D(a,u);float z=up(m.gb),s=m.r*.22,w=.22;for(int i=1;i<=4;i++){float g=exp(-float(i*i)*.11)*.22;for(int e=-1;e<=1;e+=2){vec4 t=textureLod(a,u+d*float(i*e),0.);float k=g*max(0.,1.-abs(up(t.gb)-z)/(.03*z+.05));s+=t.r*k;w+=k;}}gl_FragColor=vec4(s/w,m.gb,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const strahlM=pass(TIEFE+`uniform sampler2D t;uniform vec2 so;uniform float an;void main(){vec2 d=(so-u)/22.;vec2 q=u;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5);q+=d*j;vec3 s=vec3(0.);float w=1.;for(int i=0;i<22;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=min(texture2D(t,q).rgb,vec3(3.))*step(500.,lin(q))*w;q+=d;w*=.955;}gl_FragColor=vec4(s/22.*an,1.);}`,{t:{value:null},tief:{value:null},nf:{value:new T.Vector2()},so:{value:new T.Vector2()},an:{value:0}});
/* Volumetrisches Licht: Strahl vom Auge in die Szene, an jeder Stelle die Frage an die Schattenkarte, ob dort Sonne ankommt.
   Dazu das Licht vom Feuer. Halbe bzw. drittel Auflösung, kantentreu geglättet, a = Tiefe */
const volM=pass(TIEFE+`uniform sampler2D sm;uniform mat4 sM;uniform mat3 kaR;uniform vec3 kaP,uSR,uSC,feuer,feuerF;uniform vec2 kaS;uniform float dichte,hoehe,weit,zeit;
float pud(vec4 v){return dot(v,vec4(255./256.,255./65536.,255./16777216.,1./16777216.));}
void main(){float zl=lin(u);vec3 rd=kaR*vec3((u*2.-1.)*kaS,-1.);float rl=length(rd);float ze=min(zl,weit),st=ze/float(NS);float ji=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 float c=dot(rd/rl,uSR),g=.76,ph=mix((1.-g*g)/pow(1.+g*g-2.*g*c,1.5),1.,.22)*.0796;vec3 S=vec3(0.),F=vec3(0.);float T=1.;
 for(int i=0;i<NS;i++){float d=(float(i)+ji)*st;vec3 p=kaP+rd*d;float n=.72+.28*sin(p.x*.31+zeit*.13+sin(p.z*.27-zeit*.09)*2.)*sin(p.y*.7+p.z*.21+zeit*.1);float r=dichte*exp(-max(p.y,0.)/hoehe)*n*st*rl;vec4 q=sM*vec4(p,1.);q.xyz/=q.w;float l=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)l=step(q.z-.0004,pud(textureLod(sm,q.xy,0.)));else l=.55;S+=T*r*l;vec3 fv=feuer-p;float fd=dot(fv,fv);F+=T*r*exp(-fd*.018)/(fd+.55);T*=exp(-r*.6);}
 gl_FragColor=vec4(S*uSC*ph+F*feuerF,min(zl,900.));}`,{tief:{value:null},nf:{value:new T.Vector2()},sm:{value:null},sM:{value:new T.Matrix4()},kaR:{value:new T.Matrix3()},kaP:{value:new T.Vector3()},kaS:{value:new T.Vector2()},uSR:U.uSR,uSC:U.uSC,feuer:{value:new T.Vector3(0,-99,0)},feuerF:{value:new T.Color(0,0,0)},dichte:{value:0},hoehe:{value:4},weit:{value:42},zeit:U.uT});volM.defines={NS:16};
const volG=pass(`uniform sampler2D a;uniform vec2 d;void main(){vec4 m=texture2D(a,u);vec3 s=m.rgb*.2;float w=.2;for(int i=1;i<=4;i++){float g=exp(-float(i*i)*.09)*.2;for(int e=-1;e<=1;e+=2){vec4 t=textureLod(a,u+d*float(i*e),0.);float k=g/(1.+abs(t.a-m.a)/(.06*m.a+.1)*3.);s+=t.rgb*k;w+=k;}}gl_FragColor=vec4(s/w,m.a);}`,{a:{value:null},d:{value:new T.Vector2()}});
/* Bewegungsunschärfe: aus Tiefe und voriger Kamera wird für jeden Bildpunkt berechnet, wie weit er gewandert ist.
   Figuren und Autos haben eine eigene Geschwindigkeit (ob = Ort+Radius, ov = Verschiebung+Höhe), Roggo bleibt dadurch scharf */
const bewM=pass(TIEFE+`uniform sampler2D t;uniform mat3 kaR;uniform vec3 kaP;uniform vec2 kaS;uniform mat4 alt;uniform float zu;uniform vec4 ob[8],ov[8];
vec2 tempo(vec2 q){float z=lin(q);vec3 w=kaP+kaR*vec3((q*2.-1.)*kaS,-1.)*z;vec3 v=vec3(0.);for(int i=0;i<8;i++){vec3 d=w-ob[i].xyz;if(ob[i].w>0.&&d.y>.03&&d.y<ov[i].w&&dot(d.xz,d.xz)<ob[i].w*ob[i].w){v=ov[i].xyz;break;}}vec4 p=alt*vec4(w-v,1.);if(p.w<.05)return vec2(0.);vec2 g=(q-(p.xy/p.w*.5+.5))*zu;float l=length(g);return l>.030?g*(.030/l):l<.0007?vec2(0.):g;}
void main(){vec2 v=tempo(u);vec3 c=texture2D(t,u).rgb;if(dot(v,v)<1e-9){gl_FragColor=vec4(c,1.);return;}float z=lin(u),j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;vec3 s=min(c,vec3(30.));float w=1.;
 for(int i=0;i<NB;i++){vec2 q=u+v*((float(i)+.5+j)/float(NB)-.5);float zq=lin(q);float k=zq>z*.94-.05?1.:0.;if(k<.5){vec2 vq=tempo(q);k=clamp(dot(vq,v)/dot(v,v),0.,1.);}s+=min(textureLod(t,q,0.).rgb,vec3(30.))*k;w+=k;}
 gl_FragColor=vec4(s/w,1.);}`,{t:{value:null},tief:{value:null},nf:{value:new T.Vector2()},kaR:{value:new T.Matrix3()},kaP:{value:new T.Vector3()},kaS:{value:new T.Vector2()},alt:{value:new T.Matrix4()},zu:{value:0},ob:{value:[...Array(8)].map(()=>new T.Vector4())},ov:{value:[...Array(8)].map(()=>new T.Vector4())}});bewM.defines={NB:8};
let bewDinge=()=>[],bewAn=!matchMedia('(prefers-reduced-motion:reduce)').matches,bewZ=0;try{const s=localStorage.getItem('maiki.bewegung');if(s)bewAn=s==='1'}catch{}
const bewV=new T.Matrix4(),bewN=new T.Matrix4(),bewO=new T.Vector3(),bewQ=new T.Quaternion(),bewP=new T.Vector3(),bewR=new T.Quaternion();
function bewegung(tex,th){const dt=U.uT.value-bewZ;bewZ=U.uT.value;const B=bewM.uniforms,al=bewDinge();camera.getWorldPosition(bewP);camera.getWorldQuaternion(bewR);const we=bewP.distanceTo(bewO),dr=bewR.angleTo(bewQ);bewN.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 let ob=0;for(const[o,r,h]of al){const vx=o.x-(o._bx??o.x),vz=o.z-(o._bz??o.z),vy=(o.y||0)-(o._by??(o.y||0)),l=Math.hypot(vx,vz,vy);o._bx=o.x;o._by=o.y||0;o._bz=o.z;if(ob<8){B.ob.value[ob].set(o.x,o.y||0,o.z,r);B.ov.value[ob].set(l<1.6?vx:0,l<1.6?vy:0,l<1.6?vz:0,h);ob++}}for(;ob<8;ob++)B.ob.value[ob].w=0;
 let an=ZL.b&&bewAn&&dt>.001&&dt<.12&&we<1.2&&dr<.35;if(an){B.t.value=tex;B.tief.value=ZL.s.depthTexture;B.nf.value.set(camera.near,camera.far);B.kaR.value.setFromMatrix4(camera.matrixWorld);B.kaP.value.copy(bewP);B.kaS.value.set(th*camera.aspect,th);B.alt.value.copy(bewV);B.zu.value=Math.min(1.2,.013/dt);male(bewM,ZL.b)}
 bewV.copy(bewN);bewO.copy(bewP);bewQ.copy(bewR);return an?ZL.b.texture:tex}

/* Color Grade: je Stimmung eine Farbtabelle (LUT, 32³), berechnet aus wenigen Reglern wie am Schnittpult */
const FARB={
 leere:{k:1.12,s:[.0,.0,.020],l:[1.0,1.0,1.02],m:[1.0,1.0,1.01],f:1.06,o:.2,p:.15},
 null:{k:1.14,s:[.0,-.004,.012],l:[1.05,.99,.92],m:[1.03,.98,.97],f:1.04,o:.4,p:.4}, // Kontrast, Schwarz(rgb), Lichter(rgb), Mitten(rgb), Farbe, Grün→Oliv, Blau→Petrol, Haut schützen
 stadt:{k:1.10,s:[-.010,.004,.022],l:[1.035,1.0,.93],m:[1.02,1.0,.97],f:1.06,o:.35,p:.35},
 grau:{k:1.04,s:[.004,.010,.018],l:[.98,1.0,1.01],m:[.98,1.0,1.02],f:.78,o:.45,p:.5},
 nacht:{k:1.10,s:[.0,.0,.024],l:[1.05,.99,.93],m:[1.02,.99,1.0],f:1.04,o:.45,p:.4},
 krater:{k:1.16,s:[-.012,-.002,.014],l:[1.06,.99,.90],m:[1.03,.98,.96],f:1.02,o:.6,p:.55},
 ruhe:{k:1.03,s:[.012,.010,.024],l:[1.02,1.0,.96],m:[1.01,1.0,1.0],f:.98,o:.3,p:.3},
 heimweg:{k:1.06,s:[-.004,.008,.030],l:[1.05,1.0,.92],m:[1.0,.995,1.02],f:.98,o:.35,p:.6},
 morgen:{k:1.05,s:[.010,.008,.016],l:[1.02,1.01,.97],m:[1.01,1.01,.99],f:1.08,o:.1,p:.1},
 band:{k:.92,s:[.036,.022,.030],l:[1.02,.985,.88],m:[1.02,.99,.95],f:.82,o:.5,p:.5}};
function lut(g){const N=32,D=new Uint8Array(N*N*N*4);let i=0;for(let b=0;b<N;b++)for(let G=0;G<N;G++)for(let r=0;r<N;r++){let c=[r/(N-1),G/(N-1),b/(N-1)];const L=.2126*c[0]+.7152*c[1]+.0722*c[2],mx=Math.max(...c),mi=Math.min(...c),sa=mx>0?(mx-mi)/mx:0;
  const gr=Math.max(0,c[1]-Math.max(c[0],c[2]))*2.2,bl=Math.max(0,c[2]-Math.max(c[0],c[1]*.98))*1.6;c=[c[0]+gr*g.o*.42,c[1]-gr*g.o*.10+bl*g.p*.22,c[2]-gr*g.o*.25-bl*g.p*.10];
  const haut=c[0]>c[1]&&c[1]>c[2]?smooth(.08,.35,sa)*smooth(.95,.6,sa):0;const f=1+(g.f-1)*(1-haut*.7)+(g.f>1?(1-sa)*.06:0);const L2=.2126*c[0]+.7152*c[1]+.0722*c[2];
  for(let k=0;k<3;k++){let v=L2+(c[k]-L2)*f;v=clamp(v,0,1);const w=v<=.42?.42*Math.pow(v/.42,g.k):1-.58*Math.pow((1-v)/.58,g.k);const sh=Math.pow(1-w,3),ho=w*w,mt=4*w*(1-w)*.6;v=w*(1+(g.l[k]-1)*ho+(g.m[k]-1)*mt)+g.s[k]*sh*(g.s[k]<0?Math.min(1,w*12):1);D[i++]=Math.round(clamp(v,0,1)*255)}D[i++]=255}
 const t=new T.Data3DTexture(D,N,N,N);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
const LUT={};for(const n in FARB)LUT[n]=lut(FARB[n]);let lutZ='leere';
function farbe(dt,hart){const u=endM.uniforms;if(lutZ!==stZ||hart){if(!hart&&u.lM.value>.5)u.lA.value=u.lB.value;u.lB.value=LUT[lutZ=stZ];u.lM.value=0;if(hart)u.lA.value=u.lB.value}if(u.lA.value!==u.lB.value&&(u.lM.value+=dt*.5)>=1){u.lA.value=u.lB.value;u.lM.value=0}}
const VOL={leere:[.022,4],null:[.034,5],stadt:[.021,4.5],grau:[.05,4],nacht:[.031,4],krater:[.04,5],ruhe:[.032,3.5],heimweg:[.045,3],morgen:[.055,3.5],band:[.03,5]};let volD=0,volH=4;
const endM=pass(RAUSCHEN+TIEFE+PACK+`uniform mediump sampler3D lA,lB;uniform float lM;uniform vec2 apx,vpx;uniform float aoS,hatVo;uniform sampler2D vo;uniform mat3 kaR;uniform vec3 kaP,duF,uSR,uGlut;uniform vec2 kaS;uniform float dunst;uniform sampler2D t,ao,bl,st,w1,w2;uniform float scharf,hatAo,hatSt,bel,sat,zeit,band,fok,unsch,korn,vig,blass,fx;uniform vec3 sch,li;uniform vec2 px;
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=u;float z0=floor(zeit*24.);if(band>.01){float zl=floor(q.y*240.);q.x+=band*((hs(vec2(zl,z0))-.5)*.0022+smoothstep(.985,1.,sin(q.y*3.+zeit*.7))*.02*(hs(vec2(zl*.2,z0))-.5)+step(q.y,.03)*(hs(vec2(zl,z0+3.))-.5)*.06);}
 vec2 m=q-.5;float ab=(.0006+band*.0022)*(1.+dot(m,m)*4.);vec3 c;
 if(fx>.5){vec3 a=texture2D(t,q).rgb;vec3 n=texture2D(t,q+vec2(0.,px.y)).rgb,s=texture2D(t,q-vec2(0.,px.y)).rgb,o=texture2D(t,q+vec2(px.x,0.)).rgb,w=texture2D(t,q-vec2(px.x,0.)).rgb;vec3 L=vec3(.3,.6,.1);float la=dot(a,L)/(1.+dot(a,L)),ln=dot(n,L)/(1.+dot(n,L)),ls=dot(s,L)/(1.+dot(s,L)),lo=dot(o,L)/(1.+dot(o,L)),lw=dot(w,L)/(1.+dot(w,L));float k=max(max(ln,ls),max(lo,lw))-min(min(ln,ls),min(lo,lw));float e=smoothstep(.05,.22,k);c=mix(a,(a*2.+n+s+o+w)/6.,e);}
 else c=vec3(texture2D(t,q+m*ab*2.).r,texture2D(t,q).g,texture2D(t,q-m*ab*2.).b);
 if(scharf>0.){vec3 n=texture2D(t,q+vec2(0.,px.y)).rgb,s=texture2D(t,q-vec2(0.,px.y)).rgb,o=texture2D(t,q+vec2(px.x,0.)).rgb,w=texture2D(t,q-vec2(px.x,0.)).rgb;vec3 lo=min(c,min(min(n,s),min(o,w))),ho=max(c,max(max(n,s),max(o,w)));c=clamp(c+(c-(n+s+o+w)*.25)*scharf*smoothstep(3.,1.,ho/(lo+.08)*.35),lo*.92,ho*1.06);}
 if(hatAo>.5){float z=lin(q),s=0.,w=0.;vec2 g=q/apx-.5,b=floor(g),fr=g-b;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1));vec4 t=texture2D(ao,(b+o+.5)*apx);vec2 l=mix(1.-fr,fr,o);float k=(l.x*l.y+.002)/(.02+abs(up(t.gb)-z)/(.02*z+.03));s+=t.r*k;w+=k;}
  float a=s/w,he=dot(c,vec3(.25,.6,.15));a=mix(1.,a,aoS*(1.-.35*smoothstep(.4,1.5,he))*(1.-smoothstep(2.,6.,he)));vec3 al=clamp(c*.9,0.,.6);c*=max(vec3(a),((a*(2.0404*al-.3324)+(-4.7951*al+.6417))*a+(2.7552*al+.6903))*a);if(aoS>1.5)c=vec3(s/w*.5);}
 if(unsch>.01){float z=lin(q);float k=clamp(abs(z-fok)/(z+.3)*unsch*2.2-.18,0.,1.);if(z<fok)k=min(k,.34);k=mix(k,min(k,.3),smoothstep(300.,500.,z));vec3 b=mix(texture2D(w1,q).rgb,texture2D(w2,q).rgb,smoothstep(.45,1.,k));c=mix(c,b,smoothstep(0.,.45,k));}
 if(dunst>.001){float zd=min(lin(q),90.);vec3 rd=kaR*vec3((q*2.-1.)*kaS,-1.);float su=0.,sch_=zd/5.,ji=hs(gl_FragCoord.xy+z0);for(int i=0;i<5;i++){float d=(float(i)+ji)*sch_;vec3 w=kaP+rd*d;float hh=exp(-max(w.y,0.)*1.15);if(hh<.02)continue;float n=vn3(vec3(w.x*.13+zeit*.05,w.y*.5-zeit*.03,w.z*.13+zeit*.022))*.62+vn3(vec3(w.x*.37-zeit*.07,w.y*1.1,w.z*.37+zeit*.05))*.38;su+=smoothstep(.40,.78,n)*hh*sch_*smoothstep(1.5,7.,d);}
  float ne=(1.-exp(-su*dunst))*.8;float glu=pow(max(dot(normalize(rd),uSR),0.),5.);c=mix(c,duF+uGlut*glu*.4,ne);}
 if(hatVo>.5){float z=min(lin(q),900.);vec2 g=q/vpx-.5,b=floor(g),fr=g-b;vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1));vec4 t=texture2D(vo,(b+o+.5)*vpx);vec2 l=mix(1.-fr,fr,o);float k=(l.x*l.y+.002)/(.05+abs(t.a-z)/(.05*z+.05));s+=t.rgb*k;w+=k;}c+=s/w;}
 vec3 g=texture2D(bl,q).rgb;c=mix(c,g,.075+band*.06);if(hatSt>.5)c+=texture2D(st,q).rgb;
 c*=bel;c=aces(c*1.18);c=c*li+sch*(1.-c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat*(1.-blass*.75));c=mix(c,vec3(l)*vec3(.92,.94,1.),blass*.2);
 c=mix(c,c*c*(3.-2.*c),.10);c*=1.-vig*smoothstep(.12,.95,dot(m,m)*2.3);
 if(band>.01){c=mix(c,c*vec3(1.06,1.,.88)+.02,band);c*=1.-band*.10*step(.5,fract(q.y*240.));c+=band*(hs(q*vec2(320.,240.)+z0)-.5)*.10;}
 c=pow(max(c,0.),vec3(1./2.2));{vec3 k=clamp(c,0.,1.)*(31./32.)+.5/32.;vec3 a=texture(lA,k).rgb;if(lM>.001)a=mix(a,texture(lB,k).rgb,lM);c=a;}c+=(hs(gl_FragCoord.xy+z0*3.7)-.5)*korn;gl_FragColor=vec4(c,1.);}`,
 {t:{value:null},lA:{value:LUT.grau},lB:{value:LUT.grau},lM:{value:0},vo:{value:null},vpx:{value:new T.Vector2()},hatVo:{value:0},apx:{value:new T.Vector2()},aoS:{value:1},ao:{value:null},bl:{value:null},st:{value:null},w1:{value:null},w2:{value:null},tief:{value:null},nf:{value:new T.Vector2()},scharf:{value:0},hatAo:{value:0},hatSt:{value:0},bel:{value:1},sat:{value:1},zeit:U.uT,uSR:U.uSR,uGlut:U.uGlut,duF:{value:new T.Color()},kaR:{value:new T.Matrix3()},kaP:{value:new T.Vector3()},kaS:{value:new T.Vector2()},dunst:{value:0},band:{value:0},fok:{value:4},unsch:{value:0},korn:{value:.028},vig:{value:.34},blass:{value:0},fx:{value:0},sch:{value:new T.Vector3()},li:{value:new T.Vector3(1,1,1)},px:{value:new T.Vector2()}});

/* ---------- Qualität ---------- */
const STUFEN=[{mp:.85,sm:1024,sw:20,gras:3000,msaa:0,ao:1,st:0,nah:10,mittel:24,fern:7,leute:5,sicht:60},{mp:1.3,sm:2048,sw:24,gras:13000,sp:2,vo:3,be:6,msaa:4,ao:2,st:1,nah:17,mittel:42,fern:13,leute:8,sicht:85},{mp:2.6,sm:2048,sw:28,gras:24000,sp:1,vo:2,be:14,msaa:4,ao:3,st:1,nah:24,mittel:58,fern:22,leute:11,sicht:110},{mp:8.3,sm:4096,sw:42,gras:92000,sp:1,spd:1.25,vo:2,ns:48,be:20,msaa:4,ao:4,st:1,nah:34,mittel:100,fern:46,leute:20,sicht:160}];
let wunschQ='auto';try{wunschQ=localStorage.getItem('maiki.guete')||'auto'}catch{}
if(ABBRUCH>1)Object.assign(STUFEN[0],{mp:.5,sm:1024,sw:16,gras:1300,ao:0,nah:7,mittel:16,fern:5,leute:3,sicht:45});
let QI=ABBRUCH?0:wunschQ==='auto'?STUFE:+wunschQ,Q=STUFEN[QI],feinQ=1,ZL={};const beiQ=[];
function ziele(w,h){for(const k in ZL)(Array.isArray(ZL[k])?ZL[k]:[ZL[k]]).forEach(t=>{t.depthTexture?.dispose();t.dispose()});const hf={type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
 ZL={s:new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:Q.msaa,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)}),m:[],h:[]};let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);ZL.m.push(new T.WebGLRenderTarget(a,b,hf));if(i<5)ZL.h.push(new T.WebGLRenderTarget(a,b,hf))}
 if(Q.ao){const o={depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter};ZL.a=[0,1].map(()=>new T.WebGLRenderTarget(w>>1,h>>1,o));Object.assign(aoM.defines,[{SCHNITTE:1,SCHRITTE:4},{SCHNITTE:2,SCHRITTE:4},{SCHNITTE:3,SCHRITTE:5},{SCHNITTE:5,SCHRITTE:7}][Q.ao-1]);aoM.needsUpdate=true}if(Q.vo){const o={type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter};ZL.v=[0,1].map(()=>new T.WebGLRenderTarget(Math.ceil(w/Q.vo),Math.ceil(h/Q.vo),o));volM.defines.NS=Q.ns||(Q.vo===3?12:26);volM.needsUpdate=true}if(Q.be){ZL.b=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});bewM.defines.NB=Q.be;bewM.needsUpdate=true}if(Q.sp)ZL.sp=new T.WebGLRenderTarget(Math.ceil(w/(Q.spd||Q.sp+1)),Math.ceil(h/(Q.spd||Q.sp+1)),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter});if(Q.st)ZL.r=new T.WebGLRenderTarget(w>>2,h>>2,hf)}
function groesse(){const w=innerWidth,h=innerHeight,p=Math.min(QI>2?Math.min(2.5,Math.max(1,devicePixelRatio||1)*1.3):QI>1&&!grob?Math.min(2,devicePixelRatio||1):Math.min(devicePixelRatio||1,1.75),Math.sqrt(Q.mp*1e6/(w*h)))*feinQ;renderer.setPixelRatio(p);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?68:52;camera.updateProjectionMatrix();const v=renderer.getDrawingBufferSize(new T.Vector2());ziele(v.x,v.y)}
function setQ(i){QI=i;Q=STUFEN[i];U.uSM.value.set(Q.sw*2,...[[0,0],[7,11],[14,28],[16,32]][i]);U.uFein.value=i?1:0;sun.shadow.mapSize.set(Q.sm,Q.sm);sun.shadow.map?.dispose();sun.shadow.map=null;Object.assign(sun.shadow.camera,{left:-Q.sw,right:Q.sw,top:Q.sw,bottom:-Q.sw,near:1,far:150});sun.shadow.camera.updateProjectionMatrix();endM.uniforms.scharf.value=i>2?.55:0;groesse();beiQ.forEach(f=>f())}
const DUNST={leere:.10,null:.10,stadt:.045,grau:.10,nacht:.15,krater:.12,ruhe:.14,heimweg:.17,morgen:.12,band:.03};const blick={band:0,unsch:0,fok:4,blass:0,zoom:1};const _sv=new T.Vector3();
let spEbene=()=>null,spN=0;const spK=new T.PerspectiveCamera(),spa_=new T.Vector3(),spb_=new T.Vector3(),spc_=new T.Vector3(),spm_=new T.Matrix4(),spe_=new T.Plane(),spv_=new T.Vector4(),spq_=new T.Vector4(),HOCH=new T.Vector3(0,1,0);
function spiegeln(){const z=ZL.sp,e=z&&spEbene();if(!e){U.uSpA.value.x=0;return}if(U.uSpA.value.x>0&&U.uSpA.value.y===e.y&&Q.sp===2&&++spN&1)return;U.uSpA.value.set(1,e.y);
 camera.updateMatrixWorld();spa_.setFromMatrixPosition(camera.matrixWorld);if(spa_.y<e.y+.02){U.uSpA.value.x=0;return}spm_.extractRotation(camera.matrixWorld);spb_.set(0,0,-1).applyMatrix4(spm_).add(spa_);spK.position.set(spa_.x,2*e.y-spa_.y,spa_.z);spK.up.set(0,1,0).applyMatrix4(spm_).reflect(HOCH);spK.lookAt(spb_.x,2*e.y-spb_.y,spb_.z);spK.near=camera.near;spK.far=QI>2?180:Q.sp===1?110:60;spK.updateMatrixWorld();spK.fov=camera.fov;spK.zoom=camera.zoom;spK.aspect=camera.aspect;spK.updateProjectionMatrix();
 U.uSpM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(spK.projectionMatrix).multiply(spK.matrixWorldInverse);
 spe_.setFromNormalAndCoplanarPoint(HOCH,spc_.set(0,e.y,0)).applyMatrix4(spK.matrixWorldInverse);spv_.set(spe_.normal.x,spe_.normal.y,spe_.normal.z,spe_.constant);const P=spK.projectionMatrix.elements;spq_.set((Math.sign(spv_.x)+P[8])/P[0],(Math.sign(spv_.y)+P[9])/P[5],-1,(1+P[10])/P[14]);spv_.multiplyScalar(2/spv_.dot(spq_));P[2]=spv_.x;P[6]=spv_.y;P[10]=spv_.z+1-.003;P[14]=spv_.w;spK.projectionMatrixInverse.copy(spK.projectionMatrix).invert();
 const weg=e.weg.filter(o=>o&&o.visible);weg.forEach(o=>o.visible=false);const sa=renderer.shadowMap.autoUpdate,sm=U.uSM.value.y;renderer.shadowMap.autoUpdate=false;U.uSM.value.y=0;U.uSpT.value=null;renderer.setRenderTarget(z);renderer.render(scene,spK);U.uSpT.value=z.texture;renderer.shadowMap.autoUpdate=sa;U.uSM.value.y=sm;weg.forEach(o=>o.visible=true)}
function zeichne(){renderer.info.reset();spiegeln();const v=ZL.s;if(camera.zoom!==blick.zoom){camera.zoom=blick.zoom;camera.updateProjectionMatrix()}renderer.setRenderTarget(v);renderer.render(scene,camera);const w=v.width,h=v.height,nf=[camera.near,camera.far],E=endM.uniforms;
 const bild=bewegung(v.texture,Math.tan(camera.fov*Math.PI/360)/camera.zoom);let q=bild,pw=w,ph=h;ZL.m.forEach((t,i)=>{runterM.uniforms.t.value=q;runterM.uniforms.px.value.set(1/pw,1/ph);runterM.uniforms.erst.value=i===0?1:0;male(runterM,t);q=t.texture;pw=t.width;ph=t.height});
 let k=ZL.m[5];for(let i=4;i>=0;i--){hochM.uniforms.t.value=k.texture;hochM.uniforms.k.value=ZL.m[i].texture;hochM.uniforms.px.value.set(1/k.width,1/k.height);hochM.uniforms.m.value=.66;male(hochM,ZL.h[i]);k=ZL.h[i]}
 const th=Math.tan(camera.fov*Math.PI/360)/camera.zoom;if(ZL.a){const A=aoM.uniforms;A.tief.value=v.depthTexture;A.nf.value.set(...nf);A.px.value.set(1/w,1/h);A.pr.value.set(th*camera.aspect,th);A.neb.value.set(scene.fog.near,scene.fog.far);const[a0,a1]=ZL.a,G=aoG.uniforms;male(aoM,a0);G.a.value=a0.texture;G.d.value.set(1/a0.width,0);male(aoG,a1);G.a.value=a1.texture;G.d.value.set(0,1/a0.height);male(aoG,a0);E.apx.value.set(1/a0.width,1/a0.height)}
 E.hatSt.value=0;if(ZL.r){_sv.copy(U.uSR.value).multiplyScalar(300).add(camera.position).project(camera);const f=camera.getWorldDirection(new T.Vector3()).dot(U.uSR.value);if(f>.05&&sky.visible){const S=strahlM.uniforms;S.t.value=ZL.m[1].texture;S.tief.value=v.depthTexture;S.nf.value.set(...nf);S.so.value.set(_sv.x*.5+.5,_sv.y*.5+.5);S.an.value=.24*smooth(.05,.7,f);male(strahlM,ZL.r);E.st.value=ZL.r.texture;E.hatSt.value=1}}
 E.dunst.value=QI&&sky.visible&&scene.environmentIntensity>.4?(DUNST[stZ]??.05)*(blick.dunst??1):0;E.duF.value.copy(scene.fog.color);E.kaR.value.setFromMatrix4(camera.matrixWorld);E.kaP.value.copy(camera.position);E.kaS.value.set(th*camera.aspect,th);
 E.hatVo.value=0;if(ZL.v&&sun.shadow.map&&volD>.0005){const V=volM.uniforms,[v0,v1]=ZL.v,G=volG.uniforms;V.tief.value=v.depthTexture;V.nf.value.set(...nf);V.sm.value=sun.shadow.map.texture;V.sM.value.copy(sun.shadow.matrix);V.kaR.value.copy(E.kaR.value);V.kaP.value.copy(camera.position);V.kaS.value.copy(E.kaS.value);V.dichte.value=volD*(blick.dunst??1);V.hoehe.value=volH;male(volM,v0);G.a.value=v0.texture;G.d.value.set(1/v0.width,0);male(volG,v1);G.a.value=v1.texture;G.d.value.set(0,1/v0.height);male(volG,v0);E.vo.value=v0.texture;E.vpx.value.set(1/v0.width,1/v0.height);E.hatVo.value=1}
 E.t.value=bild;E.tief.value=v.depthTexture;E.nf.value.set(...nf);E.px.value.set(1/w,1/h);E.bl.value=ZL.h[0].texture;E.w1.value=ZL.m[1].texture;E.w2.value=ZL.h[2].texture;E.hatAo.value=ZL.a?1:0;if(ZL.a)E.ao.value=ZL.a[0].texture;E.fx.value=Q.msaa?0:1;E.bel.value=stJ.z[7];E.sat.value=stJ.z[8];E.sch.value.set(...stJ.sch);E.li.value.set(...stJ.li);E.band.value=blick.band;E.unsch.value=blick.unsch*(QI>2&&!(typeof KI!=='undefined'&&KI.L)?.45:1);E.fok.value=blick.fok;E.blass.value=blick.blass;male(endM,null)}

window.himmelStart=himHol('leere');
