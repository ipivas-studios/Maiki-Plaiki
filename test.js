/* Testmodus: jeden Abschnitt direkt starten. Speichert nichts, der echte Spielstand bleibt.
   Sichtbar überall außer auf der öffentlichen Seite, dort nur mit #test am Ende der Adresse */
(()=>{
if(/github\.io$/.test(location.hostname)&&!/test/.test(location.hash))return;
// n Filmszenen von selbst überspringen, bis die gewünschte dran ist
const vor=(n,dann)=>{let alt=null;const t=setInterval(()=>{if(!SZ||SZ===alt)return;alt=SZ;$('weg').click();if(--n<=0){clearInterval(t);dann?.()}},80)};
const kap=(i,k=0,ohne)=>()=>{D.k=k;kapitel(i,ohne);if(ohne)klengDa()};
const AB=[
['Vorspann',['Sofa in der WG',()=>{kapitel(0,true);intro()}],['Liek im Film',()=>{kapitel(0,true);intro();const t=setInterval(()=>{if(SZ){clearInterval(t);$('weg').click()}},80)}],['Nach Liek: Jolle und die erste Flasche',()=>{kapitel(0,true);intro();vor(1,()=>{const t=setInterval(()=>{if(LOL.an&&LOL.film){clearInterval(t);$('lolW').click()}},80)})}],['Liek, ganzes Match',()=>lolStart(()=>location.reload(),true)]],
['Kapitel 1: Nachsitzen',['Der Mittelfinger',kap(0)],['Kampf 1',kap(0,0,1)],['Kampf 2',kap(0,1)],['Kampf 3',kap(0,2)],['Boss Roggo',kap(0,3)]],
['Kapitel 2: Das Maisfeld',['Ein Schuh weg',kap(1)],['Der Lauf',kap(1,0,1)],['Das Glas mit der Spucke',kap(1,1)],['Boss Emo-Zeit',kap(1,2)]],
['Kapitel 3: Heute',['Roggo und Queue kommen dazu',kap(2)],['Kampf 1',()=>{kap(2,0,1)();freundeDa()}],['Kampf 2',kap(2,1)],['Kampf 3',kap(2,2)],['Kampf 4',kap(2,3)]],
['Kapitel 4: Die Illuminaten',['Die letzte Flasche',kap(3)],['Kampf 1',()=>{kap(3,0,1)();freundeDa()}],['Kampf 2',kap(3,1)],['Boss Der Illuminat',kap(3,2)]],
['Ereignisse',['Schneidern',()=>{kap(2,0,1)();freundeDa();setTimeout(()=>prostStart(),900)}],['Schneidern in der Emo-Zeit',()=>{kap(0,0,1)();setTimeout(()=>prostStart('R'),900)}],['Richtig betrunken',()=>{kap(2,0,1)();freundeDa();D.pegel=2.4}],['Pinas Haufen',()=>{kap(2,0,1)();freundeDa();PI.t=.5}],['Der Onkel',()=>{kap(2,0,1)();freundeDa();setTimeout(()=>enStart(0),700)}],['Der Vater',()=>{kap(2,0,1)();freundeDa();setTimeout(()=>enStart(8),700)}],['Spuckeglas-Rückblende',()=>{D.k=1;kapitel(1);setTimeout(()=>rueckblende(()=>{zustand='spiel'}),200)}]],
['Finale',['Einschlafen und Aufwachen',()=>{D.k=2;kapitel(3,true);const f=hole('null');Object.assign(f,{an:true});f.b.g.visible=true;finale(f)}],['Kartenspiel',()=>{D.k=2;D.fin=1;kapitel(3)}],['Kartenspiel gegen Dr. Queue',()=>kartenStart('Q',true)],['Gruppenbild',()=>{D.k=2;kapitel(3,true);foto()}],['Master und Sparkasse',()=>{D.k=2;kapitel(3,true);foto();vor(1)}],['Arbeitstag in der Sparkasse',()=>{D.k=2;kapitel(3,true);foto();vor(2)}],['Der Twist im Tresor',()=>{D.k=2;kapitel(3,true);foto();vor(3)}],['Abspann',()=>{D.k=2;kapitel(3,true);foto();vor(5)}]]];
const alle=AB.flatMap(([g,...L])=>L.map(([n,f])=>({g,n,f})));
const start=i=>{const a=alle[i];window.TEST=1;nr=i;D={...NEU(),intro:1,ects:500};const s=D;los_(()=>{const g=AB.findIndex(q=>q[0]===a.g);if(g>1||g===1&&a.n!=='Der Mittelfinger'&&!/1$/.test(a.n))s.form.grav=1;if(g>2||g===2&&/Emo/.test(a.n))s.form.quant=1;if(g>3||g===3&&/[234]$/.test(a.n))s.form.zeit=1;ich.mim={};a.f()});knopf.hidden=false};
let nr=-1;
const st=document.createElement('style');st.textContent='#tstK{position:fixed;left:0;top:44%;z-index:8;padding:12px 5px;font-size:15px;writing-mode:vertical-rl;min-width:0;opacity:.8;background:#16301c;border-left:0}#menu[data-a=test] h3{margin:16px 0 6px;font:600 17px/1.2 Oswald,sans-serif;color:#ffcf9a}#menu .ab{display:flex;flex-wrap:wrap;gap:8px}#menu .ab button{font-size:16px;padding:9px 13px}#menu .ab button.an{border-color:#ffc040;color:#ffc040}#menu .tz{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:12px 0}#menu .tz input{width:22px;height:22px;vertical-align:-5px}';document.head.append(st);
const knopf=document.createElement('button');knopf.id='tstK';knopf.textContent=touch?'Test':'Test (T)';knopf.hidden=true;document.body.append(knopf);knopf.onclick=()=>offen()?0:liste(true);
addEventListener('keydown',e=>{if(e.code!=='KeyT'||e.repeat||!window.TEST)return;e.stopImmediatePropagation();if(!offen())liste(true);else if($('menu').dataset.a==='test')menuZu()},true);
// Was gerade läuft sofort gewinnen
function gewinnen(){if(LOL.an){if(LOL.film)$('lolW').click();else location.reload();return}if(SZ){$('weg').click();return}if(RN.an)return RN.sieg();if(KA.an)return KA.sieg();if(kampf){kampf.w=99;const b=feinde.find(f=>f.an&&lebt(f)&&kampf.d.boss===f.typ);if(b)return bossTot(b);for(const f of feinde)if(f.an&&lebt(f)){f.hp=0;stirbt(f,rnd(6),{kraft:.6})}return}
 const n=LV.kaempfe[D.k];if(n&&zustand==='spiel'){const q=LV.zonen[n.q];ich.x=q.x;ich.z=q.z;ich.y=0;cam.neu=0}}
function liste(spielt){document.exitPointerLock?.();const m=$('menu').firstElementChild;$('menu').hidden=false;$('menu').dataset.a='test';for(const k in taste)taste[k]=0;
 m.innerHTML=`<header><h2>Abschnitte testen</h2><button id="zu">${spielt?'Weiterspielen':'Zurück'}</button></header><p>Hier wird nichts gespeichert. Dein echter Spielstand bleibt, wie er ist.</p>${spielt?`<div class="tz"><button id="tsG">${LOL.an&&!LOL.film?'Match beenden':SZ||LOL.an?'Szene überspringen':kampf||RN.an||KA.an?'Sofort gewinnen':'Zum nächsten Kampf springen'}</button><button id="tsN" ${nr>=alle.length-1?'disabled':''}>Nächster Abschnitt</button><label><input type="checkbox" id="tsU" ${gott?'checked':''}> Unsterblich</label></div>`:''}${AB.map(([g,...L])=>`<h3>${g}</h3><div class="ab">${L.map(([n])=>{const i=alle.findIndex(a=>a.g===g&&a.n===n);return`<button data-i="${i}" class="${i===nr?'an':''}">${n}</button>`}).join('')}</div>`).join('')}<footer><button id="tsT">Test beenden</button></footer>`;
 const hin=i=>{if(!spielt){$('menu').hidden=true;return start(i)}LSs('test',String(i));location.reload()};
 m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>hin(+b.dataset.i));$('zu').onclick=()=>spielt?menuZu():($('menu').hidden=true);$('tsT').onclick=()=>spielt?location.reload():($('menu').hidden=true);if(spielt){$('tsG').onclick=()=>{menuZu();gewinnen()};$('tsN').onclick=()=>hin(nr+1);$('tsU').onchange=e=>{gott=e.target.checked}}$('menu').scrollTop=0}
const t=document.createElement('button');t.id='tstT';t.textContent='Abschnitte testen';t.onclick=()=>liste(false);$('liekK').after(t);
// Nach dem Neuladen genügt ein Klick, der schaltet auch den Ton frei
const w=LSg('test');if(w!==null){LSs('test',null);const i=+w;if(alle[i]){$('neu').textContent='Test: '+alle[i].n;$('neu').onclick=()=>start(i);$('frisch').hidden=true}}
window.TT={alle,start,liste,gewinnen};
})();
