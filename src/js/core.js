const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const paths={
 tuner:'M7 3v9a5 5 0 0 0 10 0V3 M12 17v5 M5 3h4m6 0h4',
 play:'M8 4l13 8-13 8z M3 5v14',
 chart:'M5 20v-6m7 6V4m7 16V9',
 gear:'M10 3h4l.6 2.2 2 .9 2.1-1 2.1 3.4-1.7 1.8v3.4l1.7 1.8-2.1 3.4-2.1-1-2 .9L14 21h-4l-.6-2.2-2-.9-2.1 1-2.1-3.4 1.7-1.8v-3.4L3.2 8.5l2.1-3.4 2.1 1 2-.9Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 1 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6m3-9q6 6 0 12',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 arrow:'M5 12h14m-6-6 6 6-6 6'}
function icon(id){return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`}
const base=[40,45,50,55,59,64]
let names='EADGBE',oct=[2,2,3,3,3,4],targets=base,preset='standard'
function tunePreset(value){
 preset=value
 targets=base.map((m,i)=>m-(value==='half'?1:value==='drop'&&!i?2:0))
 names=targets.map(m=>'C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ')[m%12])
 oct=targets.map(m=>Math.floor(m/12)-1)
 $('#preset').value=value
 $('#strings').textContent=names.join(' ')
 mode(auto)
}
let selected=0,auto=true,page=0,ctx,stream,timer,job,version=0,mutedUntil=0,volume=.55,historyLog=[]
try{historyLog=JSON.parse(localStorage.getItem('xianLog')||'[]')}catch{}
function record(label){historyLog.unshift({label,date:new Date().toLocaleDateString()});try{localStorage.setItem('xianLog',JSON.stringify(historyLog))}catch{}}
function show(html){$('article').innerHTML=html;modal.showModal()}
$('#gear').innerHTML=icon('gear')
$('#gear').onclick=()=>show(`<h2>声音设置</h2><p>参考音和练习音量</p><input type="range" min="0" max="1" step=".05" value="${volume}" oninput="volume=+this.value" onchange="sound(selected)"><p>标准音高 A4 = 440 Hz</p><p>麦克风声音仅在本机分析。学习记录保存在当前浏览器。</p>`)
const freq=m=>440*2**((m-69)/12)
function tone(hz,delay=0,length=1.6){
 ctx??=new AudioContext();ctx.resume()
 const t=ctx.currentTime+delay
 for(const [i,a] of [1,.36,.17,.08,.04].entries()){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz*(i+1)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume*a*.34,t+.009);g.gain.exponentialRampToValueAtTime(.00001,t+length/(1+i*.23))
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+length)
 }}
function sound(i){mutedUntil=Date.now()+1700;tone(freq(targets[i]))}
function halt(){pauseSong();version++;clearInterval(timer);clearInterval(job);job=null;stream?.getTracks().forEach(t=>t.stop());stream=null}
function navigation(n){
 paths.book='M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
 $('nav').innerHTML=[3,0,1,4,2].map(i=>`<button class="${n===i?'chosen':''}" onclick="openPage(${i})">${icon(['tuner','play','chart','music','book'][i])}${i===4?'和弦拆解':pages[i]}</button>`).join('')
}
function openPage(n){
 if(n===4){if(page!==4||document.querySelector('#songSelect')){halt();location.href='theory.html'}return}
 if(page===4){if(n===3&&document.querySelector('#songSelect')){document.querySelector('#songSelect').focus();return}location.href='index.html#'+['tune','practice','records','songs'][n];return}
 go(n)
}
function go(n){
 halt();page=n;window.scrollTo(0,0);main.classList.toggle("player",n===3)
 navigation(n)
 ;[tuner,practice,records,songs][n]()
}
function tuner(){
 main.innerHTML=`<div class="row title"><h1>调音器<button aria-label="调音帮助" onclick="helpTune()">${icon('help')}</button></h1><div class="modes"><button onclick="mode(true)">自动</button><button onclick="mode(false)">手动</button></div></div>
 <div class="panels"><section class="meter"><div class="row"><span class="status"></span><small>A4 = 440 Hz</small></div>
 <div class="gauge"><div id="scale"></div><div id="note"></div></div>
 <div id="hint"></div><button class="primary" id="start" onclick="listen()"></button>
 </section><section class="guitar"><div class="row"><select aria-label="调弦方式" id="preset" onchange="tunePreset(this.value)"><option value="standard">标准调弦</option><option value="half">全弦降半音</option><option value="drop">Drop D</option></select><small id="strings"></small></div><div id="head"></div>
 <div class="legend">${icon('sound')} 点击弦钮试听参考音</div></section></div>
 <button class="next" onclick="go(3)"><span>${icon('play')}</span><div><b>调好音了？开始跟弹</b><small>跟着旋律和指法图弹一首歌</small></div>${icon('arrow')}</button>`
 tunePreset(preset);controls()
}
function helpTune(){show('<h2>第一次调音</h2><p>抱好吉他，最靠近脸的粗弦是 6 弦，最细的是 1 弦。先选好调弦方式，取下变调夹，再点弦钮听听 6 弦的声音。</p><p>开启麦克风，轻拨一根弦，不按品。自动模式会匹配最近的标准音。如果识别错弦，切到手动并选定弦。</p><p>偏低时稍微拧紧，偏高时稍微放松。每次只转一点再拨，确认转的是对应弦钮。遇到阻力或音高差很大时先停下检查。</p>')}
function mode(a){auto=a;document.querySelectorAll('.modes button').forEach((b,i)=>b.classList.toggle('on',i===+!a));drawHead();display()}
function pick(i){selected=i;mode(false);sound(i)}
function drawHead(){
 $('#head').innerHTML=headstock(selected)+repeat(6,i=>`<button aria-label="${6-i}弦 ${names[i]+oct[i]}" onclick="pick(${i})" class="peg ${i===selected?'active':''}" style="${i<3?'left':'right'}:2%;top:${pos(i)/4.6}%"><span>${names[i]}<sub>${oct[i]}</sub></span></button>`)
}
function controls(){
 $('.status').textContent=stream?'正在聆听':'等待拾音'
 $('#start').innerHTML=icon('mic')+(stream?'停止拾音':'开启麦克风')
}
function display(f=0){
 let i=selected,c=f?Math.round(1200*Math.log2(f/freq(targets[i]))):0
 $('#scale').innerHTML=dial(c)
 $('#note').innerHTML=`<strong>${names[i]}<sub>${oct[i]}</sub></strong><div>${(f||freq(targets[i])).toFixed(1)} Hz</div>`
 $('#hint').textContent=f?(Math.abs(c)<=5?'✓ 已调准':(c<0?'偏低 ':'偏高 ')+Math.abs(c)+' 音分'+(Math.abs(c)>150?' · 请检查选弦':c<0?' · 稍微拧紧':' · 稍微放松')):`请拨动第 ${6-i} 弦${i===0?'（最粗）':i===5?'（最细）':''}`
}
async function listen(){
 if(stream){halt();controls();display();return}
 const token=++version
 try{
 ctx??=new AudioContext();await ctx.resume()
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
 if(token!==version){s.getTracks().forEach(t=>t.stop());return}
 stream=s;controls()
 const analyser=ctx.createAnalyser();analyser.fftSize=4096;ctx.createMediaStreamSource(s).connect(analyser)
 const buf=new Float32Array(4096);let last=0,prev=0
 timer=setInterval(()=>{
 if(Date.now()<mutedUntil)return
 analyser.getFloatTimeDomainData(buf);let f=pitch(buf,ctx.sampleRate)
 if(!f){if(last&&Date.now()-last>950){last=prev=0;display()};return}
 if(prev&&Math.abs(f-prev)<f*.015)f=.4*f+.6*prev
 prev=f;last=Date.now()
 if(auto){
 const dist=targets.map(m=>Math.abs(Math.log2(f/freq(m)))),i=dist.indexOf(Math.min(...dist))
 if(i!==selected){selected=i;drawHead()}
 }
 display(f)
 },90)
 }catch{if(token===version){halt();controls();display();show('<h2>无法开启麦克风</h2><p>请确认设备有麦克风，并在浏览器中允许访问。手机请使用 HTTPS，电脑也可以使用 localhost。</p><p>你仍可点击每个弦钮听参考音，或进入练习室。</p>')}}
}
window.addEventListener('pagehide',halt)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page===0){halt();controls();display()}})



