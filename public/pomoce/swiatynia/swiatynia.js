{
const $=s=>document.querySelector(s);
const HS=[
{k:'plat',n:'Wzgórze Świątynne',p:[0,2,150],c:[430,300,470],t:[0,0,-20],f:'ok. 14 ha · mury: 488 m (zach.), 470 m (wsch.), 315 m (płn.), 280 m (płd.)',d:'Herod Wielki rozpoczął przebudowę ok. 20–19 r. p.n.e. i niemal podwoił dawny plac świątynny. Sztuczną platformę oparł na potężnych murach oporowych i podziemnych sklepieniach. Prace wykończeniowe trwały do ok. 63 r. n.e., a w 70 r. Rzymianie pod wodzą Tytusa zburzyli świątynię.'},
{k:'west',n:'Mur Zachodni',p:[-141,-22,60],c:[-330,20,150],t:[-140,-25,60],f:'Największy znany blok ma ok. 13,6 m długości',d:'Fragment tego muru oporowego przetrwał do dziś jako Ściana Płaczu (Kotel). Herodiańskie ciosy mają charakterystyczne, płytko obrobione obrzeża i gładkie lico. U podnóża biegła brukowana ulica z kramami w dolinie Tyropeonu.'},
{k:'rob',n:'Łuk Robinsona',p:[-152,0,215],c:[-310,40,330],t:[-150,-12,225],f:'Opisany przez Edwarda Robinsona w 1838 r.',d:'Potężny łuk dźwigał schody wiodące z ulicy w dolinie Tyropeonu prosto do Portyku Królewskiego. Schody skręcały na południe i schodziły na poziom ulicy. Dziś widać tylko nasadę łuku wystającą z narożnika muru.'},
{k:'wil',n:'Łuk Wilsona',p:[-175,0,-62],c:[-300,40,20],t:[-165,-12,-62],f:'Nazwa od Charlesa Wilsona, badacza z XIX w.',d:'Most na arkadach łączył Górne Miasto z dziedzińcem świątynnym ponad doliną Tyropeonu. Jego zachowany łuk znajduje się dziś w podziemnej sali na północ od placu przy Ścianie Płaczu.'},
{k:'stoa',n:'Portyk Królewski',p:[0,36,222],c:[60,60,110],t:[0,15,222],f:'162 kolumny korynckie w 4 rzędach (wg Józefa Flawiusza)',d:'Okazała trójnawowa bazylika wzdłuż południowego krańca placu, z wyższą nawą środkową. Prawdopodobnie działali tu wymieniacze monet i sprzedawcy zwierząt ofiarnych, dlatego często łączy się z tym miejscem scenę wypędzenia przekupniów.'},
{k:'huldah',n:'Bramy Huldy',p:[0,-20,244],c:[40,15,370],t:[0,-24,245],f:'Brama Podwójna i Potrójna · Schody Południowe',d:'Główne wejście dla pielgrzymów. Za bramami tunele wznosiły się pod Portykiem Królewskim aż na dziedziniec. W pobliżu odkryto liczne mykwy, w których oczyszczano się przed wejściem na teren świątyni.'},
{k:'sol',n:'Portyk Salomona',p:[132,17,0],c:[60,35,40],t:[132,8,-10],f:'J 10,23 · Dz 3,11; 5,12',d:'Kolumnada wzdłuż wschodniego muru, przez tradycję łączona z dawniejszą budowlą Salomona. Ewangelia Jana umieszcza tu Jezusa w czasie święta Poświęcenia Świątyni, a Dzieje Apostolskie — spotkania pierwszych uczniów.'},
{k:'pin',n:'Narożnik świątyni',p:[134,26,234],c:[310,30,370],t:[140,-5,240],f:'Mt 4,5 · Łk 4,9',d:'Południowo-wschodni narożnik platformy wznosił się wysoko nad doliną Cedronu. Bywa utożsamiany z „narożnikiem” (gr. pterygion), na który według Ewangelii diabeł wyprowadził Jezusa podczas kuszenia.'},
{k:'gent',n:'Dziedziniec Pogan',p:[40,1,110],c:[-60,80,230],t:[40,0,100],f:'Największa część placu, otwarta dla każdego',d:'Rozległy brukowany plac, na który mogli wejść także nie-Żydzi. Z trzech stron otaczały go podwójne krużganki, a od południa Portyk Królewski. Spotykali się tu pielgrzymi, nauczyciele i kupcy.'},
{k:'soreg',n:'Soreg i Chel',p:[70,3,-12],c:[95,25,40],t:[60,2,-15],f:'Tablicę ostrzegawczą odnaleziono w 1871 r.',d:'Niska kamienna balustrada wyznaczała granicę, której nie wolno było przekroczyć poganom. Tablice po grecku i łacinie groziły za to śmiercią; jedna z nich jest dziś w Muzeum Archeologicznym w Stambule. Za balustradą wznosił się taras zwany chel.'},
{k:'women',n:'Dziedziniec Kobiet',p:[80,4,-70],c:[175,70,-15],t:[76,3,-70],f:'135 × 135 łokci (ok. 68 × 68 m) wg traktatu Middot',d:'Dostępny dla wszystkich Izraelitów, także kobiet. W narożnikach stały cztery komory: na drewno, na oliwę, dla nazirejczyków i dla oczyszczonych z trądu. Przy murach ustawiono 13 skarbon w kształcie rogów. Bramę wschodnią często utożsamia się z Bramą Piękną z Dz 3,2.'},
{k:'nic',n:'Brama Nikanora',p:[44,31,-70],c:[100,25,-58],t:[42,12,-70],f:'15 półkolistych stopni',d:'Słynne wrota z korynckiego brązu, podarowane przez Aleksandryjczyka Nikanora. Według Miszny na 15 stopniach lewici śpiewali Pieśni Wstępowania (Ps 120–134). Tutaj kobiety po porodzie stawały w czasie składania ofiary oczyszczenia.'},
{k:'israel',n:'Dziedziniec Izraelitów i Kapłanów',p:[30,7,-96],c:[70,45,-140],t:[15,6,-85],f:'187 × 135 łokci wg traktatu Middot',d:'Wąski pas przy Bramie Nikanora był przeznaczony dla mężczyzn-Izraelitów; za niską barierą zaczynał się dziedziniec kapłanów. Na północ od ołtarza znajdowało się miejsce uboju z pierścieniami i stołami, a między ołtarzem a Przybytkiem brązowa kadź do obmywań.'},
{k:'altar',n:'Ołtarz całopalenia',p:[20,13,-70],c:[45,32,-30],t:[20,8,-70],f:'32 × 32 łokcie u podstawy (ok. 16 × 16 m)',d:'Zbudowany z nieciosanych kamieni, których nie mogło dotknąć żelazo. Kapłani wchodzili na niego po pochylni od południa, a w narożnikach sterczały „rogi”. Ogień na ołtarzu podtrzymywano bez przerwy.'},
{k:'naos',n:'Przybytek (Naos)',p:[2,61,-70],c:[95,60,-25],t:[-10,30,-70],f:'Fasada 100 × 100 łokci (ok. 50 × 50 m)',d:'Właściwy dom Boży z białego kamienia, z fasadą szerszą niż dalsza część budowli. Józef Flawiusz pisze, że pokrywały ją złote płyty, które w słońcu raziły oczy. Nad wejściem wisiała złota winorośl z gronami, a na dachu sterczały złote kolce odstraszające ptaki.'},
{k:'inside',n:'Miejsce Święte i Święte Świętych',p:[-26,20,-70],c:[-6,24,-56],t:[-24,9.5,-70],f:'40 + 20 łokci długości · widok w przekroju',d:'W Miejscu Świętym stały menora, stół chlebów pokładnych i złoty ołtarz kadzenia. Zasłona oddzielała Święte Świętych — w czasach Drugiej Świątyni pustą komnatę, do której raz w roku, w Jom Kipur, wchodził arcykapłan.'},
{k:'ant',n:'Twierdza Antonia',p:[-67,48,-247],c:[0,80,-390],t:[-100,15,-262],f:'Dz 21,31 – 22,24',d:'Herod przebudował dawną twierdzę i nazwał ją na cześć Marka Antoniusza. Stacjonował tu rzymski garnizon, który z wież pilnował dziedzińca w czasie świąt. Ze schodów twierdzy przemawiał do tłumu aresztowany Paweł.'}
];
const byK=Object.fromEntries(HS.map((h,i)=>[h.k,Object.assign(h,{i})]));

// list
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
const C=new THREE.PerspectiveCamera(45,1,1,6000);
C.position.set(430,300,470);
const OC=new THREE.OrbitControls(C,R.domElement);
OC.target.set(0,0,-20);OC.enableDamping=true;OC.maxPolarAngle=Math.PI*0.49;OC.minDistance=6;OC.maxDistance=1700;OC.autoRotateSpeed=0.6;

let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function canv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
// Herodian ashlar with drafted margins: 512px = 8.8 m
const ashlar=canv(512,512,(g,w,h)=>{
  g.fillStyle='#8f8064';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=64){let x=rnd()*w;const end=x+w;
    while(x<end){const L=Math.min(130+rnd()*170,end-x);const l=66+rnd()*8,s=22+rnd()*10;
      for(const ox of [x,x-w]){g.fillStyle=`hsl(40,${s}%,${l+5}%)`;g.fillRect(ox+2,y+2,L-4,60);g.fillStyle=`hsl(39,${s}%,${l-3}%)`;g.fillRect(ox+10,y+10,L-20,44)}
      x+=L}}
  for(let i=0;i<4000;i++){g.fillStyle=`rgba(60,45,25,${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*h,2,2)}
});
const paving=canv(256,256,(g,w,h)=>{g.fillStyle='#a8987a';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32){const off=(y/32%2)*24;for(let x=-48;x<w;x+=48){g.fillStyle=`hsl(40,${18+rnd()*8}%,${74+rnd()*7}%)`;g.fillRect(x+off+1,y+1,46,30)}}});
const lattice=canv(64,64,(g,w,h)=>{g.strokeStyle='#e8dcc0';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.stroke();g.fillStyle='#e8dcc0';g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7)});
const veilT=canv(64,8,(g)=>{['#1f3a8a','#5b2a6e','#a3202a','#efe6d2'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*16,0,16,8)})});

const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
const lime=M(0xece3cf),lime2=M(0xd9cdb0),marble=M(0xf7f4ec,{roughness:.45}),marbleB=M(0xf7f4ec,{roughness:.45});
const gold=M(0xe0ad3c,{metalness:.55,roughness:.3,emissive:0x3d2a06}),bronze=M(0xa8743a,{metalness:.5,roughness:.4});
const dark=M(0x231b13,{roughness:1}),roofM=M(0x9a6a4c),altarM=M(0xcfc2a2,{roughness:1}),antM=M(0xd2c19c);
function wallMat(u,v,tint){const t=ashlar.clone();t.needsUpdate=true;t.repeat.set(u,v);return M(tint||0xffffff,{map:t,roughness:.9})}

function box(w,h,d,x,y,z,m,key){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;if(key)o.userData.key=key;S.add(o);return o}
const bx=(x1,x2,y1,y2,z1,z2,m,key)=>box(x2-x1,y2-y1,z2-z1,(x1+x2)/2,y1,(z1+z2)/2,m,key);

// terrain
const gh=(x,z)=>{let h=-30-34*Math.exp(-(((x-235)/45)**2));if(x>280)h+=Math.min(120,(x-280)*.35);return h};
{const g=new THREE.PlaneGeometry(2600,2600,180,180);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[],a=new THREE.Color(0xb7a079),b=new THREE.Color(0x8f8f62),c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,gh(x,z));c.copy(a).lerp(b,Math.min(1,Math.max(0,(x-290)/120))).convertSRGBToLinear();col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));o.receiveShadow=true;S.add(o)}

// platform
{const pX=wallMat(480/8.8,70/8.8),pZ=wallMat(280/8.8,70/8.8);const pv=paving.clone();pv.needsUpdate=true;pv.repeat.set(280/8,480/8);
 const o=new THREE.Mesh(new THREE.BoxGeometry(280,70,480),[pX,pX,M(0xffffff,{map:pv,roughness:.95}),pX,pZ,pZ]);o.position.set(0,-35,0);o.receiveShadow=o.castShadow=true;o.userData.key='plat';S.add(o)}
bx(-172,-140,-30,-29.7,-240,240,lime2,'west'); // Herodian street

// outer walls of porticoes
bx(138,140,0,15.5,-240,240,wallMat(54,1.8),'sol');bx(-140,-138,0,15.5,-240,240,wallMat(54,1.8),'gent');
bx(-140,140,0,15.5,-240,-238,wallMat(32,1.8),'gent');bx(-140,140,0,15.5,238,240,wallMat(32,1.8),'stoa');
// columns
const cols=[];const colRow=(x1,z1,x2,z2,n,h,key)=>{for(let i=0;i<n;i++){const k=n>1?i/(n-1):0;cols.push([x1+(x2-x1)*k,0,z1+(z2-z1)*k,h,key])}};
colRow(126.5,-222,126.5,202,57,14,'sol');colRow(132.5,-222,132.5,202,57,14,'sol');
colRow(-126.5,-222,-126.5,202,57,14,'gent');colRow(-132.5,-222,-132.5,202,57,14,'gent');
colRow(-122,-226.5,122,-226.5,33,14,'gent');colRow(-122,-232.5,122,-232.5,33,14,'gent');
for(const z of [206.5,216,229,236.5])colRow(-136,z,136,z,41,14,'stoa');
bx(124,140,14,15.5,-224,205,lime2,'sol');bx(-140,-124,14,15.5,-224,205,lime2,'gent');bx(-140,140,14,15.5,-240,-224,lime2,'gent');
// Royal Stoa
bx(-140,140,14,15.5,205,216.5,lime2,'stoa');bx(-140,140,14,15.5,228.5,240,lime2,'stoa');
bx(-140,140,15.5,31,215.5,217,lime,'stoa');bx(-140,140,15.5,31,228,229.5,lime,'stoa');
bx(-140,140,31,32,215,230,lime2,'stoa');
bx(-140,-136,0,32,205,240,lime,'stoa');bx(136,140,0,32,205,240,lime,'stoa');
function gable(xc,y,zc,w,hh,L,m,key){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,hh);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});g.translate(0,0,-L/2);g.rotateY(Math.PI/2);const o=new THREE.Mesh(g,m);o.position.set(xc,y,zc);o.castShadow=o.receiveShadow=true;o.userData.key=key;S.add(o)}
gable(0,32,222.25,17,4.5,280,roofM,'stoa');
// clerestory windows
const wins=[];for(let x=-130;x<=130;x+=10)for(const z of [215.3,229.7])wins.push([x,21,z,3,6,.4]);
// corner towers
bx(126,140,0,26,226,240,wallMat(1.6,3),'pin');bx(-140,-126,0,22,226,240,wallMat(1.6,2.5),'stoa');

// Soreg & Chel terrace
bx(-80,128,0,2,-125,-15,lime2,'soreg');
{const lm=new THREE.MeshStandardMaterial({map:lattice,alphaTest:.5,side:THREE.DoubleSide,roughness:.9});
 const side=(L,x,z,rot)=>{const t=lattice.clone();t.needsUpdate=true;t.repeat.set(L/1.6,1);const m=lm.clone();m.map=t;const o=new THREE.Mesh(new THREE.PlaneGeometry(L,1.6),m);o.position.set(x,.8,z);o.rotation.y=rot;o.castShadow=true;o.userData.key='soreg';S.add(o)};
 side(220,24,-131,0);side(220,24,-9,0);side(122,-86,-70,Math.PI/2);side(122,134,-70,Math.PI/2)}

// walls & gates helpers
function walls(x1,x2,z1,z2,y,h,t,m,key){bx(x1,x2,y,y+h,z1,z1+t,m,key);bx(x1,x2,y,y+h,z2-t,z2,m,key);bx(x1,x1+t,y,y+h,z1,z2,m,key);bx(x2-t,x2,y,y+h,z1,z2,m,key);
 bx(x1-.6,x2+.6,y+h,y+h+1,z1-.6,z1+t+.6,lime2,key);bx(x1-.6,x2+.6,y+h,y+h+1,z2-t-.6,z2+.6,lime2,key);bx(x1-.6,x1+t+.6,y+h,y+h+1,z1,z2,lime2,key);bx(x2-t-.6,x2+.6,y+h,y+h+1,z1,z2,lime2,key)}
function gate(x,z,ax,w,h,y,key,dm){const W=ax==='x'?w:7,D=ax==='x'?7:w;box(W,h,D,x,y,z,lime,key);box(W+1.2,1.4,D+1.2,x,y+h,z,lime2,key);
 const dw=w*.42,dh=h*.55;if(ax==='x')box(dw,dh,D+.3,x,y,z,dm||dark,key);else box(D+.3,dh,dw,x,y,z,dm||dark,key)}

// Court of Women
walls(42,110,-104,-36,2,18,3,lime,'women');
gate(110,-70,'z',14,22,2,'women');gate(76,-104,'x',12,20,2,'women');gate(76,-36,'x',12,20,2,'women');
for(const [x,z] of [[45,-101],[93,-101],[45,-53],[93,-53]])bx(x,x+14,2,10,z,z+14,lime2,'women');
// Nicanor gate + semicircular steps
gate(42,-70,'z',16,28,2,'nic',bronze);
for(let i=0;i<7;i++){const r=14-i*1.5;const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.5,40,1,false,0,Math.PI),lime2);o.position.set(45,2.25+i*.5,-70);o.castShadow=o.receiveShadow=true;o.userData.key='nic';S.add(o)}
// Court of Israel & Priests
bx(-57,39,2,5.5,-101,-39,lime,'israel');
walls(-60,42,-104,-36,2,22,3,lime,'israel');
for(const x of [-35,-5,22]){gate(x,-104,'x',10,24,2,'israel');gate(x,-36,'x',10,24,2,'israel')}
bx(33.5,34.2,5.5,6.6,-101,-39,lime2,'israel');
for(let i=0;i<8;i++)bx(14+(i%4)*4,15+(i%4)*4,5.5,8.5,-96+(i>3?5:0),-95+(i>3?5:0),lime2,'israel');
{const o=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.2,2.2,20),bronze);o.position.set(6,6.6,-55);o.castShadow=true;o.userData.key='israel';S.add(o)}
// Altar
bx(12,28,5.5,7.2,-78,-62,altarM,'altar');bx(13,27,7.2,9.6,-77,-63,altarM,'altar');bx(14,26,9.6,10.6,-76,-64,altarM,'altar');
for(const [x,z] of [[14,-76],[25,-76],[14,-65],[25,-65]])bx(x,x+1,10.6,11.6,z,z+1,altarM,'altar');
{const L=Math.hypot(18,5);const o=new THREE.Mesh(new THREE.BoxGeometry(7,1,L),altarM);o.position.set(20,7.6,-53);o.rotation.x=Math.atan2(5,18);o.castShadow=o.receiveShadow=true;o.userData.key='altar';S.add(o)}
const fire=new THREE.Group();{const fm=new THREE.MeshBasicMaterial({color:0xff8a2a});for(let i=0;i<5;i++){const o=new THREE.Mesh(new THREE.ConeGeometry(.8+rnd()*.6,2+rnd()*2,6),fm);o.position.set(17+rnd()*6,11.6,-73+rnd()*6);o.userData.key='altar';fire.add(o)}}
fire.position.y=0;S.add(fire);
const fl=new THREE.PointLight(0xff8a3a,1.2,70,2);fl.position.set(20,15,-70);S.add(fl);

// Sanctuary
bx(-56,0,5.5,8.5,-97,-43,lime,'naos');
for(let i=0;i<6;i++)bx(0,6-i,5.5,6+i*.5,-82,-58,lime,'naos');
bx(-8,0,8.5,58.5,-95,-45,marble,'naos');
bx(0,.3,12,56,-92,-48,gold,'naos');
bx(.3,.6,8.5,30,-75,-65,dark,'naos');
bx(.6,1.4,30.5,32,-78,-62,gold,'naos');
for(let i=0;i<7;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),gold);o.position.set(1.2,29.4,-76.5+i*2.15);o.scale.y=1.5;o.userData.key='naos';S.add(o)}
const body=[bx(-52,-8,8.5,48.5,-87,-53,marbleB,'naos')];
// parapet
for(const b of [[-52,-8,-87,-86],[-52,-8,-54,-53],[-52,-51,-87,-53]])body.push(bx(b[0],b[1],48.5,50,b[2],b[3],marbleB,'naos'));
// gold spikes
const spk=[];const per=(x1,x2,z1,z2,y,st)=>{for(let x=x1;x<=x2;x+=st){spk.push([x,y,z1],[x,y,z2])}for(let z=z1+st;z<z2;z+=st){spk.push([x1,y,z],[x2,y,z])}};
per(-8,0,-95,-45,58.5,2);per(-52,-8,-87,-53,50,2);
// interior (cutaway)
const inside=new THREE.Group();S.add(inside);inside.visible=false;
{const add=(o,x,y,z)=>{o.position.set(x,y,z);o.userData.key='inside';o.castShadow=true;inside.add(o);return o};
 add(new THREE.Mesh(new THREE.BoxGeometry(30,.2,10),M(0xcbb48a)),-27,8.6,-70);
 const vm=M(0xffffff,{map:veilT,side:THREE.DoubleSide});veilT.repeat.set(3,1);
 add(new THREE.Mesh(new THREE.BoxGeometry(.3,20,10),vm),-32,18.5,-70);
 // menorah
 const mn=new THREE.Group();const st=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.6,8),gold);st.position.y=.8;mn.add(st);
 const bs=new THREE.Mesh(new THREE.CylinderGeometry(.15,.35,.3,8),gold);bs.position.y=.15;mn.add(bs);
 for(const r of [.2,.4,.6]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.035,6,20,Math.PI),gold);a.rotation.z=Math.PI;a.position.y=1.6;mn.add(a)}
 const lamp=new THREE.MeshBasicMaterial({color:0xffb347});for(let i=-3;i<=3;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),lamp);f.position.set(i*.2,1.68,0);mn.add(f)}
 mn.rotation.y=Math.PI/2;mn.scale.setScalar(1.3);add(mn,-20,8.7,-73);mn.traverse(o=>o.userData.key='inside');
 const tb=add(new THREE.Mesh(new THREE.BoxGeometry(1,.8,.5),gold),-20,9.1,-67);
 for(let i=0;i<12;i++)add(new THREE.Mesh(new THREE.BoxGeometry(.25,.07,.18),M(0xd9b77a)),-20.35+(i%6)*.14,9.55+Math.floor(i/6)*.08,-67.1+(i>5?.2:0));
 add(new THREE.Mesh(new THREE.BoxGeometry(.5,1,.5),gold),-29,9.2,-70);
 add(new THREE.Mesh(new THREE.DodecahedronGeometry(.8),M(0x9c8f78,{roughness:1})),-37,8.6,-70);
 const il=new THREE.PointLight(0xffc070,.8,25,2);il.position.set(-22,14,-70);inside.add(il)}

// Antonia
bx(-150,-60,-30,18,-290,-240,wallMat(10,5.5,0xe8d6b0),'ant');
const towers=[[-150,-136,-290,-276,32],[-150,-136,-254,-240,32],[-74,-60,-290,-276,32],[-74,-60,-254,-240,46]];
for(const t of towers){bx(t[0],t[1],-30,t[4],t[2],t[3],wallMat(1.6,(t[4]+30)/8.8,0xe8d6b0),'ant');for(let y=t[4]-14;y>0;y-=10)for(const z of [t[2],t[3]])wins.push([(t[0]+t[1])/2,y,z,2,4,.5])}
const cren=[];const crPer=(x1,x2,z1,z2,y)=>{for(let x=x1+1;x<x2;x+=3)cren.push([x,y,z1+.8],[x,y,z2-.8]);for(let z=z1+4;z<z2-2;z+=3)cren.push([x1+.8,y,z],[x2-.8,y,z])};
crPer(-150,-60,-290,-240,18);for(const t of towers)crPer(t[0],t[1],t[2],t[3],t[4]);

// Huldah gates & southern steps
for(let i=0;i<15;i++)bx(-85,85,-30,-30+(i+1)*.2,248,290-i*2.8,lime2,'huldah');
bx(-85,85,-30,-27,240,248,lime2,'huldah');
for(const x of [-49,-41,32,40,48]){bx(x-3,x+3,-27,-19,239.6,240.6,dark,'huldah');bx(x-3.6,x+3.6,-19,-17.8,239.4,240.8,lime,'huldah')}
// Robinson's arch & staircase
bx(-157,-140,-10,0,208,222,lime2,'rob');bx(-163,-152,-30,-3,208,222,lime2,'rob');
for(let i=0;i<26;i++)bx(-166,-152,-30,-4-i,222+3*i,225+3*i,lime2,'rob');
// Wilson's arch bridge
bx(-205,-140,-12,0,-70,-55,lime2,'wil');for(const x of [-195,-172,-150])bx(x-4,x+4,-30,-12,-70,-55,lime2,'wil');

// instanced: columns, capitals, spikes, windows, crenels
const mx=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
function inst(geo,mat,list,fn,key,cast=true){const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((it,i)=>{fn(it);mx.compose(v,q,sc);im.setMatrixAt(i,mx)});im.castShadow=cast;im.receiveShadow=true;im.userData.key=key;S.add(im);return im}
const byKey=k=>cols.filter(c=>c[4]===k);
const cg=new THREE.CylinderGeometry(.55,.65,1,12).translate(0,.5,0),capg=new THREE.BoxGeometry(1.7,.6,1.7).translate(0,.3,0);
for(const k of ['sol','gent','stoa']){const L=byKey(k);
 inst(cg,lime,L,c=>{v.set(c[0],.6,c[2]);sc.set(1.25,c[3]-1.2,1.25)},k);
 inst(capg,lime2,L,c=>{v.set(c[0],c[3]-.6,c[2]);sc.set(1,1,1)},k);
 inst(capg,lime2,L,c=>{v.set(c[0],0,c[2]);sc.set(1,1,1)},k)}
inst(new THREE.ConeGeometry(.22,1.8,6).translate(0,.9,0),gold,spk,p=>{v.set(...p);sc.set(1,1,1)},'naos',false);
inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),dark,wins,w=>{v.set(w[0],w[1],w[2]);sc.set(w[3],w[4],w[5])},null,false);
inst(new THREE.BoxGeometry(1.6,1.6,1.6).translate(0,.8,0),antM,cren,p=>{v.set(...p);sc.set(1,1,1)},'ant');

// city houses
{const hs=[];for(let i=0;i<4000&&hs.length<850;i++){const x=-750+rnd()*920,z=-650+rnd()*1300;
  if(x>-180&&z>-305&&z<300)continue;if(x>-215&&x<-130&&z>-85&&z<-40)continue;if(x>-215&&x<-130&&z>190&&z<330)continue;if(x>-100&&x<100&&z<305)continue;if(x>-185&&x<-120&&z>-260&&z<260)continue;
  hs.push([x,gh(x,z),z,7+rnd()*10,4+rnd()*7,7+rnd()*10])}
 const im=inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),M(0xffffff,{roughness:.95}),hs,h=>{v.set(h[0],h[1],h[2]);sc.set(h[3],h[4],h[5])},null,true);
 const c=new THREE.Color();hs.forEach((h,i)=>{c.setHSL(.1+rnd()*.03,.22+rnd()*.14,.62+rnd()*.12);im.setColorAt(i,c)});im.instanceColor.needsUpdate=true}
// olive trees on the Mount of Olives
{const tr=[];for(let i=0;i<380;i++){const x=300+rnd()*600,z=-700+rnd()*1400;tr.push([x,gh(x,z),z,3+rnd()*3])}
 inst(new THREE.IcosahedronGeometry(1,0).translate(0,.8,0),M(0x6e7a48,{roughness:1,flatShading:true}),tr,t=>{v.set(t[0],t[1],t[2]);sc.set(t[3],t[3]*.8,t[3])},null,false)}

// lights & sky
const hemi=new THREE.HemisphereLight(0xdce8ff,0x8a7656,.6);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-340,right:340,top:340,bottom:-340,near:10,far:2000});sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;
S.add(sun,sun.target);
S.fog=new THREE.Fog(0x9ec3e6,900,3400);
const day=new THREE.Color(0x9ec3e6),dusk=new THREE.Color(0xe7a477),night=new THREE.Color(0x26304a),tmp=new THREE.Color();
function setTime(t){const a=.1+t*(Math.PI-.2),e=Math.sin(a);
 sun.position.set(Math.cos(a)*700,e*600+20,260);
 sun.color.setHex(0xffb070).lerp(new THREE.Color(0xfff3e0),Math.min(1,e*1.6));
 sun.intensity=.25+1.45*e;hemi.intensity=.2+.5*e;
 tmp.copy(night).lerp(dusk,Math.min(1,e*3)).lerp(day,Math.max(0,Math.min(1,(e-.3)*2)));
 S.background=tmp.clone();S.fog.color.copy(tmp);
 const m=Math.round((5.5+t*13.5)*60);$('#todv').textContent=`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`}
setTime(+$('#tod').value);
$('#tod').addEventListener('input',e=>setTime(+e.target.value));

// pins
const pins=$('#pins');pins.innerHTML=HS.map((h,i)=>`<button class="pin" type="button" data-k="${h.k}" aria-label="${h.n}">${i+1}</button>`).join('');
const pinEls=[...pins.children],pv=new THREE.Vector3();
function updPins(){const w=view.clientWidth,h=view.clientHeight;HS.forEach((s,i)=>{pv.set(...s.p).project(C);const el=pinEls[i];if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){el.style.visibility='hidden';return}el.style.visibility='';el.style.transform=`translate(${(pv.x+1)/2*w}px,${(1-pv.y)/2*h}px)`})}

// selection & camera flights
let flight=null,cut=false;
function flyTo(p,t){flight={p0:C.position.clone(),t0:OC.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),s:performance.now()}}
function setCut(on){cut=on;inside.visible=on;marbleB.transparent=on;marbleB.opacity=on?.16:1;marbleB.depthWrite=!on;marbleB.needsUpdate=true;$('#cut').setAttribute('aria-pressed',on)}
function pick(k){const h=byK[k];if(!h)return;
 const info=$('#info');info.innerHTML='';const h2=document.createElement('h2');h2.textContent=`${h.i+1}. ${h.n}`;const f=document.createElement('div');f.className='fact';f.textContent=h.f;const p=document.createElement('p');p.textContent=h.d;info.append(h2,f,p);
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 if(k==='inside')setCut(true);
 flyTo(h.c,h.t)}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){pick(b.dataset.k);if(innerWidth<=860)view.scrollIntoView({behavior:'smooth'})}});
pins.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)pick(b.dataset.k)});
$('#home').addEventListener('click',()=>flyTo([430,300,470],[0,0,-20]));
$('#cut').addEventListener('click',()=>setCut(!cut));
$('#tags').addEventListener('click',e=>{const on=view.classList.toggle('hidepins');e.currentTarget.setAttribute('aria-pressed',!on)});
$('#spin').addEventListener('click',e=>{OC.autoRotate=!OC.autoRotate;e.currentTarget.setAttribute('aria-pressed',OC.autoRotate)});

const ray=new THREE.Raycaster(),m2=new THREE.Vector2();let pd=null;
R.domElement.addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY];flight=null});
R.domElement.addEventListener('pointerup',e=>{if(!pd)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];pd=null;if(dx*dx+dy*dy>30)return;
 const r=R.domElement.getBoundingClientRect();m2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(m2,C);
 for(const hit of ray.intersectObjects(S.children,true)){let o=hit.object,vis=true;for(let q2=o;q2;q2=q2.parent)if(!q2.visible)vis=false;if(!vis)continue;
  const mt=Array.isArray(o.material)?null:o.material;if(mt&&mt.transparent&&mt.opacity<.5)continue;
  let k=o.userData.key;if(k==='plat'&&hit.face){const n=hit.face.normal;if(n.x<-.5)k='west';else if(n.y>.5)k='gent';else if(n.z>.5)k='huldah'}
  if(k)pick(k);break}});

const ro=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(view);
$('#load').remove();
function loop(now){requestAnimationFrame(loop);
 if(flight){const k=Math.min(1,(now-flight.s)/1500),e=k<.5?4*k*k*k:1-((2-2*k)**3)/2;C.position.lerpVectors(flight.p0,flight.p1,e);OC.target.lerpVectors(flight.t0,flight.t1,e);if(k>=1)flight=null}
 OC.update();
 const fk=Math.sin(now*.013)*.5+Math.sin(now*.031)*.3;fl.intensity=1.1+fk*.4;fire.children.forEach((c,i)=>c.scale.y=1+.25*Math.sin(now*.01+i*2));
 R.render(S,C);updPins()}
requestAnimationFrame(loop);
}
}
