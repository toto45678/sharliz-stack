/* ===== v84: DRAGON SUIT (Tzach's son, Dec 22: 'a dragon outfit for the Sharliz: when you wear it, a fire aura around the spaceship
   protects against 10 hits in every level, and burns whoever touches you, 10 times') =====
   Outfit 'dragon' (3D: green scale suit + cream belly plate + orange back spikes + small bat wings + a tail, built like the v69 outfits).
   POWER only in the space levels (v76): while it is worn, the ship flies inside a FIRE AURA with 10 charges, full again at the start of every
   space level (endless flight: full again after every big helper). One charge is used when
     - an enemy shot hits the ship (the shot burns up, no heart lost),
     - an enemy / rock / mini-boss touches the aura (it burns: knocked out, coins and kills count as usual),
     - the big helper touches the aura (it takes a burn of 6% of its full HP, never a knock-out by touch alone; 0.7 s between burns).
   The aura is a ring of flames around the ship, one flame per charge left, + a flame counter beside the hearts. It goes before the Christmas shield.
   HOW TO GET IT: EARNED, never sold (the strongest space upgrades are earned, Tzach Oct 27): win DG_NEED different space levels. dgCheck() grants it
   (garage, lobby, after a space win) and Charlie tells the player. Change DG_NEED / dgProg() to change the rule. */
const DG_NEED=5,DG_FIRE=10,DG_BOSS=.06;
Object.assign(I18N.en,{ps_dragon:'Space: fire aura blocks 10 hits a level',dgGate:'Win {n} space levels',dgBlock:'Fire shield!',dgBurn:'Burned!',
  dgGotT:'Dragon suit!',dgGot1:'You won {n} space levels, so you earned the DRAGON SUIT!',dgGot2:'Wear it in My hero. In space a fire aura flies around your ship.',
  dgGot3:'It blocks 10 hits in every level and burns anyone who touches you. Go get them!',dgProg:'Dragon suit: {a}/{b} space levels won'});
Object.assign(I18N.he,{ps_dragon:'בחלל: הילת אש חוסמת 10 מכות בכל שלב',dgGate:'לנצח ב-{n} שלבי חלל',dgBlock:'מגן אש!',dgBurn:'נשרף!',
  dgGotT:'חליפת דרקון!',dgGot1:'ניצחת ב-{n} שלבי חלל, אז הרווחת את חליפת הדרקון!',dgGot2:'לובשים אותה ב"הגיבור שלי". בחלל הילת אש עפה מסביב לחללית.',
  dgGot3:'היא חוסמת 10 מכות בכל שלב ושורפת את כל מי שנוגע בך. קדימה!',dgProg:'חליפת דרקון: {a}/{b} שלבי חלל'});
WOUT.dragon={p:1,earn:1,n:['Dragon suit','חליפת דרקון']};// p:1 = tracked in progress.owned like a paid outfit, but there is no Buy (wGate)
GEAR_FX.outfit.dragon={dragon:1};
function dgOwned(){return (progress.owned&&progress.owned.outfit||[]).includes('dragon')}
function dgOn(){return lookNow().outfit==='dragon'&&dgOwned()}
function dgProg(){let a=0;if(typeof SP_N!=='undefined')for(let k=0;k<SP_N;k++)if(spSt(k)>=1)a++;return{a,b:DG_NEED}}
function dgCheck(){if(dgOwned())return false;const p=dgProg();if(p.a<p.b)return false;progress.owned=progress.owned||{};(progress.owned.outfit=progress.owned.outfit||[]).push('dragon');saveProgress();
  setTimeout(()=>{try{spCharlie([t('dgGot1',{n:DG_NEED}),t('dgGot2'),t('dgGot3')],{title:t('dgGotT'),pose:'yay'});sfx.flourish&&sfx.flourish(3)}catch(e){}},700);return true}
{const _g=wGate;wGate=function(cat,id){if(cat==='outfit'&&id==='dragon'&&!dgOwned())return t('dgGate',{n:DG_NEED});return _g.apply(this,arguments)}}
{const _ci=csInfo;csInfo=function(c,id){const I=_ci.apply(this,arguments);if(c==='outfit'&&id==='dragon'&&!dgOwned()){I.gate=t('dgGate',{n:DG_NEED});I.rar='leg'}return I}}
{const _cc=csChips;csChips=function(F){const out=_cc(F);if(F&&F.dragon)out.unshift(['+',t('ps_dragon')]);return out}}
// grant: when the garage opens, after a space win, and once in a quiet lobby (players who already won enough space levels)
{const _h=spHub;spHub=function(){const r=_h.apply(this,arguments);dgCheck();return r}}
{const _w=spWin;spWin=function(G){const r=_w.apply(this,arguments);if(!G.endless)setTimeout(dgCheck,2600);return r}}
setTimeout(function dgLobby(){if(dgOwned()||dgProg().a<DG_NEED)return;if(typeof gdBusy==='function'&&gdBusy()||document.querySelector('.ch-pop,.sp-pop,.hs-pop')){setTimeout(dgLobby,4000);return}dgCheck()},6000);

// album sticker s287 'Dragon suit' (game section; art/stk_s287.webp from the graphics department), comes in sticker packs like the other game stickers
if(typeof SHZ!=='undefined'&&has3('s287')&&!SHZ.some(x=>x[0]==='s287'))SHZ.push(['s287','r','Dragon suit','חליפת דרקון','A fire aura? Nobody touches my ship!','הילת אש? אף אחד לא נוגע לי בחללית!','game']);

/* ---------- the fire aura in a flight ---------- */
const DG_COLS=['#ffd23f','#ff8a1e','#ff4a1a','#fff3b0'];
function dgUse(G,x,y,burn){G.fire--;G.fInv=.55;G.fHit=.35;spBurst(G,x,y,DG_COLS,burn?18:10);spText(G,burn?t('dgBurn'):t('dgBlock'),burn?x:G.sx,(burn?y:G.sy)-G.s*(1.6+.45*Math.min(3,G.txt.length)),'#ffb347');
  if(sfx.ok())noise({d:.18,v:.06,hp:500});spHUD(G)}
{const _s=spStart;spStart=function(k){const r=_s.apply(this,arguments);const G=SPG;if(G){G.fire=G.fireMax=dgOn()?DG_FIRE:0;G.fInv=0;G.fHit=0;spHUD(G)}return r}}
{const _nw=spNextWave;spNextWave=function(G){const r=_nw.apply(this,arguments);if(G.endless&&G.fireMax&&G.wi>0&&G.wi%5===0&&G.fire<G.fireMax){G.fire=G.fireMax;spText(G,t('dgBlock'),G.sx,G.sy-G.s*2,'#ffb347');spHUD(G)}return r}}
// a hit the aura takes: before the Christmas shield and the hearts
{const _h=spHurt;spHurt=function(G,x,y){if(!G.over&&G.inv<=0&&G.fire>0){if(G.fInv>0)return;dgUse(G,G.sx,G.sy-G.s*.4,false);return}return _h.apply(this,arguments)}}
// whoever touches the aura burns (checked before v76 moves into the ship, on a ring a bit wider than the ship)
{const _t=spTick;spTick=function(G,dt){if(G.fInv>0)G.fInv-=dt;if(G.fHit>0)G.fHit-=dt;
  if(G.fire>0&&G.run&&!G.over&&!G.pause){const R=G.s*1.05;
    for(const e of G.en){if(G.fire<=0)break;if(e.gone||e.hp<=0||(e.f&&e.enter>0&&e.y<0))continue;if(Math.hypot(e.x-G.sx,e.y-G.sy)<e.r+R){e.hp=0;e.gone=1;spKill(G,e);dgUse(G,e.x,e.y,true)}}
    const B=G.boss;if(B&&G.fire>0&&B.in<=0&&B.hp>0&&!(B.fcd>0)&&Math.hypot(B.x-G.sx,B.y-G.sy)<B.s*.45+R){B.fcd=.7;B.hurt=.2;B.hp=Math.max(1,B.hp-B.max*DG_BOSS);dgUse(G,(B.x+G.sx)/2,(B.y+G.sy)/2,true)}
    if(B&&B.fcd>0)B.fcd-=dt}
  return _t.apply(this,arguments)}}
// draw: a ring of flames around the ship, one flame per charge left
{const _d=spDraw;spDraw=function(G){_d.apply(this,arguments);if(!(G.fire>0)||G.over&&!G.won)return;const g=G.g,T=G.el,s=G.s,R=s*1.18,n=G.fire,x0=G.sx,y0=G.sy-s*.1;
  g.save();g.setTransform(G.d,0,0,G.d,0,0);g.globalCompositeOperation='lighter';
  const gl=g.createRadialGradient(x0,y0,s*.55,x0,y0,R*1.25);gl.addColorStop(0,'rgba(255,120,20,0)');gl.addColorStop(.7,`rgba(255,110,20,${.14+.06*Math.sin(T*7)+(G.fHit>0?.25:0)})`);gl.addColorStop(1,'rgba(255,60,0,0)');
  g.fillStyle=gl;g.beginPath();g.arc(x0,y0,R*1.25,0,7);g.fill();
  for(let i=0;i<n;i++){const a=T*1.6+i/DG_FIRE*6.283,fx=x0+Math.cos(a)*R,fy=y0+Math.sin(a)*R*.92,h=s*(.34+.07*Math.sin(T*11+i*1.7)),w=s*.17,ang=a+Math.PI/2+.5;
    g.save();g.translate(fx,fy);g.rotate(ang-Math.PI/2+Math.PI);
    for(const [k,c] of [[1,'rgba(255,70,10,.85)'],[.68,'rgba(255,160,30,.9)'],[.38,'rgba(255,240,170,.95)']]){g.fillStyle=c;g.beginPath();g.moveTo(-w*k,0);g.quadraticCurveTo(-w*k,-h*k*.55,0,-h*k);g.quadraticCurveTo(w*k,-h*k*.55,w*k,0);g.arc(0,0,w*k,0,Math.PI);g.fill()}
    g.restore()}
  g.restore()}}
// HUD: a flame and the charges left, beside the hearts
const DG_SVG='<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 .4 2 1.4 3 2.6 3C11 7 11 4.5 12 2z" fill="#ff7a1a" stroke="#201c24" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 13c1 1.5 2.6 2.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1.4.9-2.4 1.6-3 .2.8.6 1.2 1 1.2-.2-1.2-.2-1.8 0-2.6z" fill="#ffe27a"/></svg>';
{const _hud=spHUD;spHUD=function(G){_hud.apply(this,arguments);const h=G.r&&G.r.querySelector('.sp-hearts');if(!h)return;let f=G.r.querySelector('.sp-fire');
  if(!G.fireMax){if(f)f.remove();return}if(!f){f=document.createElement('div');f.className='sp-fire';f.innerHTML=DG_SVG+'<b></b>';h.after(f)}
  f.querySelector('b').textContent=G.fire;f.classList.toggle('out',!(G.fire>0))}}
// garage: the earned-parts list shows how far the dragon suit is (until it is earned)
{const _e=spEarnRender;spEarnRender=function(nw){const r=_e.apply(this,arguments);try{if(!dgOwned()){const E=SPEL&&SPEL.querySelector('.sp-earn');if(E&&!E.querySelector('.sp-dgp')){const p=dgProg(),d=document.createElement('div');d.className='sp-dgp';
  d.innerHTML=DG_SVG+'<span></span><i><em></em></i>';d.querySelector('span').textContent=t('dgProg',{a:Math.min(p.a,p.b),b:p.b});d.querySelector('em').style.width=Math.min(100,100*p.a/p.b)+'%';E.prepend(d)}}}catch(e){}return r}}

/* ---------- 3D: the dragon suit (added to the v69 outfit builders, same helpers and shared matcaps) ---------- */
(function(){const S=window.SL_H,L=window.SL_O;if(!S||!L)return;const O=L.O,patch=L.patch,mcT=S.mcT,mcMap=S.mcMap,hNormal=S.hNormal,mergeGeo=S.mergeGeo;
  L.OUT_PIC.dragon=['matcap_satin','matcap_plastic_gloss','matcap_leather_soft'];
  const bR=y=>bodyR(y/.75),PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const onBody=(a,y,off)=>{const r=bR(y)+off;return new THREE.Vector3(Math.sin(a)*r,y,Math.cos(a)*r)};
  const GR='#3cae4c',GD='#1f7a37',BL='#f6d77c',OR='#ff8a2a';
  // scales: rows of overlapping round scales, a light top edge and a dark rim on each; height map for the relief
  const NU=16,NV=9,scaleH=(u,v)=>{const row=v*NV,r=row%1,ro=Math.floor(row),q=(u*NU+(ro%2)*.5)%1,dx=(q-.5)*2,dy=1-r;const d=Math.sqrt(dx*dx*.9+dy*dy*1.4);return clamp(1-d,0,1)*.8+.2*(1-r)};
  const scaleTex=()=>canvasTex('ou_dragon',512,256,(c,w,h)=>{c.fillStyle=GR;c.fillRect(0,0,w,h);const sw=w/NU,sh=h/NV;
    for(let ro=NV;ro>=-1;ro--)for(let j=-1;j<=NU;j++){const x=(j+(ro%2?.5:0))*sw,y=h-(ro+1)*sh;const gr=c.createLinearGradient(0,y,0,y+sh*1.3);gr.addColorStop(0,'#5fd36a');gr.addColorStop(.55,GR);gr.addColorStop(1,GD);
      c.fillStyle=gr;c.beginPath();c.moveTo(x,y);c.lineTo(x+sw,y);c.lineTo(x+sw,y+sh*.55);c.quadraticCurveTo(x+sw,y+sh*1.35,x+sw/2,y+sh*1.35);c.quadraticCurveTo(x,y+sh*1.35,x,y+sh*.55);c.closePath();c.fill();
      c.strokeStyle='rgba(15,60,25,.55)';c.lineWidth=1.5;c.stroke()}});
  O.dragon=function(P,s){const T=P.T;
    // the suit: from the bottom up to a neckline under the mouth in front, high on the back of the head; the neckline is cut in small points
    const top=a=>{const c=Math.abs(a);return -.16+.42*sm(.9,2.5,c)-.022*Math.abs(Math.sin(a*8))*(1-sm(1.6,2.4,c))},y0=-.74,na=120,nv=30,Pp=[],U=[],I=[];
    for(let i=0;i<=nv;i++)for(let j=0;j<=na;j++){const u=j/na,v=i/nv,a=-PI+TAU*u,y=y0+(top(a)-y0)*v,r=bR(y)+.022+.006*sm(.85,1,v)*0;Pp.push(Math.sin(a)*r,y,Math.cos(a)*r);U.push(u*1.5,(y-y0)/.9)}
    for(let i=0;i<nv;i++)for(let j=0;j<na;j++){const p=i*(na+1)+j,q=p+na+1;I.push(p,p+1,q,p+1,q+1,q)}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(Pp,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();
    const tx=scaleTex();tx.wrapS=tx.wrapT=T.RepeatWrapping;const M=mcMap('satin',tx,1.15);M.normalMap=hNormal('ou_dragon',256,128,scaleH,10);M.normalScale.set(.6,.6);M.side=2;s.add(new T.Mesh(ge,M));
    // a rolled collar along the neckline
    {const pts=[];for(let i=0;i<=na;i++){const a=-PI+TAU*i/na;pts.push(onBody(a,top(a)-.004,.03))}s.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true,'centripetal'),240,.016,8,true),mcT('satin',GD,1.1)))}
    // the belly plate: cream, ribbed in bands, narrow at the top
    const bt=canvasTex('ou_dragonb',128,256,(c,w,h)=>{c.fillStyle=BL;c.fillRect(0,0,w,h);for(let i=0;i<7;i++){const y=i/7*h,gr=c.createLinearGradient(0,y,0,y+h/7);gr.addColorStop(0,'rgba(255,255,230,.45)');gr.addColorStop(.75,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(150,90,20,.45)');c.fillStyle=gr;c.fillRect(0,y,w,h/7)}});
    const BM=mcMap('satin',bt,1.12);BM.normalMap=hNormal('ou_dragonb',32,128,(u,v)=>.5+.5*Math.cos((v*7%1)*PI),9);BM.normalScale.set(.7,.7);
    const yb0=-.64,yb1=-.22;s.add(new T.Mesh(patch(yb0,yb1,y=>-(.42+.18*sm(yb1,yb0,y)),y=>.42+.18*sm(yb1,yb0,y),(y,a,v)=>.03+.006*Math.cos(a),{ny:16,na:40}),BM));
    // spikes down the back, biggest in the middle
    const SM=mcT('plastic_gloss',OR,1.0),sp=[];for(let i=0;i<7;i++){const y=.26-i*.13,h=.07+.06*Math.sin((i+.6)/7*PI),c=new T.ConeGeometry(h*.55,h,12);c.rotateX(PI/2);c.translate(0,0,h*.42);
      const p=onBody(PI,y,.01),m=new T.Object3D();m.position.copy(p);m.lookAt(p.x*3,p.y+.05,p.z*3);m.updateMatrix();sp.push([c,m.matrix.clone()])}
    s.add(new T.Mesh(mergeGeo(sp),SM));
    // two small bat wings behind the shoulders: a green membrane in three scallops + orange bones
    const ws=new T.Shape();ws.moveTo(0,0);ws.lineTo(.08,.2);ws.quadraticCurveTo(.25,.3,.44,.3);ws.quadraticCurveTo(.42,.18,.46,.08);ws.quadraticCurveTo(.36,.06,.34,-.04);ws.quadraticCurveTo(.25,-.02,.2,-.12);ws.quadraticCurveTo(.1,-.06,0,-.1);ws.closePath();
    const wt=canvasTex('ou_dragonw',128,128,(c,w,h)=>{const gr=c.createLinearGradient(0,h,w,0);gr.addColorStop(0,'#2f9a49');gr.addColorStop(1,'#7fe08a');c.fillStyle=gr;c.fillRect(0,0,w,h)});
    const WM=mcMap('satin',wt,1.05);WM.side=2;const BN=mcT('plastic_gloss',OR,.95);
    for(const sx of[-1,1]){const g=new T.Group(),wg=new T.ShapeGeometry(ws,18);g.add(new T.Mesh(wg,WM));
      for(const [x1,y1] of [[.44,.3],[.46,.08],[.34,-.04],[.2,-.12]]){const c=new T.CatmullRomCurve3([new T.Vector3(0,0,.004),new T.Vector3(x1*.5,y1*.5+.05,.008),new T.Vector3(x1,y1,.004)]);g.add(new T.Mesh(new T.TubeGeometry(c,10,.011,6),BN))}
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,0,.006),new T.Vector3(.08,.2,.006),new T.Vector3(.44,.3,.006)]),16,.016,6),BN));
      g.scale.set(sx*1.3,1.3,1.3);g.position.set(sx*.3,.1,-(surfZ(.3,.1)-.06));g.rotation.set(0,-sx*.85,-sx*.05);s.add(g)}
    // a tail curling out from the back bottom to the viewer's right, an orange spade at the end
    const tp=[[PI*.98,-.58,.0],[PI*.75,-.62,.04],[PI*.55,-.58,.1],[PI*.45,-.46,.15],[PI*.43,-.34,.15]].map(([a,y,o])=>onBody(a,y,.02+o));
    const tc=new T.CatmullRomCurve3(tp,false,'centripetal'),tg=new T.TubeGeometry(tc,40,.07,12),q=tg.attributes.position;
    {const cen=tc.getSpacedPoints(40);for(let i=0;i<q.count;i++){const k=Math.floor(i/13),f=1-.55*(k/40),c=cen[Math.min(40,k)];q.setXYZ(i,c.x+(q.getX(i)-c.x)*f,c.y+(q.getY(i)-c.y)*f,c.z+(q.getZ(i)-c.z)*f)}tg.computeVertexNormals()}
    s.add(new T.Mesh(tg,mcT('satin',GR,1.1)));
    const tip=tp[tp.length-1],dir=tc.getTangent(1),sp2=new T.Shape();sp2.moveTo(0,-.03);sp2.quadraticCurveTo(-.1,.03,0,.14);sp2.quadraticCurveTo(.1,.03,0,-.03);
    const sg=new T.ExtrudeGeometry(sp2,{depth:.018,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:10});sg.translate(0,0,-.009);
    const sm2=new T.Mesh(sg,SM);sm2.position.copy(tip);sm2.lookAt(tip.x+dir.x,tip.y+dir.y,tip.z+dir.z);sm2.rotateX(PI/2);s.add(sm2)};
})();
