{
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const KX=94.23,KZ=110.9,LON0=35.35,LAT0=32.175;               // 1 jednostka = 1 km
const X=lo=>(lo-LON0)*KX, Z=la=>(LAT0-la)*KZ, LO=x=>x/KX+LON0, LA=z=>LAT0-z/KZ;
const fmtH=m=>{m=Math.round(m);return m<0?`${-m} m p.p.m.`:`${m.toLocaleString('pl')} m n.p.m.`};
const km=d=>d<10?d.toFixed(1).replace('.',','):String(Math.round(d));
const fail=t=>{$('lt').textContent=t;$('lp').hidden=true};

async function load(){
  const r=await fetch('teren.json'); if(!r.ok) throw 0;
  const rd=r.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;$('lp').value=Math.min(90,n/12100)}
  return JSON.parse(await new Blob(parts).text());
}
load().then(d=>{$('lt').textContent='Układam góry i wody…';$('lp').value=94;setTimeout(()=>{try{start(d)}catch(e){console.error(e);fail('Ta przeglądarka nie potrafi wyświetlić modelu 3D (WebGL). Spróbuj w aktualnym Chrome, Edge, Firefoksie lub Safari.')}},30)})
 .catch(()=>fail('Nie udało się wczytać terenu. Odśwież stronę.'));

function start(T){
const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)), i16=s=>new Int16Array(b(s).buffer);
const NX=T.nx,NY=T.ny,H=Float32Array.from(i16(T.dem),v=>v/1000),M=b(T.mask),N=NX*NY;
const x0=X(T.w),z0=Z(T.n),dx=T.s*KX,dz=T.s*KZ,x1=x0+dx*(NX-1),z1=z0+dz*(NY-1);
const LEVEL=[null,0,-.395,-.21,.069];
/* ---------- dane pochodne ---------- */
const rain=new Float32Array(N),grad=new Float32Array(N*2),ao=new Float32Array(N);
for(let j=0;j<NY;j++){let m=0;for(let i=0;i<NX;i++){const k=j*NX+i,h=H[k]*1000,la=T.n-j*T.s,lo=T.w+i*T.s;
  m=Math.max(h,m-12);
  rain[k]=150+650*clamp((la-31)/2.3,0,1)+Math.max(0,h)*.25-(m-h)*.55-Math.max(0,lo-35.9)*650}}
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,a=Math.max(i-1,0),c=Math.min(i+1,NX-1),e=Math.max(j-1,0),f=Math.min(j+1,NY-1);
  grad[2*k]=(H[j*NX+c]-H[j*NX+a])/((c-a)*dx);grad[2*k+1]=(H[f*NX+i]-H[e*NX+i])/((f-e)*dz);
  let s=0,q=0;for(let v=-4;v<=4;v+=2)for(let u=-4;u<=4;u+=2){s+=H[clamp(j+v,0,NY-1)*NX+clamp(i+u,0,NX-1)];q++}
  ao[k]=clamp((H[k]-s/q)*6,-1,1)}
/* rozmycie w obu osiach, żeby strefy klimatu przechodziły łagodnie */
for(let n=0;n<3;n++)for(const[ax,len,st]of[[1,NX,NY],[NX,NY,NX]]){const o=ax==1?NX:1,w=ax==1?3:8,t=new Float32Array(len);for(let q=0;q<st;q++){for(let i=0;i<len;i++)t[i]=rain[q*o+i*ax];let s=0;for(let i=-w;i<=w;i++)s+=t[clamp(i,0,len-1)];for(let i=0;i<len;i++){rain[q*o+i*ax]=s/(2*w+1);s+=t[Math.min(i+w+1,len-1)]-t[Math.max(i-w,0)]}}}
const samp=(A,x,z)=>{const u=clamp((x-x0)/dx,0,NX-1.001),v=clamp((z-z0)/dz,0,NY-1.001),i=u|0,j=v|0,fx=u-i,fz=v-j,k=j*NX+i;
  return fx+fz<1?A[k]+(A[k+1]-A[k])*fx+(A[k+NX]-A[k])*fz:A[k+NX+1]+(A[k+NX]-A[k+NX+1])*(1-fx)+(A[k+1]-A[k+NX+1])*(1-fz)};
/* Jerozolima: siatka 50 m wtopiona w siatkę 500 m */
const CN=56,CM=52,CS=.05,JX=X(35.2354),JZ=Z(31.778),cx0=JX-1.25,cz0=JZ-1.05,cx1=cx0+CS*(CN-1),cz1=cz0+CS*(CM-1);
const CH=Float32Array.from(i16(T.city),v=>v/1000);
for(let j=0;j<CM;j++)for(let i=0;i<CN;i++){const e=Math.min(i,j,CN-1-i,CM-1-j),w=ss(0,7,e);CH[j*CN+i]=mix(samp(H,cx0+i*CS,cz0+j*CS),CH[j*CN+i],w);const mx=-1250+i*50,mz=-1050+j*50;if(mx>-190&&mx<230&&mz>-280&&mz<280)CH[j*CN+i]=Math.min(CH[j*CN+i],.732)}
const height=(x,z)=>{if(x>cx0&&x<cx1&&z>cz0&&z<cz1){const u=(x-cx0)/CS,v=(z-cz0)/CS,i=Math.min(u|0,CN-2),j=Math.min(v|0,CM-2),fx=u-i,fz=v-j,k=j*CN+i;
   return fx+fz<1?CH[k]+(CH[k+1]-CH[k])*fx+(CH[k+CN]-CH[k])*fz:CH[k+CN+1]+(CH[k+CN]-CH[k+CN+1])*(1-fx)+(CH[k+1]-CH[k+CN+1])*(1-fz)}
  return samp(H,x,z)};
const nearK=(x,z)=>clamp(Math.round((z-z0)/dz),0,NY-1)*NX+clamp(Math.round((x-x0)/dx),0,NX-1);
const waterAt=(x,z)=>{const m=M[nearK(x,z)];if(m>=1&&m<=4&&height(x,z)<LEVEL[m])return m;return 0};
const surface=(x,z)=>{const m=waterAt(x,z);return m?LEVEL[m]:height(x,z)};

/* ---------- rzeki i szlaki jako pole odległości ---------- */
const FW=922,FH=1262,field=new Uint8Array(FW*FH*4).fill(255),RAD=1.6,fxs=(x1-x0)/FW,fzs=(z1-z0)/FH;
function stroke(line,ch,off){for(let n=1;n<line.length;n++){const ax=X(line[n-1][0]),az=Z(line[n-1][1]),bx=X(line[n][0]),bz=Z(line[n][1]),ux=bx-ax,uz=bz-az,L=ux*ux+uz*uz||1e-9;
  const i0=Math.max(0,((Math.min(ax,bx)-RAD-x0)/fxs)|0),i1=Math.min(FW-1,((Math.max(ax,bx)+RAD-x0)/fxs)|0),j0=Math.max(0,((Math.min(az,bz)-RAD-z0)/fzs)|0),j1=Math.min(FH-1,((Math.max(az,bz)+RAD-z0)/fzs)|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+(i+.5)*fxs,pz=z0+(j+.5)*fzs,t=clamp(((px-ax)*ux+(pz-az)*uz)/L,0,1),d=Math.hypot(px-ax-ux*t,pz-az-uz*t)+off,v=d/RAD*255,k=(j*FW+i)*4+ch;if(v<field[k])field[k]=v}}}
for(const r of T.rivers)stroke(r.p,0,(2.4-r.w)*.03);
const fieldT=new THREE.DataTexture(field,FW,FH);fieldT.magFilter=fieldT.minFilter=THREE.LinearFilter;fieldT.needsUpdate=true;
/* drugie, dokładne pole wokół punktu, na który patrzymy: ostre rzeki i szlaki z bliska */
const LW=768,loc=new Uint8Array(LW*LW*4).fill(255),locT=new THREE.DataTexture(loc,LW,LW);locT.magFilter=locT.minFilter=THREE.LinearFilter;
let lw={x:1e9,z:0,s:0},routeLine=null;
function localField(cx,cz,want){let s=10;while(s<want&&s<160)s*=2;if(s==lw.s&&Math.hypot(cx-lw.x,cz-lw.z)<s*.13)return;lw={x:cx,z:cz,s};loc.fill(255);const rad=s*.035,ox=cx-s/2,oz=cz-s/2,px=s/LW;
 const go=(line,ch,off)=>{for(let n=1;n<line.length;n++){const ax=X(line[n-1][0]),az=Z(line[n-1][1]),bx=X(line[n][0]),bz=Z(line[n][1]),ux=bx-ax,uz=bz-az,Q=ux*ux+uz*uz||1e-9;
  const i0=Math.max(0,((Math.min(ax,bx)-rad-ox)/px)|0),i1=Math.min(LW-1,((Math.max(ax,bx)+rad-ox)/px)|0),j0=Math.max(0,((Math.min(az,bz)-rad-oz)/px)|0),j1=Math.min(LW-1,((Math.max(az,bz)+rad-oz)/px)|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const qx=ox+(i+.5)*px-ax,qz=oz+(j+.5)*px-az,t=clamp((qx*ux+qz*uz)/Q,0,1),v=(Math.hypot(qx-ux*t,qz-uz*t)+off)/rad*255,k=(j*LW+i)*4+ch;if(v<loc[k])loc[k]=v}}};
 for(const r of T.rivers)go(r.p,0,(2.4-r.w)*.008);if(routeLine)go(routeLine,1,0);locT.needsUpdate=true;U.uL.value.set(ox,oz,s,rad)}
/* regiony */
const RCOL={antipas:'#d8453b',philip:'#e2a12c',prefect:'#8b3fa8',decapolis:'#2f7fd0',nabataea:'#c8703a',syria:'#2d9a83'};
const rc=document.createElement('canvas');rc.width=691;rc.height=946;{const g=rc.getContext('2d');for(const r of T.regions){g.beginPath();r.p.forEach(([a,c],n)=>g[n?'lineTo':'moveTo']((a-T.w)/(T.s*(NX-1))*691,(T.n-c)/(T.s*(NY-1))*946));g.closePath();g.fillStyle=RCOL[r.ruler];g.fill()}}
const regT=new THREE.CanvasTexture(rc);regT.flipY=false;regT.minFilter=THREE.LinearFilter;regT.generateMipmaps=false;

/* ---------- scena ---------- */
const cv=$('gl'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.0008,1500);
const SUN=new THREE.Vector3(-.62,.62,-.38).normalize(),DAY=new THREE.Vector3(.52,.60,.52).normalize();   // na mapie światło z północnego zachodu, w terenie słońce poranne
const U={uEx:{value:2},uSurf:{value:0},uCont:{value:0},uReg:{value:0},uRoute:{value:0},uT:{value:0},uFog:{value:2600},uSun:{value:SUN},uF:{value:fieldT},uN:{value:locT},uL:{value:new THREE.Vector4(0,0,1,1)},uR:{value:regT},
 uB:{value:new THREE.Vector4(x0,z0,x1-x0,z1-z0)},uC:{value:new THREE.Vector4(cx0+.04,cz0+.04,cx1-.04,cz1-.04)}};
const COMMON=`
#include <common>
uniform float uFog,uT,uEx;uniform vec3 uSun;
const vec3 HAZE=vec3(.80,.87,.89);
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 fog(vec3 c,float d){return mix(c,HAZE,1.-exp(-pow(d/uFog,1.4)));}
vec3 lit(vec3 c,vec3 n,float s){float l=max(dot(n,uSun),0.);return c*(vec3(.52,.55,.62)*(.80+.20*n.y)+vec3(1.0,.91,.74)*l*s);}
`;
const RAMP=[[-430,'#3b2a78'],[-300,'#5a55b0'],[-150,'#5f95c4'],[-1,'#a9d3cf'],[0,'#3f8f52'],[200,'#93b85c'],[450,'#e8dc86'],[750,'#dca552'],[1100,'#b46a36'],[1700,'#80432f'],[2300,'#b9a49d'],[2800,'#ffffff']];
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
const rampGL=`vec3 ramp(float h){vec3 c=vec3(${hex(RAMP[0][1])});${RAMP.slice(1).map((r,i)=>`c=mix(c,vec3(${hex(r[1])}),clamp((h-(${RAMP[i][0]}.))/${r[0]-RAMP[i][0]}.,0.,1.));`).join('')}return c;}`;
const VS=`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uEx;attribute vec2 grad;attribute vec4 info;varying vec3 w;varying vec2 g;varying vec4 q;
void main(){w=position;g=grad;q=info;vec4 mvPosition=viewMatrix*vec4(position.x,position.y*uEx,position.z,1.);gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
}`;
const terMat=patch=>new THREE.ShaderMaterial({uniforms:U,defines:patch?{PATCH:1}:{},vertexShader:VS,fragmentShader:`${COMMON}${rampGL}
#include <logdepthbuf_pars_fragment>
uniform float uSurf,uCont,uReg,uRoute;uniform sampler2D uF,uR,uN;uniform vec4 uB,uC,uL;varying vec3 w;varying vec2 g;varying vec4 q;
void main(){
 #ifndef PATCH
 if(w.x>uC.x&&w.x<uC.z&&w.z>uC.y&&w.z<uC.w)discard;
 #endif
 #include <logdepthbuf_fragment>
 float d=distance(cameraPosition,vec3(w.x,w.y*uEx,w.z)),h=w.y*1000.;vec2 uv=(w.xz-uB.xy)/uB.zw;vec4 f=texture2D(uF,uv);
 float far=exp(-d*.012),n1=vn(w.xz*.22)*.6+vn(w.xz*.9)*.4,n2=mix(vn(w.xz*.7),vn(w.xz*5.)*.6+vn(w.xz*13.)*.4,far),near=exp(-d*.45),vnear=exp(-d*9.);
 float n3=mix(.5,vn(w.xz*70.),near),n4=mix(.5,vn(mod(w.xz,1.)*620.)*.45+mix(.5,vn(mod(w.xz,1.)*4300.),exp(-d*45.))*.55,vnear);
 float slope=length(g),riv=f.r*${RAD},rv=riv,rt=f.g*${RAD};vec2 lu=(w.xz-uL.xy)/uL.z;if(lu.x>.01&&lu.x<.99&&lu.y>.01&&lu.y<.99){vec4 l=texture2D(uN,lu);rv=l.r*uL.w;rt=l.g*uL.w;}
 vec3 c;
 if(uSurf<.5){
  float r=q.x+(n1-.5)*130.+(n2-.5)*150.;
  c=mix(vec3(.80,.655,.47),vec3(.735,.64,.40),smoothstep(130.,290.,r));
  c=mix(c,vec3(.55,.565,.30),smoothstep(270.,450.,r));
  c=mix(c,vec3(.36,.455,.215),smoothstep(430.,680.,r));
  c=mix(c,vec3(.25,.345,.17),smoothstep(620.,880.,r+slope*350.)*.8);
  c=mix(c,vec3(.77,.70,.44),smoothstep(.62,.72,n2)*smoothstep(280.,420.,r)*(1.-smoothstep(.05,.13,slope))*.5*exp(-d*.02));
  c=mix(c,vec3(.36,.33,.27),q.z*smoothstep(.15,.75,n1+q.z*.35)*(.45+.25*n2));
  c=mix(c,vec3(.87,.80,.68),smoothstep(-230.,-370.,h)*.65);
  c=mix(c,vec3(.72,.65,.54),smoothstep(.16,.5,slope+n2*.12)*.6);
  float lush=(1.-smoothstep(.12,.75,riv+n2*.35))*smoothstep(1.35,.2,f.r*1.6);
  c=mix(c,vec3(.27,.42,.17),lush*.75);
  c=mix(c,vec3(.30,.47,.22)*(.8+.4*n2),smoothstep(.3,.8,q.w));
  c=mix(c,vec3(.95,.97,1.),smoothstep(1950.,2350.,h+n2*350.));
  c*=.84+.32*mix(n2,n3,near*.6);c*=.75+.5*n4;
 }else c=ramp(h);
 vec3 n=normalize(vec3(-g.x*uEx,1.,-g.y*uEx));
 n=normalize(n+vec3(n3-.5,0.,n4-.5)*.35*near);
 if(uReg>.5){vec4 t=texture2D(uR,uv);c=mix(c,t.rgb,t.a*.52);}
 c=lit(c,n,1.)*(1.+q.y*.38);
 if(uCont>.5){float e=h/100.,a=fwidth(e),l=abs(fract(e-.5)-.5)/max(a,1e-5);float z=abs(h)/max(fwidth(h),1e-4);
  c=mix(c,vec3(.24,.13,.06),(1.-smoothstep(.5,1.4,l))*.6*(1.-smoothstep(.25,.7,a)));c=mix(c,vec3(1.,1.,1.),1.-smoothstep(1.2,2.4,z));}
 float rw=max(.018,d*.0011);c=mix(c,vec3(.12,.40,.56),(1.-smoothstep(rw*.75,rw*1.15,rv))*.95);
 if(uRoute>.5){float k=rt,ww=max(.013,d*.0022);c=mix(c,vec3(1.),1.-smoothstep(ww*1.45,ww*1.75,k));c=mix(c,vec3(.93,.22,.14),1.-smoothstep(ww*.9,ww*1.15,k));}
 gl_FragColor=vec4(fog(c,d),1.);
}`,extensions:{derivatives:true}});
function gridGeo(nx,ny,pos,gr,inf,hasIndex){const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('grad',gr);g.setAttribute('info',inf);return g}
const info=(A,k,x,z)=>{const n=nearK(x,z),lo=LO(x),la=LA(z);A[4*k]=samp(rain,x,z);A[4*k+1]=samp(ao,x,z);A[4*k+2]=ss(35.62,35.95,lo)*ss(32.45,32.95,la)*(1-ss(33.05,33.45,la))+.7*ss(35.6,35.52,lo)*ss(32.86,32.9,la)*ss(35.48,35.54,lo)*(1-ss(32.96,33.0,la));A[4*k+3]=M[n]==5?1:0};
{const P=new Float32Array(N*3),I=new Float32Array(N*4);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,x=x0+i*dx,z=z0+j*dz;P[3*k]=x;P[3*k+1]=H[k];P[3*k+2]=z;info(I,k,x,z)}
 const pa=new THREE.BufferAttribute(P,3),ga=new THREE.BufferAttribute(grad,2),ia=new THREE.BufferAttribute(I,4),mat=terMat(false),B=46;
 for(let J=0;J<NY-1;J+=B)for(let K=0;K<NX-1;K+=B){const ix=[];let lo=9,hi=-9,open=false;
  for(let j=J;j<Math.min(J+B,NY-1);j++)for(let i=K;i<Math.min(K+B,NX-1);i++){const a=j*NX+i;ix.push(a,a+NX,a+1,a+1,a+NX,a+NX+1);lo=Math.min(lo,H[a]);hi=Math.max(hi,H[a]);if(M[a]!=1)open=true}
  if(!open)continue;
  const g=gridGeo(0,0,pa,ga,ia);g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x0+(K+B/2)*dx,(lo+hi),z0+(J+B/2)*dz),Math.hypot(B*dx,B*dz)/2+(hi-lo)*3+1.5);S.add(new THREE.Mesh(g,mat))}
 const cp=new Float32Array(CN*CM*3),cg=new Float32Array(CN*CM*2),ci=new Float32Array(CN*CM*4),ix=[];
 for(let j=0;j<CM;j++)for(let i=0;i<CN;i++){const k=j*CN+i,x=cx0+i*CS,z=cz0+j*CS,a=Math.max(i-1,0),c=Math.min(i+1,CN-1),e=Math.max(j-1,0),f=Math.min(j+1,CM-1);
  cp.set([x,CH[k],z],3*k);const w=ss(0,5,Math.min(i,j,CN-1-i,CM-1-j)),n=[0,1].map(o=>{const s=(q,r)=>grad[2*(q*NX+r)+o],u=(x-x0)/dx,v=(z-z0)/dz,I=u|0,Q=v|0;return mix(mix(s(Q,I),s(Q,I+1),u-I),mix(s(Q+1,I),s(Q+1,I+1),u-I),v-Q)});
  cg[2*k]=mix(n[0],(CH[j*CN+c]-CH[j*CN+a])/((c-a)*CS),w);cg[2*k+1]=mix(n[1],(CH[f*CN+i]-CH[e*CN+i])/((f-e)*CS),w);info(ci,k,x,z);
  if(i<CN-1&&j<CM-1)ix.push(k,k+CN,k+1,k+1,k+CN,k+CN+1)}
 const g=gridGeo(0,0,new THREE.BufferAttribute(cp,3),new THREE.BufferAttribute(cg,2),new THREE.BufferAttribute(ci,4));g.setIndex(ix);const m=new THREE.Mesh(g,terMat(true));m.frustumCulled=false;S.add(m)}
/* woda */
const waterMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uEx;attribute float depth;attribute float kind;varying vec3 w;varying float dp,kd;void main(){w=vec3(position.x,position.y*uEx,position.z);dp=depth;kd=kind;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
}`,fragmentShader:`${COMMON}
#include <logdepthbuf_pars_fragment>
varying vec3 w;varying float dp,kd;
void main(){
 #include <logdepthbuf_fragment>
 vec3 v=cameraPosition-w;float d=length(v);v/=d;float a=exp(-d*.05),a2=exp(-d*2.);
 vec2 p=w.xz;float t=uT;
 float e=(vn(p*9.+t*.12)-vn(p*9.-t*.1+7.))*.10*a+(vn(p*170.+t*.7)-vn(p*150.-t*.8+3.))*.16*a2,e2=(vn(p*11.-t*.11+31.)-vn(p*8.+t*.1))*.10*a+(vn(p*160.-t*.75+9.)-vn(p*190.+t*.6))*.16*a2;
 vec3 n=normalize(vec3(e,1.,e2));float fr=.03+.75*pow(1.-max(dot(n,v),0.),5.);
 vec3 deep=kd>2.5?vec3(.05,.34,.50):kd>1.5?vec3(.03,.36,.43):vec3(.05,.27,.45),sh=kd>1.5&&kd<2.5?vec3(.36,.72,.70):vec3(.22,.58,.64);
 vec3 c=mix(sh,deep,smoothstep(0.,.022,dp));c=mix(c,vec3(.72,.83,.90),fr);
 c+=vec3(1.,.93,.75)*pow(max(dot(reflect(-uSun,n),v),0.),90.)*.55*a;
 gl_FragColor=vec4(fog(c,d),mix(.55,1.,smoothstep(0.,.012,dp)));
}`});
for(const m of[1,2,3,4]){const id=new Map,P=[],D=[],ix=[],v=k=>{if(!id.has(k)){id.set(k,D.length);P.push(x0+(k%NX)*dx,LEVEL[m],z0+((k/NX)|0)*dz);D.push(LEVEL[m]-H[k])}return id.get(k)};
 for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i;if(M[a]==m||M[a+1]==m||M[a+NX]==m||M[a+NX+1]==m)ix.push(v(a),v(a+NX),v(a+1),v(a+1),v(a+NX),v(a+NX+1))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('depth',new THREE.Float32BufferAttribute(D,1));g.setAttribute('kind',new THREE.Float32BufferAttribute(D.map(()=>m),1));g.setIndex(ix);const s=new THREE.Mesh(g,waterMat);s.frustumCulled=false;S.add(s)}
/* boki makiety */
{const P=[],C=[],ix=[],add=(i,j)=>{const k=j*NX+i,x=x0+i*dx,z=z0+j*dz,s=M[k]==1,t=s?0:H[k],n=P.length/3;P.push(x,t,z,x,-.75,z);C.push(s?1:0,s?1:0);return n};
 const run=l=>{let p=-1;for(const[i,j]of l){const n=add(i,j);if(p>=0)ix.push(p,p+1,n,n,p+1,n+1);p=n}};
 const a=[...Array(NX).keys()],c=[...Array(NY).keys()];run(a.map(i=>[i,0]));run(a.map(i=>[i,NY-1]));run(c.map(j=>[0,j]));run(c.map(j=>[NX-1,j]));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('sea',new THREE.Float32BufferAttribute(C,1));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uEx;attribute float sea;varying vec3 w;varying float s;void main(){w=position;s=sea;vec4 mvPosition=viewMatrix*vec4(position.x,position.y*uEx,position.z,1.);gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
}`,fragmentShader:`${COMMON}
#include <logdepthbuf_pars_fragment>
varying vec3 w;varying float s;void main(){
#include <logdepthbuf_fragment>
float b=vn(vec2(w.y*14.+vn(w.xz*.15)*1.5,1.));vec3 c=mix(vec3(.55,.40,.28),vec3(.74,.60,.43),smoothstep(.3,.7,b));c=mix(c,vec3(.07,.32,.47)*(1.1+w.y*.6),s);gl_FragColor=vec4(fog(c,distance(cameraPosition,vec3(w.x,w.y*uEx,w.z))),1.);}`}));m.frustumCulled=false;S.add(m)}
/* niebo */
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`${COMMON}varying vec3 v;void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(HAZE,vec3(.27,.52,.74),pow(y,.55));float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.6)*(pow(s,900.)*1.5+pow(s,12.)*.16);float k=vn(d.xz/(y+.12)*2.2)*.6+vn(d.xz/(y+.12)*5.)*.4;c=mix(c,vec3(1.),smoothstep(.58,.85,k)*.5*smoothstep(.03,.25,y));gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-10;sky.frustumCulled=false;S.add(sky);

/* ---------- domy, mury, drzewa ---------- */
const instMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 n,w,c,o;varying float y,hs;
void main(){o=vec3(position.x*(abs(normal.z)>.5?1.:0.)+position.z*(abs(normal.x)>.5?1.:0.),position.y,normal.y);hs=step(length(instanceMatrix[0].xyz),.0175)*step(length(instanceMatrix[1].xyz),.0152)*step(.0065,length(instanceMatrix[1].xyz))*step(length(instanceMatrix[2].xyz),.0175);vec4 p=instanceMatrix*vec4(position,1.);n=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));w=p.xyz;c=instanceColor;y=position.y;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
}`,defines:{USE_INSTANCING_COLOR:''},fragmentShader:`${COMMON}
#include <logdepthbuf_pars_fragment>
varying vec3 n,w,c,o;varying float y,hs;void main(){
#include <logdepthbuf_fragment>
vec3 k=c;
#ifdef TREE
k=mix(vec3(.36,.29,.21),k,step(.3,y));
#else
if(hs>.5&&abs(o.z)<.5&&((abs(o.x+.12)<.075&&y<.66)||(abs(o.x-.24)<.04&&y>.66&&y<.80)))k*=.3;
#endif
gl_FragColor=vec4(fog(lit(k*(.84+.18*y+.12*vn(vec2((mod(w.x,1.)+mod(w.z,1.))*900.,w.y*1600.))),normalize(n),1.),distance(cameraPosition,w)),1.);}`});
const treeMat=instMat.clone();treeMat.uniforms=U;treeMat.defines={USE_INSTANCING_COLOR:'',TREE:1};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const box=new THREE.BoxGeometry(1,1,1);box.translate(0,.5,0);
const blds=[];   // x,z,sx,sy,sz,rot,kolor,podniesienie[m],stała wysokość podstawy
const STONE=['#e6d6b4','#dcc9a2','#efe2c6','#d2bd95','#c9b48e'],m1=.001;
const wall=(pts,h,t,col)=>{for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],L=Math.hypot(c-a,d-b),n=Math.ceil(L/45);for(let k=0;k<n;k++){const f=(k+.5)/n;blds.push([JX+mix(a,c,f)*m1,JZ+mix(b,d,f)*m1,L/n+3,h,t,Math.atan2(-(d-b),c-a),col,-14])}
  blds.push([JX+a*m1,JZ+b*m1,13,h+7,13,Math.atan2(-(d-b),c-a),col,-14])}};
const INNER=[[-161,-225],[-330,-265],[-400,-60],[-485,60],[-735,60],[-740,330],[-600,600],[-250,790],[20,900],[120,720],[204,213],[157,-255]];
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const MOUNT=[[-161,-225],[157,-255],[204,213],[-74,259]];
for(const p of MIEJSCA){const[nm,lo,la,k]=p,cx=X(lo),cz=Z(la);
 if(nm=='Jerozolima'){const big=MOUNT.map(([x,z])=>[31+(x-31)*1.08,(z+2)*1.08]);
  for(let i=0;i<1500;i++){const x=-760+rnd()*900,z=-270+rnd()*1180;if(!inside(x,z,INNER)||inside(x,z,big))continue;const s=9+rnd()*10;blds.push([JX+x*m1,JZ+z*m1,s,8+rnd()*7,s*(.7+rnd()*.5),.16+(rnd()<.5?0:1.57)+rnd()*.2,STONE[rnd()*5|0],-4])}continue}
 const n={w:34,m:130,d:330}[k]||0,r0={w:.11,m:.27,d:.48}[k];
 for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*r0,x=cx+Math.cos(a)*r*1.2,z=cz+Math.sin(a)*r;if(waterAt(x,z))continue;const s=(k=='w'?7:10)+rnd()*7;blds.push([x,z,s,7+rnd()*(k=='d'?7:3),s*(.65+rnd()*.5),(rnd()<.5?0:1.57)+rnd()*.3+cx,nm=='Korozain'||nm=='Kafarnaum'||nm=='Betsaida'||nm=='Gadara'?['#837a70','#958b7e','#6e675f'][rnd()*3|0]:STONE[rnd()*5|0],-3.5])}}
wall([...INNER,INNER[0]].slice(0,11),24,5,'#d9c49a');
const TOP=.74,tr=-.164,tx=JX+.0215,tz=JZ+.002,T3=(x,z,sx,sy,sz,c,b)=>blds.push([tx+(x*Math.cos(tr)+z*Math.sin(tr))*m1,tz+(-x*Math.sin(tr)+z*Math.cos(tr))*m1,sx,sy,sz,tr,c,b,TOP]);
/* plac Świątyni, portyki, dziedzińce i przybytek (schemat) */
T3(0,0,285,75,470,'#dccaa4',-75);T3(0,222,270,22,26,'#f0e4c8',0);T3(-134,0,12,12,440,'#efe3c9',0);T3(134,0,12,12,440,'#efe3c9',0);T3(0,-228,270,12,12,'#efe3c9',0);
T3(6,0,170,5,92,'#e9dcc0',0);T3(-34,0,92,11,68,'#eee3cb',5);T3(52,0,68,9,68,'#e6d8b8',5);T3(-46,0,48,48,35,'#fbf6ea',8);T3(-20,0,11,50,50,'#fffaf0',8);T3(-14.2,0,1.5,22,11,'#d9a520',8);T3(-46,0,49,2,36,'#d9a520',56);T3(8,0,16,8,16,'#a89a86',8);T3(-112,-262,60,36,58,'#d5c096',-4);
const houses=new THREE.InstancedMesh(box,instMat,blds.length),mt=new THREE.Matrix4,qt=new THREE.Quaternion,UPV=new THREE.Vector3(0,1,0),col=new THREE.Color;
const setCol=(m,i,c)=>{col.set(c);col.convertLinearToSRGB();m.setColorAt(i,col)};
function placeHouses(){blds.forEach((o,i)=>{qt.setFromAxisAngle(UPV,o[5]);const base=(o[8]??height(o[0],o[1]))*U.uEx.value;mt.compose(new THREE.Vector3(o[0],base+o[7]*m1,o[1]),qt,new THREE.Vector3(o[2]*m1,o[3]*m1,o[4]*m1));houses.setMatrixAt(i,mt)});houses.instanceMatrix.needsUpdate=true}
blds.forEach((o,i)=>setCol(houses,i,o[6]));placeHouses();houses.frustumCulled=false;S.add(houses);
const TN=61,TC=.11,trees=new THREE.InstancedMesh((()=>{const P=[],Q=[],add=g=>{g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);Q.push(...g.attributes.normal.array)};
 for(const[r,x,y,z]of[[.34,0,.68,0],[.26,.26,.56,.08],[.25,-.22,.58,-.14],[.22,-.02,.55,.26]]){const g=new THREE.IcosahedronGeometry(r,1);g.scale(1,.8,1);g.translate(x,y,z);add(g)}
 const t=new THREE.CylinderGeometry(.05,.09,.5,5,1,true);t.translate(0,.2,0);add(t);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));return g})(),treeMat,TN*TN);
trees.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<TN*TN;i++)setCol(trees,i,'#596b35');trees.frustumCulled=false;trees.visible=false;S.add(trees);
const hs=(a,c)=>{const s=Math.sin(a*127.1+c*311.7)*43758.5453;return s-Math.floor(s)};let tk='';
function placeTrees(px,pz,force){const ci=Math.round(px/TC),cj=Math.round(pz/TC),k=ci+','+cj;if(k==tk&&!force)return;tk=k;let n=0;
 for(let a=-30;a<=30;a++)for(let c=-30;c<=30;c++){const i=ci+a,j=cj+c,r=hs(i,j),x=(i+hs(i+9,j)*.9)*TC,z=(j+hs(i,j+5)*.9)*TC;if(x<x0||x>x1||z<z0||z>z1)continue;
  const wet=samp(rain,x,z),riv=field[(clamp((z-z0)/fzs|0,0,FH-1)*FW+clamp((x-x0)/fxs|0,0,FW-1))*4]/255*RAD,h=height(x,z);
  if(r>ss(180,560,wet)*1.05+(riv<.45?.6:0)+.10||h>1.75||waterAt(x,z)||riv<.05)continue;
  if(Math.hypot(x-JX,z-JZ)<.95&&x<JX+.25)continue;
  const dry=wet<270&&riv>.45,s=(dry?1.6:4.5)+hs(i+3,j+3)*(dry?1.4:4.5);
  qt.setFromAxisAngle(UPV,r*40);mt.compose(new THREE.Vector3(x,h*U.uEx.value-.0004,z),qt,new THREE.Vector3(s*m1,s*(dry?.6:1)*m1,s*m1));trees.setMatrixAt(n,mt);
  setCol(trees,n,dry?'#8d8450':['#7f8f58','#61803f','#4f7038','#8d9a68'][(r*977|0)%4]);n++}
 trees.count=n;trees.instanceMatrix.needsUpdate=true;trees.instanceColor.needsUpdate=true}

/* ---------- kamera ---------- */
const narrow=()=>innerWidth<=760;
const C={mode:'orbit',tx:X(35.42),tz:Z(31.95),dist:innerWidth<innerHeight?300:235,yaw:0,pitch:.74,x:0,y:0,z:0,ly:0,lp:-.1,sp:0};
let anim=null,exUser=2,joy=[0,0];const keys=new Set;
const setEx=v=>{U.uEx.value=v;$('ex').value=v;$('exv').textContent=v==1?'brak (skala 1:1)':String(v).replace('.',',')+'×';placeHouses();tk=''};
const HINT={orbit:'Przeciągnij: przesuń. Prawy przycisk: obróć. Kółko: przybliż.',fly:'WASD: lot. E, Q: wyżej, niżej. Shift: szybciej. Przeciągnij: rozejrzyj się.',walk:'WASD lub strzałki: marsz. Shift: szybciej. Przeciągnij: rozejrzyj się.'};
function mode(m,at){ if(m==C.mode&&!at)return; const old=C.mode; if(tour)tour.play.textContent='Przeleć szlak';tour=null;anim=null;
 if(m!='orbit'){ if(at){C.x=at.x;C.z=at.z;C.ly=at.yaw;C.lp=at.pitch??-.04}
   else if(old=='orbit'){const dd=m=='walk'?0:Math.min(C.dist*.5,16);C.x=C.tx+Math.sin(C.yaw)*dd;C.z=C.tz+Math.cos(C.yaw)*dd;C.ly=C.yaw;C.lp=m=='walk'?-.03:-.28}
   C.x=clamp(C.x,x0+1,x1-1);C.z=clamp(C.z,z0+1,z1-1);
   if(old=='orbit')exUser=U.uEx.value; if(U.uEx.value!=1&&m=='walk')setEx(1); if(m=='fly'&&old=='walk')setEx(exUser);
   const g=surface(C.x,C.z)*U.uEx.value;C.y=m=='walk'?g+.003:Math.max(at?.agl?g+at.agl:old=='walk'?g+.5:g+clamp(C.dist*.14,.6,5),g+.05)}
 else{setEx(exUser);C.tx=C.x-Math.sin(C.ly)*4;C.tz=C.z-Math.cos(C.ly)*4;C.yaw=C.ly;C.dist=22;C.pitch=.6}
 C.mode=m;U.uSun.value=m=='orbit'?SUN:DAY;document.querySelectorAll('#modes button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.m==m));$('hint').textContent=HINT[m];$('joy').style.display=m!='orbit'&&matchMedia('(pointer:coarse)').matches?'block':'none';$('zoom').style.display=m=='orbit'?'':'none'}
function flyTo(o){const from={tx:C.tx,tz:C.tz,dist:C.dist,yaw:C.yaw,pitch:C.pitch},to={...from,...o};let dy=(to.yaw-from.yaw)%(2*Math.PI);if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI;to.yaw=from.yaw+dy;
 if(calm){Object.assign(C,to);return}anim={t:0,from,to,hop:Math.min(60,Math.hypot(to.tx-from.tx,to.tz-from.tz)*.35)}}
const dir=new THREE.Vector3,rayO=new THREE.Vector3,ray=new THREE.Raycaster,ndc=new THREE.Vector2;
function pick(px,py){ndc.set(px/innerWidth*2-1,1-py/innerHeight*2);ray.setFromCamera(ndc,cam);const o=ray.ray.origin,d=ray.ray.direction,e=U.uEx.value;let t=0,p=0;
 for(let i=0;i<260;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,out=x<x0||x>x1||z<z0||z>z1,g=(out?-.8:surface(x,z)*e);
  if(y<=g){if(out)return null;let a=p,c=t;for(let k=0;k<12;k++){const m=(a+c)/2;if(o.y+d.y*m<=surface(o.x+d.x*m,o.z+d.z*m)*e)c=m;else a=m}return[o.x+d.x*c,o.z+d.z*c]}
  if(d.y>0&&y>3*e)return null;p=t;t+=Math.max((y-g)*.35,.002+t*.004);if(t>900)return null}return null}
/* wskaźnik */
const pt=new Map;let hover=null,moved=0,pinch=null;
const pan=(ux,uy)=>{const k=2*Math.tan(cam.fov*Math.PI/360)*C.dist/innerHeight,s=Math.sin(C.yaw),c=Math.cos(C.yaw),v=uy*k/Math.max(.35,Math.sin(C.pitch)),u=ux*k;C.tx-=u*c+v*s;C.tz-=v*c-u*s};
const look=(ux,uy)=>{C.ly+=ux*.0042;C.lp=clamp(C.lp+uy*.0042,-1.5,1.3)};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});pt.set(e.pointerId,[e.clientX,e.clientY,e.button]);moved=pt.size>1?99:0;pinch=null;anim=null;if(tour)tour.pause=true});
cv.addEventListener('pointermove',e=>{hover=[e.clientX,e.clientY];const p=pt.get(e.pointerId);if(!p)return;const ux=e.clientX-p[0],uy=e.clientY-p[1];moved+=Math.abs(ux)+Math.abs(uy);
 if(pt.size==1){if(C.mode!='orbit')look(ux,uy);else if(p[2]==2||e.shiftKey||e.ctrlKey){C.yaw-=ux*.006;C.pitch=clamp(C.pitch+uy*.005,.08,1.55)}else pan(ux,uy)}
 p[0]=e.clientX;p[1]=e.clientY;
 if(pt.size==2&&C.mode=='orbit'){const[a,c]=[...pt.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1]),r=Math.atan2(a[1]-c[1],a[0]-c[0]),y=(a[1]+c[1])/2;if(pinch){C.dist=clamp(C.dist*pinch.d/d,1.2,420);let q=r-pinch.r;if(q>3)q-=6.283;if(q<-3)q+=6.283;C.yaw+=q;C.pitch=clamp(C.pitch+(y-pinch.y)*.005,.08,1.55)}pinch={d,r,y}}});
const up=e=>{if(pt.delete(e.pointerId)&&moved<6&&e.type=='pointerup'&&C.mode=='orbit'){const p=pick(e.clientX,e.clientY);if(p&&e.pointerType!='mouse')hover=[e.clientX,e.clientY]}pinch=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>hover=null);
cv.addEventListener('dblclick',e=>{if(C.mode!='orbit')return;const p=pick(e.clientX,e.clientY);if(p)flyTo({tx:p[0],tz:p[1],dist:Math.max(3,C.dist*.35)})});
cv.addEventListener('wheel',e=>{e.preventDefault();anim=null;const f=Math.exp(clamp(e.deltaY,-120,120)*.0014);if(C.mode=='orbit')C.dist=clamp(C.dist*f,1.2,420);else if(C.mode=='fly'){const g=surface(C.x,C.z)*U.uEx.value;C.y=g+clamp((C.y-g)*f,.02,40)}},{passive:false});
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)&&e.target.type!='checkbox')return;if(/^(Key[WASDQE]|Arrow|Shift)/.test(e.code)){keys.add(e.code.replace('Right','R').replace('ShiftLeft','Shift').replace('ShiftR','Shift'));if(/Arrow/.test(e.code))e.preventDefault();anim=null;if(tour&&!/Shift/.test(e.code))tour.pause=true}});
addEventListener('keyup',e=>keys.delete(e.code.replace('Right','R').replace('ShiftLeft','Shift').replace('ShiftR','Shift')));addEventListener('blur',()=>keys.clear());
{const j=$('joy'),k=j.firstElementChild,mv=e=>{const r=j.getBoundingClientRect();let a=(e.clientX-r.left-58)/50,c=(e.clientY-r.top-58)/50;const l=Math.max(1,Math.hypot(a,c));joy=[a/l,c/l];k.style.transform=`translate(${joy[0]*36}px,${joy[1]*36}px)`;if(tour)tour.pause=true};
 j.addEventListener('pointerdown',e=>{j.setPointerCapture(e.pointerId);mv(e)});j.addEventListener('pointermove',e=>{if(j.hasPointerCapture(e.pointerId))mv(e)});for(const t of['pointerup','pointercancel'])j.addEventListener(t,()=>{joy=[0,0];k.style.transform=''})}
$('zoom').onclick=e=>{const z=e.target.dataset.z;if(!z)return;flyTo(z=='in'?{dist:Math.max(1.2,C.dist*.55)}:z=='out'?{dist:Math.min(420,C.dist*1.8)}:z=='rot'?{yaw:C.yaw+Math.PI/4}:{pitch:C.pitch>1.2?.3:C.pitch>.6?1.5:.88})};
$('modes').onclick=e=>{const m=e.target.dataset.m;if(m)mode(m)};

/* ---------- etykiety ---------- */
const L=[],box2=$('labels');
MIEJSCA.forEach((p,i)=>{const e=document.createElement('button');e.textContent=p[0];e.onclick=()=>select(i);L.push({e,x:X(p[1]),z:Z(p[2]),pr:p[4],kind:'p',i,name:p[0]})});
for(const p of WODY){const e=document.createElement('span');e.className='g';e.textContent=p[0];L.push({e,x:X(p[1]),z:Z(p[2]),pr:p[4]+.5,kind:'g'})}
for(const p of REGIONY){const e=document.createElement('span');e.className='r';e.append(p[0],document.createElement('br'));const s=document.createElement('small');s.textContent=p[1];e.append(s);L.push({e,x:X(p[2]),z:Z(p[3]),pr:.5,kind:'r'})}
L.sort((a,c)=>a.pr-c.pr);L.forEach(l=>{box2.append(l.e);l.e.style.display='block';l.w=l.e.offsetWidth;l.h=l.e.offsetHeight;l.e.style.display='none';l.hid=false});
document.fonts?.ready.then(()=>L.forEach(l=>{const s=l.e.style.display;l.e.style.display='block';l.w=l.e.offsetWidth;l.h=l.e.offsetHeight;l.e.style.display=s}));
const v3=new THREE.Vector3;let fr=0,sel=-1;
function labels(){fr++;const used=[],on=$('lLab').checked,rg=$('lReg').checked,ex=U.uEx.value,o=cam.position;
 for(const l of L){let show=l.kind=='r'?rg&&C.mode=='orbit'&&C.dist>45:on&&!(rg&&l.kind=='g');if(l.i===sel&&sel>=0)show=true;
  const y=surface(l.x,l.z)*ex,D=Math.hypot(o.x-l.x,o.y-y,o.z-l.z);
  if(show&&l.i!==sel){const lim=C.mode=='orbit'?[900,190,75][Math.ceil(l.pr)-1]??75:C.mode=='walk'?[60,28,14][Math.ceil(l.pr)-1]:[110,55,28][Math.ceil(l.pr)-1];if(l.kind!='r'&&D>lim)show=false}
  if(show){v3.set(l.x,y+(C.mode=='walk'?.02:0),l.z).project(cam);if(v3.z>1||Math.abs(v3.x)>1||Math.abs(v3.y)>1)show=false}
  if(show){if((fr+(l.i||0))%6==0||l.oc===undefined){l.oc=false;const tol=C.mode=='orbit'?.12*ex:.03;for(let k=1;k<26;k++){const t=k/26,yy=mix(o.y,y+.02,t);if(height(mix(o.x,l.x,t),mix(o.z,l.z,t))*ex>yy+tol*(.3+t)){l.oc=true;break}}}if(l.oc)show=false}
  if(show){const px=(v3.x+1)/2*innerWidth,py=(1-v3.y)/2*innerHeight,b=l.kind=='p'?[px-l.w/2,py-l.h-12]:[px-l.w/2,py-l.h/2];
   if(used.some(u=>b[0]<u[2]+3&&b[0]+l.w>u[0]-3&&b[1]<u[3]+2&&b[1]+l.h>u[1]-2))show=false;
   else{used.push([b[0],b[1],b[0]+l.w,b[1]+l.h+(l.kind=='p'?10:0)]);l.e.style.transform=`translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`}}
  if(show!==l.sh){l.e.style.display=show?'block':'none';l.sh=show}
  if(l.kind=='p'&&show&&fr%12==0){const t=C.mode=='orbit'?l.name:`${l.name}, ${km(D)} km`;if(l.t!=t){l.t=l.e.textContent=t;l.w=l.e.offsetWidth}}}}

/* ---------- karta miejsca, wyszukiwarka, szlaki ---------- */
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const card=$('card'),closeB=()=>{const x=el('button',{className:'x',textContent:'×',onclick:()=>{card.classList.remove('on');mark(-1);tour=null;U.uRoute.value=0}});x.setAttribute('aria-label','Zamknij');return x};
function mark(i){L.forEach(l=>{if(l.i!==undefined)l.e.classList.toggle('sel',l.i===i)});sel=i}
const hOf=p=>p[7]!==undefined?p[7]:height(X(p[1]),Z(p[2]))*1000;
function select(i){const p=MIEJSCA[i],x=X(p[1]),z=Z(p[2]);mark(i);tour=null;U.uRoute.value=0;$('side').classList.remove('on');$('menu').setAttribute('aria-expanded',false);
 card.replaceChildren(closeB(),el('h2',{textContent:p[0]}),el('p',{className:'m',textContent:`ok. ${fmtH(Math.round(hOf(p)/5)*5)} · ${p[5]}`}),el('p',{textContent:p[6]}),
  el('div',{className:'row'},el('button',{textContent:'Stań w pobliżu',onclick:()=>stand(i)}),el('button',{textContent:'Pokaż z góry',onclick:()=>{if(C.mode!='orbit')mode('orbit');flyTo({tx:x,tz:z,dist:12,pitch:.55})}})));card.classList.add('on');
 if(C.mode=='orbit')flyTo({tx:x,tz:z,dist:p[0]=='Jerozolima'?6:Math.min(C.dist,p[3]=='g'?26:16),pitch:.5})}
function stand(i){const p=MIEJSCA[i],x=X(p[1]),z=Z(p[2]);let best=null;const hill=p[3]=='g',J=p[0]=='Jerozolima';
 if(J)best={x:JX+.62,z:JZ+.12};                                   // stok Góry Oliwnej
 else for(let k=0;k<16;k++)for(const r of hill?[0]:[.35,.55]){const a=k/16*6.283,q={x:x+Math.cos(a)*r,z:z+Math.sin(a)*r};if(waterAt(q.x,q.z))continue;q.s=-Math.abs(height(q.x,q.z)-height(x,z)-.02);if(!best||q.s>best.s)best=q}
 best=best||{x,z};const ax=J?JX:x,az=J?JZ:z;if(C.mode=='orbit')exUser=U.uEx.value;mode('walk',{x:best.x,z:best.z,yaw:hill?0:Math.atan2(best.x-ax,best.z-az),pitch:hill?-.08:J?-.1:-.02});setEx(1);C.y=surface(C.x,C.z)+.003}
const norm=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$('q').oninput=()=>{const q=norm($('q').value.trim());$('res').replaceChildren(...(q?MIEJSCA.map((p,i)=>[p,i]).filter(([p])=>norm(p[0]+' '+p[5]+' '+p[6]).includes(q)).sort((a,c)=>norm(c[0][0]).includes(q)-norm(a[0][0]).includes(q)).slice(0,8).map(([p,i])=>el('button',{onclick:()=>{$('q').value='';$('res').replaceChildren();select(i)}},p[0],el('small',{textContent:fmtH(Math.round(hOf(p)/5)*5)}))):[]));if(q&&!$('res').children.length)$('res').append(el('p',{className:'note',textContent:'Nie ma takiego miejsca na mapie.'}))};
$('q').onkeydown=e=>{if(e.key=='Enter')$('res').querySelector('button')?.click()};
let tour=null;
function dens(line){const o=[];let D=0;for(let i=1;i<line.length;i++){const a=[X(line[i-1][0]),Z(line[i-1][1])],c=[X(line[i][0]),Z(line[i][1])],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(l/.15));for(let k=0;k<n;k++)o.push([mix(a[0],c[0],k/n),mix(a[1],c[1],k/n),D+l*k/n]);D+=l}const e=line.at(-1);o.push([X(e[0]),Z(e[1]),D]);return o}
function route(i){const[id,nm,ref,tx]=SZLAKI[i],P=dens(T.routes[id]),len=P.at(-1)[2],hh=P.map(p=>surface(p[0],p[1])*1000);mark(-1);
 for(let k=1;k<field.length;k+=4)field[k]=255;stroke(T.routes[id],1,0);routeLine=T.routes[id];lw.s=0;fieldT.needsUpdate=true;U.uRoute.value=1;
 let up=0,ref0=hh[0];for(const h of hh){if(h>ref0+10){up+=h-ref0;ref0=h}else if(h<ref0-10)ref0=h}
 const lo=Math.min(...hh),hi=Math.max(...hh),W=300,Hh=110,yy=h=>88-(h-lo)/(hi-lo)*68,xx=d=>d/len*W;
 const pts=P.map((p,k)=>k%Math.ceil(P.length/300)?'':`${xx(p[2]).toFixed(1)},${yy(hh[k]).toFixed(1)}`).filter(Boolean).join(' ')+` ${W},${yy(hh.at(-1)).toFixed(1)}`;
 const w=document.createElement('div');w.innerHTML=`<svg id="prof" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Profil wysokości"><polygon points="0,92 ${pts} ${W},92" fill="#d9b77c"/>${lo<0&&hi>0?`<line x1="0" x2="${W}" y1="${yy(0)}" y2="${yy(0)}" stroke="#8fdcf0" stroke-width="1.5" stroke-dasharray="5 4"/><text x="4" y="${yy(0)-4}" style="fill:#fff;stroke:#0e3a46;stroke-width:3px;paint-order:stroke">poziom morza</text>`:''}<line id="pm" y1="6" y2="92" stroke="#ff6a4d" stroke-width="3"/><text x="0" y="107">start: ${fmtH(hh[0])}</text><text x="${W}" y="107" text-anchor="end">cel: ${fmtH(hh.at(-1))}</text></svg>`;
 const play=el('button',{textContent:'Przeleć szlak'});
 card.replaceChildren(closeB(),el('h2',{textContent:nm}),el('p',{className:'m',textContent:`ok. ${km(len)} km · ${Math.round(up/10)*10} m podejść · ${ref}`}),w.firstChild,el('p',{textContent:tx}),el('div',{className:'row'},play));card.classList.add('on');$('side').classList.remove('on');$('menu').setAttribute('aria-expanded',false);
 play.onclick=()=>{if(tour&&!tour.pause){tour.pause=true;return}const t=tour?.s<len?tour.s:0;if(C.mode!='fly')mode('fly');tour={P,len,s:t,pause:false,play};};
 if(C.mode!='orbit')mode('orbit');const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),a=Math.min(...xs),c=Math.max(...xs),d=Math.min(...zs),e=Math.max(...zs);flyTo({tx:(a+c)/2,tz:(d+e)/2,dist:Math.max(26,Math.max(c-a,(e-d))*1.5),yaw:0,pitch:.95})}
$('routes').append(...SZLAKI.map((s,i)=>el('button',{textContent:s[1],onclick:()=>route(i)})));
const at=(P,s)=>{let a=0,c=P.length-1;while(c-a>1){const m=(a+c)>>1;P[m][2]<=s?a=m:c=m}const t=clamp((s-P[a][2])/(P[c][2]-P[a][2]||1),0,1);return[mix(P[a][0],P[c][0],t),mix(P[a][1],P[c][1],t)]};
const avg=(P,s,r)=>{let x=0,z=0;for(let k=-3;k<=3;k++){const p=at(P,clamp(s+k*r/3,0,P.at(-1)[2]));x+=p[0]/7;z+=p[1]/7}return[x,z]};

/* ---------- warstwy ---------- */
$('surf').onclick=e=>{const s=e.target.dataset.s;if(s===undefined)return;U.uSurf.value=+s;$('legend').hidden=s!='1';$('surf').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s==s))};
{const pos=h=>(h+430)/3230*100;$('ramp').style.background=`linear-gradient(90deg,${RAMP.map(r=>`${r[1]} ${pos(r[0]).toFixed(1)}%`)})`;$('rampl').append(...[[-430,'−430'],[0,'0'],[750,'750'],[1700,'1700'],[2800,'2800 m']].map(([h,t])=>{const s=el('span',{textContent:t});s.style.cssText=h<0?'left:0;transform:none':h>2000?'left:auto;right:0;transform:none':`left:${Math.max(pos(h),16)}%`;return s}))}
$('lCont').onchange=e=>U.uCont.value=+e.target.checked;$('lReg').onchange=e=>U.uReg.value=+e.target.checked;
$('ex').oninput=e=>{const old=U.uEx.value,v=+e.target.value;if(C.mode!='orbit'){const g=surface(C.x,C.z);C.y=g*v+(C.y-g*old)}setEx(v);if(C.mode!='walk')exUser=v};
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('side').classList.toggle('on'));
if(innerHeight<720)document.querySelector('#side details').open=!narrow()&&innerHeight>560;

/* ---------- mapka ---------- */
const mm=$('mm'),mg=mm.getContext('2d'),base=document.createElement('canvas');base.width=231;base.height=316;
{const g=base.getContext('2d'),im=g.createImageData(231,316),RR=RAMP.map(r=>[r[0],hex(r[1])]);for(let j=0;j<316;j++)for(let i=0;i<231;i++){const k=Math.min(j*2,NY-1)*NX+Math.min(i*2,NX-1),o=(j*231+i)*4,m=M[k],h=H[k]*1000;let c;
  if(m&&m<5)c=[.10,.42,.58];else{const r=clamp(rain[k]/650,0,1),l=clamp(.92-(grad[2*k]*SUN.x+grad[2*k+1]*SUN.z)*2.2,.45,1.25);c=[mix(.86,.45,r)*l,mix(.72,.55,r)*l,mix(.52,.28,r)*l]}
  im.data.set([c[0]*255,c[1]*255,c[2]*255,255],o)}g.putImageData(im,0,0)}
function mini(){mg.drawImage(base,0,0);const o=C.mode=='orbit',x=((o?C.tx:C.x)-x0)/(x1-x0)*231,y=((o?C.tz:C.z)-z0)/(z1-z0)*316,a=o?C.yaw:C.ly,r=o?clamp(C.dist*.35,14,60):34;mg.save();mg.translate(x,y);mg.rotate(-a);mg.fillStyle='#ffffff77';mg.beginPath();mg.moveTo(0,0);mg.lineTo(-r*.5,-r);mg.lineTo(r*.5,-r);mg.fill();mg.restore();mg.fillStyle='#ff4a2b';mg.strokeStyle='#fff';mg.lineWidth=3;mg.beginPath();mg.arc(x,y,7,0,7);mg.fill();mg.stroke()}
mm.onclick=e=>{const r=mm.getBoundingClientRect(),x=x0+(e.clientX-r.left)/r.width*(x1-x0),z=z0+(e.clientY-r.top)/r.height*(z1-z0);if(C.mode=='orbit')flyTo({tx:x,tz:z,dist:Math.min(C.dist,60)});else{const g0=surface(C.x,C.z)*U.uEx.value,ag=C.y-g0;tour=null;C.x=x;C.z=z;C.y=surface(x,z)*U.uEx.value+ag}};

/* ---------- pętla ---------- */
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?60:50;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
const K=(...c)=>c.some(k=>keys.has(k))?1:0;
function step(dt){const ex=U.uEx.value;U.uT.value+=calm?0:dt;
 let f=K('KeyW','ArrowUp')-K('KeyS','ArrowDown')-joy[1],s=K('KeyD','ArrowR')-K('KeyA','ArrowLeft')+joy[0],v=K('KeyE')-K('KeyQ');const run=K('Shift')?5:1;
 if(C.mode=='orbit'){
  if(anim){anim.t=Math.min(1,anim.t+dt/1.5);const t=ss(0,1,anim.t),{from:a,to:c}=anim;for(const k of['tx','tz','yaw','pitch'])C[k]=mix(a[k],c[k],t);C.dist=Math.exp(mix(Math.log(a.dist),Math.log(c.dist),t))+Math.sin(t*Math.PI)*anim.hop*.6;if(anim.t>=1)anim=null}
  if(f||s)pan(-s*dt*700*run**.5,f*dt*700*run**.5);C.yaw+=v*dt*1.2;
  C.tx=clamp(C.tx,x0,x1);C.tz=clamp(C.tz,z0,z1);const g=surface(C.tx,C.tz)*ex;C.sg=C.sg===undefined?g:mix(C.sg,g,1-Math.exp(-dt*5));
  const h=Math.cos(C.pitch)*C.dist;cam.position.set(C.tx+Math.sin(C.yaw)*h,C.sg+Math.sin(C.pitch)*C.dist,C.tz+Math.cos(C.yaw)*h);
  cam.position.y=Math.max(cam.position.y,surface(cam.position.x,cam.position.z)*ex+.08);cam.up.set(-Math.sin(C.yaw)*.01,1,-Math.cos(C.yaw)*.01);cam.lookAt(C.tx,C.sg,C.tz);U.uFog.value=Math.max(380,C.dist*7);
 }else{
  if(tour&&!tour.pause){tour.s=Math.min(tour.len,tour.s+dt*clamp(tour.len/48,.7,3)*(.3+.7*Math.min(1,tour.s/2+.1)));const p=avg(tour.P,tour.s-3.2,2.5),q=avg(tour.P,tour.s+1.8,2.5);
   const back=tour.s<3.2?3.2-tour.s:0,yaw=Math.atan2(p[0]-q[0],p[1]-q[1]);let dy=(yaw-C.ly)%6.2832;if(dy>Math.PI)dy-=6.2832;if(dy<-Math.PI)dy+=6.2832;const e=tour.s<.2?1:1-Math.exp(-dt*1.8);C.ly+=dy*e;
   const px=p[0]+Math.sin(C.ly)*back,pz=p[1]+Math.cos(C.ly)*back;C.x=px;C.z=pz;let g=-9;for(let k=0;k<6;k++)g=Math.max(g,surface(mix(px,q[0],k/6),mix(pz,q[1],k/6))*ex);C.y=mix(C.y,g+.85,tour.s<.2?1:1-Math.exp(-dt*1.5));C.lp=mix(C.lp,-.3,e);
   if(tour.s>=tour.len)tour.pause=true}
  if(tour){const t=tour.pause?(tour.s>=tour.len?'Jeszcze raz':'Leć dalej'):'Zatrzymaj';if(tour.play.textContent!=t)tour.play.textContent=t;const m=$('pm');if(m){const a=tour.s/tour.len*300;m.setAttribute('x1',a);m.setAttribute('x2',a)}}
  const g0=surface(C.x,C.z)*ex,sp=(C.mode=='walk'?.06:clamp((C.y-g0)*.9,.12,12))*run,e=1-Math.exp(-dt*6);
  C.vx=mix(C.vx||0,-Math.sin(C.ly)*f+Math.cos(C.ly)*s,e);C.vz=mix(C.vz||0,-Math.cos(C.ly)*f-Math.sin(C.ly)*s,e);C.x=clamp(C.x+C.vx*sp*dt,x0+.3,x1-.3);C.z=clamp(C.z+C.vz*sp*dt,z0+.3,z1-.3);
  const g=surface(C.x,C.z)*ex;if(C.mode=='walk')C.y=Math.max(g+.002,mix(C.y,g+.003,1-Math.exp(-dt*10)));else C.y=clamp(C.y+v*dt*clamp((C.y-g)*.9,.15,10)*run,g+.02,60);
  cam.up.set(0,1,0);cam.position.set(C.x,C.y,C.z);const c=Math.cos(C.lp);cam.lookAt(C.x-Math.sin(C.ly)*c,C.y+Math.sin(C.lp),C.z-Math.cos(C.ly)*c);U.uFog.value=C.mode=='walk'?85:Math.min(700,130+(C.y-g)*45);
 }
 {const o=C.mode=='orbit';localField(o?C.tx:C.x-Math.sin(C.ly)*2.5,o?C.tz:C.z-Math.cos(C.ly)*2.5,o?C.dist*1.6:Math.max(10,(C.y-surface(C.x,C.z)*ex)*10))}
 cam.updateMatrixWorld();const p=cam.position,ag=p.y-surface(p.x,p.z)*ex;houses.visible=ag<30;trees.visible=ag<2.2;if(trees.visible){const o=C.mode=='orbit'?Math.min(1.5,C.dist*.4):C.mode=='walk'?1.2:1.8,a=C.mode=='orbit'?C.yaw:C.ly;placeTrees(p.x-Math.sin(a)*o,p.z-Math.cos(a)*o)}}
let ht=0;function hud(){let x,z,pre='';if(C.mode=='orbit'){const p=hover&&pick(...hover);if(p)[x,z]=p;else{x=C.tx;z=C.tz}}else{x=C.x;z=C.z}
 const m=waterAt(x,z);$('alt').textContent=fmtH(surface(x,z)*1000)+(m?' (woda)':'');
 let b=null;MIEJSCA.forEach(p=>{const d=Math.hypot(X(p[1])-x,Z(p[2])-z);if(!b||d<b.d)b={d,n:p[0]}});
 const w=['','Morze Śródziemne','Morze Martwe','Jezioro Galilejskie','Jezioro Hule'][m];$('pos').textContent=w||(b.d<.6?b.n:`${km(b.d)} km od: ${b.n}`)}
let last=0,slow=0,pr=Math.min(devicePixelRatio||1,1.75);const api={C,step,mode,select,stand,route,flyTo,U,setEx,draw(){labels();mini();hud();R.render(S,cam)},R,get tour(){return tour}};
function loop(t){if(last&&t-last<400){slow=mix(slow,t-last,.04);if(slow>42&&pr>.8){pr=Math.max(.75,pr*.75);R.setPixelRatio(pr);size();slow=16}}const dt=Math.min(.06,(t-last)/1000||.016);last=t;step(dt);labels();if(fr%3==0)mini();if(t-ht>120){hud();ht=t}R.render(S,cam);if(!window.__stop)requestAnimationFrame(loop)}
$('hint').textContent=HINT.orbit;
/* zachowaj widok po odświeżeniu do nowszej wersji */
const hot=window.claude?.hot;hot?.snapshot?.(()=>({c:{...C},ex:U.uEx.value}));
const go=d=>{if(d?.c){try{const m=d.c.mode;Object.assign(C,d.c,{mode:'orbit'});if(m!='orbit'){mode(m,{x:d.c.x,z:d.c.z,yaw:d.c.ly,pitch:d.c.lp})}setEx(d.ex||2)}catch{}}};
hot?.ready?hot.ready(go):go(hot?.data);
window.__api=api;$('load').remove();requestAnimationFrame(loop);
}
}
