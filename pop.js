// Local recordings are the clock for the chord, lyric and rhythm displays.
window.popPractice=(()=>{
 Object.assign(shapes,{Am7:['x02010','002010'],Dm:['xx0231','000231'],B7:['x21202','021304'],E7:['020100','020100'],Fm:['xxx111','000111'],'Bm7♭5':['xx0201','000201']})
 const current=()=>popSongs.find(s=>s.id===location.hash.slice(1))
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 let audio,raf,song,rate=.75
 const options=()=>'<optgroup label="原声跟弹 · 六线谱">'+popSongs.map(s=>`<option value="${s.id}" ${current()===s?'selected':''}>${s.title} · ${s.artist}</option>`).join('')+'</optgroup>'
 function pause(){
  cancelAnimationFrame(raf)
  audio?.pause()
  if($('#popPlay'))$('#popPlay').textContent='▶ 开始跟弹'
 }
 function chooseSong(id){
  pause()
  if(popSongs.some(s=>s.id===id))location.hash=id
  else choose(Number(id))
 }
 function preview(ch){
  if(!$('#popPlay'))return false
  pause()
  let delay=0
  Array.from(shapes[ch][0],(v,i)=>{
   if(v!=='x'){tone(freq(base[i]+Number(v)+song.capo),delay,1.6);delay+=.045}
  })
  return true
 }
 function render(){
  pause()
  song=current()
  if(!song){audio=null;return false}
  const {file,artist,title,capo,tip,sections,beats,end}=song
  const score=guitarTab.arrange(beats,song.id,end,sections)
  const lyrics=window.popLyrics?.[file]||[]
  const a=audio=new Audio('local-audio/pop'+file+'.mp3')
  a.preservesPitch=true
  a.playbackRate=rate
  let prevSlot=-2,demo=false,loop=null,prevBeat=-2,prevLine=-2,prevChord,prevDone=false
  const kit=capo?'变调夹 '+capo+' 品':'不用变调夹'
  main.classList.add('accompany')
  main.innerHTML=`<div class="row title"><h1>歌曲跟弹<button id="popHelp" aria-label="跟弹帮助">${icon('help')}</button></h1>
  <select aria-label="选择歌曲" id="popChoose">${options()}<optgroup label="其他曲目">${tunes.map((s,i)=>`<option value="${i}">${s.title}</option>`).join('')}</optgroup></select></div>
  <section class="stage popStage">
  <div class="row"><div><h2>${title}</h2><small>${artist} · 六线谱 · <strong>${kit}</strong></small></div>
  <select id="popPart" aria-label="选择乐段"><option value="-1">从头听</option>${sections.map((s,i)=>`<option value="${i}">${s.name}　${stamp(s.start)}</option>`).join('')}</select></div>
  <div class="popWords"><button id="popBefore" aria-label="跳到上一行"></button><div id="popText"></div><button id="popAfter" aria-label="跳到下一行"></button></div>
  <div class="tabScore"></div><div class="tabHint"></div>
  <div class="row popSeek"><small id="popTime"></small><input type="range" id="popSeek" min="0" max="${end}" step=".01" value="0" aria-label="原声进度"><small id="popEnd">${stamp(end)}</small></div>
  <div class="popTools"><select id="popRate" aria-label="原声速度">${[.5,.65,.75,.85,1].map(x=>`<option value="${x}" ${x===rate?'selected':''}>${x===1?'原速':x+' ×'}</option>`).join('')}</select>
  <div><button id="popPrev" aria-label="上一句">❮</button><button id="popPlay">▶ 开始跟弹</button><button id="popNext" aria-label="下一句">❯</button></div>
  <select id="popLoop" aria-label="循环范围"><option>全曲播放</option><option>单句循环</option><option>乐段循环</option></select></div>
  </section>
  <div class="fingerbar popHand"><div id="now"></div><div id="soon"></div><aside class="strum"><button id="tabSound" aria-pressed="false">跟谱示范</button></aside></div>
  <p class="popNote">${tip}　<button id="popStart">从主歌练起 ↗</button></p>`
  const play=$('#popPlay'),seek=$('#popSeek'),part=$('#popPart'),loopMode=$('#popLoop')
  const li=t=>lyrics.findLastIndex(l=>l[0]<=t)
  const bi=t=>beats.findLastIndex(b=>b.t<=t+.0005)
  const time=()=>a.currentTime
  const sectionAt=t=>sections.findLastIndex(s=>s.start<=t)
  function update(force=false){
   const t=time(),line=li(t),beat=bi(t),done=t>=end,section=sectionAt(t)
   seek.value=t
   $('#popTime').textContent=stamp(t)
   if(force||line!==prevLine||part.value!==String(section)||done!==prevDone){
    prevDone=done
    const gap=titlesGap(line)
    $('#popBefore').textContent=lyrics[line-1]?.[1]||''
    $('#popText').textContent=done?'尾声 · 让声音自然结束':gap?sections[section]?.name||'前奏':lyrics[line]?.[1]||'前奏'
    $('#popAfter').textContent=lyrics[line+1]?.[1]||''
    part.value=section
    prevLine=line
   }
   function titlesGap(k){
    const name=sections[section]?.name||''
    return k<0||(/间奏|尾奏|尾声/.test(name)&&lyrics[k][0]<sections[section].start-4)
   }
   const slot=done?score.length:score.findLastIndex(n=>n.t<=t+.0005)
   if(force||slot!==prevSlot){
    guitarTab.draw($('.tabScore'),score,slot,i=>{
     const listen=a.paused
     jumpTo(score[i].t)
     if(listen)guitarTab.preview(score[i],capo)
    })
    if(!a.paused&&demo&&slot>=0&&slot<score.length&&slot!==prevSlot)guitarTab.preview(score[slot],capo)
    prevSlot=slot
   }
   const index=done?beats.length:beat
   if(!force&&prevBeat===index)return
   prevBeat=index
   const now=Math.max(0,index),b=beats[now],ch=b?.ch
   const next=beats.find((v,k)=>k>now&&v.ch!==ch)
   if(force||ch!==prevChord||beat===0||beat<0){
    prevChord=ch
    $('#now').innerHTML=chartFor(ch||'休止',beat<0?'准备':'和弦参考')
    $('#soon').innerHTML=next?chartFor(next.ch,'下一和弦'):'<small>本曲结束</small>'
   }
  }
  function setLoop(){
   const t=time(),k=li(t),s=sections[sectionAt(t)]
   loop=loopMode.selectedIndex===1?[lyrics[k]?.[0]??0,lyrics[k+1]?.[0]??a.duration]:loopMode.selectedIndex===2?[s?.start??0,s?.end??sections[0].start]:null
  }
  function jumpTo(t){
   a.currentTime=Math.max(0,Math.min(t,a.duration||end))
   setLoop();update(true)
  }
  function tick(){
   if(audio!==a||a.paused)return
   if(loop&&time()>=loop[1])a.currentTime=loop[0]
   update()
   raf=requestAnimationFrame(tick)
  }
  function start(){
   if(demo&&prevSlot>=0&&score[prevSlot]&&Math.abs(time()-score[prevSlot].t)<.04)guitarTab.preview(score[prevSlot],capo)
   if(a.ended)jumpTo(0)
   a.volume=volume*(demo ? .32 : 1)
   a.playbackRate=rate
   a.play().then(()=>{if(audio!==a||a.paused)return;play.textContent='Ⅱ 暂停';cancelAnimationFrame(raf);tick()}).catch(e=>{if(e.name!=='AbortError'&&audio===a)$('#popText').textContent='无法读取本地 MP3'})
  }
  play.onclick=()=>a.paused?start():pause()
  a.onended=()=>{
   if(audio!==a||!$('#popPlay'))return
   if(loop){a.currentTime=loop[0];start();return}
   pause();play.textContent='▶ 再弹一次';record('原声跟弹 · '+title)
  }
  a.onloadedmetadata=()=>{if(audio!==a||!$('#popPlay'))return;seek.max=a.duration;$('#popEnd').textContent=stamp(a.duration);setLoop();update(true)}
  window.scrollTo(0,0)
  $('#popChoose').onchange=e=>chooseSong(e.target.value)
  part.onchange=()=>jumpTo(sections[+part.value]?.start??0)
  $('#popStart').onclick=()=>{jumpTo(sections.find(s=>s.name.includes('主歌')).start);window.scrollTo(0,0)}
  $('#tabSound').onclick=e=>{
   demo=!demo
   e.currentTarget.setAttribute('aria-pressed',demo)
   a.volume=volume*(demo ? .32:1)
   if(demo){ctx??=new AudioContext();ctx.resume()}
  }
  $('#popRate').onchange=e=>{rate=+e.target.value;a.playbackRate=rate}
  loopMode.onchange=()=>{setLoop();if(loop)jumpTo(loop[0])}
  seek.oninput=()=>jumpTo(+seek.value)
  $('#popPrev').onclick=$('#popBefore').onclick=()=>jumpTo(lyrics[li(time())-1]?.[0]??0)
  $('#popNext').onclick=$('#popAfter').onclick=()=>jumpTo(lyrics[li(time())+1]?.[0]??end)
  $('#popHelp').onclick=()=>{pause();show(`${guitarTab.help}<h2>${title}</h2><p>标准调弦，${kit}。指法图从粗到细是 6 到 1 弦，从变调夹或琴枕往下数品。○ 空弦，× 不弹，1 到 4 是食指到小指。点指法图试听。</p><p>先选「只弹低音」，看提示拨一根弦。再选下扫，箭头时拨弦，横线时保持。点节拍格可从这一拍开始，点上下行歌词可以换句。</p><p>${tip}</p><p>歌词取自本地 LRC。和弦与节奏按录音简化，转调、切分和自由速度处可能有偏差。</p>`)}
  update(true)
  return true
 }
 window.addEventListener('pagehide',pause)
 return {render,options,choose:chooseSong,preview,pause,route(){if(current()||$('#popPlay')&&!['#prince','#sunny'].includes(location.hash)){go(3);return true}return false}}
})()
