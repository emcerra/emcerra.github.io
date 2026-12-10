(()=>{
const story=document.querySelector(".story"),cv=story.querySelector("canvas");
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const gl=cv.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true});
if(!gl)return;
document.documentElement.classList.add("anim");
const small=innerWidth<896,N=small?13000:26000;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,R=Math.random;
const gauss=()=>(R()+R()+R()-1.5)/1.5;
/* corpo: unione morbida di capsule rastremate */
const P=[[0,.84,.01,0,.92,0,.082,.09],[0,.68,0,0,.8,0,.068,.058],[0,.36,.01,0,.05,0,.15,.12],[0,.3,.06,0,.12,.06,.075,.07]];
for(const s of[-1,1])P.push([s*.1,.56,.015,s*.07,.26,0,.15,.1],[s*.08,.5,.05,s*.08,.46,.05,.085,.08],[s*.05,.68,-.01,s*.2,.63,0,.07,.08],[s*.245,.6,0,s*.255,.54,0,.095,.085],[s*.07,.04,0,s*.09,-.06,0,.125,.115],[s*.26,.56,0,s*.335,.27,-.01,.08,.058],[s*.28,.47,.03,s*.3,.38,.03,.07,.06],[s*.335,.27,-.01,s*.4,-.02,.03,.062,.034],[s*.4,-.02,.03,s*.43,-.15,.05,.036,.02],[s*.11,-.06,0,s*.12,-.47,0,.125,.068],[s*.115,-.47,0,s*.12,-.9,-.02,.064,.034],[s*.117,-.56,-.03,s*.118,-.68,-.03,.078,.062],[s*.12,-.95,-.03,s*.14,-.965,.11,.034,.024]);
const sdf=(x,y,z)=>{let d=9;for(const q of P){const ax=x-q[0],ay=y-q[1],az=(z-q[2])*1.2,bx=q[3]-q[0],by=q[4]-q[1],bz=q[5]-q[2];
 const h=cl((ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz)),e=Math.hypot(ax-bx*h,ay-by*h,az-bz*h)-mix(q[6],q[7],h);
 const k=Math.max(.035-Math.abs(d-e),0)/.035;d=Math.min(d,e)-k*k*.035/4}return d};
const proj=p=>{for(let i=0;i<3;i++){const d=sdf(...p),e=.004;const n=[sdf(p[0]+e,p[1],p[2])-d,sdf(p[0],p[1]+e,p[2])-d,sdf(p[0],p[1],p[2]+e)-d],l=Math.hypot(...n)||1;for(let j=0;j<3;j++)p[j]-=n[j]/l*d}return p};
const body=()=>{for(;;){const p=[(R()-.5)*1,R()*2.08-1.03,(R()-.5)*.44];if(Math.abs(sdf(...p))<.05)return proj(p)}};
const galaxy=()=>{if(R()<.16){const a=R()*6.28,r=1.4+R()*2.2;return[Math.cos(a)*r,(R()-.5)*3,Math.sin(a)*r*.6]}
 if(R()<.2){const a=R()*6.28,r=Math.abs(gauss())*.42;return[Math.cos(a)*r,gauss()*.2*Math.exp(-r*3),Math.sin(a)*r]}
 const r=Math.pow(R(),.62)*1.35,arm=Math.floor(R()*3)*2.094,s=.3*(1-r*.35);const a=arm+r*3.4;
 return[Math.cos(a)*r+gauss()*s*.6,gauss()*(.05+.24*Math.exp(-r*4)),Math.sin(a)*r+gauss()*s*.6]};
const ring=()=>{if(R()<.35){const a=R()*6.28,b=Math.acos(R()*2-1),r=1.5+R()*1.6;return[r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)]}
 const a=R()*6.28,k=[.78,.92,1,1.16][R()*4|0]+gauss()*.05;return[Math.cos(a)*k,gauss()*.015,Math.sin(a)*k]};
const finger=()=>{for(;;){const x=(R()-.5)*1.44,y=R()*2-1;if(x*x/.5+y*y/.92>1)continue;
 const yy=y-.12,f=(yy>0?Math.hypot(x*1.05,yy*.9):Math.hypot(x*1.05,yy*.42))+.035*Math.sin(x*5+y*4)+.02*Math.sin(y*9-x*3);
 const q=f*15;if(Math.abs(q%1-.5)>.17)continue;if(Math.sin(Math.floor(q)*7.3+Math.atan2(yy,x)*3)>.93)continue;
 return[x*.98,y*.92,-.25*(x*x+y*y*.4)]}};
const A=[galaxy,body,ring,finger].map(g=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++)a.set(g(),i*3);return a});
const rnd=new Float32Array(N*3);for(let i=0;i<N*3;i++)rnd[i]=R();
const VS=`attribute vec3 p0,p1,p2,p3,rn;uniform vec4 k;uniform vec3 yaw;uniform vec2 off,mouse;uniform float asp,zoom,cy,t,scan,px;varying vec4 c;
vec3 ry(vec3 p,float a){float s=sin(a),o=cos(a);return vec3(p.x*o+p.z*s,p.y,p.z*o-p.x*s);}
vec3 rx(vec3 p,float a){float s=sin(a),o=cos(a);return vec3(p.x,p.y*o-p.z*s,p.y*s+p.z*o);}
float e(float x){x=clamp(x*1.7-rn.x*.7,0.,1.);return x*x*(3.-2.*x);}
void main(){float a=e(k.x),b=e(k.y),d=e(k.z),f=e(k.w);
vec3 g=rx(ry(p0,yaw.x),.95);g.xy+=mouse*.04;
vec3 q=mix(g,ry(p1,yaw.y),a);
q=mix(q,rx(ry(p2,yaw.z),.38),b);
q=mix(q,ry(p3,mouse.x*.35),d);
q=mix(q,g*1.15,f);
float tr=sin(a*3.1416)+sin(b*3.1416)+sin(d*3.1416)+sin(f*3.1416);
vec3 w=rn-.5;q+=tr*(w*.75+.35*vec3(sin(q.y*5.+rn.y*6.),cos(q.x*5.+rn.z*6.),sin(q.x*4.)));
q+=.004*vec3(sin(t+rn.x*40.),cos(t*1.1+rn.y*40.),0.);
q.y-=cy;q*=zoom;q.xy+=mouse*q.z*.06;
float W=max(3.2-q.z,.25);
gl_Position=vec4(q.x*2.6/asp+off.x*W,q.y*2.6+off.y*W,0.,W);
float solid=clamp(a-b+d-f,0.,1.);
float big=pow(rn.y,9.);
gl_PointSize=px*(mix(1.75,1.6,solid)+big*mix(4.5,1.6,solid))*(3.2/W)*mix(1.,sqrt(zoom),.6);
vec3 col=mix(vec3(1.,.36,.5),vec3(1.,.8,.64),smoothstep(.1,.75,rn.z));
col=mix(col,vec3(1.),step(.93,rn.y)*.8);
float s=exp(-pow((q.y/zoom+cy-scan)*11.,2.))*solid;
col=mix(col,vec3(1.),s);gl_PointSize*=1.+s*.9;
float dep=mix(1.,smoothstep(-.32,.22,q.z/zoom),a*(1.-b)*.8);
float tw=.75+.25*sin(t*1.6+rn.x*50.);
c=vec4(col,(mix(.85,.95,solid)*tw*dep+s*.4)*smoothstep(.25,.9,W));}`;
const FS=`precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*c.a;gl_FragColor=vec4(c.rgb*a,a*.25);}`;
const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
gl.linkProgram(pr);gl.useProgram(pr);
[...A,rnd].forEach((a,i)=>{const l=gl.getAttribLocation(pr,["p0","p1","p2","p3","rn"][i]);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});
const U={};for(const n of["k","yaw","off","mouse","asp","zoom","cy","t","scan","px"])U[n]=gl.getUniformLocation(pr,n);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const $=s=>story.querySelector(s),marks=[...story.querySelectorAll(".mark")],scenes=[...story.querySelectorAll(".scene")],txt=scenes.map(s=>s.querySelector(".pin>div"));
const mp=[[.02,.5,.2],[.27,.42,.2],[-.05,.22,.2],[-.22,.6,.2]].map(proj);
const side=$(".side"),persp=$(".persp"),phone=$(".phone"),ghost=$(".gh"),ok=$(".ok"),fl=$(".fl"),wipe=$(".w"),ln=$(".ln"),tl=$(".tag.l"),tr=$(".tag.r"),hint=$(".scroll");
let W,H,dpr;const size=()=>{W=cv.clientWidth;H=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;gl.viewport(0,0,cv.width,cv.height)};
size();addEventListener("resize",size);
let mx=0,my=0,tx=0,ty=0;addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2}});
const key=(a,m)=>{const i=cl(Math.floor(m),0,a.length-2);return mix(a[i],a[i+1],cl(m-i))};
let g=-1;
const frame=now=>{requestAnimationFrame(frame);
 const r=story.getBoundingClientRect();if(r.bottom<0)return;
 const L=scenes[0].offsetHeight,raw=-r.top/L;g=g<0?raw:g+(raw-g)*.11;if(Math.abs(raw-g)>1.5)g=raw+(g-raw)*.6;
 const t=now/1000,i=Math.floor(cl(g,0,6)),m=Math.min(6,i+sm((g-i-.4)/.58));
 mx+=(tx-mx)*.06;my+=(ty-my)*.06;
 const mob=W<896,ox=mob?0:.36,oy=mob?.34:0,asp=W/H;
 const zoom=key([1.1,.98,1.75,1.15,1.15,.95,1.5],m)*(mob?.62:1),cy=key([0,-.03,.34,0,0,0,0],m);
 const oxx=mix(ox,0,cl(m-5)),yb=6.2832*sm((g-.95)/1.15)+.1*Math.sin(t*.5);
 const scan=g<3?Math.sin(t*.9)*1.1:Math.sin(t*1.1)*1.05;
 gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform4f(U.k,cl(m),cl(m-2),cl(m-4),cl(m-5));gl.uniform3f(U.yaw,-t*.07-g*.6,yb,t*.12+g);
 gl.uniform2f(U.off,oxx,oy);gl.uniform2f(U.mouse,mx,my);gl.uniform1f(U.asp,asp);gl.uniform1f(U.zoom,zoom);gl.uniform1f(U.cy,cy);gl.uniform1f(U.t,t);gl.uniform1f(U.scan,scan);gl.uniform1f(U.px,dpr*Math.max(1,H/850));
 gl.drawArrays(gl.POINTS,0,N);
 const s=Math.sin(yb),c=Math.cos(yb);
 marks.forEach((el,j)=>{const o=sm((g-1.98-j*.08)/.08)*(1-sm((g-2.5)/.12));el.style.opacity=o;if(!o)return;
  const p=mp[j];let z=(p[2]*c-p[0]*s)*zoom,x=(p[0]*c+p[2]*s)*zoom+mx*z*.06,y=(p[1]-cy)*zoom+my*z*.06,w=3.2-z;
  x=x*2.6/asp/w+oxx;y=y*2.6/w+oy;el.style.transform=`translate(${(x+1)/2*W}px,${(1-y)/2*H}px) scale(${mix(2.2,1,o)})`});
 side.style.opacity=sm((g-.9)/.15)*(1-sm((g-1.5)/.15));side.textContent=c>0?side.dataset.f:side.dataset.r;
 const e=sm((g-2.5)/.45),q=sm((g-4.5)/.4);persp.style.opacity=e*(1-q);
 if(e>0&&q<1){phone.style.transform=`translate(-50%,-50%) translateY(${(1-e)*60+mx*0}vh) rotateX(${(1-e)*55+my*5}deg) rotateY(${-32*(1-e)+mx*9+q*80}deg) scale(${mix(1,.35,q)})`;
  const a=sm((g-2.98)/.34);ghost.style.transform=`translate(${(1-a)*70}px,${(a-1)*55}px) rotate(${(1-a)*13}deg)`;ghost.style.opacity=.75*(1-sm((g-3.4)/.06));
  ok.style.opacity=sm((g-3.28)/.05)*(1-sm((g-3.8)/.1));fl.style.opacity=.9*Math.max(0,1-Math.abs(g-3.4)/.05);
  const v=sm((g-3.86)/.5),x=mix(100,38,v);wipe.style.clipPath=`inset(0 0 0 ${x}%)`;ln.style.left=x+"%";ln.style.opacity=v>0?1:0;tl.style.opacity=tr.style.opacity=sm((g-3.95)/.15)}
 hint.style.opacity=1-sm(g/.1);
 txt.forEach((el,j)=>{const d=g-j,o=j===6?sm((d+.4)/.3):(j?sm((d+.42)/.32):1)*(1-sm((d-.5)/.2));el.style.opacity=o;el.style.visibility=o<.02?"hidden":""});
};
requestAnimationFrame(frame);
})();
