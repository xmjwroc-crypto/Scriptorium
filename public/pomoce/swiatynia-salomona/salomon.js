{
const $=s=>document.querySelector(s);
const HS=[
{k:'house',n:'Dom Pański',p:[-12,40,-16],c:[160,95,175],t:[-5,15,0],f:'60 × 20 × 30 łokci · 1 Krl 6,1–2.38',d:'Salomon zaczął budowę w czwartym roku panowania i ukończył ją po siedmiu latach. Kamienie obrabiano w kamieniołomie, tak że na budowie nie było słychać młota ani siekiery (1 Krl 6,7). Świątynię zburzyli Babilończycy w 586 r. p.n.e. (2 Krl 25).'},
{k:'ulam',n:'Przedsionek (ulam)',p:[28,39,0],c:[100,32,55],t:[28,18,0],f:'20 × 10 łokci · 1 Krl 6,3',d:'Szeroki przedsionek przed wejściem do domu. 2 Krn 3,4 podaje jego wysokość 120 łokci, co większość badaczy uważa za błąd przepisywacza lub opis wieży; model pokazuje przedsionek równy wysokością domowi.'},
{k:'pillars',n:'Kolumny Jakin i Boaz',p:[40,26,7],c:[78,22,42],t:[39,13,0],f:'18 łokci wysokości, 12 łokci obwodu · 1 Krl 7,15–22',d:'Dwie kolumny z brązu odlane przez Hirama z Tyru. Głowice miały po 5 łokci, ozdobione kwiatami lilii, plecionką i 200 granatami w dwóch rzędach. Prawą (południową) nazwano Jakin — „On utwierdzi”, lewą Boaz — „w Nim moc”.'},
{k:'hekal',n:'Miejsce Święte (hekal)',p:[0,33,10],c:[12,62,85],t:[0,10,0],f:'40 × 20 × 30 łokci · 1 Krl 6,15–22; 7,48–50',d:'Ściany wyłożono cedrem z rzeźbionymi tykwami, kwiatami, palmami i cherubami, a wszystko pokryto złotem; posadzkę ułożono z cyprysu. Stało tu dziesięć złotych świeczników, pięć po prawej i pięć po lewej, złoty ołtarz kadzenia i stoły na chleby pokładne.'},
{k:'debir',n:'Miejsce Najświętsze (debir)',p:[-30,28,10],c:[-18,42,62],t:[-30,12,0],f:'Sześcian 20 × 20 × 20 łokci · 1 Krl 6,16–20',d:'Najświętsza komnata, wyłożona szczerym złotem. Jej strop był niższy niż w Miejscu Świętym. Wejścia strzegły drzwi z drewna oliwnego z rzeźbionymi cherubami i palmami (1 Krl 6,31–32); 2 Krn 3,14 wspomina także zasłonę.'},
{k:'cherubim',n:'Wielkie cheruby',p:[-30,17,-5],c:[-11,22,36],t:[-30,12,0],f:'Po 10 łokci wysokości i rozpiętości · 1 Krl 6,23–28',d:'Dwa cheruby z drewna oliwnego pokrytego złotem. Ich rozpostarte skrzydła — po 5 łokci każde — sięgały od ściany do ściany i stykały się pośrodku komnaty, nad Arką.'},
{k:'ark',n:'Arka Przymierza',p:[-30,8.8,0],c:[-23,13,15],t:[-30,6.5,0],f:'1 Krl 8,1–11',d:'Kapłani wnieśli Arkę z Miasta Dawidowego pod skrzydła cherubów. Drążki były tak długie, że ich końce widać było z Miejsca Świętego. W Arce były tylko dwie kamienne tablice, a obłok chwały napełnił świątynię.'},
{k:'chambers',n:'Przybudówki boczne',p:[-12,25.5,21],c:[-10,32,80],t:[-10,14,20],f:'3 kondygnacje: 5, 6 i 7 łokci · 1 Krl 6,5–10',d:'Wokół domu, z trzech stron, biegły trzy piętra komór — magazynów na sprzęty i skarby. Każde wyższe piętro było o łokieć szersze, bo belki opierały się na odsadzkach muru, a nie były w nim osadzone.'},
{k:'windows',n:'Okna',p:[0,32,-16.6],c:[25,42,-75],t:[0,30,-16],f:'1 Krl 6,4',d:'Wysoko w murach, ponad przybudówkami, umieszczono okna z kratami lub o zwężających się ramach. Wpuszczały niewiele światła — wnętrze rozświetlały przede wszystkim lampy.'},
{k:'altar',n:'Ołtarz całopalenia',p:[75,15,0],c:[125,42,62],t:[75,7,0],f:'20 × 20 × 10 łokci, z brązu · 2 Krn 4,1',d:'Wielki brązowy ołtarz przed świątynią. Przy poświęceniu świątyni okazał się za mały na wszystkie ofiary, więc Salomon poświęcił także środek dziedzińca (1 Krl 8,64). Tarasowy kształt i schody od wschodu przyjęto według opisu ołtarza z Ez 43,13–17.'},
{k:'sea',n:'Morze z brązu',p:[48,11,28],c:[70,20,56],t:[48,6,28],f:'10 łokci średnicy, 5 wysokości, 30 obwodu · 1 Krl 7,23–26',d:'Ogromny odlew z brązu, dzieło Hirama, stał po południowo-wschodniej stronie domu. Wspierał się na 12 wołach, po trzy zwróconych na każdą stronę świata. Brzeg miał kształt kielicha lilii, a pod nim dwa rzędy tykw. Mieścił 2000 batów wody (2 Krn 4,5: 3000) i służył kapłanom do obmywań.'},
{k:'stands',n:'Podstawy z kadziami',p:[-10,8,32],c:[-5,18,64],t:[-10,4,32],f:'10 wózków po 4 × 4 × 3 łokcie · 1 Krl 7,27–39',d:'Dziesięć brązowych podstaw na kołach, ozdobionych lwami, wołami i cherubami, po pięć z każdej strony domu. Na każdej stała kadź na 40 batów, w której obmywano części zwierząt ofiarnych (2 Krn 4,6).'},
{k:'inner',n:'Dziedziniec wewnętrzny',p:[-60,7,-60],c:[70,85,160],t:[20,0,0],f:'1 Krl 6,36',d:'Dziedziniec kapłanów otaczał mur z trzech warstw ciosanego kamienia i jednej warstwy belek cedrowych. Jeremiasz nazywa go „dziedzińcem górnym” (Jr 36,10), bo leżał wyżej niż wielki dziedziniec.'},
{k:'great',n:'Wielki dziedziniec',p:[185,8,-120],c:[390,190,210],t:[40,0,0],f:'1 Krl 7,12',d:'Zewnętrzny dziedziniec otaczał świątynię i łączył ją z zabudowaniami królewskimi. Gromadził się tu lud podczas świąt.'},
{k:'forest',n:'Dom Lasu Libanu',p:[50,24,225],c:[125,62,365],t:[50,5,225],f:'100 × 50 × 30 łokci · 1 Krl 7,2–5; 10,17',d:'Największa z budowli Salomona, nazwana tak od rzędów cedrowych kolumn. Służyła jako skarbiec i zbrojownia — wisiały w niej złote tarcze. Obok stały sala tronowa i pałac królewski.'},
{k:'moriah',n:'Góra Moria',p:[-140,4,135],c:[620,360,720],t:[40,0,100],f:'2 Krn 3,1 · 2 Sm 24,18–25',d:'Świątynię wzniesiono na górze Moria, na klepisku Jebusyty Arauny, które Dawid kupił i gdzie zbudował ołtarz. Poniżej, na południowym zboczu, leżało Miasto Dawidowe, a na wschodzie dolina Cedronu i Góra Oliwna.'}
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
const goldWall=(u,v)=>M(0xffffff,{map:rep(carved,u,v),metalness:.45,roughness:.4,emissive:0x2a1c04,side:THREE.DoubleSide});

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
bx(-80,130,0,2,-60,60,M(0xffffff,{map:rep(ashlar,21,12)}),'inner');
wallRect(-80,130,-60,60,3.6,{e:[[-6,6]],s:[[24,36]],n:[[24,36]]},'inner',true,2);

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
bx(16,20,5,15,-4.2,-4,gold,'hekal');bx(16,20,5,15,4,4.2,gold,'hekal');
// debir partition, doors, veil, ceiling
const gp=goldWall(1,3);bx(-21,-20,5,35,-10,-3,gp,'debir');bx(-21,-20,5,35,3,10,gp,'debir');bx(-21,-20,13,35,-3,3,gp,'debir');
bx(-20,-17,5,13,-3.2,-3,gold,'debir');bx(-20,-17,5,13,3,3.2,gold,'debir');
plane(6,8,-20.5,9,0,Math.PI/2,0,M(0xffffff,{map:rep(veilT,2,1),side:THREE.DoubleSide}),'debir');
bx(-40,-21,25,26,-10,10,goldWall(2,2),'debir');
// interior linings
bx(-40,20,5,5.08,-10,10,gold,'hekal');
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
{const g=new THREE.BoxGeometry(1,1,1);const mk=(list,cut)=>{const im=new THREE.InstancedMesh(g,dark,list.length);const m=new THREE.Matrix4();list.forEach((w,i)=>{m.makeScale(w[3],w[4],w[5]).setPosition(w[0],w[1],w[2]);im.setMatrixAt(i,m)});im.userData.key='windows';S.add(im);if(cut)south.push(im)};
 const nw=[],sw=[];for(let x=-40;x<=16;x+=5){nw.push([x,30,-16.05,1.2,4.5,.3]);sw.push([x,30,16.05,1.2,4.5,.3]);for(const y of [8,14,20]){nw.push([x+2.5,y,-26.05,.8,2,.3]);sw.push([x+2.5,y,26.05,.8,2,.3])}}
 mk(nw,false);mk(sw,true)}

// JACHIN & BOAZ
{const capG=new THREE.LatheGeometry([[1.95,0],[2.4,1.1],[2.65,2.3],[2.4,3.5],[1.8,4.3],[2.1,5]].map(p=>new THREE.Vector2(p[0],p[1])),36);
 const netM=new THREE.MeshBasicMaterial({color:0x5b3b18,wireframe:true});const pomM=M(0x9c5a2c,{metalness:.5,roughness:.4});
 const pom=new THREE.InstancedMesh(new THREE.SphereGeometry(.22,8,6),pomM,400);const m=new THREE.Matrix4();let n=0;
 for(const z of [-7,7]){const x=39;
  bx(x-2.6,x+2.6,5,6,z-2.6,z+2.6,bronze,'pillars');
  const sh=mesh(new THREE.CylinderGeometry(1.91,1.95,18,36),bronze,'pillars');sh.position.set(x,15,z);
  const cp=mesh(capG,bronze,'pillars');cp.position.set(x,24,z);
  const nt=mesh(capG,netM,'pillars');nt.position.set(x,24,z);nt.scale.set(1.04,1,1.04);nt.castShadow=false;
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const l=mesh(new THREE.ConeGeometry(.45,1.4,6),bronze,'pillars');l.position.set(x+Math.cos(a)*1.7,29.5,z+Math.sin(a)*1.7);l.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4)}
  for(const [y,r] of [[25.5,2.55],[27.1,2.6]])for(let i=0;i<100;i++){const a=i/100*Math.PI*2;m.makeTranslation(x+Math.cos(a)*r,y,z+Math.sin(a)*r);pom.setMatrixAt(n++,m)}}
 pom.userData.key='pillars';pom.castShadow=true;S.add(pom)}

// INTERIOR FURNISHINGS
function lampstand(x,z){const g=new THREE.Group();const add=o=>{o.userData.key='hekal';o.castShadow=true;g.add(o);return o};
 add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,2.8,8),gold)).position.y=1.4;add(new THREE.Mesh(new THREE.CylinderGeometry(.15,.45,.3,10),gold)).position.y=.15;
 for(const r of [.3,.6,.9]){const a=add(new THREE.Mesh(new THREE.TorusGeometry(r,.05,6,18,Math.PI),gold));a.rotation.z=Math.PI;a.position.y=2.8}
 const fl=new THREE.MeshBasicMaterial({color:0xffb347});for(let i=-3;i<=3;i++){const f=add(new THREE.Mesh(new THREE.ConeGeometry(.05,.18,6),fl));f.position.set(i*.3,2.92,0);f.castShadow=false}
 g.position.set(x,5,z);g.rotation.y=Math.PI/2;S.add(g)}
for(const z of [-7,7]){for(let i=0;i<5;i++)lampstand(-15+i*4,z);for(let i=0;i<5;i++){const x=5+i*3;bx(x-1,x+1,6.4,6.55,z-.5,z+.5,gold,'hekal');for(const [dx,dz] of [[-.9,-.4],[.8,-.4],[-.9,.3],[.8,.3]])bx(x+dx,x+dx+.1,5,6.4,z+dz,z+dz+.1,gold,'hekal')}}
bx(-17.5,-16.5,5,7,-.5,.5,gold,'hekal');for(const [dx,dz] of [[0,0],[.9,0],[0,.9],[.9,.9]])bx(-17.5+dx,-17.4+dx,7,7.2,-.5+dz,-.4+dz,gold,'hekal');
const inL=[new THREE.PointLight(0xffc070,.9,45,2),new THREE.PointLight(0xffc070,.9,45,2),new THREE.PointLight(0xffd890,.5,30,2)];inL[0].position.set(-5,10,-6);inL[1].position.set(-5,10,6);inL[2].position.set(-30,15,0);inL.forEach(l=>S.add(l));
// great cherubim
function bigCherub(z){const g=new THREE.Group();const add=o=>{o.userData.key='cherubim';o.castShadow=true;g.add(o);return o};
 add(new THREE.Mesh(new THREE.LatheGeometry([[1.4,0],[1.3,2],[1.0,4.5],[1.15,6],[.8,7],[0,7.1]].map(p=>new THREE.Vector2(p[0],p[1])),24),gold));
 add(new THREE.Mesh(new THREE.SphereGeometry(.85,20,14),gold)).position.y=7.8;
 for(const s of [-1,1]){const w=add(new THREE.Mesh(new THREE.BoxGeometry(2.2,.3,5).translate(0,0,s*2.5),gold));w.position.set(-.2,8.6,0);w.rotation.x=-s*.06;
  const f=add(new THREE.Mesh(new THREE.BoxGeometry(1.4,.25,4.2).translate(0,0,s*2.1),gold));f.position.set(.3,8.1,0);f.rotation.x=-s*.1}
 for(const s of [-1,1])add(new THREE.Mesh(new THREE.CylinderGeometry(.25,.22,3,8),gold)).position.set(.9,4.5,s*.9);
 g.position.set(-30,5,z);S.add(g)}
bigCherub(-5);bigCherub(5);
// ark
bx(-31.25,-28.75,5,6.5,-.75,.75,gold,'ark');bx(-31.3,-28.7,6.5,6.65,-.8,.8,gold,'ark');
for(const z of [-.9,.9])rod([-36,5.6,z],[-22,5.6,z],.06,gold,'ark');
for(const s of [-1,1]){const c=mesh(new THREE.ConeGeometry(.22,.7,10),gold,'ark');c.position.set(-30+s*1,7,0);const w=mesh(new THREE.BoxGeometry(.9,.06,.7),gold,'ark');w.position.set(-30+s*.55,7.35,0);w.rotation.z=s*.35}

// ALTAR OF BURNT OFFERING
bx(65,85,2,5,-10,10,bronze,'altar');bx(66,84,5,8,-9,9,bronze,'altar');bx(67,83,8,10.5,-8,8,bronze,'altar');bx(67.5,82.5,10.5,12,-7.5,7.5,bronze,'altar');
for(const [x,z] of [[67.5,-7.5],[81.5,-7.5],[67.5,6.5],[81.5,6.5]])bx(x,x+1,12,13,z,z+1,bronze,'altar');
for(let i=0;i<10;i++)bx(85,97-1.2*i,2,3+i,-3,3,bronze,'altar');
const fire=new THREE.Group();{const fm=new THREE.MeshBasicMaterial({color:0xff8a2a});for(let i=0;i<8;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(1+rnd(),2.5+rnd()*2,6),fm);c.position.set(71+rnd()*8,12,-3+rnd()*6);c.userData.key='altar';fire.add(c)}}S.add(fire);
const fl=new THREE.PointLight(0xff8a3a,1.2,90,2);fl.position.set(75,18,0);S.add(fl);

// BRONZE SEA on 12 oxen
{const g=new THREE.Group();g.position.set(48,2,28);S.add(g);const add=o=>{o.userData.key='sea';o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const ox=()=>{const o=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.3,1.1),bronze);b.position.y=1.6;o.add(b);
  const h=new THREE.Mesh(new THREE.BoxGeometry(.9,.75,.7),bronze);h.position.set(1.55,2.05,0);o.add(h);
  for(const [x,z] of [[1,.4],[1,-.4],[-1,.4],[-1,-.4]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.17,.15,1,8),bronze);l.position.set(x,.5,z);o.add(l)}
  for(const s of [-1,1]){const hr=new THREE.Mesh(new THREE.ConeGeometry(.08,.5,6),bronze);hr.position.set(1.7,2.55,s*.3);hr.rotation.x=s*.5;o.add(hr)}return o};
 for(let d=0;d<4;d++)for(let k=-1;k<=1;k++){const a=d*Math.PI/2+k*.42;const o=ox();o.position.set(Math.cos(a)*3.1,0,Math.sin(a)*3.1);o.rotation.y=-a;add(o)}
 const bowl=new THREE.LatheGeometry([[0,0],[3.2,0],[4.2,1.2],[4.8,3],[5,4.6],[5.45,5],[5.3,5.06],[4.85,4.65],[4.65,3],[4.05,1.3],[3,.15],[0,.15]].map(p=>new THREE.Vector2(p[0],p[1])),56);
 const b=add(new THREE.Mesh(bowl,bronze));b.position.y=2.2;
 const w=add(new THREE.Mesh(new THREE.CircleGeometry(4.75,48),M(0x4f86a3,{roughness:.1,metalness:.2})));w.rotation.x=-Math.PI/2;w.position.y=6.8;
 const gm=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,8,6),bronze,160);const m=new THREE.Matrix4();let n=0;for(const [y,r] of [[5.6,4.97],[5.1,4.9]])for(let i=0;i<80;i++){const a=i/80*Math.PI*2;m.makeTranslation(Math.cos(a)*r,y,Math.sin(a)*r);gm.setMatrixAt(n++,m)}add(gm);
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2;const p=add(new THREE.Mesh(new THREE.ConeGeometry(.35,.9,5),bronze));p.position.set(Math.cos(a)*5.4,7.4,Math.sin(a)*5.4);p.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6)}}

// TEN STANDS with lavers
{const pm=M(0xffffff,{map:panelT,metalness:.45,roughness:.45});const lav=new THREE.LatheGeometry([[0,0],[.8,0],[1.6,.5],[2,1.2],[1.9,1.25],[1.5,.6],[0,.15]].map(p=>new THREE.Vector2(p[0],p[1])),28);
 for(const z of [-32,32])for(let i=0;i<5;i++){const x=-30+i*10;bx(x-2,x+2,2.9,5.9,z-2,z+2,pm,'stands');
  for(const [dx,dz] of [[-1.3,-2.1],[1.3,-2.1],[-1.3,2.1],[1.3,2.1]]){const w=mesh(new THREE.CylinderGeometry(.75,.75,.2,16),bronze,'stands');w.rotation.x=Math.PI/2;w.position.set(x+dx,2.75,z+dz)}
  const r=mesh(new THREE.CylinderGeometry(.9,1.1,.6,20),bronze,'stands');r.position.set(x,6.2,z);
  const l=mesh(lav,bronze,'stands');l.position.set(x,6.5,z)}}

// FOREST OF LEBANON + palace
sbx(0,100,-12,18,215,250,'forest');bx(-.5,100.5,18,20,199,250.5,cedar,'forest');
for(const zz of [202,207,212])for(let i=0;i<15;i++){const c=mesh(new THREE.CylinderGeometry(.9,1,30,12),cedar,'forest');c.position.set(3+i*6.7,3,zz)}
{const g=new THREE.BoxGeometry(1,1,1);const ws=[];for(let r=0;r<3;r++)for(let i=0;i<12;i++)ws.push([6+i*8,-2+r*7,250.1]);const im=new THREE.InstancedMesh(g,dark,ws.length);const m=new THREE.Matrix4();ws.forEach((w,i)=>{m.makeScale(2,3.5,.3).setPosition(...w);im.setMatrixAt(i,m)});im.userData.key='forest';S.add(im)}
sbx(-50,-8,-12,8,215,262,'forest');bx(-51,-7,8,9.5,214,263,cedar,'forest');sbx(112,172,-12,10,225,300,'forest');bx(111,173,10,11.5,224,301,cedar,'forest');sbx(120,150,10,20,240,270,'forest');

// city of David & Jerusalem houses
{const hs=[];for(let i=0;i<9000&&hs.length<900;i++){const x=-750+rnd()*1050,z=-650+rnd()*1500;if(x>280)continue;const h=gh(x,z);if(h>-8)continue;if(dRect(x,z,-150,240,-140,140)<14||dRect(x,z,-90,200,140,340)<14)continue;hs.push([x,h,z,6+rnd()*9,4+rnd()*6,6+rnd()*9])}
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
const INSIDE=['hekal','debir','cherubim','ark'];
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