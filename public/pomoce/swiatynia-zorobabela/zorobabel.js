{
const $=s=>document.querySelector(s);
const HS=[
{k:'house',n:'Dom Pański (świątynia Zorobabela)',p:[-12,40,-16],c:[160,95,175],t:[-5,15,0],f:'Ezr 3,8–13; 5,1–2; 6,3–4.14–15',d:'Fundamenty położono w drugim roku po powrocie z niewoli (Ezr 3,8–10), ale opór sąsiadów wstrzymał prace (Ezr 4). Wznowiono je za namową proroków Aggeusza i Zachariasza i ukończono dom 3 adara w szóstym roku Dariusza, ok. 516 r. p.n.e. (Ezr 6,15). Dekret Cyrusa podaje wymiary: 60 łokci wysokości i 60 szerokości, trzy rzędy kamieni ciosanych i jeden rząd drewna (Ezr 6,3–4); nie wiadomo, czy zachowano je w budowie. Starzy, którzy widzieli pierwszy dom, płakali, a inni wołali z radości (Ezr 3,12–13). Tekst nie opisuje układu, więc model przyjmuje trójdzielny plan jak w poprzedniej świątyni.'},
{k:'ulam',n:'Przedsionek',p:[28,39,0],c:[100,32,55],t:[28,18,0],f:'Układ przypuszczalny',d:'Biblia nie opisuje przedsionka świątyni Zorobabela. Model zakłada, że odbudowano go na wzór Pierwszej Świątyni, bez kolumn Jakin i Boaz, które Babilończycy zniszczyli w 586 r. p.n.e. (2 Krl 25,13).'},
{k:'hekal',n:'Miejsce Święte (hekal)',p:[0,33,10],c:[12,62,85],t:[0,10,0],f:'Wyposażenie przypuszczalne; 1 Mch 1,21–22; Ne 10,34',d:'Ezdrasz i Nehemiasz nie opisują wnętrza. Z 1 Mch 1,21–22 wiadomo, że w II w. p.n.e. stały tu złoty ołtarz kadzenia, świecznik i stół, które zabrał Antioch IV, a Juda Machabeusz przywrócił je po oczyszczeniu świątyni (1 Mch 4,49–51). Chleby pokładne wspomina Ne 10,34. Model pokazuje po jednym świeczniku i stole, bez złotej okładziny Salomona.'},
{k:'debir',n:'Miejsce Najświętsze (debir)',p:[-30,28,10],c:[-18,42,62],t:[-30,12,0],f:'Jr 3,16; Miszna, Joma 5,2',d:'Arka Przymierza zniknęła w 586 r. p.n.e. i nigdy jej nie odtworzono; Jeremiasz zapowiadał, że nie będzie już o niej mowy (Jr 3,16). Według Miszny (Joma 5,2) w drugiej świątyni w miejscu Arki leżał kamień zwany Fundamentowym, a Najświętsze było puste, oddzielone zasłoną. To tradycja późniejsza niż ten okres.'},
{k:'stone',n:'Kamień Fundamentowy',p:[-30,9,0],c:[-23,13,15],t:[-30,6.5,0],f:'Miszna, Joma 5,2',d:'Według tradycji zapisanej w Misznie w Najświętszym leżał kamień z czasów dawnych proroków, na którym arcykapłan stawiał kadzielnicę w Dzień Przebłagania. Wygląd kamienia w modelu jest przypuszczeniem.'},
{k:'chambers',n:'Komory przy domu',p:[-12,25.5,21],c:[-10,32,80],t:[-10,14,20],f:'Ezr 8,29–30; Ne 13,4–9',d:'Przy domu Bożym były komory na dary, naczynia i skarby (Ezr 8,29–30). Nehemiasz po powrocie z Persji wyrzucił z jednej z nich Tobiasza Ammonitę, któremu arcykapłan Eliasziw oddał tę komorę, i kazał ją oczyścić (Ne 13,4–9). Liczba i układ komór w modelu są przypuszczalne.'},
{k:'altar',n:'Ołtarz całopalenia',p:[75,15,0],c:[125,42,62],t:[75,7,0],f:'Ezr 3,2–6',d:'Ołtarz postawili jako pierwszy Jozue, syn Josadaka, i Zorobabel, jeszcze przed położeniem fundamentów świątyni, w siódmym miesiącu po powrocie, „na jego podstawie” i mimo lęku przed okolicznymi ludami (Ezr 3,2–3). Zgodnie z Prawem Mojżesza składano na nim całopalenia (Ezr 3,2.4–6). Wymiarów Biblia nie podaje; model pokazuje ołtarz z nieobrobionych kamieni (por. Wj 20,25).'},
{k:'great',n:'Dziedziniec',p:[185,8,-120],c:[390,190,210],t:[40,0,0],f:'Ezr 10,9',d:'Biblia nie opisuje dziedzińców drugiej świątyni. W Ezr 10,9 cały lud zebrał się na placu przed domem Bożym, drżąc z powodu sprawy i z powodu deszczu. Model przyjmuje dziedzińce w obrysie Pierwszej Świątyni.'},
{k:'moriah',n:'Jerozolima i góra Moria',p:[-140,4,135],c:[620,360,720],t:[40,0,100],f:'Ne 7,4; Ag 2,3.9',d:'Miasto było „obszerne i wielkie, ale ludu w nim mało i domy nie były odbudowane” (Ne 7,4); mury odbudował Nehemiasz. Nowy dom wydawał się ubogi („Czy nie wydaje się wam jak nic?”, Ag 2,3), a prorok obiecał, że chwała tego późniejszego domu będzie większa niż poprzedniego (Ag 2,9). Zabudowa miasta jest w modelu tylko symboliczna i rzadsza niż u Salomona.'}
];

const byK=Object.fromEntries(HS.map((h,i)=>[h.k,Object.assign(h,{i})]));
$('#list').innerHTML=HS.map((h,i)=>`<li><button type="button" data-k="${h.k}"><b>${i+1}</b>${h.n}</button></li>`).join('');

if(!window.THREE||!THREE.OrbitControls){$('#load').textContent='Nie udało się wczytać biblioteki 3D. Odśwież stronę.';}
else{
const view=$('#view');
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
view.prepend(R.domElement);
const S=new THREE.Scene();
const C=new THREE.PerspectiveCamera(45,1,.2,12000);
const HOME=[[260,170,260],[20,0,0]];
C.position.set(...HOME[0]);
const OC=new THREE.OrbitControls(C,R.domElement);OC.target.set(...HOME[1]);OC.enableDamping=true;OC.maxPolarAngle=Math.PI*.49;OC.minDistance=3;OC.maxDistance=2400;OC.autoRotateSpeed=.6;

let seed=13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function canv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
const rep=(t,u,v)=>{const x=t.clone();x.needsUpdate=true;x.repeat.set(u,v);return x};
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
const ashlar=canv(256,256,(g,w,h)=>{g.fillStyle='#a8987a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){let x=-(rnd()*60);while(x<w){const L=50+rnd()*60;g.fillStyle=`hsl(40,${18+rnd()*8}%,${76+rnd()*7}%)`;g.fillRect(x+2,y+2,L-4,28);x+=L}}});
const carved=canv(256,256,(g,w,h)=>{g.fillStyle='#c99a35';g.fillRect(0,0,w,h);g.strokeStyle='#8a6214';g.fillStyle='#e7bf5c';g.lineWidth=3;
 const palm=(x,y)=>{g.beginPath();g.moveTo(x,y+60);g.lineTo(x,y);g.stroke();for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.45;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*22,y+Math.sin(a)*22-8,x+Math.cos(a)*34,y+Math.sin(a)*34+8);g.stroke()}};
 const cher=(x,y)=>{g.beginPath();g.ellipse(x,y+14,9,22,0,0,7);g.fill();g.stroke();g.beginPath();g.arc(x,y-14,8,0,7);g.fill();g.stroke();for(const s of [-1,1]){g.beginPath();g.moveTo(x+s*5,y-4);g.quadraticCurveTo(x+s*34,y-40,x+s*46,y-26);g.quadraticCurveTo(x+s*30,y-12,x+s*6,y+8);g.fill();g.stroke()}};
 const flower=(x,y)=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;g.beginPath();g.ellipse(x+Math.cos(a)*7,y+Math.sin(a)*7,6,3,a,0,7);g.fill();g.stroke()}};
 palm(32,70);cher(128,80);palm(224,70);flower(80,30);flower(176,30);palm(32,190);cher(128,200);palm(224,190);flower(80,150);flower(176,150);
 g.strokeRect(2,2,w-4,h-4)});
const panelT=canv(128,128,(g,w,h)=>{g.fillStyle='#9a6a33';g.fillRect(0,0,w,h);g.strokeStyle='#5e3e18';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);g.beginPath();g.moveTo(w/2,6);g.lineTo(w/2,h-6);g.stroke();g.fillStyle='#c58f4a';
 g.beginPath();g.ellipse(34,74,16,12,0,0,7);g.fill();g.beginPath();g.arc(22,58,9,0,7);g.fill();g.beginPath();g.ellipse(94,74,18,11,0,0,7);g.fill();g.fillRect(86,84,4,18);g.fillRect(104,84,4,18);g.beginPath();g.moveTo(108,62);g.lineTo(118,52);g.lineTo(112,66);g.fill()});
const veilT=canv(128,128,(g,w,h)=>{['#1f3f8f','#5a2a6e','#a3202a','#efe6d2'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*32,w,32)});g.fillStyle='rgba(233,215,160,.8)';for(let x=16;x<w;x+=32){g.beginPath();g.ellipse(x,64,6,16,0,0,7);g.fill()}});

const stone=M(0xffffff,{map:rep(ashlar,1,1)});
const sm=(u,v)=>M(0xffffff,{map:rep(ashlar,u,v)});
const gold=M(0xe0ad3c,{metalness:.6,roughness:.3,emissive:0x2a1c04}),bronze=M(0xa8743a,{metalness:.55,roughness:.38}),cedar=M(0x7a4a2a,{roughness:.7}),dark=M(0x1a140e,{roughness:1});
const plankT=canv(128,128,(g,w,h)=>{g.fillStyle='#8a5b32';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=`hsl(28,${35+rnd()*10}%,${32+rnd()*8}%)`;g.fillRect(0,y+1,w,14)}});
const goldWall=(u,v)=>M(0xffffff,{map:rep(plankT,u,v),roughness:.8,side:THREE.DoubleSide});

function mesh(g,m,key){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(key)o.userData.key=key;S.add(o);return o}
const bx=(x1,x2,y1,y2,z1,z2,m,key)=>{const o=mesh(new THREE.BoxGeometry(x2-x1,y2-y1,z2-z1),m,key);o.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);return o};
const sbx=(x1,x2,y1,y2,z1,z2,key)=>bx(x1,x2,y1,y2,z1,z2,sm(Math.max(x2-x1,z2-z1)/10,(y2-y1)/10),key);
const UP=new THREE.Vector3(0,1,0);
function rod(a,b,r,m,key){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=mesh(new THREE.CylinderGeometry(r,r,1,10),m,key);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.clone().normalize());o.scale.y=d.length();return o}
const plane=(w,h,x,y,z,ry,rx,m,key)=>{const o=mesh(new THREE.PlaneGeometry(w,h),m,key);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0);return o};

// terrain: plateau A (temple), terrace B (palace), slopes, Kidron, Mount of Olives
const dRect=(x,z,x1,x2,z1,z2)=>Math.hypot(Math.max(0,x1-x,x-x2),Math.max(0,z1-z,z-z2));
const gh=(x,z)=>{let h=Math.max(-Math.min(115,dRect(x,z,-150,240,-140,140)*.42),-12-Math.min(103,dRect(x,z,-90,200,140,340)*.42));if(x>620)h+=Math.min(190,(x-620)*.4);return h};
{const g=new THREE.PlaneGeometry(6000,6000,240,240);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[],a=new THREE.Color(0xb7a079),b=new THREE.Color(0x8f8f62),c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,gh(x,z));c.copy(a).lerp(b,Math.min(1,Math.max(0,(x-600)/150))).convertSRGBToLinear();col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));o.receiveShadow=true;o.userData.key='moriah';S.add(o)}

// great court & inner court
bx(-130,200,-.3,0,-120,130,M(0xcdbb95),'great');
const wallRect=(x1,x2,z1,z2,h,gates,key,cedarTop,y0=0)=>{const t=2;const seg=(a1,a2,b1,b2)=>{if(a2-a1>.1&&b2-b1>.1)sbx(a1,a2,y0,y0+h,b1,b2,key)};
 const run=(fixed,from,to,axis,gs)=>{let cur=from;for(const [g1,g2] of gs.sort((a,b)=>a[0]-b[0])){axis==='x'?seg(cur,g1,fixed,fixed+t):seg(fixed,fixed+t,cur,g1);cur=g2}axis==='x'?seg(cur,to,fixed,fixed+t):seg(fixed,fixed+t,cur,to)};
 run(z1,x1,x2,'x',gates.n||[]);run(z2-t,x1,x2,'x',gates.s||[]);run(x1,z1,z2,'z',gates.w||[]);run(x2-t,z1,z2,'z',gates.e||[]);
 if(cedarTop){for(const [a,b,c,d] of [[x1,x2,z1,z1+t],[x1,x2,z2-t,z2],[x1,x1+t,z1,z2],[x2-t,x2,z1,z2]])bx(a,b,y0+h,y0+h+.8,c,d,cedar,key)}
 const gate=(x,z,ax)=>{const w=ax==='x'?14:8,d=ax==='x'?8:14;sbx(x-w/2,x+w/2,y0,y0+h+6,z-d/2,z+d/2,key);bx(ax==='x'?x-3:x-d/2-.1,ax==='x'?x+3:x+d/2+.1,y0,y0+h+1,ax==='x'?z-d/2-.1:z-3,ax==='x'?z+d/2+.1:z+3,dark,key)};
 for(const [g1,g2] of gates.e||[])gate(x2-1,(g1+g2)/2,'z');for(const [g1,g2] of gates.n||[])gate((g1+g2)/2,z1+1,'x');for(const [g1,g2] of gates.s||[])gate((g1+g2)/2,z2-1,'x')};
wallRect(-130,200,-120,130,6,{e:[[-6,6]],s:[[24,36]],n:[[24,36]]},'great');
bx(-80,130,0,2,-60,60,M(0xffffff,{map:rep(ashlar,21,12)}),'great');
wallRect(-80,130,-60,60,3.6,{e:[[-6,6]],s:[[24,36]],n:[[24,36]]},'great',true,2);

// temple platform & steps
sbx(-56,44,2,5,-26,26,'house');
for(let i=0;i<6;i++)sbx(44,50-i,2,2.5+i*.5,-12,12,'ulam');

// HOUSE
const south=[];const cutT=o=>{south.push(o);return o};
// main walls
sbx(-46,-40,5,36,-16,16,'house');
sbx(-46,33,5,36,-16,-10,'house');cutT(sbx(-46,33,5,36,10,16,'house'));
// ulam front
sbx(33,36,5,36,-16,-7,'ulam');sbx(33,36,5,36,7,16,'ulam');sbx(33,36,25,36,-7,7,'ulam');
// hekal/ulam wall
sbx(20,23,5,36,-10,-4,'ulam');sbx(20,23,5,36,4,10,'ulam');sbx(20,23,15,36,-4,4,'ulam');
bx(16,20,5,15,-4.2,-4,cedar,'hekal');bx(16,20,5,15,4,4.2,cedar,'hekal');
// debir partition, doors, veil, ceiling
const gp=goldWall(1,3);bx(-21,-20,5,35,-10,-3,gp,'debir');bx(-21,-20,5,35,3,10,gp,'debir');bx(-21,-20,13,35,-3,3,gp,'debir');
bx(-20,-17,5,13,-3.2,-3,cedar,'debir');bx(-20,-17,5,13,3,3.2,cedar,'debir');
plane(6,8,-20.5,9,0,Math.PI/2,0,M(0xffffff,{map:rep(veilT,2,1),side:THREE.DoubleSide}),'debir');
bx(-40,-21,25,26,-10,10,goldWall(2,2),'debir');
// interior linings
bx(-40,20,5,5.08,-10,10,cedar,'hekal');
plane(60,30,-10,20,-9.95,0,0,goldWall(6,3),'hekal');
cutT(plane(60,30,-10,20,9.95,0,0,goldWall(6,3),'hekal'));
plane(20,20,-39.95,15,0,Math.PI/2,0,goldWall(2,2),'debir');
plane(20,30,19.95,20,0,Math.PI/2,0,goldWall(2,3),'hekal');
plane(40,20,0,34.95,0,0,Math.PI/2,goldWall(4,2),'hekal');
// roof
cutT(bx(-47,36.5,36,37.2,-16.6,16.6,cedar,'house'));
cutT(bx(-46.5,36,37.2,37.8,-16.2,16.2,M(0xd8cdb3),'house'));
// side chambers
sbx(-46,20,5,24,-26,-16,'chambers');cutT(sbx(-46,20,5,24,16,26,'chambers'));sbx(-56,-46,5,24,-26,26,'chambers');
for(const y of [11,17]){bx(-46,20,y,y+.4,-26.3,-25.9,cedar,'chambers');cutT(bx(-46,20,y,y+.4,25.9,26.3,cedar,'chambers'));bx(-56.3,-55.9,y,y+.4,-26,26,cedar,'chambers')}
bx(-56.5,20.5,24,24.6,-26.5,-16,cedar,'chambers');cutT(bx(-56.5,20.5,24,24.6,16,26.5,cedar,'chambers'));bx(-56.5,-46,24,24.6,-16,16,cedar,'chambers');
// windows (instanced per side)
{const g=new THREE.BoxGeometry(1,1,1);const mk=(list,cut)=>{const im=new THREE.InstancedMesh(g,dark,list.length);const m=new THREE.Matrix4();list.forEach((w,i)=>{m.makeScale(w[3],w[4],w[5]).setPosition(w[0],w[1],w[2]);im.setMatrixAt(i,m)});im.userData.key='house';S.add(im);if(cut)south.push(im)};
 const nw=[],sw=[];for(let x=-40;x<=16;x+=5){nw.push([x,30,-16.05,1.2,4.5,.3]);sw.push([x,30,16.05,1.2,4.5,.3]);for(const y of [8,14,20]){nw.push([x+2.5,y,-26.05,.8,2,.3]);sw.push([x+2.5,y,26.05,.8,2,.3])}}
 mk(nw,false);mk(sw,true)}

// WYPOSAŻENIE (przypuszczalne): jeden świecznik, stół chlebów pokładnych, ołtarz kadzenia; Miejsce Najświętsze puste z kamieniem
function lampstand(x,z){const g=new THREE.Group();const add=o=>{o.userData.key='hekal';o.castShadow=true;g.add(o);return o};
 add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,2.8,8),gold)).position.y=1.4;add(new THREE.Mesh(new THREE.CylinderGeometry(.15,.45,.3,10),gold)).position.y=.15;
 for(const r of [.3,.6,.9]){const a=add(new THREE.Mesh(new THREE.TorusGeometry(r,.05,6,18,Math.PI),gold));a.rotation.z=Math.PI;a.position.y=2.8}
 const fl=new THREE.MeshBasicMaterial({color:0xffb347});for(let i=-3;i<=3;i++){const f=add(new THREE.Mesh(new THREE.ConeGeometry(.05,.18,6),fl));f.position.set(i*.3,2.92,0);f.castShadow=false}
 g.position.set(x,5,z);g.rotation.y=Math.PI/2;S.add(g)}
lampstand(-4,-6);
bx(2,6,6.4,6.55,5,7.5,cedar,'hekal');for(const [dx,dz] of [[.1,5.1],[3.8,5.1],[.1,7.3],[3.8,7.3]])bx(2+dx,2+dx+.15,5,6.4,dz,dz+.15,cedar,'hekal');
bx(-17.5,-16.5,5,7,-.5,.5,cedar,'hekal');
{const ks=M(0xb9aa8a,{roughness:1});const k=mesh(new THREE.BoxGeometry(3.2,.9,2.4),ks,'stone');k.position.set(-30,5.45,0);const k2=mesh(new THREE.BoxGeometry(2.2,.5,1.6),ks,'stone');k2.position.set(-30.2,6.1,.1);k2.rotation.y=.3}
const inL=[new THREE.PointLight(0xffc070,.6,45,2),new THREE.PointLight(0xffc070,.5,30,2)];inL[0].position.set(-5,10,0);inL[1].position.set(-30,12,0);inL.forEach(l=>S.add(l));

// ALTAR OF BURNT OFFERING
bx(65,85,2,5,-10,10,stone,'altar');bx(66,84,5,8,-9,9,stone,'altar');bx(67,83,8,10.5,-8,8,stone,'altar');bx(67.5,82.5,10.5,12,-7.5,7.5,stone,'altar');
for(const [x,z] of [[67.5,-7.5],[81.5,-7.5],[67.5,6.5],[81.5,6.5]])bx(x,x+1,12,13,z,z+1,stone,'altar');
for(let i=0;i<10;i++)bx(85,97-1.2*i,2,3+i,-3,3,stone,'altar');
const fire=new THREE.Group();{const fm=new THREE.MeshBasicMaterial({color:0xff8a2a});for(let i=0;i<8;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(1+rnd(),2.5+rnd()*2,6),fm);c.position.set(71+rnd()*8,12,-3+rnd()*6);c.userData.key='altar';fire.add(c)}}S.add(fire);
const fl=new THREE.PointLight(0xff8a3a,1.2,90,2);fl.position.set(75,18,0);S.add(fl);

// city of David & Jerusalem houses
{const hs=[];for(let i=0;i<9000&&hs.length<260;i++){const x=-750+rnd()*1050,z=-650+rnd()*1500;if(x>280)continue;const h=gh(x,z);if(h>-8)continue;if(dRect(x,z,-150,240,-140,140)<14||dRect(x,z,-90,200,140,340)<14)continue;hs.push([x,h,z,6+rnd()*9,4+rnd()*6,6+rnd()*9])}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),M(0xffffff,{roughness:.95}),hs.length);const m=new THREE.Matrix4(),c=new THREE.Color();
 hs.forEach((h,i)=>{m.makeScale(h[3],h[4],h[5]).setPosition(h[0],h[1]-1,h[2]);im.setMatrixAt(i,m);c.setHSL(.09+rnd()*.03,.2+rnd()*.15,.6+rnd()*.13);im.setColorAt(i,c)});im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.userData.key='moriah';S.add(im);
 const tr=[];for(let i=0;i<450;i++){const x=640+rnd()*800,z=-900+rnd()*1800;tr.push([x,gh(x,z),z,4+rnd()*4])}
 const ti=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0).translate(0,.8,0),M(0x6e7a48,{roughness:1,flatShading:true}),tr.length);tr.forEach((t,i)=>{m.makeScale(t[3],t[3]*.8,t[3]).setPosition(t[0],t[1],t[2]);ti.setMatrixAt(i,m)});S.add(ti)}

// lights & sky
const hemi=new THREE.HemisphereLight(0xdce8ff,0x8a7656,.6);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-170,right:170,top:170,bottom:-170,near:10,far:1400});sun.shadow.bias=-.0004;sun.shadow.normalBias=.15;sun.target.position.set(20,0,40);S.add(sun,sun.target);
S.fog=new THREE.Fog(0x9ec3e6,1400,5200);
const day=new THREE.Color(0x9ec3e6),dusk=new THREE.Color(0xe7a477),night=new THREE.Color(0x26304a),tmp=new THREE.Color();
function setTime(t){const a=.1+t*(Math.PI-.2),e=Math.sin(a);
 sun.position.set(20+Math.cos(a)*500,e*450+20,240);
 sun.color.setHex(0xffb070).lerp(new THREE.Color(0xfff3e0),Math.min(1,e*1.6));sun.intensity=.25+1.45*e;hemi.intensity=.2+.5*e;
 tmp.copy(night).lerp(dusk,Math.min(1,e*3)).lerp(day,Math.max(0,Math.min(1,(e-.3)*2)));S.background=tmp.clone();S.fog.color.copy(tmp);
 const mm=Math.round((5.5+t*13.5)*60);$('#todv').textContent=`${Math.floor(mm/60)}:${String(mm%60).padStart(2,'0')}`}
setTime(+$('#tod').value);$('#tod').addEventListener('input',e=>setTime(+e.target.value));

// UI
let cut=false;
function setCut(on){cut=on;south.forEach(o=>o.visible=!on);$('#cut').setAttribute('aria-pressed',on)}
$('#cut').addEventListener('click',()=>setCut(!cut));
$('#tags').addEventListener('click',e=>{const on=view.classList.toggle('hidepins');e.currentTarget.setAttribute('aria-pressed',!on)});
$('#spin').addEventListener('click',e=>{OC.autoRotate=!OC.autoRotate;e.currentTarget.setAttribute('aria-pressed',OC.autoRotate)});
const pins=$('#pins');pins.innerHTML=HS.map((h,i)=>`<button class="pin" type="button" data-k="${h.k}" aria-label="${h.n}">${i+1}</button>`).join('');
const pinEls=[...pins.children],pv=new THREE.Vector3();
function updPins(){const w=view.clientWidth,h=view.clientHeight;HS.forEach((s,i)=>{const el=pinEls[i];if(!el)return;pv.set(...s.p).project(C);if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){el.style.visibility='hidden';return}el.style.visibility='';el.style.transform=`translate(${(pv.x+1)/2*w}px,${(1-pv.y)/2*h}px)`})}
let flight=null;
function flyTo(p,t){flight={p0:C.position.clone(),t0:OC.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),s:performance.now()}}
const INSIDE=['hekal','debir','stone'];
function pick(k,fromHit){const h=byK[k];if(!h)return;
 const info=$('#info');info.innerHTML='';const h2=document.createElement('h2');h2.textContent=`${h.i+1}. ${h.n}`;const f=document.createElement('div');f.className='fact';f.textContent=h.f;const p=document.createElement('p');p.textContent=h.d;info.append(h2,f,p);
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 if(INSIDE.includes(k)&&!cut)setCut(true);
 if(!fromHit)flyTo(h.c,h.t)}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){pick(b.dataset.k);if(innerWidth<=860)view.scrollIntoView({behavior:'smooth'})}});
pins.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)pick(b.dataset.k)});
$('#home').addEventListener('click',()=>flyTo(...HOME));
const ray=new THREE.Raycaster(),m2=new THREE.Vector2();let pd=null;
R.domElement.addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY];flight=null});
R.domElement.addEventListener('pointerup',e=>{if(!pd)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];pd=null;if(dx*dx+dy*dy>30)return;
 const r=R.domElement.getBoundingClientRect();m2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(m2,C);
 for(const hit of ray.intersectObjects(S.children,true)){let vis=true;for(let q=hit.object;q;q=q.parent)if(!q.visible)vis=false;if(!vis)continue;const k=hit.object.userData.key;if(k)pick(k,true);break}});
const ro=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(view);
$('#load').remove();
function loop(now){requestAnimationFrame(loop);
 if(flight){const k=Math.min(1,(now-flight.s)/1500),e=k<.5?4*k*k*k:1-((2-2*k)**3)/2;C.position.lerpVectors(flight.p0,flight.p1,e);OC.target.lerpVectors(flight.t0,flight.t1,e);if(k>=1)flight=null}
 fl.intensity=1.1+.3*Math.sin(now*.013);fire.children.forEach((c,i)=>c.scale.y=1+.25*Math.sin(now*.01+i*2));
 OC.update();R.render(S,C);updPins()}
requestAnimationFrame(loop);
}
}