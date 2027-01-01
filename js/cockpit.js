/* The interactive display at the top of the page.
   The page is painted first, with the logo on the dark display. The map starts behind it. */
(start => {
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&['','#','#home'].includes(location.hash))document.getElementById('live').classList.add('boot');
requestAnimationFrame(()=>setTimeout(start));
})(() => {
const $=i=>document.getElementById(i), all=q=>[...document.querySelectorAll(q)], root=document.documentElement;
let time=40;
const box=$('live'), map=$('map'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const B=112, W=11, TAU=Math.PI*2;
const hash=(a,b,c)=>{let n=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return n-Math.floor(n)};
/* route: grid nodes, joined by straight lines and round corners, always in the right lane */
const turns=[0,1,0,0,-1,0,-1,0,0,1,1,0,-1,0,0,-1,0,1], dirs=[[0,1],[1,0],[0,-1],[-1,0]], LANE=2.7;
let pts=[], total=0, corners=[], nodes=[], node=[0,0], d=0, step=0;
const add=(x,y)=>{const p=pts[pts.length-1];if(p)total+=Math.hypot(x-p.x,y-p.y);pts.push({x,y,s:total})};
add(LANE,-60);
const grow=()=>{const k=turns[step++%turns.length], n=(d+k+4)%4, a=dirs[d], b=dirs[n], r=15, x=node[0]*B+a[1]*LANE+(k?b[1]*LANE:0), y=node[1]*B-a[0]*LANE-(k?b[0]*LANE:0), N={i:node[0],j:node[1],d,k};
 if(k){add(x-a[0]*r,y-a[1]*r);corners.push({s:total,k,i:step});for(let q=1;q<=10;q++){const u=q/10,v=1-u;add(v*v*(x-a[0]*r)+2*v*u*x+u*u*(x+b[0]*r),v*v*(y-a[1]*r)+2*v*u*y+u*u*(y+b[1]*r));if(q===5)N.s=total}}
 else{add(x,y);N.s=total}
 nodes.push(N);d=n;node=[node[0]+b[0],node[1]+b[1]]};
let from=0;
const at=s=>{while(total<s+900)grow();let i=from;while(pts[i+1].s<s)i++;const p=pts[i],q=pts[i+1],u=(s-p.s)/(q.s-p.s||1);return{x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,i}};
let s=210, v=50, sport=0, head=0, X=0, Y=0, w=0, H=0, cam;
/* traffic: every car keeps its lane, its distance and stops at red lights */
const STOP=20.5, LEN=7.6, cars=[];let clockT=0;
const xy=c=>{const o=c.dr*c.off*(c.ax?-1:1);return c.ax?[c.g,c.ln*B+o]:[c.ln*B+o,c.g]};
const place=(c,near)=>{for(let q=0;q<30;q++){const ax=Math.random()<.5?1:0,ln=Math.round((ax?Y:X)/B)+Math.floor(Math.random()*7)-3,g=(ax?X:Y)+(Math.random()*2-1)*330,dr=Math.random()<.5?1:-1,off=Math.random()<.5?LANE:7.9,n={ax,ln,g,dr,off},[x,y]=xy(n),D=Math.hypot(x-X,y-Y),m=((g%B)+B)%B;
  if(D>380||D<(near?26:225)||near&&(ax?Math.abs(y-Y):Math.abs(x-X))<14&&D<75||m<24||m>B-24||near&&(dr>0?B-m:m)<50||cars.some(e=>e!==c&&e.ax===ax&&e.ln===ln&&e.dr===dr&&e.off===off&&Math.abs(e.g-g)<16))continue;
  Object.assign(c,n,{x,y,cr:12.5+Math.random()*4,sd:Math.random()});c.v=near?c.cr:c.cr*.8;return true}c.x=1e9;return false};
const green=(i,j)=>{const u=(clockT+hash(i,j,7)*20)%20;return u<7?0:u>=10&&u<17?1:2};
const traffic=dt=>{clockT+=dt;const P=nodes.filter(n=>n.s>s-32&&n.s<s+175),me=dirs[(nodes.find(n=>n.s>s)||nodes[nodes.length-1]).d],next=nodes.find(n=>n.s>s-6&&n.k),right=next&&next.k>0&&next.s-s<120;
 for(const c of cars){const dir=c.ax?[c.dr,0]:[0,c.dr];let to=c.cr,ax=X-c.x,ay=Y-c.y,al=ax*dir[0]+ay*dir[1],la=Math.abs(ax*dir[1]-ay*dir[0]),same=me[0]===dir[0]&&me[1]===dir[1];
  if(same&&al<0&&la<9)to=21;
  let gap=1e9;for(const e of cars)if(e!==c&&e.ax===c.ax&&e.ln===c.ln&&e.dr===c.dr&&e.off===c.off){const q=(e.g-c.g)*c.dr;if(q>0&&q<gap){gap=q;c.lead=e}}
  gap-=LEN;if(gap<40)to=Math.min(to,Math.max(0,(gap-2.5)*.9+(c.lead?c.lead.v*.35:0)));
  if(al>0&&al<44&&la<(same&&right?9:4.6))to=Math.min(to,Math.max(0,(al-LEN-3)*.8));
  const k=c.dr>0?Math.ceil(c.g/B):Math.floor(c.g/B),q=Math.abs(k*B-c.g)-STOP,i=c.ax?k:c.ln,j=c.ax?c.ln:k;
  if(q>-1&&q<60&&c.v*c.v/18<q+1.5){const p=P.find(n=>n.i===i&&n.j===j);let no=green(i,j)!==c.ax;if(p){const f=dirs[p.d],sm=f[0]===dir[0]&&f[1]===dir[1],op=f[0]===-dir[0]&&f[1]===-dir[1];no=!(sm||op&&!p.k)}
   if(no)to=Math.min(to,Math.max(0,q*.75))}
  c.v+=Math.max(-11*dt,Math.min(4*dt,to-c.v));c.v=Math.max(0,c.v)}
 for(const c of cars){c.g+=c.dr*c.v*dt;[c.x,c.y]=xy(c);if(Math.hypot(c.x-X,c.y-Y)>395)place(c)}};
/* the speed for my car: slower in corners, never into the car in front */
const pace=dt=>{const c=corners.find(x=>x.s>s-24),near=c&&c.s-s<46;let to=near?26:sport?80:50;
 for(let q=5;q<=62;q+=3){const p=at(s+q);if(cars.some(e=>Math.abs(e.x-p.x)<9&&Math.abs(e.y-p.y)<9&&Math.hypot(e.x-p.x,e.y-p.y)<3.4)){to=Math.min(to,Math.max(0,(q-LEN-1)*2.4));break}}
 /* before a right turn: let a car in the outer lane go first */
 if(c&&c.k>0&&c.s-s<75){const a=at(s+1),L=Math.hypot(a.x-X,a.y-Y)||1,ux=(a.x-X)/L,uy=(a.y-Y)/L;for(const e of cars){const ex=e.x-X,ey=e.y-Y,al=ex*ux+ey*uy,la=ex*uy-ey*ux;if(al>-5&&al<20&&la>3&&la<7.5&&(e.ax?e.dr*ux:e.dr*uy)>.7)to=Math.min(to,12)}}
 v+=Math.max(-42*dt,Math.min(14*dt,to-v));v=Math.max(0,v);const m=v/3.6*1.4*dt;s+=m;const p=at(s);from=Math.max(0,p.i-2);X=p.x;Y=p.y;return m};
{const p=at(s);X=p.x;Y=p.y;for(let i=0;i<120;i++){const c={};place(c,true);cars.push(c)}}
const view=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,f=dx*cam.s+dy*cam.c,r=dx*cam.c-dy*cam.s,u=z-cam.z;return[r,f*cam.pc-u*cam.ps,f*cam.ps+u*cam.pc]};
/* ---------- the city, drawn by the graphics chip ---------- */
const gl=map.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'})||0;
let P1,P2,P3,P4,P5,dirM=0,vb={},cnt={},cell='',ready=false,slow=false;
const VS=`precision highp float;uniform vec4 C,R,Q;vec4 pr(vec3 p){vec2 d=p.xy-C.xy;float g=dot(d,R.xy),r=d.x*R.y-d.y*R.x,u=p.z-C.z,f=g*R.w-u*R.z,v=g*R.z+u*R.w;return vec4(2.*Q.x/Q.y*r,(1.-2.*Q.w)*f+2.*Q.x/Q.z*v,1.0101*f-8.04,f);}`;
const FS=`#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec4 C;float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec4 fin(vec3 c,float d){c=mix(c,vec3(.0091,.0135,.0318),smoothstep(110.,410.,d));return vec4(pow(1.-exp(-c*1.7),vec3(.4545)),1.);}`;
const make=(v,f,at)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS+v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}at.forEach((n,i)=>gl.bindAttribLocation(p,i,n[0]));gl.linkProgram(p);const u={};for(const n of['C','R','Q','T','M'])u[n]=gl.getUniformLocation(p,n);return{p,u,at,n:at.reduce((a,b)=>a+b[1],0)}};
const setup=()=>{gl.getExtension('OES_standard_derivatives');
/* ground, house fronts, roofs and street furniture; fronts and roofs are pictures of my own 3D models */
P1=make(`attribute vec3 a;attribute vec3 b;attribute vec3 e;varying vec3 W,N,E;void main(){W=a;N=b;E=e;gl_Position=pr(a);}`,FS+`varying vec3 W,N,E;uniform sampler2D F,G;uniform vec4 M;
float ln(float x,float w){float f=fwidth(x)+.0001;return (1.-smoothstep(w-f,w+f,abs(x)))*min(1.,w*2.5/f);}
void main(){float D=distance(W,C.xyz);vec3 c;const vec3 lamp=vec3(1.,.66,.36),sky=vec3(.050,.066,.115);vec4 tf=texture2D(F,N.xy),tr=texture2D(G,N.xy);float near=1.-smoothstep(60.,150.,D);
if(E.z<-9.){vec2 q=E.xy,a=q-11.;vec2 k=step(q,vec2(22.));float n=ns(W.xy*.7)*.5+ns(W.xy*3.1)*.5,big=ns(W.xy*.13),fine=mix(.5,h1(floor(W.xy*11.)),near*.8);
 vec2 lp=abs(mod(q-11.,28.)-14.);vec2 ed=abs(abs(a)-10.);
 float pool=exp(-(ed.x*ed.x+lp.y*lp.y)/70.)*step(a.x,26.)*step(q.y,113.)+exp(-(ed.y*ed.y+lp.x*lp.x)/70.)*step(a.y,26.);
 float wet=0.;vec2 rip=vec2(0.);
 if(k.x+k.y>0.){float road=1.;c=vec3(.030,.032,.036)*(.62+.42*n+.42*fine)*(.78+.44*big);float m=0.;wet=.55+.45*smoothstep(.35,.7,big);
  if(k.x+k.y<2.){float s=k.x>.5?a.x:a.y,l=k.x>.5?q.y:q.x,wl=k.x>.5?W.y:W.x;float far=min(l-22.,112.-l);
   float la=abs(abs(s)-(abs(s)<5.3?2.7:7.9));c*=1.-.20*exp(-(la-1.05)*(la-1.05)*5.);c*=1.+.10*exp(-la*la*4.);
   vec2 pc=vec2(floor((s+11.)/5.4),floor(wl/9.));float ph=h1(pc+3.);vec2 pf=vec2(fract((s+11.)/5.4),fract(wl/9.));if(ph>.80){float in_=step(.12,pf.x)*step(pf.x,.80)*step(.2,pf.y)*step(pf.y,.5+ph*.4);c*=1.-.30*in_;}
   c*=1.-.45*ln(ns(vec2(s*.9,wl*.35))-.5,.006)*near;
   vec2 mh=vec2(s-2.6*sign(h1(vec2(floor(wl/37.),2.))-.5),mod(wl,37.)-18.);float mr=length(mh);c=mix(c,vec3(.022)*(1.+1.6*step(.5,fract(mh.x*5.))*step(.5,fract(mh.y*5.))),1.-smoothstep(.42,.46,mr));
   m=ln(abs(s)-10.4,.07);m+=ln(abs(s)-5.35,.075)*step(mod(l,9.),4.)*step(9.,far);m+=ln(s,.075)*step(7.,far);
   float z=min(abs(l-24.6),abs(l-109.4));float w=fwidth(s);m+=(1.-smoothstep(1.5,1.6,z))*mix(smoothstep(.23,.27,abs(fract(s/1.1)-.5)),.5,clamp(w*1.2,0.,1.))*step(abs(s),10.);
   float st=s*(k.x>.5?-1.:1.);m+=ln(min(abs(l-27.6)+step(0.,-s*(k.x>.5?1.:-1.))*50.,abs(l-106.4)+step(0.,s*(k.x>.5?1.:-1.))*50.),.22)*step(abs(s),10.3);
   m*=.70+.30*smoothstep(.25,.6,ns(W.xy*2.3)+.15);}
  c+=min(m,1.)*vec3(.30,.31,.32);}
 else{vec2 l=min(q-22.,112.-q);float e=min(l.x,l.y);bool vx=l.x<l.y;float al=vx?q.y:q.x,ed_=min(al-22.,112.-al);float t14=abs(mod(al-39.+7.,14.)-7.);
  if(N.x>1.5){c=mix(vec3(.020,.042,.016),vec3(.040,.070,.026),n)*(.7+.6*fine);c=mix(c,vec3(.16,.135,.10)*(.8+.4*fine),max(ln(q.x-q.y,1.3),ln(q.x+q.y-134.,1.3)));}
  else if(N.x>.5){float v=ns(vec2(W.x*1.1+T_*.5,W.y*1.9-T_*.35))-.5,v2=ns(vec2(W.x*2.7-T_*.6,W.y*1.6+T_*.7))-.5;rip=vec2(v+v2,v-v2)*.13*(.35+.65*near);c=vec3(.004,.010,.014);wet=1.9;c*=1.-.35*v2;c=mix(c,vec3(.12,.115,.105),1.-smoothstep(8.3,8.4,e));if(e<8.35)wet=.1;else c*=.4+.6*smoothstep(8.3,11.,e);}
  else c=mix(vec3(.030,.048,.022),vec3(.055,.054,.050),step(n,.5))*(.7+.6*fine);
  if(e<7.6){vec2 sl=abs(fract(W.xy/.75)-.5)*.75;float jt=max(ln(sl.x-.375,.012),ln(sl.y-.375,.012))*near;vec3 pv=vec3(.150,.146,.138)*(.80+.25*n+.18*fine)*(.88+.24*h1(floor(W.xy/.75)));pv*=1.-.40*jt;pv*=.55+.45*smoothstep(7.6,5.6,e);
   if(e<3.25&&ed_>8.){if(t14<2.0){pv=t14<1.5&&e>.7&&e<2.9?vec3(.034,.028,.020)*(.6+.8*fine):pv;}else{vec2 cb=fract(W.xy/.30)-.5;pv=vec3(.066,.064,.064)*(.75+.3*n+.25*h1(floor(W.xy/.30)));pv*=1.-.35*max(ln(abs(cb.x)-.5,.05),ln(abs(cb.y)-.5,.05))*near;}
    pv*=1.-.5*exp(-t14*t14/5.)*exp(-(e-1.8)*(e-1.8)/6.)*.8;}
   pv=mix(pv,vec3(.20,.20,.195),1.-smoothstep(.20,.24,e));pv*=1.-.5*smoothstep(.10,.0,abs(e-.27))*near;c=pv;wet=.12;}
 }
 vec3 V=normalize(W-C.xyz),Rf=normalize(vec3(V.xy+rip,-V.z));vec2 P_=q+Rf.xy*(7.3/Rf.z);vec2 l2=abs(mod(P_-11.,28.)-14.);vec2 e2=abs(abs(P_-11.)-10.);float fr=.03+.60*pow(1.+V.z,4.);float ro=.6+.8*n;
 float hi=exp(-(e2.x*e2.x*.55+l2.y*l2.y*.10)*ro)+exp(-(e2.y*e2.y*.55+l2.x*l2.x*.10)*ro);
 vec2 mv=W.xy-M.xy;float mf=dot(mv,M.zw)-3.4,ms=dot(mv,vec2(M.w,-M.z));float hd=step(0.,mf)*smoothstep(0.,5.,mf)*exp(-mf/15.)*(exp(-pow((ms-1.)/(1.1+mf*.13),2.))+exp(-pow((ms+1.)/(1.1+mf*.13),2.)));
 c=c*(sky*4.6+lamp*pool*4.4+vec3(1.,.97,.90)*hd*3.2)+wet*fr*(lamp*hi*1.1+sky*(wet>1.5?0.:1.5));
 if(wet>1.5){vec2 d_=normalize(Rf.xy),far_=mix(vec2(-7.5),vec2(141.5),step(0.,d_)),tt=(far_-q)/(abs(d_)+1e-4)*sign(d_);float t_=min(tt.x,tt.y),hg=t_*Rf.z/length(Rf.xy),al_=tt.x<tt.y?q.y+d_.y*t_:q.x+d_.x*t_;vec3 rf=sky*vec3(.8,1.,1.15)*(.55+.75*smoothstep(110.,20.,hg))*(1.+(rip.x+rip.y)*9.);
  if(hg<26.){vec2 wc=vec2(al_/3.1,hg/3.3),wi=floor(wc),wf=fract(wc);float lit=step(.62,h1(wi+floor(W.xy/112.)*7.))*smoothstep(.2,.3,wf.x)*smoothstep(.8,.7,wf.x)*smoothstep(.15,.25,wf.y)*smoothstep(.85,.75,wf.y);rf=mix(rf,vec3(.050,.044,.040)+lamp*(lit*.42+.35*exp(-hg*.35))+lamp*1.6*exp(-pow((mod(al_-11.,28.)-14.)*.75,2.))*exp(-pow((hg-6.5)*.35,2.)),smoothstep(26.,13.,hg));}
  c+=rf*(.10+.62*pow(1.+V.z,3.))*smoothstep(8.4,9.4,min(min(q.x-22.,112.-q.x),min(q.y-22.,112.-q.y)))*1.25;}}
else if(E.z>2.5){c=N*(sky*4.+lamp*.75*exp(-abs(W.z-7.)*.0-W.z*.10));}
else{c=E.z<1.5?tf.rgb:tr.rgb;c*=E.x;float f=smoothstep(110.,410.,D);gl_FragColor=vec4(mix(c,vec3(.150,.180,.262),f),1.);return;}
gl_FragColor=fin(c,D);}`.replaceAll('T_','C.w'),[['a',3],['b',3],['e',3]]);
gl.useProgram(P1.p);gl.uniform1i(gl.getUniformLocation(P1.p,'G'),1);
/* lamps, trees and lights as round points */
P2=make(`attribute vec3 a;attribute vec2 b;varying vec2 K;varying float D;uniform float T;void main(){gl_Position=pr(a);K=b;D=gl_Position.w;float z=b.x<.5?5.6:b.x<2.5?4.4:b.x<3.5?3.4:3.0;gl_PointSize=min(T*z*Q.x/D,240.);if(D<9.)gl_Position=vec4(2.,2.,2.,1.);}`,FS+`varying vec2 K;varying float D;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float f=1.-smoothstep(150.,480.,D);
float g=exp(-r*7.)*.5+exp(-r*70.)*1.3;g*=1.-r;vec3 c=K.x<.5?vec3(1.,.72,.42):K.x<2.5?vec3(.92,.95,1.):K.x<4.5?vec3(1.,.09,.06):K.x<5.5?vec3(1.,.62,.05):vec3(.10,1.,.55);gl_FragColor=vec4(c*g*f,0.);}`,[['a',3],['b',2]]);
/* the route */
P3=make(`attribute vec3 a;attribute vec2 b;varying vec2 K;varying float D;void main(){gl_Position=pr(a);K=b;D=gl_Position.w;}`,FS+`varying vec2 K;varying float D;uniform float T;void main(){float x=abs(K.x)*7.5,w=fwidth(x);float b=1.-smoothstep(3.3-w,3.3+w,x),e=smoothstep(2.5-w,2.6+w,x);float gl=exp(-max(0.,x-3.)*.85)*.42;float ch=smoothstep(.12,.0,abs(fract((K.y+abs(K.x)*7.5*.9)/15.-C.w*.55)-.5)-.04)*step(x,2.1);vec3 c=mix(vec3(.12,.50,1.),vec3(.62,.86,1.),e*.75);c=mix(c,vec3(.85,.95,1.),ch*.55);float f=(1.-smoothstep(260.,520.,D))*smoothstep(1.,9.,K.y);float A=max(b*.86,gl*.6)*f*T;gl_FragColor=vec4(mix(vec3(.10,.42,1.),c,b)*A,A);}`,[['a',3],['b',2]]);
/* trees: pictures of my own models, always upright */
P5=make(`attribute vec3 a;attribute vec3 b;varying vec2 K;varying float D;void main(){float h=4.*b.z;vec4 q=pr(vec3(a.xy,3.9*b.z));D=q.w;float n=max(D-1.5-1.6*(1.-b.y),8.);q.z=(1.0101*n-8.04)/n*D;q.x+=2.*Q.x/Q.y*b.x*h;q.y+=2.*Q.x/Q.z*b.y*h;gl_Position=q;if(D<14.)gl_Position=vec4(2.,2.,2.,1.);float c=mod(a.z,4.),r=floor(a.z/4.);K=vec2((c+.5+b.x*.492)/4.,(r+.5-b.y*.492)/2.);}`,FS+`varying vec2 K;varying float D;uniform sampler2D S;void main(){vec4 t=texture2D(S,K);if(t.a<.42)discard;gl_FragColor=vec4(mix(t.rgb/t.a*.92,vec3(.150,.180,.262),smoothstep(110.,410.,D)),1.);}`,[['a',3],['b',3]]);
/* the cars */
P4=make(`attribute vec3 a;attribute vec2 b;attribute vec3 e;varying vec4 K;varying float D,I,J;uniform float T;void main(){vec4 q=pr(vec3(a.xy,.72*T));D=q.w;J=e.z>=2.?e.z-2.:e.z;float n=max(D-(e.z>=2.?2.6:7.),8.);q.z=(1.0101*n-8.04)/n*D;q.x+=2.*Q.x/Q.y*b.x*3.33*T;q.y+=2.*Q.x/Q.z*b.y*2.857*T;gl_Position=q;vec2 o=vec2(.5+b.x*.496,.5-b.y*.496);K=vec4((mod(e.x,6.)+o.x)/6.,(floor(e.x/6.)+o.y)/6.,(mod(e.y,6.)+o.x)/6.,(floor(e.y/6.)+o.y)/6.);I=a.z;}`,FS+`varying vec4 K;varying float D,I,J;uniform sampler2D S;void main(){vec4 t=mix(texture2D(S,K.xy),texture2D(S,K.zw),J);if(t.a<.01)discard;vec3 c=t.rgb;
if(I>=0.){float m=smoothstep(.12,.42,(c.b-max(c.r,c.g*.92))/max(c.b,.02)),l=c.b*1.15;vec3 p=I<.34?vec3(.95,.96,1.):I<.58?vec3(.20,.21,.25):I<.76?vec3(.62,.66,.74):I<.88?vec3(.86,.66,.40):vec3(.30,.55,.62);c=mix(c,p*l,m);}
else c*=1.12;
float f=smoothstep(110.,410.,D);c=mix(c,vec3(.150,.180,.262)*t.a,f);gl_FragColor=vec4(c,t.a);}`,[['a',3],['b',2],['e',3]]);
for(const k of['g','p','t','c','l','r'])vb[k]=gl.createBuffer();ready=true};
const kind=(i,j)=>((i%5)+5)%5===2?1:hash(i,j,9)<.15?2:0;
const fillB=(k,o,s)=>{gl.bindBuffer(gl.ARRAY_BUFFER,vb[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),s||gl.STATIC_DRAW);cnt[k]=o.length};
const FH=[3.22,3.3,3.22,3.28,3.3,3.22,3.22,3.22,3.22,3.28,3.22,3.3,3.22,3.3,3.22,3.22], HUT=[[6.62, 6.55], [5.62, 6.33], [5.59, 6.07], [5.41, 6.1], [5.32, 4.81], [7.48, 6.5], [8.38, 6.84], [5.74, 6.24]];
let parked=[],lights=[];
/* one block of the city; finished blocks are kept, so a new row is quick */
const blocks=new Map;
const block=(i,j)=>{const o=[],pt=[],tr=[],parked=[],lights=[];
 const q4=(A,b,c,d,ua,va,ub,vb_,sh,code)=>{const e=(p,u,v)=>o.push(p[0],p[1],p[2],u,v,0,sh,0,code);e(A,ua,va);e(b,ub,va);e(c,ub,vb_);e(A,ua,va);e(c,ub,vb_);e(d,ua,vb_)};
 const plain=(A,b,c,d,r,g,l)=>{for(const p of[A,b,c,A,c,d])o.push(p[0],p[1],p[2],r,g,l,0,0,3)};
 const pbox=(x,y,x1,y1,z,z1,r,g,l)=>{plain([x,y,z],[x1,y,z],[x1,y,z1],[x,y,z1],r*.8,g*.8,l*.8);plain([x1,y1,z],[x,y1,z],[x,y1,z1],[x1,y1,z1],r*.7,g*.7,l*.7);plain([x,y1,z],[x,y,z],[x,y,z1],[x,y1,z1],r,g,l);plain([x1,y,z],[x1,y1,z],[x1,y1,z1],[x1,y,z1],r*.6,g*.6,l*.6);plain([x,y,z1],[x1,y,z1],[x1,y1,z1],[x,y1,z1],r*1.2,g*1.2,l*1.2)};
 /* one house front from A to b: tile t, k floors more or less than six */
 const front=(A,b,t,k,flip,sh)=>{const L=Math.hypot(b[0]-A[0],b[1]-A[1]),hw=Math.min(.5,L/37.5),c=t%4,r=t>>2,g=.0012,U=u=>(c+(flip?1-u:u))/4+(u<.5?g:-g)*(flip?-1:1),V=z=>(r+1-z/21)/4+(z<1?-g:z>20.9?g:0),u0=U(.5-hw+.0001),u1=U(.5+hw-.0001),zc=10.5,f=FH[t]*k,p=(P,z)=>[P[0],P[1],z];
  q4(p(A,0),p(b,0),p(b,zc+f),p(A,zc+f),u0,V(0),u1,V(zc+f),sh,1);q4(p(A,zc+f),p(b,zc+f),p(b,21+f),p(A,21+f),u0,V(zc),u1,V(21),sh,1)};
 {const X0=i*B-W,Y0=j*B-W,t=kind(i,j),v=(x,y)=>o.push(X0+x,Y0+y,0,t,0,0,x,y,-10),nr=true;v(0,0);v(B,0);v(B,B);v(0,0);v(B,B);v(0,B);
  /* lamps, trees and parked cars along the kerb: m = which street, e = its side */
  for(const m of[0,1])for(const e of[-.9,22.9]){const P=(u,w)=>m?[X0+w,Y0+u]:[X0+u,Y0+w],sg=e<0?1:-1,ot=e<0?-1.7:23.7;
   for(let u=25;u<112;u+=28){const[x,y]=P(u,e);pt.push(...P(u,e+sg*1.7),7.35,0,0);if(nr){pbox(x-.10,y-.10,x+.10,y+.10,0,7.5,.05,.055,.065);const[x2,y2]=P(u,e+sg*1.9);pbox(Math.min(x,x2)-.08,Math.min(y,y2)-.08,Math.max(x,x2)+.08,Math.max(y,y2)+.08,7.45,7.6,.05,.055,.065)}}
   for(const u of[39,67,95])tr.push(...P(u,ot),hash(i*3+m,j,u+e)*7.99|0,1+.22*hash(i,j,u+e+m*9));
   if(nr)for(const u of[46,60,74,88])if(hash(i*5+m,j*3,u+e*7)<.62){const[x,y]=P(u,e<0?-1.75:23.75),fw=hash(i,j*7,u+e)<.85?(m?(e<0?-1:1):(e<0?1:-1)):(m?(e<0?1:-1):(e<0?-1:1));parked.push({x,y,h:m?(fw>0?0:Math.PI):fw>0?1.5708:-1.5708,k:hash(i,j,u*3+e)<.42?0:1,t:.05+hash(i+u,j,e+m)*.9})}}
  /* traffic lights at the four corners of the crossing */
  if(nr)for(const[a,b,ax,s1]of[[-.7,-.7,1,1],[22.7,22.7,1,-1],[22.7,-.7,0,1],[-.7,22.7,0,-1]]){const x=X0+a,y=Y0+b;pbox(x-.09,y-.09,x+.09,y+.09,0,5.2,.05,.05,.055);pbox(x-.24,y-.24,x+.24,y+.24,3.8,5.3,.02,.02,.022);lights.push({x,y,i,j,ax,s:s1})}
  if(t===2)for(let k=0;k<46;k++)tr.push(X0+32+hash(i,j,k+100)*70,Y0+32+hash(i,j,k+200)*70,hash(i,j,k+300)*7.99|0,1.1+.4*hash(i,j,k+320));
  if(!t){const x=i*B+W+7.5,y=j*B+W+7.5,S=75,dp=14;let nb=0;
  const put=(a,b,c,d,al)=>{nb++;const h=s_=>hash(i,j,nb*7+s_),T=h(1)*15.99|0,k=[-1,0,0,0,1][h(2)*4.99|0],fl=h(3)<.5,H=21+FH[T]*k,T2=(T+5)%16;
   front([a,b],[c,b],T,k,fl,.98);front([c,d],[a,d],T,k,!fl,.86);front([a,d],[a,b],T,k,fl,1.06);front([c,b],[c,d],T,k,!fl,.80);
   const wd=al?d-b:c-a,cu=Math.min(1,wd/18.75),R4=h(4),uv=(t_,row)=>[(t_%4)/4+.002,(t_%4+cu)/4-.002],vr=(m0,m1)=>[m0/42.625,m1/42.625];
   const top=(a,b,c,d,z,t_)=>{const[u0,u1]=uv(t_),r=t_>>2,dep=al?c-a:d-b,o_=(14-dep)/2,[v0,v1]=vr(r*14+o_+.1,r*14+14-o_-.1);
    if(al)q4([a,b,z],[a,d,z],[c,d,z],[c,b,z],u0,v0,u1,v1,1,2);else q4([a,d,z],[c,d,z],[c,b,z],[a,b,z],u0,v0,u1,v1,1,2);
    if(dep>13){const hu=HUT[t_];if(hu){let[hx,hy]=hu;/* metres from the left and top edge of the picture */const s_=wd/18.75*1/cu,p=al?[a+hy,b+hx*s_]:[a+hx*s_,d-hy];if(al)pbox(p[0]-3,p[1],p[0],p[1]+3.4,z,z+2.6,.10,.105,.115);else pbox(p[0],p[1],p[0]+3.4,p[1]+3,z,z+2.6,.10,.105,.115)}}};
   if(R4<.52){top(a,b,c,d,H,h(5)*7.99|0)}
   else{const I=2.9,Z=H+3.9,sl=h(6)*11.99|0,[u0,u1]=uv(sl),[v0,v1]=vr(28+(sl>>2)*4.875+.05,28+(sl>>2)*4.875+4.8),g=[.16,.11,.085];
    if(al){q4([a,d,H],[a,b,H],[a+I,b,Z],[a+I,d,Z],u0,v1,u1,v0,1.08,2);q4([c,b,H],[c,d,H],[c-I,d,Z],[c-I,b,Z],u0,v1,u1,v0,.84,2);plain([a,b,H],[c,b,H],[c-I,b,Z],[a+I,b,Z],...g);plain([c,d,H],[a,d,H],[a+I,d,Z],[c-I,d,Z],...g);top(a+I,b,c-I,d,Z,h(7)<.5?1:4);pbox(a+4,b+.1,a+6.4,b+.8,Z-1,Z+1.7,.17,.075,.05);pbox(c-5.4,d-.8,c-3.6,d-.1,Z-1,Z+1.5,.17,.075,.05)}
    else{q4([a,b,H],[c,b,H],[c,b+I,Z],[a,b+I,Z],u0,v1,u1,v0,1,2);q4([c,d,H],[a,d,H],[a,d-I,Z],[c,d-I,Z],u0,v1,u1,v0,.88,2);plain([a,d,H],[a,b,H],[a,b+I,Z],[a,d-I,Z],...g);plain([c,b,H],[c,d,H],[c,d-I,Z],[c,b+I,Z],...g);top(a,b+I,c,d-I,Z,h(7)<.5?1:4);pbox(a+.1,b+4,a+.8,b+6.4,Z-1,Z+1.7,.17,.075,.05);pbox(c-.8,d-5.4,c-.1,d-3.6,Z-1,Z+1.5,.17,.075,.05)}}};
  for(let a=0;a<4;a++){const w=S/4;put(x+a*w,y,x+a*w+w,y+dp,0);put(x+a*w,y+S-dp,x+a*w+w,y+S,0)}
  for(let a=0;a<3;a++){const w=(S-2*dp)/3;put(x,y+dp+a*w,x+dp,y+dp+a*w+w,1);put(x+S-dp,y+dp+a*w,x+S,y+dp+a*w+w,1)}
  for(let a=0;a<7;a++)tr.push(x+20+hash(i,j,a+400)*(S-40),y+20+hash(i,j,a+410)*(S-40),hash(i,j,a+420)*7.99|0,1.1+.3*hash(i,j,a+430))}}
 const tv=[];for(let k=0;k<tr.length;k+=4)for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])tv.push(tr[k],tr[k+1],tr[k+2],u,v,tr[k+3]);
 return{g:new Float32Array(o),p:new Float32Array(pt),t:new Float32Array(tv),parked,lights}};
const build=(ci,cj)=>{const n=4,L=[];parked=[];lights=[];for(const[k,b]of blocks)if(Math.max(Math.abs(b.i-ci),Math.abs(b.j-cj))>n+1)blocks.delete(k);
 for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const k=i+','+j;let b=blocks.get(k);if(!b){b=block(i,j);b.i=i;b.j=j;blocks.set(k,b)}L.push(b);if(Math.max(Math.abs(i-ci),Math.abs(j-cj))<3){parked.push(...b.parked);lights.push(...b.lights)}}
 for(const k of['g','p','t']){let m=0;for(const b of L)m+=b[k].length;gl.bindBuffer(gl.ARRAY_BUFFER,vb[k]);gl.bufferData(gl.ARRAY_BUFFER,m*4,gl.STATIC_DRAW);cnt[k]=m;m=0;for(const b of L){gl.bufferSubData(gl.ARRAY_BUFFER,m*4,b[k]);m+=b[k].length}}};
const use=(P,k,m)=>{gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,vb[k]);let o=0;P.at.forEach(([,n],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,P.n*4,o);o+=n*4});for(let i=P.at.length;i<3;i++)gl.disableVertexAttribArray(i);
 gl.uniform4f(P.u.C,cam.x,cam.y,cam.z,time%600);gl.uniform4f(P.u.R,cam.s,cam.c,cam.ps,cam.pc);gl.uniform4f(P.u.Q,cam.F,w,H,cam.cy/H);if(P.u.T)gl.uniform1f(P.u.T,m);if(P.u.M)gl.uniform4f(P.u.M,X,Y,Math.sin(dirM),Math.cos(dirM))};
const K=1.55;let zoom=1,sheet=[],gotS=0,tex={};
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
/* the colour a traffic light shows: 0 red, 1 amber, 2 green; my route always has green, as in the traffic model */
const lamps=e=>{const p=nodes.find(n=>n.i===e.i&&n.j===e.j&&n.s>s-32&&n.s<s+175);if(p)return(dirs[p.d][0]?1:0)===e.ax?2:0;const g=green(e.i,e.j),u=(clockT+hash(e.i,e.j,7)*20)%20;return g===e.ax?2:!e.ax&&u>=7&&u<8.4||e.ax&&u>=17&&u<18.4?1:0};
const drawMap=()=>{const r=map.getBoundingClientRect();if(!r.width)return;w=r.width;H=r.height;
 const p=at(s), a=at(s+10);from=Math.max(0,p.i-2);X=p.x;Y=p.y;const want=Math.atan2(a.x-p.x,a.y-p.y);head+=wrap(want-head)*.05;
 const back=56/zoom,z=40/zoom,A=.42+(1-zoom)*-.10,F=Math.max(w*.60,H*1.12,560),off=Math.tan(Math.atan(z/back)-A)*F;cam={x:X-Math.sin(head)*back,y:Y-Math.cos(head)*back,z,s:Math.sin(head),c:Math.cos(head),ps:Math.sin(A),pc:Math.cos(A),F,cy:H*(w<700?.80:.79)-off};
 if(!ready||gotS<3){const m=view(X,Y,0),me=$('me'),q=9.7*F/m[1];me.style.transform=`translate(${map.offsetLeft+w/2+F*m[0]/m[1]}px,${map.offsetTop+cam.cy-F*m[2]/m[1]}px) scale(${q/150})`}
 $('me').hidden=ready&&gotS>2;
 if(!ready)return;const q=Math.min(slow?1:1.75,devicePixelRatio||1),W1=Math.round(w*q),H1=Math.round(H*q);if(map.width!==W1||map.height!==H1){map.width=W1;map.height=H1}
 const ci=Math.round(X/B),cj=Math.round(Y/B);if(cell!==ci+','+cj){cell=ci+','+cj;build(ci,cj)}
 /* cars: pictures of my own 3D models, far ones first */
 const l=[],S0=[],put=(x,y,h,kind,tint,pk=0)=>{const dx=x-cam.x,dy=y-cam.y,D=dx*cam.s+dy*cam.c;if(D<8||D>430)return;S0.push([kind,D,x,y,wrap(h-Math.atan2(dx,dy)),tint,pk])};
 for(const c of cars)if(c.x<1e8){const h=c.ax?(c.dr>0?1.5708:-1.5708):(c.dr>0?0:Math.PI);put(c.x,c.y,h,c.sd<.45?0:1,.05+(c.sd*7.3%1)*.9);const ux=c.ax?c.dr:0,uy=c.ax?0:c.dr,away=ux*cam.s+uy*cam.c>-.15;if((c.x-cam.x)*cam.s+(c.y-cam.y)*cam.c>40)for(const e of[-1,1])l.push(c.x+ux*(away?-3.7:3.7)+uy*e*1.05,c.y+uy*(away?-3.7:3.7)-ux*e*1.05,1.3,away?3:2,0)}
 for(const c of parked)if(Math.abs(c.x-X)+Math.abs(c.y-Y)<330)put(c.x,c.y,c.h,c.k,c.t,1);put(X,Y,want,2,-1);dirM=want;
 for(const e of lights)if(e.s*(e.ax?Math.sin(head):Math.cos(head))>.2){const g=lamps(e),c=[Math.sin(head),Math.cos(head)];l.push(e.x-c[0]*.6,e.y-c[1]*.6,[5,4.55,4.1][g],4+g,0)}
 fillB('l',l,gl.DYNAMIC_DRAW);
 const R=[];for(let i=from;i<pts.length-1&&pts[i].s<s+560;i++){const o=pts[i].s<s?null:pts[i],b=pts[i+1];if(b.s<=s)continue;const N=o?pts[i-1]||o:{x:X,y:Y},P=o||{x:X,y:Y,s},dx=b.x-N.x,dy=b.y-N.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*4.2,ny=dx/L*4.2;R.push(P.x+nx,P.y+ny,.25,-1,P.s-s,P.x-nx,P.y-ny,.25,1,P.s-s)}
 fillB('r',R,gl.DYNAMIC_DRAW);
 gl.viewport(0,0,W1,H1);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clearColor(.150,.180,.262,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.r);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.f);use(P1,'g');gl.drawArrays(gl.TRIANGLES,0,cnt.g/9);gl.bindTexture(gl.TEXTURE_2D,tex.t);use(P5,'t');gl.drawArrays(gl.TRIANGLES,0,cnt.t/6);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);use(P3,'r',1);gl.drawArrays(gl.TRIANGLE_STRIP,0,cnt.r/5);
 gl.depthFunc(gl.GREATER);use(P3,'r',.26);gl.drawArrays(gl.TRIANGLE_STRIP,0,cnt.r/5);gl.depthFunc(gl.LEQUAL);
 if(gotS>2){const all=S0.sort((a,b)=>b[1]-a[1]);let i=0;while(i<all.length){const kd=all[i][0],o=[];for(;i<all.length&&all[i][0]===kd;i++){const[,,x,y,an,ti,pk]=all[i],g=an*57.2958/(kd>1?5:10)+(kd>1?18:0),g0=Math.floor(g),u_=Math.max(0,Math.min(1,(g-g0-.25)*2)),b=kd>1?Math.max(0,Math.min(35,g0)):(g0+36)%36,m=kd>1?Math.max(0,Math.min(35,g0+1)):(g0+37)%36,mx=Math.min(.999,u_)+pk*2;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(x,y,ti,u,v,b,m,mx)}
  fillB('c',o,gl.DYNAMIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,sheet[kd]);use(P4,'c',K);gl.drawArrays(gl.TRIANGLES,0,cnt.c/8)}}
 gl.blendFunc(gl.ONE,gl.ONE);use(P2,'p',q);gl.drawArrays(gl.POINTS,0,cnt.p/5);use(P2,'l',q);gl.drawArrays(gl.POINTS,0,cnt.l/5)};
const bind=(t,src)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([44,50,66,255]));if(src)gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,src?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&src)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
const loadS=()=>{const small=innerWidth<800?2:1;for(const k of['f','r','t'])tex[k]=bind(gl.createTexture());
 for(const[f,k,W_,H_]of[['fronts','f',2048,2048],['roofs','r',2048,1024],['trees','t',1024,512],['cars',0,2048,2048],['cars2',1,2048,2048],['mycar',2,2048,2048]]){const m=new Image;m.onload=()=>{const c=document.createElement('canvas');c.width=W_/small;c.height=H_/small;c.getContext('2d').drawImage(m,0,0,c.width,c.height);const t=bind(typeof k==='string'?tex[k]:gl.createTexture(),c);if(typeof k==='number'){sheet[k]=t;gotS++}if(box.offsetWidth)drawMap()};m.src='pics/'+f+'.webp'}};
try{if(gl)setup()}catch(e){console.warn(e.message)}
map.classList.toggle('flat',!ready);
const names=['Karl-Marx-Allee','Torstraße','Invalidenstraße','Chausseestraße','Friedrichstraße','Leipziger Straße'], txt=(i,x)=>{const e=$(i);if(e.textContent!==x)e.textContent=x};
const labels=()=>{const c=corners.find(x=>x.s>s-2);if(!c)return;const m=Math.max(0,Math.round((c.s-s)/10)*10);txt('dist',m?m+' m':root.lang==='de'?'Jetzt':'Now');txt('street',names[c.i%names.length]);$('turn').style.transform=c.k>0?'':'scaleX(-1)';txt('kmh',String(Math.round(v)));dial(wake===null?v:wake)};
const dial=x=>{$('needle').style.transform=`rotate(${x/240*260-130}deg)`;$('arc').style.strokeDashoffset=100-x/2.4};
/* ignition: logo, then the needle swings to the end and back, as in a real car */
let wake=null;const ignite=()=>{if(calm||location.hash.length>1&&location.hash!=='#home')return;box.classList.add('boot');wake=0;const t0=performance.now();setTimeout(()=>box.classList.remove('boot'),1150);const step=n=>{const q=(n-t0-1050)/1500;if(q>=1){wake=null;return}if(q>0)wake=q<.45?240*Math.sin(q/.45*Math.PI/2):50+190*(1+Math.cos((q-.45)/.55*Math.PI))/2;dial(wake);requestAnimationFrame(step)};requestAnimationFrame(step)};
const clock=()=>{const n=new Date(),f=x=>x.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});all('.clk').forEach(e=>e.textContent=f(n));txt('eta',f(new Date(+n+12*6e4)))};
let last=0, lag=.016, still0=0, held=calm, seen=true, raf=0;
const tick=n=>{raf=0;if(held||!seen||document.hidden||!box.offsetWidth)return;const dt=Math.max(0,Math.min(.05,(n-last)/1000||.016));last=n;
 traffic(dt);pace(dt);time+=dt;lag+=(dt-lag)*.03;if(lag>.03)slow=true;if(box.dataset.on==='map'||box.dataset.on==='auto')drawMap();else head=Math.atan2(at(s+10).x-X,at(s+10).y-Y);labels();raf=requestAnimationFrame(tick)};
const go=()=>{if(!raf&&!held){last=performance.now();raf=requestAnimationFrame(tick)}};
const still=()=>{drawMap();head=Math.atan2(at(s+10).x-X,at(s+10).y-Y);drawMap();labels()};
if(ready)loadS();still();clock();setInterval(clock,10000);
const hold=$('hold'),press=()=>hold.setAttribute('aria-pressed',held);press();hold.onclick=()=>{held=!held;press();held?0:go()};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;seen&&go()}).observe(box);
document.addEventListener('visibilitychange',go);addEventListener('hashchange',()=>setTimeout(()=>{if(box.offsetWidth){still();go()}},80));
new ResizeObserver(()=>{if(box.offsetWidth){drawMap()}}).observe(map);
/* what the middle shows: map, CarPlay, Android Auto or one tool */
const open=(k,app)=>{box.dataset.on=k;all('#live .tabs6 [data-go]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===k));all('#live [data-app]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.app===app));all('#live .info').forEach(e=>e.hidden=e.dataset.info!==app);if(k==='map'||k==='auto')requestAnimationFrame(()=>drawMap())};
all('#live [data-go]').forEach(b=>b.addEventListener('click',()=>b.dataset.go==='car'&&!b.closest('.tabs6')?box.querySelector('.tabs6 [data-go=car]').click():open(b.dataset.go)));all('#live [data-app]').forEach(b=>b.onclick=()=>b.getAttribute('aria-pressed')==='true'?open('map'):open('app',b.dataset.app));all('#live .shut').forEach(b=>b.onclick=()=>{const k=b.closest('.info').dataset.info;open('map');box.querySelector(`[data-app="${k}"]`).focus()});
all('#live .temp').forEach(e=>{const o=e.querySelector('output');e.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>o.value=(Math.max(16,Math.min(28,parseFloat(o.value)+(i?.5:-.5)))).toFixed(1))});
map.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;map.classList.add('flat')});map.addEventListener('webglcontextrestored',()=>{cell='';gotS=0;setup();loadS();map.classList.remove('flat')});
/* the car, turned by hand */
const car=$('turnt'),turnc=$('turnc'),spin=$('spin'),nn=a=>String(a*10).padStart(3,0);let now=3;
const turn=k=>{now=((k%36)+36)%36;spin.value=now;const a=now;if(!got&&a===3&&paint.plain())return;Promise.all([paint.load('car-k-'+nn(a)),paint.load('car-d-'+nn(a))]).then(([k,d])=>{if(a!==now)return;paint.mix(turnc,k,d);turnc.hidden=false},()=>{})};
let got=0,run=0;const fetchAll=()=>{if(got)return;got=1;for(let a=0;a<36;a++)for(const p of'kd')paint.load('car-'+p+'-'+nn(a)).catch(()=>{})};
/* 36 views: loaded when the vehicle page is about to be opened, not by every visitor */
const carTab=box.querySelector('.tabs6 [data-go=car]');for(const e of[carTab,$('own')])for(const k of['pointerenter','focus'])e.addEventListener(k,fetchAll,{once:true});
spin.oninput=()=>{clearInterval(run);turn(+spin.value)};
{let x0=null,k0=0;car.onpointerdown=e=>{clearInterval(run);x0=e.clientX;k0=+spin.value;car.setPointerCapture(e.pointerId)};car.onpointermove=e=>{if(x0!==null)turn(k0-Math.round((e.clientX-x0)/15))};car.onpointerup=car.onpointercancel=()=>x0=null}
const show=()=>{fetchAll();clearInterval(run);if(calm)return turn(14);let k=-21;run=setInterval(()=>{turn(k);if(++k>14)clearInterval(run)},75)};
box.querySelector('.tabs6 [data-go=car]').addEventListener('click',show);$('own').onclick=()=>box.querySelector('.tabs6 [data-go=car]').click();
/* zoom, paint, light and driving mode */
all('#live [data-z]').forEach(b=>b.onclick=()=>{zoom=Math.max(.8,Math.min(1.45,zoom*(b.dataset.z>0?1.16:.862)));if(held)drawMap()});
const one=(q,b)=>all(q).forEach(e=>e.setAttribute('aria-pressed',e===b));
/* the colour: big car, small car under the speed, car on the map */
let small='',mine=0;const coat=async done=>{if(box.dataset.on==='car'||box.dataset.on==='set'||got){clearInterval(run);turn(now)}if(!done)return;const my=++mine,o=$('own');
 try{if(paint.plain()){o.src='pics/suv-030.webp'}else{const[k,d]=await Promise.all([paint.load('car-k-030'),paint.load('car-d-030')]),c=document.createElement('canvas');c.width=1100;c.height=520;const u=await paint.url(paint.mix(c,k,d));if(my!==mine)return URL.revokeObjectURL(u);o.src=u;if(small)URL.revokeObjectURL(small);small=u}
  if(ready){const c=paint.plain()?await plainCar():await paint.sheet('mycar',innerWidth<800?1024:2048);if(my===mine&&ready){const t=bind(gl.createTexture(),c);if(sheet[2])gl.deleteTexture(sheet[2]);sheet[2]=t;drawMap()}}}catch{}};
const plainCar=async()=>{const m=await paint.load('mycar'),c=document.createElement('canvas');c.width=c.height=innerWidth<800?1024:2048;c.getContext('2d').drawImage(m,0,0,c.width,c.width);return c};
paint.on(coat);if(!paint.plain()){const w=setInterval(()=>{if(!ready||gotS>2){clearInterval(w);coat(true)}},150)}
all('#live [data-amb]').forEach(b=>b.onclick=()=>{one('#live [data-amb]',b);box.style.setProperty('--amb',b.dataset.amb)});
all('#live [data-mode]').forEach(b=>b.onclick=()=>{one('#live [data-mode]',b);sport=b.dataset.mode==='sport'?1:0;box.classList.toggle('sport',!!sport)});
all('#live [data-link]').forEach(b=>b.addEventListener('click',()=>location.hash=b.dataset.link));
open('map');go();ignite();addEventListener('lang',()=>labels());
});
