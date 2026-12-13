{
const $=s=>document.querySelector(s);
if(!window.THREE||!THREE.OrbitControls){$('#load').textContent='Nie udało się wczytać biblioteki 3D. Odśwież stronę.';}
else{
const view=$('#view');
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
view.prepend(R.domElement);
const C=new THREE.PerspectiveCamera(45,1,.02,800);
const OC=new THREE.OrbitControls(C,R.domElement);OC.enableDamping=true;OC.autoRotateSpeed=1.2;

let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function canv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
const rep=(t,u,v)=>{const x=t.clone();x.needsUpdate=true;x.repeat.set(u,v);return x};
function mesh(g,m,key,S){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(key)o.userData.key=key;if(S)S.add(o);return o}
const UP=new THREE.Vector3(0,1,0);
function rod(a,b,r,m,key,S){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=mesh(new THREE.CylinderGeometry(r,r,1,8),m,key,S);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.clone().normalize());o.scale.y=d.length();return o}
function setRod(o,A,B){const d=B.clone().sub(A);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.clone().normalize());o.scale.y=d.length()}

/* ================= DOM Z KAFARNAUM ================= */
function buildDom(){
const S=new THREE.Scene();S.background=new THREE.Color(0xa9cbe8);S.fog=new THREE.Fog(0xa9cbe8,60,160);
const basalt=canv(256,256,(g,w,h)=>{g.fillStyle='#81796b';g.fillRect(0,0,w,h);for(let y=8;y<h+20;y+=24+rnd()*5){let x=-10+rnd()*20;while(x<w+20){const sw=24+rnd()*34;g.fillStyle=`hsl(30,${4+rnd()*5}%,${17+rnd()*14}%)`;g.beginPath();g.ellipse(x+sw/2,y,sw/2-2,10+rnd()*3,rnd()*.3-.15,0,Math.PI*2);g.fill();x+=sw}}});
const clay=canv(256,256,(g,w,h)=>{g.fillStyle='#b99c74';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle=rnd()<.5?'rgba(90,65,35,.18)':'rgba(230,205,150,.35)';g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1)}});
const twigs=canv(256,256,(g,w,h)=>{g.fillStyle='#6d5634';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=`hsl(${35+rnd()*15},${30+rnd()*20}%,${25+rnd()*25}%)`;g.lineWidth=2+rnd()*3;const y=rnd()*h,x=rnd()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+60+rnd()*80,y+rnd()*14-7);g.stroke()}});
const floorT=canv(256,256,(g,w,h)=>{g.fillStyle='#6f6658';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=`hsl(30,6%,${22+rnd()*14}%)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*16,8+rnd()*12,rnd()*3,0,Math.PI*2);g.fill()}});
const wallM=(u,v)=>M(0xffffff,{map:rep(basalt,u,v)});
const wb=(x1,x2,y1,y2,z1,z2,key)=>{const dx=x2-x1,dy=y2-y1,dz=z2-z1;const o=mesh(new THREE.BoxGeometry(dx,dy,dz),wallM(Math.max(dx,dz)/1.6,dy/1.6),key,S);o.position.set((x1+x2)/2,y1+dy/2,(z1+z2)/2);return o};
const bx=(x1,x2,y1,y2,z1,z2,m,key)=>{const o=mesh(new THREE.BoxGeometry(x2-x1,y2-y1,z2-z1),m,key,S);o.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);return o};

// ground, lake, village
{const g=mesh(new THREE.PlaneGeometry(300,300),M(0xa58e68,{roughness:1}),null,S);g.rotation.x=-Math.PI/2;g.castShadow=false;
 const w=mesh(new THREE.PlaneGeometry(400,200),M(0x3f7a96,{roughness:.25,metalness:.1}),null,S);w.rotation.x=-Math.PI/2;w.position.set(0,.05,128);w.castShadow=false;
 for(let i=0;i<70;i++){const x=-60+rnd()*120,z=-55+rnd()*80;if(x>-12&&x<14&&z>-8&&z<16)continue;const sx=4+rnd()*6,sz=4+rnd()*5,sy=2.6+rnd()*1;wb(x,x+sx,0,sy,z,z+sz,null);bx(x,x+sx,sy,sy+.2,z,z+sz,M(0xb99c74),null)}
 const hills=M(0x9c9067,{roughness:1,flatShading:true});for(let i=0;i<14;i++){const o=mesh(new THREE.SphereGeometry(30+rnd()*25,10,6),hills,null,S);o.position.set(-150+i*24,-18,-110-rnd()*20);o.castShadow=false}}

// main house: interior x[-4,4] z[-2.5,2.5]
bx(-4,4,0,.04,-2.5,2.5,M(0xffffff,{map:rep(floorT,4,2.5)}),'room');
wb(-4.6,4.6,0,3,-3.1,-2.5,'walls');wb(-4.6,-4,0,3,-2.5,2.5,'walls');wb(4,4.6,0,3,-2.5,2.5,'walls');
const front=[wb(-4.6,1.5,0,3,2.5,3.1,'walls'),wb(2.5,4.6,0,3,2.5,3.1,'walls'),bx(1.4,2.6,2.05,2.35,2.45,3.15,M(0xcfc6b4),'walls'),wb(1.5,2.5,2.35,3,2.5,3.1,'walls')];
for(const x of [-2.5,0,2.5])bx(x-.25,x+.25,2.3,2.6,-3.12,-3.08,M(0x1c1712),'walls');
bx(-3.4,3.4,0,.45,-2.5,-2.05,M(0x6a6255),'room'); // bench
// roof: beams, twigs, clay
const wood=M(0x6b4a2b,{roughness:.8});
for(let k=0;k<10;k++){const x=-4.05+k*.9;const o=mesh(new THREE.CylinderGeometry(.12,.13,6.3,10),wood,'roof',S);o.rotation.x=Math.PI/2;o.position.set(x,3.12,0)}
const HX=.45,HZ=1.1;
const tw=(x1,x2,z1,z2)=>bx(x1,x2,3.24,3.34,z1,z2,M(0xffffff,{map:rep(twigs,(x2-x1)/1.2,(z2-z1)/1.2)}),'roof');
const cl=(x1,x2,z1,z2)=>bx(x1,x2,3.34,3.6,z1,z2,M(0xffffff,{map:rep(clay,(x2-x1)/2,(z2-z1)/2)}),'roof');
for(const f of [tw,cl]){f(-4.6,-HX,-3.1,3.1);f(HX,4.6,-3.1,3.1);f(-HX,HX,HZ,3.1);f(-HX,HX,-3.1,-HZ)}
const twigHole=tw(-HX,HX,-HZ,HZ);twigHole.userData.key='hole';
const chunks=[];for(let i=0;i<2;i++)for(let j=0;j<4;j++){const o=cl(-HX+i*HX,i*HX,-HZ+j*.55,-HZ+(j+1)*.55);o.userData.key='hole';o.scale.set(.97,1,.97);chunks.push({o,p0:o.position.clone(),p1:new THREE.Vector3(-1.7-(j%2)*.5-rnd()*.2,3.75+i*.27+(j>1?.0:.0),-2.0-Math.floor(j/2)*.55+i*.1),r:rnd()*.6})}
const twig0=twigHole.position.clone(),twig1=new THREE.Vector3(2.1,3.66,-2.3);
// parapet (ma'akeh) with gap at stairs
const par=[wb(-4.6,4.6,3.6,4.25,-3.1,-2.8,'parapet'),wb(-4.6,-4.3,3.6,4.25,-2.8,3.1,'parapet'),wb(4.3,4.6,3.6,4.25,-2.8,3.1,'parapet'),wb(-3.5,4.3,3.6,4.25,2.8,3.1,'parapet')];
front.push(par[3]);
// roller
{const o=mesh(new THREE.CylinderGeometry(.2,.2,.75,14),M(0x9a958a),'roller',S);o.rotation.z=Math.PI/2;o.position.set(3.2,3.8,1.9)}
// roof booth
for(const [x,z] of [[2.6,-2.6],[4.1,-2.6],[2.6,-1.1],[4.1,-1.1]])rod([x,3.6,z],[x,5.3,z],.05,wood,'booth',S);
{const o=bx(2.4,4.3,5.3,5.42,-2.8,-.9,M(0xffffff,{map:rep(twigs,1.5,1.5)}),'booth');const m=bx(2.8,3.9,3.6,3.66,-2.3,-1.4,M(0x8c7a52),'booth')}
// stairs
for(let i=0;i<14;i++)wb(-.2-.3*(i+1),-.2-.3*i,0,.25*(i+1),3.1,3.9,'stairs');
// courtyard
wb(-6.3,-5.9,0,2.1,3.1,8,'yard');wb(-6.3,-5.9,0,2.1,9.6,11.3,'yard');wb(-6.3,8.5,0,2.1,11,11.3,'yard');wb(8.2,8.5,0,2.1,3.1,11.3,'yard');
wb(-6.3,-4.6,0,2.1,2.8,3.1,'yard');wb(4.6,8.5,0,2.1,2.8,3.1,'yard');
// stable
wb(4.9,5.2,0,2.4,3.1,6.2,'stable');for(const x of [5.6,7.8])rod([x,0,6.4],[x,2.4,6.4],.08,wood,'stable',S);
bx(4.9,8.5,2.4,2.55,3.0,6.6,M(0xffffff,{map:rep(twigs,3,3)}),'stable');
bx(5.6,7.6,0,.65,3.4,4.0,M(0x8a8478),'stable');bx(5.75,7.45,.45,.66,3.5,3.9,M(0x3a2e22),'stable');
// oven, mill, cistern, jars
{const o=mesh(new THREE.SphereGeometry(.55,20,12,0,Math.PI*2,0,Math.PI/2),M(0xa8724a),'oven',S);o.position.set(-4.3,0,8.3);bx(-4.45,-4.15,.12,.42,8.75,8.86,M(0x1c130c),'oven');
 const m1=mesh(new THREE.CylinderGeometry(.34,.36,.18,20),M(0x5d5850),'mill',S);m1.position.set(.8,.09,7.6);const m2=mesh(new THREE.CylinderGeometry(.3,.3,.13,20),M(0x6a655c),'mill',S);m2.position.set(.8,.245,7.6);rod([1,.3,7.6],[1,.55,7.6],.025,wood,'mill',S);
 const c1=mesh(new THREE.CylinderGeometry(.45,.5,.4,20,1,true),M(0x6f6a60,{side:THREE.DoubleSide}),'cistern',S);c1.position.set(3.4,.2,9.6);const c2=mesh(new THREE.CircleGeometry(.44,20),M(0x0d1416),'cistern',S);c2.rotation.x=-Math.PI/2;c2.position.set(3.4,.3,9.6);
 const jp=[[0,0],[.18,.06],[.21,.2],[.2,.45],[.11,.6],[.08,.66],[.1,.7],[0,.7]].map(p=>new THREE.Vector2(p[0],p[1]));const jg=new THREE.LatheGeometry(jp,16);
 for(const [x,z,s] of [[4.2,8.4,1],[4.5,8.9,1.2],[2.6,10.5,1],[-5.3,4.0,1.3],[-5.4,4.6,1]]){const o=mesh(jg,M(0xb9774b),'cistern',S);o.position.set(x,0,z);o.scale.setScalar(s)}
 const lamp=mesh(new THREE.SphereGeometry(.06,10,6),new THREE.MeshBasicMaterial({color:0xffb050}),'room',S);lamp.position.set(-3.85,1.7,0);bx(-4,-3.8,1.55,1.62,-.2,.2,M(0x9a7a5a),'room')}
const lampL=new THREE.PointLight(0xffb060,.9,9,2);lampL.position.set(-3.4,1.8,0);S.add(lampL);
const inLight=new THREE.PointLight(0xfff0d8,.5,10,2);inLight.position.set(0,2.4,0);S.add(inLight);

// people
const robeG=new THREE.LatheGeometry([[.2,0],[.19,.4],[.16,.95],[.18,1.22],[.11,1.36],[0,1.38]].map(p=>new THREE.Vector2(p[0],p[1])),16);
const seatG=new THREE.LatheGeometry([[.2,0],[.19,.3],[.16,.62],[.18,.82],[.11,.95],[0,.97]].map(p=>new THREE.Vector2(p[0],p[1])),16);
const headG=new THREE.SphereGeometry(.1,14,10),capG=new THREE.SphereGeometry(.118,14,8,0,Math.PI*2,0,Math.PI*.56),drapeG=new THREE.CylinderGeometry(.12,.17,.3,12,1,true,Math.PI-1.3,2.6);
const skinM=M(0xb07a55),cloth=[0x8a5a3a,0x6f7a5a,0xc9b48a,0x7b4a50,0x5f6b7d,0xa08a6a,0xd8ccb0,0x8c6d3f,0x4f5a48,0xb7825a].map(c=>M(c,{side:THREE.DoubleSide}));
const people=new THREE.Group();S.add(people);
function person(x,z,look,o={}){const g=new THREE.Group();const rm=o.robe||cloth[Math.floor(rnd()*cloth.length)],hm=o.head||cloth[Math.floor(rnd()*cloth.length)];
 const seated=o.seated;const top=seated?.97:1.38;
 g.add(mesh(seated?seatG:robeG,rm,o.key));const h=mesh(headG,skinM,o.key);h.position.y=top+.1;g.add(h);
 if(!o.bare){const c=mesh(capG,hm,o.key);c.position.y=top+.11;g.add(c);const d=mesh(drapeG,hm,o.key);d.position.y=top-.02;g.add(d)}else{const c=mesh(capG,M(0x2b1d14),o.key);c.position.y=top+.12;c.scale.set(.92,.8,.92);g.add(c)}
 if(seated){const lap=mesh(new THREE.BoxGeometry(.36,.16,.42),rm,o.key);lap.position.set(0,.1,.25);g.add(lap)}
 const arms=o.arms||[[.17,top-.1,.0,.2,top-.62,.08],[-.17,top-.1,0,-.2,top-.62,.08]];for(const a of arms)g.add(rod(a.slice(0,3),a.slice(3),.045,rm,o.key));
 g.position.set(x,o.y||0,z);if(look)g.lookAt(look[0],g.position.y,look[1]);people.add(g);return g}
person(0,-2.0,[0,0],{seated:true,y:.45,robe:M(0xe4dcc6,{side:THREE.DoubleSide}),bare:true,key:'hole'}); // Jesus
const crowd=[[-1.6,-1.7],[-2.3,-1.2],[-3.2,-1.9],[-3.3,-.6],[-2.5,.2],[-3.4,.9],[-2.2,1.3],[-1.3,1.9],[-3.0,2.0],[1.5,-1.7],[2.3,-1.1],[3.2,-1.9],[3.3,-.4],[2.6,.4],[3.4,1.1],[2.9,1.9],[1.4,1.9],[2.0,2.3],[-.9,2.2],[.6,2.3]];
crowd.forEach(([x,z],i)=>person(x,z,[0,-1.2],{seated:i%4===1,key:'crowd'}));
for(let i=0;i<13;i++)person(1.2+rnd()*2.4,3.5+rnd()*2.6,[2,2.6],{key:'crowd'});
// friends on the roof, holding ropes
const hands=[],ropes=[];
for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx*1.05,z=sz*1.5;const hx=sx*.62,hz=sz*1.08,hy=4.55;
 const top=1.38;const g=person(x,z,[0,0],{y:3.6,key:'hole',arms:[]});
 const lp=new THREE.Vector3(hx,hy,hz);g.updateMatrixWorld(true);
 for(const off of [.15,-.15]){const s=new THREE.Vector3(off,top-.12,0),h=g.worldToLocal(lp.clone());g.add(rod([s.x,s.y,s.z],[h.x,h.y,h.z],.045,cloth[2],'hole'))}
 hands.push(lp);const r=mesh(new THREE.CylinderGeometry(.012,.012,1,5),M(0xc2a878),'hole',S);r.visible=false;ropes.push(r)}
// stretcher + paralytic
const mat=new THREE.Group();S.add(mat);
{const m=mesh(new THREE.BoxGeometry(.62,.06,1.9),M(0xc8b27a),'hole');mat.add(m);
 const b=mesh(new THREE.CylinderGeometry(.17,.19,1.3,14),M(0xd8ccb0),'hole');b.rotation.x=Math.PI/2;b.position.set(0,.18,.15);mat.add(b);
 const h=mesh(headG,skinM,'hole');h.position.set(0,.16,-.6);mat.add(h)}
const mat0=new THREE.Vector3(1.95,3.66,0),mat1=new THREE.Vector3(0,3.95,0),mat2=new THREE.Vector3(0,.08,0);
const corners=[[-.3,-.92],[.3,-.92],[-.3,.92],[.3,.92]];

// lights
const hemi=new THREE.HemisphereLight(0xdfe9ff,0x8a7656,.55);S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1dc,1.5);sun.position.set(14,22,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;S.add(sun,sun.target);

const ease=k=>k<.5?2*k*k:1-((2-2*k)**2)/2;const seg=(t,a,b)=>ease(Math.min(1,Math.max(0,(t-a)/(b-a))));
const V=new THREE.Vector3();
function setT(t){
 chunks.forEach((c,i)=>{const k=seg(t,.03+i*.028,.1+i*.028);c.o.position.lerpVectors(c.p0,c.p1,k);c.o.position.y+=Math.sin(k*Math.PI)*.8;c.o.rotation.y=c.r*k;c.o.rotation.z=.25*k*(i%2?1:-1)});
 const kt=seg(t,.31,.42);twigHole.position.lerpVectors(twig0,twig1,kt);twigHole.position.y+=Math.sin(kt*Math.PI)*.9;twigHole.rotation.y=.5*kt;
 const ka=seg(t,.46,.58),kb=seg(t,.6,.95);
 if(t<.6){mat.position.lerpVectors(mat0,mat1,ka);mat.position.y+=Math.sin(ka*Math.PI)*.4}else mat.position.lerpVectors(mat1,mat2,kb);
 ropes.forEach((r,i)=>{r.visible=t>.46;if(r.visible){V.set(corners[i][0],.05,corners[i][1]).add(mat.position);setRod(r,V,hands[i])}});
 const msg=t<.02?'Jezus naucza w domu; tłum zatarasował nawet drzwi (Mk 2,1–2). Naciśnij „Odtwórz”.':t<.3?'Przyjaciele rozkopują glinianą polepę dachu nad miejscem, gdzie był Jezus.':t<.44?'Odsuwają warstwę gałęzi i trzciny leżącą między belkami.':t<.59?'Przenoszą nosze z chorym nad otwór.':t<.96?'Spuszczają paralityka na linach (Mk 2,4).':'Nosze stają przed Jezusem: „Synu, odpuszczają ci się twoje grzechy” (Mk 2,5).';
 $('#phase').textContent=msg;const r=$('#tl');if(r&&+r.value!==t)r.value=t}
let T=0,playing=false,frontOn=true;
const HS=[
{k:'hole',n:'Otwór w dachu (Mk 2,1–12)',p:[0,4.6,0],c:[5.5,7.5,8.5],t:[0,2,0],f:'Mk 2,4 · Łk 5,19',d:'Marek pisze, że przyjaciele „odkryli dach” nad Jezusem, zrobili otwór i spuścili nosze z paralitykiem. W lekkim dachu z gałęzi i gliny dało się to zrobić bez narzędzi murarskich, a potem otwór łatwo załatać. Łukasz wspomina o dachówkach (gr. keramos) — zapewne przystosował opis do domów znanych jego greckim czytelnikom.'},
{k:'roof',n:'Płaski dach',p:[-2.6,3.7,1.4],c:[-7,7,7],t:[-1.5,3.3,0],f:'belki → gałęzie i trzcina → glina ze słomą',d:'Na ścianach kładziono drewniane belki, na nie gałęzie, trzcinę lub maty, a na wierzch grubą warstwę gliny ze słomą. Taki dach był lekki, ale wymagał stałej troski: po deszczu glina pękała i trzeba ją było na nowo ubić.'},
{k:'parapet',n:'Balustrada (ma‘akeh)',p:[-4.45,4.4,-1],c:[-9,6.5,-3],t:[-4.4,3.8,-1],f:'Pwt 22,8',d:'Prawo Mojżeszowe nakazywało otoczyć płaski dach balustradą, „abyś nie ściągnął na swój dom krwi”, gdyby ktoś z niego spadł. Dach był bowiem miejscem codziennego życia.'},
{k:'roller',n:'Kamienny wałek',p:[3.2,4.2,1.9],c:[5.5,5.6,4.5],t:[3.2,3.8,1.9],f:'Narzędzie każdego domu',d:'Po deszczach glinę na dachu wałkowano ciężkim kamiennym walcem, by zamknąć szczeliny i nie dopuścić do przeciekania. Takie walce znajduje się w wykopaliskach domów z epoki.'},
{k:'booth',n:'Szałas na dachu',p:[3.35,5.6,-1.8],c:[8,7.5,-1],t:[3.3,4.4,-1.8],f:'Joz 2,6 · Dz 10,9',d:'Dach służył jako dodatkowe piętro: w upały spano na nim pod lekkim zadaszeniem z gałęzi, suszono len i owoce, modlono się. Piotr w Jafie wszedł na dach, by się modlić.'},
{k:'stairs',n:'Schody zewnętrzne',p:[-2.4,2.3,3.5],c:[-4,4,9],t:[-2.2,1.6,3.4],f:'Mk 13,15',d:'Na dach wchodziło się z podwórza po kamiennych schodach albo drabinie, bez przechodzenia przez izbę. Stąd słowa Jezusa: „kto będzie na dachu, niech nie schodzi i nie wchodzi do domu”. Tędy przyjaciele wnieśli chorego.'},
{k:'room',n:'Izba mieszkalna',p:[-3.2,1.9,0],c:[2,3.5,8],t:[-1,1,0],f:'Model: izba ok. 8 × 5 m, ściana frontowa do ukrycia',d:'Zwykle jedna główna izba z małymi okienkami wysoko w ścianie, mroczna i chłodna. Na kamiennej posadzce rozkładano maty do spania, a gliniana lampka oliwna stała we wnęce lub na podstawce — jak w przypowieści o lampie na świeczniku.'},
{k:'walls',n:'Mury z bazaltu',p:[4.3,2.4,3.1],c:[9,4,8],t:[3,1.5,2.5],f:'Czarny bazalt znad Jeziora Galilejskiego',d:'W Kafarnaum budowano z miejscowego czarnego bazaltu: polne kamienie układano bez zaprawy lub na glinę, a szczeliny wypełniano drobnymi kamykami. Takie ściany nie uniosłyby kamiennego sklepienia, dlatego dachy były lekkie.'},
{k:'yard',n:'Wspólny dziedziniec',p:[-1,0.3,9.6],c:[2,9,18],t:[1,0,7],f:'Dom wielopokoleniowy',d:'Kilka izb skupiało się wokół wspólnego podwórza, przy którym mieszkała rozszerzona rodzina. Na dziedzińcu gotowano, mielono zboże, pracowano i trzymano zwierzęta. Tak wyglądało m.in. zabudowanie tradycyjnie uznawane za dom Piotra.'},
{k:'oven',n:'Piec (tabun)',p:[-4.3,.8,8.3],c:[-2,2.2,11],t:[-4.3,.3,8.3],f:'Mt 6,30',d:'Gliniany piec w kształcie kopuły, rozpalany drewnem, chrustem i suchą trawą. Na jego rozgrzanych ściankach pieczono cienkie placki chleba.'},
{k:'mill',n:'Żarna ręczne',p:[.8,.6,7.6],c:[2.2,1.8,9.8],t:[.8,.2,7.6],f:'Mt 24,41',d:'Mielenie zboża było codzienną pracą kobiet: obracano górny kamień na dolnym. Jezus mówi o dwóch kobietach, które będą mleć na żarnach.'},
{k:'cistern',n:'Cysterna i stągwie',p:[3.4,.7,9.6],c:[5.5,2.4,12],t:[3.4,.2,9.4],f:'J 2,6',d:'Wodę deszczową zbierano do wykutych w skale cystern, a zapasy wody, oliwy i zboża trzymano w glinianych dzbanach i stągwiach.'},
{k:'stable',n:'Pomieszczenie dla zwierząt',p:[6.6,2.9,4.6],c:[9.5,3.5,9],t:[6.5,.8,4.6],f:'Łk 13,15',d:'Osła, owce czy kozy trzymano w zadaszonej części podwórza lub w tylnej izbie, przy kamiennym żłobie. Zwierzęta były częścią codziennego życia rodziny.'},
{k:'crowd',n:'Tłum przy drzwiach',p:[2.3,2.2,4.6],c:[4.5,3,10],t:[2,1,4],f:'Mk 2,2',d:'„Zebrało się tylu ludzi, że nawet przed drzwiami nie było miejsca”. Wejście było zablokowane, dlatego przyjaciele chorego wybrali drogę przez dach.'}
];
return {S,HS,home:{c:[11,9.5,14],t:[0,1.6,0]},near:.05,minD:1.2,maxD:80,polar:.49,
 note:'Model poglądowy domu z Kafarnaum z I w. na podstawie wykopalisk (m.in. zabudowy przy tzw. domu Piotra). Proporcje i umeblowanie są uproszczone; postacie są celowo schematyczne.',
 ctl:`<button class="main" id="play" type="button">▶ Odtwórz scenę</button><button id="front" type="button" aria-pressed="true">Ściana frontowa</button><button id="tags" type="button" aria-pressed="true">Numery</button><button id="home" type="button">Widok ogólny</button><label class="rng">Przebieg <input id="tl" type="range" min="0" max="1" step="0.001" value="0"></label>`,
 intro:['Dom z Kafarnaum','Typowy galilejski dom z czasów Jezusa: izba z bazaltu, wspólny dziedziniec i płaski dach, na który wchodziło się po schodach. Odtwórz scenę z Ewangelii Marka albo przesuwaj suwak, a potem klikaj numery, by poznać szczegóły.'],
 bind(){const pl=$('#play');pl.onclick=()=>{if(playing){playing=false;pl.textContent='▶ Odtwórz scenę';return}if(T>=1)T=0;playing=true;pl.textContent='❚❚ Pauza';setFront(false);fly([6,7.8,9.5],[0,2.2,0])};
  $('#tl').oninput=e=>{playing=false;pl.textContent='▶ Odtwórz scenę';T=+e.target.value;setT(T)};
  $('#front').onclick=()=>setFront(!frontOn);setFront(frontOn);setT(T)},
 tick(dt){if(playing){T=Math.min(1,T+dt/16);setT(T);if(T>=1){playing=false;$('#play').textContent='↺ Jeszcze raz'}}},
 onPick(k){if(k==='room'||k==='hole')setFront(false)},
 leave(){$('#phase').textContent=''}};
function setFront(on){frontOn=on;front.forEach(o=>o.visible=on);const b=$('#front');if(b)b.setAttribute('aria-pressed',on)}
}

/* ================= ARCYKAPŁAN ================= */
function buildHP(){
const S=new THREE.Scene();S.background=new THREE.Color(0x232838);
const linenT=canv(128,128,(g,w,h)=>{g.fillStyle='#f3efe4';g.fillRect(0,0,w,h);g.fillStyle='#e2dccb';for(let y=0;y<h;y+=8)for(let x=(y/8%2)*8;x<w;x+=16)g.fillRect(x,y,8,8)});
const weave=cols=>canv(128,128,(g,w,h)=>{const n=cols.length;for(let i=0;i<n*4;i++){g.fillStyle=cols[i%n];g.fillRect(0,i*h/(n*4),w,h/(n*4)+1)}g.globalAlpha=.25;g.fillStyle='#000';for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h)});
const ephT=weave(['#d9a83a','#1f3f8f','#d9a83a','#5a2a6e','#d9a83a','#a3202a','#efe7d4']),sashT=weave(['#1f3f8f','#efe7d4','#5a2a6e','#efe7d4','#a3202a','#efe7d4']);
const tz=canv(512,64,(g,w,h)=>{g.fillStyle='#d9a83a';g.fillRect(0,0,w,h);g.fillStyle='#4a3206';g.font='bold 40px "Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('קדש ליהוה',w/2,h/2+2)});
const linen=M(0xffffff,{map:rep(linenT,6,6),side:THREE.DoubleSide}),linenP=M(0xf3efe4,{side:THREE.DoubleSide}),blue=M(0x1f3f8f,{side:THREE.DoubleSide,roughness:.8});
const gold=M(0xe0ad3c,{metalness:.6,roughness:.3,emissive:0x2a1c04}),skin=M(0xb98462,{roughness:.7}),man=M(0x9b958b);
const sashM=M(0xffffff,{map:rep(sashT,8,1),side:THREE.DoubleSide});
const L=pts=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),48);
const G={};const add=(stage,o,key)=>{o.traverse(c=>{if(c.isMesh){c.userData.key=key;c.castShadow=c.receiveShadow=true}});o.userData.stage=stage;S.add(o);(G[key]=G[key]||[]).push(o);return o};
const grp=()=>new THREE.Group();
// mannequin & body
{const g=grp();for(const x of [-.09,.09]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.07,.06,.82,12),man);l.position.set(x,.47,0);g.add(l)}
 g.add(new THREE.Mesh(L([[.15,.8],[.17,1.0],[.19,1.3],[.15,1.44],[.06,1.48],[0,1.48]]),man));add(0,g,'base')}
{const g=grp();const n=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.12,12),skin);n.position.y=1.52;g.add(n);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.105,24,16),skin);h.position.y=1.65;h.scale.y=1.12;g.add(h);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.11,20,12,0,Math.PI*2,0,Math.PI*.62),M(0x2c2219));hair.position.set(0,1.655,-.012);hair.rotation.x=-.35;g.add(hair);
 const beard=new THREE.Mesh(new THREE.ConeGeometry(.085,.24,16),M(0x4a3e34));beard.rotation.x=Math.PI;beard.position.set(0,1.5,.045);g.add(beard);
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.016,.05,8),skin);nose.rotation.x=Math.PI/2;nose.position.set(0,1.655,.11);g.add(nose);
 for(const x of [-.035,.035]){const e=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),M(0x16110c));e.position.set(x,1.68,.097);g.add(e)}
 for(const x of [-.09,.09]){const f=new THREE.Mesh(new THREE.BoxGeometry(.08,.05,.2),skin);f.position.set(x,.025,.04);g.add(f)}
 for(const s of [-1,1]){const hd=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),skin);hd.position.set(s*.3,.92,.11);hd.scale.y=1.3;g.add(hd)}
 add(0,g,'body')}
// arms (sleeve material changes with stage)
const arms=[];for(const s of [-1,1])arms.push(rod([s*.19,1.4,0],[s*.29,.97,.1],.052,man,'tunic',S));
// 1 breeches
add(1,new THREE.Mesh(new THREE.CylinderGeometry(.185,.19,.42,32,1,true),linenP).translateY(.82),'pants');
// 2 tunic
add(2,new THREE.Mesh(L([[.27,.06],[.25,.4],[.21,.9],[.2,1.15],[.21,1.35],[.16,1.44],[.07,1.49],[.05,1.49]]),linen),'tunic');
// 3 sash
{const g=grp();g.add(new THREE.Mesh(new THREE.CylinderGeometry(.212,.212,.09,40,1,true),sashM).translateY(1.02));
 const e=new THREE.Mesh(new THREE.BoxGeometry(.05,.62,.008),sashM);e.position.set(.07,.68,.235);e.rotation.x=-.08;g.add(e);
 const e2=e.clone();e2.position.x=.13;g.add(e2);G.sashEnds=[e,e2];add(3,g,'sash')}
// 4 robe (me'il) with bells & pomegranates
{const g=grp();g.add(new THREE.Mesh(L([[.288,.3],[.262,.6],[.226,.95],[.216,1.15],[.226,1.35],[.168,1.455],[.075,1.505],[.06,1.505]]),blue));
 const nk=new THREE.Mesh(new THREE.TorusGeometry(.066,.009,8,32),blue);nk.rotation.x=Math.PI/2;nk.position.y=1.505;g.add(nk);
 const pc=[0x1f3f8f,0x5a2a6e,0xa3202a].map(c=>M(c,{roughness:.6}));
 for(let i=0;i<48;i++){const a=i/48*Math.PI*2;let o;if(i%2){o=new THREE.Mesh(new THREE.SphereGeometry(.021,10,8),pc[(i>>1)%3]);o.position.set(Math.sin(a)*.294,.285,Math.cos(a)*.294)}else{o=new THREE.Mesh(new THREE.ConeGeometry(.017,.036,10),gold);o.position.set(Math.sin(a)*.294,.29,Math.cos(a)*.294)}g.add(o)}
 add(4,g,'robe')}
// 5 ephod
{const g=grp();const em=M(0xffffff,{map:rep(ephT,10,2),side:THREE.DoubleSide,metalness:.2,roughness:.6});
 const sk=new THREE.Mesh(new THREE.CylinderGeometry(.247,.268,.46,48,1,true,.55,Math.PI*2-1.1),em);sk.position.y=.81;g.add(sk);
 g.add(new THREE.Mesh(new THREE.CylinderGeometry(.236,.236,.075,48,1,true),em).translateY(1.04));
 for(const s of [-1,1]){
  const f=new THREE.Mesh(new THREE.BoxGeometry(.065,.4,.012),em);f.position.set(s*.11,1.25,.205);f.rotation.x=-.12;g.add(f);
  const b=f.clone();b.position.z=-.205;b.rotation.x=.12;g.add(b);
  const t=new THREE.Mesh(new THREE.BoxGeometry(.075,.014,.42),em);t.position.set(s*.13,1.465,0);g.add(t);
  const on=new THREE.Mesh(new THREE.SphereGeometry(.03,16,10),M(0x1d1b1f,{roughness:.2}));on.scale.set(1,.5,1.3);on.position.set(s*.13,1.475,.06);g.add(on);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.036,.007,8,24),gold);ring.rotation.x=Math.PI/2;ring.scale.set(1,1.3,1);ring.position.set(s*.13,1.475,.06);g.add(ring)}
 add(5,g,'ephod')}
// 6 breastplate
const STONES=[['karneol','Ruben',0xb22a1e],['topaz','Symeon',0xd8b43a],['szmaragd','Lewi',0x1d8a4e],['rubin','Juda',0xa3122c],['szafir','Dan',0x1f47a8],['diament','Neftali',0xe8eef2],['hiacynt','Gad',0xd1652a],['agat','Aszer',0x8a7f74],['ametyst','Issachar',0x7a3aa0],['tarszisz (chryzolit?)','Zabulon',0x9cbf3a],['onyks','Józef',0x2a2a2e],['jaspis','Beniamin',0x3e7a52]];
{const g=grp();const bp=new THREE.Mesh(new THREE.BoxGeometry(.24,.26,.025),gold);bp.position.set(0,1.235,.232);g.add(bp);
 STONES.forEach((s,i)=>{const r=Math.floor(i/3),c=i%3;const st=new THREE.Mesh(new THREE.BoxGeometry(.05,.044,.02),M(s[2],{roughness:.15,metalness:.1,emissive:s[2],emissiveIntensity:.12}));st.position.set(-.068+c*.068,1.335-r*.064,.249);st.userData.stone=i;g.add(st)});
 add(6,g,'chosen');
 for(const s of [-1,1]){add(6,rod([s*.11,1.36,.24],[s*.13,1.465,.085],.0045,gold,'chosen'),'chosen');add(6,rod([s*.11,1.11,.24],[s*.12,1.04,.24],.004,blue,'chosen'),'chosen')}}
// 7 turban
{const g=grp();for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.1+i*.004,.034,12,36),linenP);t.rotation.x=Math.PI/2;t.position.y=1.72+i*.045;g.add(t)}
 const d=new THREE.Mesh(new THREE.SphereGeometry(.12,24,12,0,Math.PI*2,0,Math.PI/2),linenP);d.position.y=1.85;d.scale.y=.55;g.add(d);add(7,g,'turban')}
// 8 tzitz
{const g=grp();const p=new THREE.Mesh(new THREE.CylinderGeometry(.141,.141,.04,32,1,true,-.62,1.24),M(0xffffff,{map:tz,metalness:.5,roughness:.35,side:THREE.DoubleSide}));p.position.y=1.73;g.add(p);
 const c=new THREE.Mesh(new THREE.TorusGeometry(.139,.004,6,48),blue);c.rotation.x=Math.PI/2;c.position.y=1.755;g.add(c);add(8,g,'tzitz')}
// pedestal & floor
{const p=mesh(new THREE.CylinderGeometry(.55,.6,.08,48),M(0x6b4a2b,{roughness:.6}),null,S);p.position.y=-.04;
 const f=mesh(new THREE.CircleGeometry(6,48),M(0x2d3245,{roughness:1}),null,S);f.rotation.x=-Math.PI/2;f.position.y=-.08}
S.add(new THREE.HemisphereLight(0xfff4e0,0x303548,.55));
const key=new THREE.DirectionalLight(0xfff0dc,1.6);key.position.set(2,4,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:2.5,bottom:-.5});key.shadow.normalBias=.01;S.add(key);
const rim=new THREE.DirectionalLight(0x9fb7ff,.8);rim.position.set(-3,2.5,-3);S.add(rim);
const fill=new THREE.DirectionalLight(0xffe2c0,.35);fill.position.set(-2,1,3);S.add(fill);

let stage=8,yk=false;
const NAMES=['manekin','lniane spodnie','tunika','pas','płaszcz meil','efod','pektorał','zawój','złota blaszka'];
function apply(){const full=!yk;S.children.forEach(o=>{if(o.userData.stage===undefined)return;const st=o.userData.stage,k=o.children[0]?.userData.key||o.userData.key;
  let vis=st<=stage;if(yk&&['robe','ephod','chosen','tzitz'].includes(k))vis=false;o.visible=vis});
 G.base[0].visible=stage<2;
 arms.forEach(a=>a.material=stage>=2?linenP:man);
 sashM.map=yk?null:sashM.userData.map||(sashM.userData.map=sashM.map);sashM.color.set(0xffffff);if(yk){sashM.map=null;sashM.color.set(0xf3efe4)}else sashM.map=sashM.userData.map;sashM.needsUpdate=true;
 G.sashEnds.forEach(e=>e.visible=yk||stage<4);
 const o=$('#stv');if(o)o.textContent=`Etap ${stage}: ${NAMES[stage]}${yk?' · strój na Jom Kipur':''}`;const r=$('#st');if(r)r.value=stage}
const HS=[
{k:'pants',n:'Lniane spodnie (michnasajim)',st:1,p:[.2,.72,.14],c:[.9,.9,1.5],t:[0,.8,0],f:'Wj 28,42–43',d:'Krótkie lniane spodnie od bioder do ud, zakładane najpierw. Miały zakrywać ciało kapłana, gdy wstępował do ołtarza.'},
{k:'tunic',n:'Tunika (ketonet)',st:2,p:[-.24,.35,.16],c:[.7,.7,1.6],t:[0,.6,0],f:'Wj 28,39 · tkana w kratkę',d:'Długa, sięgająca stóp tunika z białego lnu z długimi rękawami, tkana w drobny wzór szachownicy. Nosili ją wszyscy kapłani.'},
{k:'sash',n:'Pas (awnet)',st:3,p:[-.17,1.02,.15],c:[.6,1.2,1.1],t:[0,1,0],f:'Wj 39,29',d:'Długi pas haftowany błękitną, purpurową i karmazynową wełną na lnie, wielokrotnie owijany wokół ciała. W stroju na Jom Kipur był cały lniany i biały.'},
{k:'robe',n:'Płaszcz (meil)',st:4,p:[.27,.3,.12],c:[.9,.55,1.3],t:[0,.45,0],f:'Wj 28,31–35 · granaty i złote dzwoneczki',d:'Bezrękawny płaszcz utkany w całości z błękitnej wełny (tchelet), z otworem na głowę obrębionym tak, by się nie rozdarł. Na dolnym brzegu na przemian wisiały granaty z kolorowej wełny i złote dzwoneczki, aby było słychać arcykapłana, gdy wchodził do Miejsca Świętego i z niego wychodził.'},
{k:'ephod',n:'Efod',st:5,p:[-.24,.8,-.08],c:[-1.2,1.2,-1.1],t:[0,1,0],f:'Wj 28,6–14',d:'Szata utkana ze złotych nici, błękitu, purpury, karmazynu i bisioru, z pasem i naramiennikami. Na ramionach dwa kamienie onyksu w złotych oprawach nosiły wyryte imiona synów Izraela, po sześć na każdym.'},
{k:'chosen',n:'Pektorał (choszen)',st:6,p:[.16,1.3,.26],c:[.35,1.4,.75],t:[0,1.24,.2],f:'Wj 28,15–30 · 12 kamieni, 4 rzędy',d:'Kwadratowa, podwójnie złożona tkanina o boku piędzi, przymocowana złotymi łańcuszkami do naramienników i błękitnymi sznurami do pasa efodu. Dwanaście kamieni nosiło imiona pokoleń Izraela; w środku przechowywano Urim i Tummim. Kliknij kamień, by zobaczyć jego nazwę.'},
{k:'turban',n:'Zawój (micnefet)',st:7,p:[-.12,1.88,0],c:[.6,2,1],t:[0,1.75,0],f:'Wj 28,39',d:'Wysoki zawój z białego lnu owijany wokół głowy. Zwykli kapłani nosili prostsze nakrycie głowy (migba‘at).'},
{k:'tzitz',n:'Złota blaszka (cic)',st:8,p:[.07,1.75,.15],c:[.15,1.78,.55],t:[0,1.73,.1],f:'Wj 28,36–38 · „Święty dla JHWH”',d:'Blaszka ze szczerego złota z wyrytym napisem „Święty dla JHWH”, przywiązana błękitnym sznurem z przodu zawoju, na czole arcykapłana.'},
{k:'yk',n:'Strój na Dzień Pojednania',st:8,p:[-.3,1.5,-.05],c:[1.2,1.3,2],t:[0,.95,0],f:'Kpł 16,4',d:'W Jom Kipur, wchodząc do Świętego Świętych, arcykapłan zdejmował złote szaty i zakładał cztery proste szaty z białego lnu: spodnie, tunikę, pas i zawój. Włącz przycisk „Jom Kipur”, by zobaczyć ten strój.'}
];
return {S,HS,home:{c:[1.4,1.45,2.6],t:[0,.95,0]},near:.02,minD:.25,maxD:8,polar:.58,
 note:'Rekonstrukcja według opisu z Księgi Wyjścia 28 i 39, Józefa Flawiusza i tradycji rabinicznej. Nazwy kamieni pektorału podano jak w Biblii Tysiąclecia; ich identyfikacja jest niepewna. Kolejność pokoleń przyjęto według jednej z tradycji (porządek narodzin).',
 ctl:`<button id="yk" type="button" aria-pressed="false">Jom Kipur</button><button id="spin" type="button" aria-pressed="false">Obracaj</button><button id="tags" type="button" aria-pressed="true">Numery</button><button id="home" type="button">Widok ogólny</button><label class="rng">Ubieranie <input id="st" type="range" min="0" max="8" step="1" value="8"><output id="stv"></output></label>`,
 intro:['Arcykapłan','Szaty arcykapłana opisane w Księdze Wyjścia. Przesuwaj suwak „Ubieranie”, by zakładać je w kolejności z Kpł 8,7–9, a potem klikaj szaty i kamienie pektorału.'],
 bind(){$('#st').oninput=e=>{stage=+e.target.value;apply()};
  $('#yk').onclick=e=>{yk=!yk;e.currentTarget.setAttribute('aria-pressed',yk);if(yk)stage=Math.max(stage,7);apply()};
  $('#spin').onclick=e=>{OC.autoRotate=!OC.autoRotate;e.currentTarget.setAttribute('aria-pressed',OC.autoRotate)};apply()},
 tick(){},
 onPick(k,hit){const h=this.HS.find(x=>x.k===k);if(k==='yk'){yk=true;stage=8;$('#yk').setAttribute('aria-pressed',true)}else if(h){if(yk&&['robe','ephod','chosen','tzitz'].includes(k)){yk=false;$('#yk').setAttribute('aria-pressed',false)}if(stage<h.st)stage=h.st}apply();
  const si=hit&&hit.object.userData.stone;if(si!==undefined&&si!==null){showStone(si);return true}},
 leave(){OC.autoRotate=false}};
function showStone(i){const s=STONES[i];const info=$('#info');info.innerHTML='';const h=document.createElement('h2');h.textContent=`Kamień: ${s[0]}`;const f=document.createElement('div');f.className='fact';f.textContent=`Rząd ${Math.floor(i/3)+1}, miejsce ${i%3+1} · pokolenie: ${s[1]}`;const p=document.createElement('p');p.textContent='Każdy z 12 kamieni pektorału nosił wyryte imię jednego z pokoleń Izraela (Wj 28,21). Hebrajskie nazwy kamieni tłumaczy się różnie, więc ich rzeczywisty kolor i rodzaj są tylko przypuszczeniem.';info.append(h,f,p,stoneGrid())}
function stoneGrid(){const d=document.createElement('div');d.className='stones';STONES.forEach((s,i)=>{const b=document.createElement('button');b.type='button';const sw=document.createElement('i');sw.style.background='#'+s[2].toString(16).padStart(6,'0');const t=document.createElement('span');t.textContent=`${s[0]} — ${s[1]}`;b.append(sw,t);b.onclick=()=>showStone(i);d.append(b)});return d}
HPstoneGrid=stoneGrid;
}
let HPstoneGrid=null;

/* ================= shared UI ================= */
const WHICH=document.body.dataset.scene==='arcykaplan'?'arcykaplan':'dom';
const SC={};SC[WHICH]=WHICH==='dom'?buildDom():buildHP();
let cur=null,flight=null;
const pins=$('#pins');let pinEls=[];const pv=new THREE.Vector3();
function fly(p,t){flight={p0:C.position.clone(),t0:OC.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),s:performance.now()}}
function intro(){const [a,b]=cur.intro;const info=$('#info');info.innerHTML='';const h=document.createElement('h2');h.textContent=a;const p=document.createElement('p');p.textContent=b;info.append(h,p)}
function show(name){if(!SC[name])name='dom';if(cur&&cur.leave)cur.leave();cur=SC[name];flight=null;
 
 C.near=cur.near;C.updateProjectionMatrix();OC.minDistance=cur.minD;OC.maxDistance=cur.maxD;OC.maxPolarAngle=Math.PI*cur.polar;
 C.position.set(...cur.home.c);OC.target.set(...cur.home.t);OC.update();
 $('#ctl').innerHTML=cur.ctl;$('#note').textContent=cur.note;
 $('#list').innerHTML=cur.HS.map((h,i)=>`<li><button type="button" data-k="${h.k}"><b>${i+1}</b>${h.n}</button></li>`).join('');
 pins.innerHTML=cur.HS.map((h,i)=>`<button class="pin" type="button" data-k="${h.k}" aria-label="${h.n}">${i+1}</button>`).join('');pinEls=[...pins.children];
 view.classList.remove('hidepins');intro();cur.bind();
 $('#home').onclick=()=>fly(cur.home.c,cur.home.t);
 $('#tags').onclick=e=>{const on=view.classList.toggle('hidepins');e.currentTarget.setAttribute('aria-pressed',!on)}}
function pick(k,hit){const h=cur.HS.find(x=>x.k===k);if(!h)return;
 document.querySelectorAll('#list [data-k],#pins [data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 if(cur.onPick&&cur.onPick(k,hit))return;
 const info=$('#info');info.innerHTML='';const h2=document.createElement('h2');h2.textContent=h.n;const f=document.createElement('div');f.className='fact';f.textContent=h.f;const p=document.createElement('p');p.textContent=h.d;info.append(h2,f,p);
 if(k==='chosen'&&HPstoneGrid)info.append(HPstoneGrid());
 if(!hit)fly(h.c,h.t)}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){pick(b.dataset.k);if(innerWidth<=860)view.scrollIntoView({behavior:'smooth'})}});
pins.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)pick(b.dataset.k)});
function updPins(){const w=view.clientWidth,h=view.clientHeight;cur.HS.forEach((s,i)=>{const el=pinEls[i];if(!el)return;pv.set(...s.p).project(C);if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){el.style.visibility='hidden';return}el.style.visibility='';el.style.transform=`translate(${(pv.x+1)/2*w}px,${(1-pv.y)/2*h}px)`})}

const ray=new THREE.Raycaster(),m2=new THREE.Vector2();let pd=null;
R.domElement.addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY];flight=null});
R.domElement.addEventListener('pointerup',e=>{if(!pd)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];pd=null;if(dx*dx+dy*dy>30)return;
 const r=R.domElement.getBoundingClientRect();m2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(m2,C);
 for(const hit of ray.intersectObjects(cur.S.children,true)){let vis=true;for(let q=hit.object;q;q=q.parent)if(!q.visible)vis=false;if(!vis)continue;const k=hit.object.userData.key;if(k&&k!=='base'&&k!=='body')pick(k,hit);break}});

const ro=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(view);
show(WHICH);
$('#load').remove();
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;
 if(flight){const k=Math.min(1,(now-flight.s)/1300),e=k<.5?4*k*k*k:1-((2-2*k)**3)/2;C.position.lerpVectors(flight.p0,flight.p1,e);OC.target.lerpVectors(flight.t0,flight.t1,e);if(k>=1)flight=null}
 cur.tick(dt);OC.update();R.render(cur.S,C);updPins()}
requestAnimationFrame(loop);
}
}
