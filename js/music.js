/* The music player: four own pieces, played by the browser itself */
(() => {
const $=i=>document.getElementById(i), all=q=>[...document.querySelectorAll(q)];
const box=$('live'), T=[
 {n:'Night Drive',c:'m0',l:168,b:96,ch:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],ar:[0,2,3,1,2,3,1,2],dr:1,w:'sawtooth'},
 {n:'City Lights',c:'m1',l:152,b:108,ch:[[50,57,62,65],[46,58,62,65],[41,57,60,65],[48,55,60,64]],ar:[3,2,1,2,3,1,2,0],dr:2,w:'triangle'},
 {n:'Blue Hour',c:'m2',l:176,b:122,ch:[[40,55,59,64],[36,55,60,64],[43,55,59,62],[38,54,57,62]],ar:[0,0,3,2,0,3,1,2],dr:3,w:'sawtooth'},
 {n:'On Air',c:'m3',l:144,b:84,ch:[[53,57,60,64],[52,55,59,62],[50,57,60,65],[48,55,59,64]],ar:[1,3,2,3,0,3,2,1],dr:1,w:'triangle'}];
let k=0, pos=41, on=!matchMedia('(prefers-reduced-motion:reduce)').matches, snd=false, then=performance.now(), ac, out, group, done=0, noise, vol=.7;
const f=m=>440*2**((m-69)/12), mm=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const start=()=>{if(ac)return ac.resume();ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=vol;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
/* everything already planned fades out, a fresh group begins */
const fresh=()=>{if(!ac)return;const old=group,n=ac.currentTime;if(old){old.gain.cancelScheduledValues(n);old.gain.setTargetAtTime(0,n,.04);setTimeout(()=>old.disconnect(),600)}
 group=ac.createGain();group.connect(out);const e=ac.createDelay(1),g=ac.createGain(),h=ac.createGain();e.delayTime.value=45/T[k].b;g.gain.value=.34;h.gain.value=.30;group.echo=ac.createGain();group.echo.connect(group);group.echo.connect(h);h.connect(e);e.connect(g);g.connect(e);e.connect(group);done=Math.ceil(pos/(15/T[k].b)-.001)};
const tone=(type,m,t,len,g,cut,to,at=.006)=>{const o=ac.createOscillator(),a=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.value=f(m);l.type='lowpass';l.frequency.value=cut;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+at);a.gain.setTargetAtTime(0,t+Math.max(at,len*.55),len*.22);o.connect(l);l.connect(a);a.connect(to);o.start(t);o.stop(t+len*2);return o};
const hit=(t,g,hz,len)=>{const s=ac.createBufferSource(),a=ac.createGain(),l=ac.createBiquadFilter();s.buffer=noise;l.type=hz>4000?'highpass':'bandpass';l.frequency.value=hz;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(l);l.connect(a);a.connect(group);s.start(t);s.stop(t+len)};
const kick=t=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(44,t+.11);a.gain.setValueAtTime(.55,t);a.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(a);a.connect(group);o.start(t);o.stop(t+.32)};
const play=(n,t)=>{const q=T[k],st=15/q.b,c=q.ch[Math.floor(n/32)%4],i=n%16,bar=Math.floor(n/16),end=bar*16*st>q.l-10,full=bar>3&&!end&&bar%16!==15;
 if(n%32===0)for(const m of c.slice(1))for(const de of[-6,6]){const o=tone('sawtooth',m,t,st*32,.030,q.w==='sawtooth'?820:620,group,.7);o.detune.value=de}
 if(full&&(q.dr===3?i%2===0:i%8===0||i===6||i===11))tone('triangle',c[0]-12+(q.dr===3&&i%4===2?12:0),t,st*1.7,.26,420,group);
 if(i%2===0&&bar%8!==7)tone(q.w,c[q.ar[(i/2+(bar%2)*3)%8]]+12,t,st*1.5,q.w==='sawtooth'?.055:.10,1500+900*Math.sin(n/40),group.echo);
 if(full){if(q.dr===1?i===0||i===10:q.dr===2?i%8===0:i%4===0)kick(t);if(i===4||i===12)hit(t,.13,1700,.16);if(i%2===0)hit(t,i%4===2?.055:.028,8200,.05)}};
const plan=()=>{if(!snd||!on||!ac||!group)return;const st=15/T[k].b,n=ac.currentTime;while(done*st<pos+.35){const t=n+done*st-pos;if(t>n-.02&&done*st<T[k].l-1)play(done,Math.max(n,t));done++}};
/* what the display shows */
const icon=()=>{all('#live [data-m=play]').forEach(b=>{b.classList.toggle('on',on);{const n=on?'Pause':'Play';b.dataset.en=n;b.setAttribute('aria-label',on||document.documentElement.lang!=='de'?n:'Abspielen')}});all('#live [data-m=sound]').forEach(b=>{b.classList.toggle('on',snd);b.setAttribute('aria-pressed',snd)});box.classList.toggle('playing',on)};
const paint=()=>{const p=pos/T[k].l;all('#live .t0').forEach(e=>e.textContent=mm(pos));all('#live .seek').forEach(e=>{e.style.setProperty('--p',p*100+'%');const r=e.querySelector('input');if(document.activeElement!==r||!r.matches(':active'))r.value=Math.round(p*1000);r.setAttribute('aria-valuetext',mm(pos)+' / '+mm(T[k].l))})};
const song=()=>{all('#live .ttl').forEach(e=>e.textContent=T[k].n);all('#live .t1').forEach(e=>e.textContent=mm(T[k].l));all('#live .cov').forEach(e=>{if(!e.src.endsWith(T[k].c+'.webp'))e.src='pics/'+T[k].c+'.webp'});all('#live .list6 button').forEach((b,i)=>b.setAttribute('aria-current',i===k));paint();icon()};
const pick=(i,p=0)=>{k=(i+T.length)%T.length;pos=p;song();fresh();plan()};
$('list6').innerHTML=T.map((q,i)=>`<li><button type="button" data-i="${i}"><img src="pics/${q.c}.webp" alt="" width="320" height="320" loading="lazy"><b>${q.n}</b><span class="eq6" aria-hidden="true"><i></i><i></i><i></i></span><small>${mm(q.l)}</small></button></li>`).join('');
all('#live .wv').forEach(e=>e.innerHTML=Array.from({length:44},(_,i)=>`<i style="height:${Math.round(24+38*Math.abs(Math.sin(i*1.7))+34*Math.abs(Math.sin(i*.61+1)))}%;--d:${-(i*37%90)/100}s"></i>`).join(''));
const act={play(){on=!on;icon();if(on){fresh();plan()}else if(group)group.gain.setTargetAtTime(0,ac.currentTime,.03)},next(){pick(k+1)},prev(){pick(pos>4?k:k-1)},sound(){snd=!snd;icon();if(snd){start();fresh();plan()}else if(group)group.gain.setTargetAtTime(0,ac.currentTime,.04)}};
all('#live [data-m]').forEach(b=>b.onclick=()=>act[b.dataset.m]());
all('#live .list6 button').forEach(b=>b.onclick=()=>{on=true;pick(+b.dataset.i)});
all('#live .seek input').forEach(r=>{r.oninput=()=>{pos=Math.min(T[k].l-1,r.value/1000*T[k].l);paint();fresh()}});
all('#live .vol6').forEach(r=>r.oninput=()=>{vol=r.value/100;if(out)out.gain.setTargetAtTime(vol,ac.currentTime,.03);if(!snd&&vol)act.sound()});
setInterval(()=>{const n=performance.now(),dt=(n-then)/1000;then=n;if(!on)return;pos+=dt;if(pos>=T[k].l)pick(k+1);else{plan();if(!document.hidden)paint()}},100);
song();
})();
