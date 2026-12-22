/* ===== v86: SHIP PAINT SHOP (Tzach's son, Dec 22: 'let us change the spaceship's design: colours, patterns and stickers that we can put anywhere') =====
   Garage → round paint button on the hangar → #pnScr (own full-screen layer over the garage, z 9, own rAF loop while open).
   The ship sprite (sp_ship_g<gun>_<hull>[_l|_r], v76) is repainted in the browser, so every upgrade keeps the player's design:
   - zones (pnZones, once per picture): BODY = flood fill from below/above the dome over pixels like the seed (white hull, or gold on the
     golden ship) + a 2 px rim; WINGS = the picture's main colour (purple / blue / pink) outside the body, red tips and the gold ring excluded.
   - colour: each zone keeps its own light and shade (luminance around the zone's mean → the chosen colour), null = the picture's own colour.
   - pattern (PN_PATS, drawn by code as a mask over body + wings) in its own colour, shaded the same way.
   - stickers: free ship decals (PN_DECALS, drawn by code) + every album Sharliz sticker the player owns (SHZ, sbData().got), placed freely:
     drag to move, the round handle turns + resizes, two fingers pinch/turn, tool row = smaller/bigger/turn/mirror/remove. Max PN_MAX.
     Stored in picture fractions {k,x,y,s,r,f}, drawn 'source-atop' so they never stick out past the hull (or over the glass dome).
   progress.ship.paint={c1,c2,pat,pc,st:[...]}; everything is free (looks only, nothing random, nothing sold).
   spSkin(name,im) is what v76 spDrawShip draws (garage, flight, endless): cached canvases, base (colours+pattern) and stickers separately.
   First saved design → album sticker s290 'Ship painter' (once art/stk_s290.webp is in). Charlie explains the screen the first time. */
Object.assign(I18N.en,{pnTitle:'Paint shop',pnBtn:'Paint the ship',pnCols:'Colours',pnPats:'Patterns',pnStks:'Stickers',pnBody:'Body',pnWings:'Wings',pnPatCol:'Pattern colour',
  pnDecals:'Ship stickers',pnAlbum:'Your album stickers',pnAlbumNone:'Collect stickers for your album and stick them on your ship too!',pnMax:'Up to {n} stickers on one ship',
  pnDone:'Done',pnReset:'Start over',pnReset2:'Tap again to clear everything',pnHint:'Drag a sticker anywhere. Pull its round handle to turn it or make it bigger.',
  pnCh1:'Want your own ship? Paint it! Pick a colour for the body and the wings, and a cool pattern.',pnCh2:'Then stick stickers on it, anywhere you like! Drag them, turn them, make them big or small. Your design flies with you!',pnChBtn:'Let\'s paint!',
  pnSmaller:'Smaller',pnBigger:'Bigger',pnTurn:'Turn',pnFlip:'Mirror',pnDel:'Remove',pnOrig:'Original colour',pnNone:'No pattern'});
Object.assign(I18N.he,{pnTitle:'צביעת החללית',pnBtn:'לצבוע את החללית',pnCols:'צבעים',pnPats:'דוגמאות',pnStks:'מדבקות',pnBody:'גוף',pnWings:'כנפיים',pnPatCol:'צבע הדוגמה',
  pnDecals:'מדבקות חללית',pnAlbum:'המדבקות שלך מהאלבום',pnAlbumNone:'אספו מדבקות לאלבום ותוכלו להדביק אותן גם על החללית!',pnMax:'עד {n} מדבקות על חללית אחת',
  pnDone:'סיימתי',pnReset:'להתחיל מחדש',pnReset2:'לחצו שוב כדי למחוק הכל',pnHint:'גוררים מדבקה לאן שרוצים. מושכים את העיגול שלה כדי לסובב או להגדיל.',
  pnCh1:'רוצים חללית משלכם? צובעים אותה! בוחרים צבע לגוף ולכנפיים, ודוגמה מגניבה.',pnCh2:'ואז מדביקים עליה מדבקות, איפה שרוצים! גוררים, מסובבים, מגדילים ומקטינים. העיצוב שלכם טס איתכם!',pnChBtn:'יאללה לצבוע!',
  pnSmaller:'להקטין',pnBigger:'להגדיל',pnTurn:'לסובב',pnFlip:'הפוך',pnDel:'להוריד',pnOrig:'הצבע המקורי',pnNone:'בלי דוגמה'});
// album sticker for the first design (art from the graphics department; shows up by itself once art/stk_s290.webp is in)
if(typeof has3==='function'&&has3('s290')&&!SHZ.some(x=>x[0]==='s290'))SHZ.push(['s290','r','Ship painter','צבעית חלליות','Stripes, stars and a sticker. Perfect!','פסים, כוכבים ומדבקה. מושלם!','game']);
const PN_MAX=12;
// where new stickers land (picture fractions): on the hull below the dome, then the wings, the nose and the tail; never on the glass dome
const PN_SPOTS=[[.5,.62],[.27,.6],[.73,.6],[.5,.76],[.5,.15],[.37,.7],[.63,.7],[.18,.56],[.82,.56],[.5,.86],[.42,.52],[.58,.52]];
const PN_COLS=[null,'#ff4f6d','#ff8a3d','#ffd23f','#9be15d','#2fbf71','#2ec4d6','#4ea8ff','#3f5bff','#8b5cff','#c56bff','#ff7ad9','#ffffff','#c9d1e0','#3a3550','#8b5a2b'];
const PN_PATS=['none','stripes','dots','stars','flames','checks','zigzag','hearts','bolts','camo','waves','sparkles'];
const PN_DECALS=['star','heart','bolt','flame','crown','planet','rainbow','smile','flower','moon','paw','diamond'];
function pnLook(){const D=spD(),P=D.paint=D.paint||{};P.st=P.st||[];return P}
const pnEmpty=P=>!P||(!P.c1&&!P.c2&&(!P.pat||P.pat==='none')&&!(P.st&&P.st.length));
function pnRGB(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function pnHSV(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d+6)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}return[h,mx?d/mx:0,mx/255]}
const pnHd=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
/* zones of one ship picture (cached): z[i] 0 none / 1 body / 2 wings, L[i] luminance 0..1, m[1..2] mean luminance */
const PNZ={};
function pnZones(name,im){if(PNZ[name])return PNZ[name];const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);
  let d;try{d=g.getImageData(0,0,w,h).data}catch(e){return PNZ[name]={bad:1}}
  const N=w*h,z=new Uint8Array(N),L=new Float32Array(N),H=new Float32Array(N),S=new Float32Array(N),V=new Float32Array(N);let opq=0;
  for(let i=0;i<N;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2];L[i]=(.299*r+.587*gg+.114*b)/255;const v=pnHSV(r,gg,b);H[i]=v[0];S[i]=v[1];V[i]=v[2];if(d[i*4+3]>40)opq++}
  const dm=SP_DOME[name]||{x:.5,y:.371,r:.14};
  // seeds: just below and just above the dome ring, on the hull
  const seeds=[[dm.x,dm.y+dm.r*1.75],[dm.x,dm.y+dm.r*2.1],[dm.x,dm.y-dm.r*1.6]].map(([x,y])=>Math.round(y*h)*w+Math.round(x*w)).filter(i=>i>=0&&i<N&&d[i*4+3]>200);
  // the golden ship (earned): all of its gold is one paintable body, no wings zone
  if(/_gold/.test(name)){for(let i=0;i<N;i++)if(d[i*4+3]>20&&S[i]>.28&&V[i]>.2&&H[i]>18&&H[i]<64)z[i]=1}
  else if(seeds.length){const s0=seeds[0],sH=H[s0],sS=S[s0],sV=V[s0],grey=sS<.25;
    const like=i=>d[i*4+3]>100&&(grey?S[i]<.3&&V[i]>Math.max(.55,sV-.38):S[i]>.25&&pnHd(H[i],sH)<26&&V[i]>.3);
    const q=[];for(const s of seeds)if(like(s)){z[s]=1;q.push(s)}
    while(q.length){const i=q.pop(),x=i%w;for(const j of [i-1,i+1,i-w,i+w]){if(j<0||j>=N||z[j])continue;if((j===i-1&&x===0)||(j===i+1&&x===w-1))continue;if(like(j)){z[j]=1;q.push(j)}}}
    // a 2 px rim (anti-aliased edge of the hull) joins the body
    for(let k=0;k<2;k++){const add=[];for(let i=0;i<N;i++){if(z[i]||d[i*4+3]<20)continue;if((z[i-1]===1||z[i+1]===1||z[i-w]===1||z[i+w]===1)&&(grey?S[i]<.35:pnHd(H[i],sH)<35))add.push(i)}add.forEach(i=>z[i]=1)}}
  // wings: the main colour outside the body (not the red tips, not gold/yellow trim)
  const hist=new Float32Array(36);for(let i=0;i<N;i++){if(z[i]||d[i*4+3]<150||S[i]<.35||V[i]<.25)continue;const hh=H[i];if(hh<16||hh>340||(hh>32&&hh<66))continue;hist[Math.floor(hh/10)]++}
  let bi=0;for(let k=1;k<36;k++)if(hist[k]+hist[(k+35)%36]+hist[(k+1)%36]>hist[bi]+hist[(bi+35)%36]+hist[(bi+1)%36])bi=k;
  const tot=hist[bi]+hist[(bi+35)%36]+hist[(bi+1)%36],wh=bi*10+5;
  if(tot>opq*.03&&!/_gold/.test(name))for(let i=0;i<N;i++){if(z[i]||d[i*4+3]<20)continue;if(S[i]>.22&&V[i]>.15&&pnHd(H[i],wh)<28)z[i]=2}
  const sum=[0,0,0],cnt=[0,0,0];for(let i=0;i<N;i++){if(z[i]){sum[z[i]]+=L[i];cnt[z[i]]++}}
  return PNZ[name]={w,h,z,L,d,m:[0,cnt[1]?sum[1]/cnt[1]:.8,cnt[2]?sum[2]/cnt[2]:.5],n:cnt}}
// the chosen colour with the picture's own light: l .5 = the colour itself, darker below, lighter above
function pnShade(c,l,o){if(l<.5){const k=l*2;o[0]=c[0]*k;o[1]=c[1]*k;o[2]=c[2]*k}else{const k=(l-.5)*2;o[0]=c[0]+(255-c[0])*k;o[1]=c[1]+(255-c[1])*k;o[2]=c[2]+(255-c[2])*k}return o}
/* patterns: white shapes on a transparent canvas of the picture's size (mask) */
function pnStar(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function pnHeart(g,x,y,r){g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.6,y-r*.1,x-r*.7,y-r*1.25,x,y-r*.45);g.bezierCurveTo(x+r*.7,y-r*1.25,x+r*1.6,y-r*.1,x,y+r*.9);g.fill()}
function pnBolt(g,x,y,r){g.beginPath();g.moveTo(x+r*.25,y-r);g.lineTo(x-r*.55,y+r*.12);g.lineTo(x-r*.02,y+r*.12);g.lineTo(x-r*.3,y+r);g.lineTo(x+r*.6,y-r*.18);g.lineTo(x+r*.06,y-r*.18);g.closePath();g.fill()}
function pnPat(g,id,W,H){g.save();g.fillStyle='#fff';g.strokeStyle='#fff';const u=W/10;let rs=7;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
  if(id==='stripes'){g.lineWidth=u*.55;for(let x=-H;x<W+H;x+=u*1.3){g.beginPath();g.moveTo(x,0);g.lineTo(x+H*.6,H);g.stroke()}}
  else if(id==='dots'){for(let y=0,r=0;y<H+u;y+=u*.9,r++)for(let x=(r%2)*u*.5;x<W+u;x+=u)g.beginPath(),g.arc(x,y,u*.24,0,7),g.fill()}
  else if(id==='stars'){for(let y=u*.5,r=0;y<H+u;y+=u*1.25,r++)for(let x=(r%2)*u*.65;x<W+u;x+=u*1.3)pnStar(g,x,y,u*.38)}
  else if(id==='flames'){// hot-rod flames licking up from the back of the ship
    for(let i=0;i<9;i++){const x=W*(.08+i*.105),top=H*(.42+((i*37)%5)*.045),wd=u*.55;g.beginPath();g.moveTo(x-wd,H);g.bezierCurveTo(x-wd*1.3,H*.8,x-wd*.1,H*.72,x-wd*.5,top+H*.14);g.quadraticCurveTo(x+wd*.2,top+H*.04,x+wd*.15,top);g.bezierCurveTo(x+wd*1.2,top+H*.14,x+wd*1.2,H*.74,x+wd,H);g.closePath();g.fill()}}
  else if(id==='checks'){const s=u*.72;for(let y=0,r=0;y<H;y+=s,r++)for(let x=(r%2)*s;x<W;x+=s*2)g.fillRect(x,y,s,s)}
  else if(id==='zigzag'){g.lineWidth=u*.32;g.lineJoin='miter';for(let y=u*.4;y<H+u;y+=u*1.1){g.beginPath();for(let x=-u,k=0;x<W+u;x+=u*.55,k++)g.lineTo(x,y+(k%2?u*.32:-u*.32));g.stroke()}}
  else if(id==='hearts'){for(let y=u*.5,r=0;y<H+u;y+=u*1.2,r++)for(let x=(r%2)*u*.65;x<W+u;x+=u*1.3)pnHeart(g,x,y,u*.34)}
  else if(id==='bolts'){for(let y=u*.6,r=0;y<H+u;y+=u*1.5,r++)for(let x=(r%2)*u*.8;x<W+u;x+=u*1.6)pnBolt(g,x,y,u*.55)}
  else if(id==='camo'){for(let i=0;i<70;i++){const x=rnd()*W,y=rnd()*H,r=u*(.35+rnd()*.5);g.beginPath();for(let k=0;k<8;k++){const a=k/8*6.283,rr=r*(.7+rnd()*.5);g.lineTo(x+Math.cos(a)*rr*1.3,y+Math.sin(a)*rr)}g.closePath();g.fill()}}
  else if(id==='waves'){g.lineWidth=u*.38;for(let y=u*.3;y<H+u;y+=u*1.05){g.beginPath();for(let x=-u;x<=W+u;x+=u*.1)g.lineTo(x,y+Math.sin(x/u*2.2)*u*.28);g.stroke()}}
  else if(id==='sparkles'){for(let i=0;i<140;i++){const x=rnd()*W,y=rnd()*H,r=u*(.05+rnd()*.14);if(i%5===0)pnStar(g,x,y,r*2.4);else g.beginPath(),g.arc(x,y,r,0,7),g.fill()}}
  g.restore()}
/* free ship decals: drawn by code once (160 px, die-cut white border like the album stickers) */
const PNDC={};
function pnDecal(k){if(PNDC[k])return PNDC[k];const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),K='#201c24';g.translate(80,80);g.lineJoin='round';g.lineCap='round';
  const shape=(fill,draw)=>{for(const [st,lw] of [['#fff',26],[K,7]]){g.save();g.strokeStyle=st;g.fillStyle=st;g.lineWidth=lw;draw();g.stroke();g.fill();g.restore()}g.save();g.fillStyle=fill;draw();g.fill();g.restore()},
    path=f=>()=>{g.beginPath();f();};
  if(k==='star')shape('#ffd23f',path(()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?26:58;g.lineTo(Math.cos(a)*r,Math.sin(a)*r+4)}g.closePath()}));
  else if(k==='heart')shape('#ff4f8a',path(()=>{g.moveTo(0,50);g.bezierCurveTo(-88,-4,-38,-70,0,-26);g.bezierCurveTo(38,-70,88,-4,0,50)}));
  else if(k==='bolt')shape('#ffe24d',path(()=>{g.moveTo(14,-60);g.lineTo(-34,8);g.lineTo(-2,8);g.lineTo(-18,60);g.lineTo(36,-12);g.lineTo(4,-12);g.closePath()}));
  else if(k==='flame'){shape('#ff7a2e',path(()=>{g.moveTo(0,58);g.bezierCurveTo(-52,56,-50,0,-22,-24);g.bezierCurveTo(-18,-6,-8,0,-6,4);g.bezierCurveTo(-10,-30,4,-52,12,-62);g.bezierCurveTo(16,-30,52,-14,46,20);g.bezierCurveTo(44,46,24,58,0,58)}));g.fillStyle='#ffd23f';g.beginPath();g.moveTo(0,52);g.bezierCurveTo(-26,50,-24,18,-6,2);g.bezierCurveTo(-2,16,8,10,10,-6);g.bezierCurveTo(26,10,30,50,0,52);g.fill()}
  else if(k==='crown'){shape('#ffd23f',path(()=>{g.moveTo(-54,40);g.lineTo(-58,-30);g.lineTo(-28,0);g.lineTo(0,-44);g.lineTo(28,0);g.lineTo(58,-30);g.lineTo(54,40);g.closePath()}));for(const [x,cl] of [[-30,'#ff4f6d'],[0,'#4ea8ff'],[30,'#2fbf71']]){g.fillStyle=cl;g.beginPath();g.arc(x,22,8,0,7);g.fill()}}
  else if(k==='planet'){shape('#8b5cff',path(()=>g.arc(0,0,38,0,7)));g.strokeStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.ellipse(0,4,64,16,-.35,.15,Math.PI-.15,true);g.stroke();g.strokeStyle=K;g.lineWidth=3;g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(-12,-14,10,0,7);g.fill()}
  else if(k==='rainbow'){const cs=['#ff4f6d','#ff8a3d','#ffd23f','#2fbf71','#4ea8ff','#8b5cff'];g.lineCap='butt';g.strokeStyle='#fff';g.lineWidth=82;g.beginPath();g.arc(0,30,40,Math.PI,0);g.stroke();g.strokeStyle=K;g.lineWidth=68;g.stroke();cs.forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=10;g.beginPath();g.arc(0,30,65-i*10,Math.PI,0);g.stroke()})}
  else if(k==='smile'){shape('#ffd23f',path(()=>g.arc(0,0,54,0,7)));g.fillStyle=K;g.beginPath();g.ellipse(-18,-12,7,11,0,0,7);g.ellipse(18,-12,7,11,0,0,7);g.fill();g.strokeStyle=K;g.lineWidth=7;g.beginPath();g.arc(0,6,28,.3,Math.PI-.3);g.stroke()}
  else if(k==='flower'){shape('#ff7ad9',path(()=>{for(let i=0;i<5;i++){const a=i/5*6.283-Math.PI/2;g.moveTo(Math.cos(a)*34+26,Math.sin(a)*34);g.arc(Math.cos(a)*34,Math.sin(a)*34,26,0,7)}}));g.fillStyle='#ffd23f';g.strokeStyle=K;g.lineWidth=5;g.beginPath();g.arc(0,0,20,0,7);g.fill();g.stroke()}
  else if(k==='moon')shape('#ffe98a',path(()=>{g.arc(0,0,54,.9,-.9+2*Math.PI*0,false);g.arc(24,-14,42,-.55,1.9,true);g.closePath()}));
  else if(k==='paw'){shape('#4ea8ff',path(()=>{g.ellipse(0,20,32,26,0,0,7);for(const [x,y] of [[-38,-16],[-14,-40],[14,-40],[38,-16]]){g.moveTo(x+14,y);g.ellipse(x,y,14,17,0,0,7)}}))}
  else if(k==='diamond'){shape('#2ec4d6',path(()=>{g.moveTo(-50,-16);g.lineTo(-28,-44);g.lineTo(28,-44);g.lineTo(50,-16);g.lineTo(0,52);g.closePath()}));g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.beginPath();g.moveTo(-50,-16);g.lineTo(50,-16);g.moveTo(-12,-44);g.lineTo(0,52);g.lineTo(12,-44);g.stroke()}
  return PNDC[k]=c}
// a sticker's picture: a free decal (canvas) or an owned album sticker (art/stk_<id>.webp, null while it loads)
const pnStkImg=k=>PN_DECALS.includes(k)?pnDecal(k):hzPic('stk_'+k);
function pnAlbumOwned(){try{const D=sbData();return SHZ.filter(s=>(D.got[s[0]]||0)>0).map(s=>s[0])}catch(e){return[]}}
/* the painted picture: base (colours + pattern) and the sticker layer, each cached by its look */
const PNB=new Map(),PNS=new Map();
function pnCache(M,k,v){M.set(k,v);if(M.size>8)M.delete(M.keys().next().value);return v}
function pnBase(name,im,P){const key=name+'|'+(P.c1||'')+'|'+(P.c2||'')+'|'+(P.pat||'')+'|'+(P.pc||'');if(PNB.has(key))return PNB.get(key);
  const Z=pnZones(name,im);if(Z.bad)return im;const {w,h,z,L,d,m}=Z,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),out=g.createImageData(w,h),o=out.data;o.set(d);
  let pm=null;if(P.pat&&P.pat!=='none'){const pc=document.createElement('canvas');pc.width=w;pc.height=h;pnPat(pc.getContext('2d'),P.pat,w,h);pm=pc.getContext('2d').getImageData(0,0,w,h).data}
  const C=[null,P.c1&&pnRGB(P.c1),P.c2&&pnRGB(P.c2)],PC=pnRGB(P.pc||'#ffd23f'),t=[0,0,0],u=[0,0,0];
  for(let i=0;i<w*h;i++){const zz=z[i];if(!zz)continue;const l=Math.max(0,Math.min(1,.5+(L[i]-m[zz])*1.15)),j=i*4;
    if(C[zz]){pnShade(C[zz],l,t);o[j]=t[0];o[j+1]=t[1];o[j+2]=t[2]}
    if(pm&&pm[j+3]){const a=pm[j+3]/255;pnShade(PC,l,u);o[j]+=(u[0]-o[j])*a;o[j+1]+=(u[1]-o[j+1])*a;o[j+2]+=(u[2]-o[j+2])*a}}
  g.putImageData(out,0,0);return pnCache(PNB,key,c)}
function pnDrawStk(g,S,w,h){const im=pnStkImg(S.k);if(!im)return false;const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sw=S.s*w,sh=sw*ih/iw;
  g.save();g.translate(S.x*w,S.y*h);g.rotate(S.r||0);if(S.f)g.scale(-1,1);g.drawImage(im,-sw/2,-sh/2,sw,sh);g.restore();return true}
function spSkin(name,im){const P=spD().paint;if(pnEmpty(P)||!im)return im;try{const B=pnBase(name,im,P);if(!P.st||!P.st.length)return B;
  const key=name+'|'+(P.c1||'')+'|'+(P.c2||'')+'|'+(P.pat||'')+'|'+(P.pc||'')+'|'+JSON.stringify(P.st);if(PNS.has(key))return PNS.get(key);
  const w=B.width||B.naturalWidth,h=B.height||B.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(B,0,0);g.globalCompositeOperation='source-atop';
  let ok=true;for(const S of P.st)if(!pnDrawStk(g,S,w,h))ok=false;
  // a soft shade over the stickers so they sit on the curved hull (the picture's own dark edges, multiplied in)
  g.globalCompositeOperation='multiply';g.globalAlpha=.35;g.drawImage(im,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);
  return ok?pnCache(PNS,key,c):c}catch(e){return im}}

/* ---------- the paint screen ---------- */
let PNEL=null,PNV=null;
const PN_ICO={smaller:'<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',bigger:'<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>',
  turn:'<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M17.5 3v4.5H13"/></svg>',flip:'<svg viewBox="0 0 24 24"><path d="M12 3v18"/><path d="M9 7 3 17h6zM15 7l6 10h-6z"/></svg>',
  del:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',brush:'<svg viewBox="0 0 48 48"><path d="M30 6 42 18 24 36 12 24Z" fill="#ff7ad9"/><path d="M12 24 24 36 20 40c-4 4-10 4-14 2 2-3 1-6 1-9 0-4 3-7 5-9z" fill="#ffd23f"/><path d="M30 6 42 18" stroke="#fff" stroke-width="2"/><circle cx="36" cy="38" r="5" fill="#4ea8ff"/><circle cx="40" cy="28" r="3.5" fill="#2fbf71"/></svg>'};
function pnShipName(){const o=spShipLook(0,{tilt:0});return spShipPic(o)}
function pnOpen(){const P=pnLook(),r=document.createElement('div');pnClose(true);PNEL=r;r.id='pnScr';
  PNV={tab:'col',sel:-1,ptr:new Map(),t:0,last:performance.now(),dead:false,rs:0};
  r.innerHTML=`<div class="pn-top"><button class="x-btn pn-x" aria-label="close"></button><div class="pn-title"></div><button class="btn primary pn-done"></button></div>
  <div class="pn-stage"><canvas></canvas><div class="pn-tools" hidden>${['smaller','bigger','turn','flip','del'].map(k=>`<button class="pn-tool pn-${k}" data-k="${k}">${PN_ICO[k]}</button>`).join('')}</div></div>
  <div class="pn-tabs">${['col','pat','stk'].map(k=>`<button data-t="${k}"></button>`).join('')}</div><div class="pn-panel"></div>`;
  r.querySelector('.pn-title').textContent=t('pnTitle');const x=r.querySelector('.pn-x');x.innerHTML=XSVG;x.onclick=()=>{sfx.click();pnClose()};
  const dn=r.querySelector('.pn-done');dn.textContent=t('pnDone');dn.onclick=()=>{sfx.click();pnClose()};
  r.querySelectorAll('.pn-tabs button').forEach(b=>{b.textContent=t({col:'pnCols',pat:'pnPats',stk:'pnStks'}[b.dataset.t]);b.onclick=()=>{sfx.click();PNV.tab=b.dataset.t;pnPanel()}});
  r.querySelectorAll('.pn-tool').forEach(b=>{b.setAttribute('aria-label',t({smaller:'pnSmaller',bigger:'pnBigger',turn:'pnTurn',flip:'pnFlip',del:'pnDel'}[b.dataset.k]));b.onclick=()=>pnTool(b.dataset.k)});
  document.body.appendChild(r);pnPanel();pnStage();
  if(!spChSeen('paint'))setTimeout(()=>{if(PNEL===r)spCharlie([t('pnCh1'),t('pnCh2')],{btn:t('pnChBtn'),pose:'idea'})},250)}
function pnClose(quiet){if(PNV){PNV.dead=true;cancelAnimationFrame(PNV.raf);if(PNV.off)PNV.off()}if(PNEL)PNEL.remove();PNEL=null;
  if(!quiet&&PNV){PNV=null;pnSaved();pnWarm()}PNV=null}
function pnSave(){saveProgress()}
// first real design → album sticker s290 (once), like the gift-code sticker
function pnSaved(){const P=pnLook();if(pnEmpty(P))return;try{if(!P.stk&&typeof has3==='function'&&has3('s290')){const D=sbData();D.got.s290=(D.got.s290||0)+1;P.stk=1;saveProgress();try{stkBadge()}catch(e){}
  const s=SHZ.find(x=>x[0]==='s290');if(s)noteToast((lang==='he'?s[3]:s[2])+' ★')}}catch(e){}}
function pnSw(col,on,lbl){const b=document.createElement('button');b.className='pn-sw'+(col?'':' orig')+(on?' on':'');if(col)b.style.setProperty('--c',col);b.setAttribute('aria-label',lbl||col||t('pnOrig'));return b}
function pnPanel(){const r=PNEL;if(!r)return;const P=pnLook(),E=r.querySelector('.pn-panel'),tab=PNV.tab;E.innerHTML='';
  r.querySelectorAll('.pn-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
  const row=(title,list,cur,set,noNull)=>{const h=document.createElement('h5');h.textContent=title;E.appendChild(h);const R=document.createElement('div');R.className='pn-row';
    list.forEach(c=>{if(noNull&&!c)return;const b=pnSw(c,(cur||null)===c);b.onclick=()=>{sfx.click();set(c);pnSave();pnPanel()};R.appendChild(b)});E.appendChild(R)};
  if(tab==='col'){const name=pnShipName(),im=name&&hzPic(name),Z=im&&pnZones(name,im);
    row(t('pnBody'),PN_COLS,P.c1,c=>P.c1=c);if(!Z||Z.bad||Z.n[2]>200)row(t('pnWings'),PN_COLS,P.c2,c=>P.c2=c)}
  else if(tab==='pat'){const G=document.createElement('div');G.className='pn-pats';
    PN_PATS.forEach(id=>{const b=document.createElement('button');b.className='pn-pat'+((P.pat||'none')===id?' on':'');b.setAttribute('aria-label',id==='none'?t('pnNone'):id);
      const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.fillStyle=P.c1||'#6b4bff';g.fillRect(0,0,96,96);
      if(id==='none'){g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(48,48,22,0,7);g.moveTo(32,64);g.lineTo(64,32);g.stroke()}
      else{const m=document.createElement('canvas');m.width=m.height=96;const mg=m.getContext('2d');if(id==='flames')pnPat(mg,id,96,96);else pnPat(mg,id,96*2.2,96*2.2);mg.globalCompositeOperation='source-in';mg.fillStyle=P.pc||'#ffd23f';mg.fillRect(0,0,96,96);g.drawImage(m,0,0)}
      b.appendChild(c);b.onclick=()=>{sfx.click();P.pat=id;if(id!=='none'&&!P.pc)P.pc='#ffd23f';pnSave();pnPanel()};G.appendChild(b)});E.appendChild(G);
    if(P.pat&&P.pat!=='none')row(t('pnPatCol'),PN_COLS,P.pc||'#ffd23f',c=>P.pc=c,true)}
  else{const hint=document.createElement('p');hint.className='pn-hint';hint.textContent=t('pnHint');E.appendChild(hint);
    const grid=(title,ids,src)=>{const h=document.createElement('h5');h.textContent=title;E.appendChild(h);const G=document.createElement('div');G.className='pn-stks';
      ids.forEach(k=>{const b=document.createElement('button');b.className='pn-stk';const s=src(k);if(s instanceof HTMLCanvasElement){const c=document.createElement('canvas');c.width=c.height=80;c.getContext('2d').drawImage(s,0,0,80,80);b.appendChild(c)}else{const i=document.createElement('img');i.src=s;i.alt='';i.loading='lazy';b.appendChild(i)}
        b.onclick=()=>pnAdd(k);G.appendChild(b)});E.appendChild(G);return G};
    grid(t('pnDecals'),PN_DECALS,k=>pnDecal(k));const own=pnAlbumOwned();if(own.length)grid(t('pnAlbum'),own,k=>'art/stk_'+k+'.webp');
    else{const h=document.createElement('h5');h.textContent=t('pnAlbum');E.appendChild(h);const p=document.createElement('p');p.className='pn-hint';p.textContent=t('pnAlbumNone');E.appendChild(p)}}
  // start over (tap twice)
  const rb=document.createElement('button');rb.className='btn pn-reset';rb.textContent=t('pnReset');rb.onclick=()=>{if(!PNV.rs||Date.now()-PNV.rs>3000){PNV.rs=Date.now();sfx.click();rb.textContent=t('pnReset2');return}
    sfx.click();const D=spD();D.paint={st:[],stk:(D.paint||{}).stk};PNV.sel=-1;pnSave();pnTools();PNV.rs=0;pnPanel()};E.appendChild(rb)}
function pnAdd(k){const P=pnLook();if(P.st.length>=PN_MAX){sfx.locked();noteToast(t('pnMax',{n:PN_MAX}));return}sfx.click();
  const n=P.st.length,sp=PN_SPOTS[n%PN_SPOTS.length];P.st.push({k,x:sp[0],y:sp[1],s:PN_DECALS.includes(k)?.16:.2,r:0,f:0});PNV.sel=P.st.length-1;PNV.pop=1;pnSave();pnTools()}
function pnTool(k){const P=pnLook(),S=P.st[PNV.sel];if(!S)return;sfx.click();
  if(k==='smaller')S.s=Math.max(.07,S.s/1.15);else if(k==='bigger')S.s=Math.min(.6,S.s*1.15);else if(k==='turn')S.r=((S.r||0)+Math.PI/8)%(Math.PI*2);else if(k==='flip')S.f=S.f?0:1;
  else if(k==='del'){P.st.splice(PNV.sel,1);PNV.sel=-1}pnSave();pnTools()}
function pnTools(){if(!PNEL)return;PNEL.querySelector('.pn-tools').hidden=!(PNV&&pnLook().st[PNV.sel])}
// the ship on the stage: picture rect R (canvas px) so stickers map to picture fractions
function pnStage(){const r=PNEL,c=r.querySelector('.pn-stage canvas'),g=c.getContext('2d'),V=PNV;
  const fit=()=>{const d=Math.min(2,devicePixelRatio||1),b=c.getBoundingClientRect();V.W=b.width;V.H=b.height;V.d=d;c.width=Math.round(b.width*d);c.height=Math.round(b.height*d)};fit();addEventListener('resize',fit);V.off=()=>removeEventListener('resize',fit);
  const toPic=(x,y)=>{const R=V.R;return R?{u:(x-R.x)/R.w,v:(y-R.y)/R.h}:null};
  const stkBox=(S)=>{const R=V.R,im=pnStkImg(S.k),iw=im?(im.naturalWidth||im.width):1,ih=im?(im.naturalHeight||im.height):1,w=S.s*R.w,h=w*ih/iw;return{x:R.x+S.x*R.w,y:R.y+S.y*R.h,w,h}};
  const handle=S=>{const b=stkBox(S),a=(S.r||0)+Math.atan2(b.h/2,b.w/2),d=Math.hypot(b.w/2,b.h/2)+6;return{x:b.x+Math.cos(a)*d,y:b.y+Math.sin(a)*d,a0:Math.atan2(b.h/2,b.w/2)}};
  const hitStk=(x,y)=>{const P=pnLook();for(let i=P.st.length-1;i>=0;i--){const S=P.st[i],b=stkBox(S),dx=x-b.x,dy=y-b.y,a=-(S.r||0),lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    if(Math.abs(lx)<=Math.max(22,b.w/2)&&Math.abs(ly)<=Math.max(22,b.h/2))return i}return -1};
  const pos=e=>{const b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
  const clampS=S=>{S.x=Math.max(0,Math.min(1,S.x));S.y=Math.max(0,Math.min(1,S.y));S.s=Math.max(.07,Math.min(.6,S.s))};
  c.addEventListener('pointerdown',e=>{if(!V.R)return;const p=pos(e),P=pnLook();try{c.setPointerCapture(e.pointerId)}catch(_){}V.ptr.set(e.pointerId,p);
    if(V.ptr.size===2&&P.st[V.sel]){const [a,b]=[...V.ptr.values()],S=P.st[V.sel];V.mode='pinch';V.g0={d:Math.hypot(b.x-a.x,b.y-a.y),a:Math.atan2(b.y-a.y,b.x-a.x),s:S.s,r:S.r||0};return}
    const S=P.st[V.sel];if(S){const H=handle(S);if(Math.hypot(p.x-H.x,p.y-H.y)<26){const b=stkBox(S);V.mode='rs';V.g0={d:Math.hypot(p.x-b.x,p.y-b.y),a:Math.atan2(p.y-b.y,p.x-b.x),s:S.s,r:S.r||0};return}}
    const i=hitStk(p.x,p.y);if(i>=0){if(i!==V.sel)sfx.click();// a picked sticker comes to the front
      const [T]=P.st.splice(i,1);P.st.push(T);V.sel=P.st.length-1;const b=stkBox(T);V.mode='mv';V.g0={dx:p.x-b.x,dy:p.y-b.y};V.moved=0}else{V.sel=-1;V.mode=null}pnTools()});
  c.addEventListener('pointermove',e=>{if(!V.ptr.has(e.pointerId))return;const p=pos(e);V.ptr.set(e.pointerId,p);const P=pnLook(),S=P.st[V.sel];if(!S||!V.mode)return;
    if(V.mode==='mv'){const q=toPic(p.x-V.g0.dx,p.y-V.g0.dy);S.x=q.u;S.y=q.v;V.moved=1}
    else if(V.mode==='rs'){const b=stkBox(S),d=Math.hypot(p.x-b.x,p.y-b.y),a=Math.atan2(p.y-b.y,p.x-b.x);S.s=V.g0.s*d/Math.max(8,V.g0.d);S.r=V.g0.r+a-V.g0.a}
    else if(V.mode==='pinch'&&V.ptr.size>=2){const [a,b]=[...V.ptr.values()],d=Math.hypot(b.x-a.x,b.y-a.y),an=Math.atan2(b.y-a.y,b.x-a.x);S.s=V.g0.s*d/Math.max(8,V.g0.d);S.r=V.g0.r+an-V.g0.a}
    clampS(S)});
  const up=e=>{if(!V.ptr.has(e.pointerId))return;V.ptr.delete(e.pointerId);if(V.mode){const S=pnLook().st[V.sel];if(S){S.x=+S.x.toFixed(4);S.y=+S.y.toFixed(4);S.s=+S.s.toFixed(4);S.r=+(S.r||0).toFixed(3)}pnSave()}
    if(!V.ptr.size)V.mode=null;else if(V.mode==='pinch')V.mode=null};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  const loop=now=>{if(V.dead)return;const dt=Math.min(.05,(now-V.last)/1000);V.last=now;V.t+=dt;if(!V.W)fit();g.setTransform(V.d,0,0,V.d,0,0);const W=V.W,H=V.H;
    const bg=g.createRadialGradient(W/2,H*.55,0,W/2,H*.55,Math.max(W,H)*.7);bg.addColorStop(0,'#4a36b8');bg.addColorStop(1,'#120a38');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(127,243,255,.08)';g.lineWidth=1;for(let x=(W/2)%28;x<W;x+=28){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=(H/2)%28;y<H;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    const name=pnShipName(),im=name&&hzPic(name);
    if(im){const dm=SP_DOME[name]||{x:.5,y:.371,r:.14},pw=Math.min(W*.86,H*.9),ph=pw*im.naturalHeight/im.naturalWidth,s=pw*dm.r/.294,R={x:(W-pw)/2,y:(H-ph)/2,w:pw,h:ph};V.R=R;
      const sx=R.x+dm.x*pw,sy=R.y+dm.y*ph+s*.68;
      g.fillStyle='rgba(10,6,30,.45)';g.beginPath();g.ellipse(W/2,R.y+ph*.97,pw*.32,pw*.05,0,0,7);g.fill();
      spDrawShip(g,sx,sy,s,spShipLook(V.t,{tilt:0,flame:.35,drones:false}));
      const P=pnLook(),S=P.st[V.sel];if(S){const b=stkBox(S),pop=V.pop>0?(V.pop-=dt*3,1+.12*Math.max(0,V.pop)):1;g.save();g.translate(b.x,b.y);g.rotate(S.r||0);g.scale(pop,pop);g.setLineDash([7,5]);g.lineDashOffset=-V.t*20;g.strokeStyle='#fff';g.lineWidth=2.5;g.strokeRect(-b.w/2-4,-b.h/2-4,b.w+8,b.h+8);g.restore();
        const hd=handle(S);g.fillStyle='#ffd23f';g.strokeStyle='#120d2b';g.lineWidth=3;g.beginPath();g.arc(hd.x,hd.y,13,0,7);g.fill();g.stroke();
        g.strokeStyle='#120d2b';g.lineWidth=2.5;g.beginPath();g.arc(hd.x,hd.y,6,-.4,3.6);g.stroke()}}
    else{V.R=null;spDrawShip(g,W/2,H*.5,Math.min(W,H)*.3,spShipLook(V.t,{tilt:0,flame:.35}))}
    V.raf=requestAnimationFrame(loop)};V.raf=requestAnimationFrame(loop)}
// repaint the ship's 3 pictures (straight / banking left / right) ahead of time, so the first bank in a flight never stutters on an old phone
function pnWarm(){if(pnEmpty(spD().paint))return;const b=pnShipName();if(!b)return;const base=b.replace(/_[lr]$/,'');[base,base+'_l',base+'_r'].forEach((n,i)=>setTimeout(()=>{if(!SP_ART.includes(n))return;const im=hzPic(n);if(im)spSkin(n,im)},300+i*250))}
// the garage gets a round paint button in the hangar's top corner
{const _hub=spHub;spHub=function(){const R=_hub.apply(this,arguments);try{const hg=SPEL&&SPEL.querySelector('.sp-hangar');if(hg&&!hg.querySelector('.pn-open')){const b=document.createElement('button');b.className='pn-open';b.innerHTML=PN_ICO.brush+'<span></span>';
  b.querySelector('span').textContent=t('pnBtn');b.setAttribute('aria-label',t('pnBtn'));b.onclick=()=>{sfx.click();pnOpen()};hg.appendChild(b)}pnWarm()}catch(e){}return R}}
// leaving the garage closes the paint screen too
{const _cs=closeShip;closeShip=function(){if(PNEL)pnClose();return _cs.apply(this,arguments)}}
