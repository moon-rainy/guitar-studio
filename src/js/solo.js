page=4
navigation(3)
;(()=>{
const qs=q=>document.querySelector(q)
const routeId=()=>location.hash.slice(1).split('-')[0]
const drill=training.drills.find(d=>d.id===routeId())
const song=drill?training.load(drill):studioLibrary.load(routeId())
const grade=training.label(training.grades[song.id][0])
const options=list=>list.map(([id,title,artist])=>`<option value="${id}" ${song.id===id?'selected':''}>${title} · L${training.grades[id][0]} · ${artist}</option>`).join('')
const {times:soloTimes,info:soloData,tempo,rows}=song
const count=rows.length,prince=song.id==='prince',recorded=!!song.file
const empty=rows.map(seq=>seq.every(n=>n.rest))
const findings=rows.flatMap((seq,i)=>seq.flatMap(n=>(n.voices||[]).filter(v=>v.assessment).map(v=>({i,n,v}))))
const categories=['推定补音','待核对','推定保留'].filter(label=>findings.some(item=>item.v.assessment[0]===label))
const prefKey=prince?'soloPractice':'studio:'+song.id
document.title=song.title+' · 弦间练习室'
let row=0,loop=!drill,rate=drill||prince?40:tempo*.75,melody=song.id!=='pressure',back=false,click=!!drill,bass=false,at=0,active=false,frame,mix,clockStart,scheduled
try{
 if(!drill)localStorage.setItem('studioSong',song.id);const cfg=JSON.parse(localStorage.getItem(prefKey))
 if(cfg&&soloData[cfg.row]){row=cfg.row;rate=cfg.rate}
}catch{}

function save(){try{localStorage.setItem(prefKey,JSON.stringify({row,rate,revision:3}))}catch{}}
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const labels=song.opens.slice().reverse().map(p=>'C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ')[p%12])
const compound=song.meter==='6/8'
function grid(i){
 if(!compound)return Array.from({length:8},(_,j)=>[j*4,j%4+1])
 const start=soloTimes[i],end=soloTimes[i+1],ticks=[]
 for(let j=Math.max(0,Math.ceil((start-.85)*3-1e-6));.85+j/3<end-1e-6;j++)
  ticks.push([Math.max(0,(.85+j/3-start)*32/(end-start)),j%6+1])
 return ticks
}
const grids=rows.map((_,i)=>grid(i))
const nums=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
const harmony=(t,i=row)=>song.chords[i].findLast(c=>c.t<=t)||song.chords[i][0]
const speeds=drill?[25,30,35,40,45,50,55,60]:prince?[24,32,40,48,56,63.5]:[.4,.5,.65,.75,.85,1].map(x=>x*tempo)
if(!speeds.includes(rate))rate=speeds[3]
main.innerHTML=`<div class="row soloTitle"><div><small>${grade}　/　${song.artist}　/　${song.type}</small><h1>${song.title} <button id="help" aria-label="怎样看六线谱">${icon('help')}</button></h1></div><select id="songSelect" aria-label="选择歌曲或基本功"><optgroup label="歌曲">${options(training.menu)}</optgroup><optgroup label="基本功">${options(training.drillsMenu)}</optgroup></select></div>
<section class="studio">
<div class="row phrase"><select aria-label="选择乐句" id="phrase">${soloData.map((x,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')}　${x.name}${empty[i]?' · 未检出起音':''}</option>`).join('')}</select><a id="video" target="_blank" rel="noopener"></a></div>
<div class="segments">${soloData.map((x,i)=>`<button aria-label="第 ${i+1} 句" class="${empty[i]?'gap':''}" title="${x.name}${empty[i]?' · 未检出起音':''}" data-row="${i}">${i+1}</button>`).join('')}</div>
<div class="row"><small id="tuning"></small><small id="status" aria-live="polite"></small></div>
<div id="studioLyrics" hidden></div><p id="notice" hidden>本句未检出清晰的吉他起音，可能有上一句的延音。可听原声对照，或跳到下一句有谱的位置。</p><div class="scorePair"><div class="scrolltab"><div id="tab"></div></div>
<aside id="hand" aria-label="实时左手指法"></aside></div>
<div class="check-note"><span id="readout"></span><button id="snippet">▶ 回听这一音</button></div>
<div class="row bar"><select id="speed" aria-label="跟练速度">${speeds.map(v=>`<option value="${v}">${+v.toFixed(1)} BPM · ${Math.round(v/tempo*100)}%</option>`).join('')}</select>
<div class="buttons"><button id="prev" aria-label="上一句">❮</button><button id="play">▶ 开始跟练</button><button id="next" aria-label="下一句">❯</button></div>
<div class="steps"><button id="stepBack" aria-label="上一音">−</button><button id="step">逐音练习 →</button></div></div>
<div class="switches"><button id="original">原声对照</button><button id="guitar">吉他分轨</button><button id="backing">去吉他伴奏</button><button id="loop">单句循环</button><button id="melody">主音</button><button id="back">和弦伴奏</button><button id="click">节拍</button><button id="bass">加低音</button></div>
</section>
<input hidden id="file" type="file" accept="audio/*"><div class="lessons"><section id="relation"></section></div>
<details><summary>练习顺序与记谱说明</summary>
<p>六线谱最上方是最细的 1 弦，0 代表空弦。数字上下对齐时一起拨，细线表示延音。蓝色横条表示一根手指同时覆盖的弦，右手只拨当前数字对应的弦。绿色是当前指法，蓝色是建议保留的手指，灰色是下一音。左右手指法均为练习建议。右手按粗弦到细弦的顺序列出。遇到分组箭头，先弹箭头左边的一组，再松手接右边的一组。手指编号从 1 到 4 分别是食指、中指、无名指和小指。</p>
<p>先用逐音练习熟悉位置，再慢速循环。点谱上的数字可定位试听。关闭单句循环可连弹全曲。和弦与低音是额外的教学伴奏。</p>
<p id="legend"></p>
${prince?'<p>前 18 句沿用校订的现场独奏谱，后续为分轨转谱。<a href="exports/Do-Me-Baby-Solo.csv" download>独奏逐音表</a>　<a href="exports/Do-Me-Baby-Solo.mid" download>独奏 MIDI</a></p>':''}
<a href="theory.html">学习和弦构成 ↗</a></details>
<details id="audit" ${findings.length?'':'hidden'}>
<summary>校谱与录音对照</summary><div class="auditbar"><select id="filter" aria-label="校谱分类">${categories.map(label=>'<option value="'+label+'">'+label+' · '+findings.filter(item=>item.v.assessment[0]===label).length+' 音</option>').join('')}</select><button id="auditNext">下一处 →</button><a href="exports/音符校订.csv" download>导出全表</a></div>
<p id="reason"></p><button id="compare" hidden>听对应乐句</button></details>
`
if(drill){
 qs('.phrase').innerHTML='<span>'+song.focus+'</span><a href="index.html#practice">返回练习室</a>'
 for(const id of ['.segments','#prev','#next','#back','#bass'])qs(id).hidden=true
 qs('#melody').textContent='示范音'
 qs('#loop').textContent='循环八拍'
 qs('#studioLyrics').hidden=false
 qs('#studioLyrics').textContent=song.tip
 qs('#studioLyrics').classList.add('exerciseCue')
}
if(!drill){
 const prep=training.drills.find(d=>d.id===training.prep[song.id])
 if(prep)qs('#relation').insertAdjacentHTML('afterend','<a class="prepLink" href="solo.html#'+prep.id+'">配套练习 · L'+prep.level+' '+prep.title+' →</a>')
}
qs('#songSelect').onchange=e=>{mute();location.href='solo.html#'+e.target.value}
qs('#help').onclick=()=>show('<h2>六线谱逐句练习</h2>'+qs('details').innerHTML.split('</summary>')[1])
const tracks=recorded?{original:new Audio('local-audio/'+song.file+'.mp3'),guitar:new Audio('local-audio/'+song.file+'-guitar.flac'),backing:new Audio('local-audio/'+song.file+'-backing.flac')}:{}
for(const id of ['original','guitar','backing','snippet'])qs('#'+id).hidden=!recorded
let original=tracks.original
function trackError(e){
 if(e.name==='AbortError')return
 mute()
 qs('#status').textContent=original===tracks.original?'原声不可用，请选择本地 MP3':'找不到分轨，请切换原声对照'
 qs('#file').hidden=original!==tracks.original
}
if(original){original.preload='auto';original.preservesPitch=true}
let useOriginal=false,notes=[],seen='',stepStarted=false
// Start on playable notation even when optional recordings are unavailable.
if(recorded&&row===0&&empty[0]){
 const first=empty.indexOf(false)
 if(first>=0)row=first
}
const technique={q:'轻拨 · 用平常一半的力度带过','~':'揉弦 · 音稳定后轻晃','/':'滑音 · 沿同一弦滑入','h':'击弦 · 左手敲响','p':'勾弦 · 松指带响','b':'推全音 · 可直接按目标品'}
const finger=['空弦','食指','中指','无名指','小指']
const y=s=>46+(s-1)*28
const x=t=>(100*t/32)+'%'
const find=t=>notes.findLast(n=>n.t<=t)
function thumb(t,ns=notes,i=row){
 if(!prince||i>=18)return harmony(t,i).bass
 const n=ns.find(v=>v.t===t&&!v.rest)
 if(t===16&&n){
  if(n.fret>=9)return [6,11]
  if(n.fret<4&&n.string!==4)return [4,1]
 }
 if(t===24&&n?.fret>=8)return [5,11]
 return harmony(t).bass
}
function parse(i){return rows[i]}
function updateButtons(){
 for(const [id,val] of Object.entries({loop,melody,back,click,bass,original:useOriginal&&original===tracks.original,guitar:useOriginal&&original===tracks.guitar,backing:useOriginal&&original===tracks.backing})){
 const el=qs('#'+id);el.classList.toggle('on',val);el.setAttribute('aria-pressed',val)
 }
 for(const id of ['back','melody','click','bass'])qs('#'+id).disabled=useOriginal
 qs('#play').textContent=active?'Ⅱ 暂停':useOriginal?(original===tracks.guitar?'▶ 播放吉他':original===tracks.backing?'▶ 播放伴奏':'▶ 播放原声'):'▶ 开始跟练'
 qs('#speed').value=rate
}
// Keep ringing strings visible across phrase boundaries without re-plucking them.
function ringing(i){
 const held=[]
 for(let j=i-1;j>=0&&soloTimes[i]-soloTimes[j+1]<5;j--){
  const unit=(soloTimes[j+1]-soloTimes[j])/32
  for(const n of rows[j]) for(const v of n.voices||[]){
   if(!v.duration)continue
   const end=soloTimes[j]+(n.t+v.delay+v.duration)*unit
   if(end>soloTimes[i]+.035)held.push({...v,until:Math.min(32,(end-soloTimes[i])*32/(soloTimes[i+1]-soloTimes[i]))})
  }
 }
 return held
}
function render(){
 save();notes=parse(row);seen=''
 if(!drill){
 qs('#phrase').value=row
 qs('#tuning').textContent=song.tuning+(compound?' · 6/8 拍 · 每拍三音':'')
 const video=qs('#video')
 video.textContent=prince?'现场 '+stamp(soloTimes[row])+' ↗':song.id==='sunny'?'导入歌词':stamp(soloTimes[row])+' – '+stamp(soloTimes[row+1])
 if(prince)video.href='https://www.youtube.com/watch?v=o5RguQlSBd8&t='+Math.floor(soloTimes[row]-.6)+'s'
 if(song.id==='sunny')video.onclick=editLyrics
 }else qs('#tuning').textContent=song.tuning+' · 保持放松'
 for(const el of document.querySelectorAll('[data-row]'))el.hidden=Math.floor(+el.dataset.row/18)!==Math.floor(row/18)
 qs('#notice').hidden=!empty[row]
 qs('#step').textContent=empty[row]?'下个有谱乐句 →':'逐音练习 →'
 qs('#snippet').disabled=empty[row]

 document.querySelectorAll('[data-row]').forEach((el,i)=>el.classList.toggle('on',i===row))
 const tab=qs('#tab')
 const gap=Math.min(1,...notes.slice(1).map((v,j)=>v.t-notes[j].t))
 tab.style.minWidth=Math.min(3000,Math.ceil((drill?(song.id==='offbeat'?180:300):832)/gap))+'px'
 tab.innerHTML=song.chords[row].map((ch,i)=>`<span class="chordlabel" style="left:${x(ch.t)}">${ch.name}</span>`).join('')+
 labels.map((l,i)=>`<div class="wireline" style="top:${y(i+1)}px"><small>${i+1} ${l}</small></div>`).join('')+
 grids[row].map(([t,num])=>`<div class="tick" style="left:${x(t)}"><small>${num}</small></div>`).join('')+[...grids[row].filter(p=>p[1]===1).map(p=>p[0]),32].map(t=>`<div class="measure" style="left:${x(t)}"></div>`).join('')+
 ringing(row).map(v=>`<div class="sustain" title="上一句延音 · ${v.string} 弦 ${v.fret} 品" style="top:${y(v.string)-1}px;left:0;width:${x(v.until)}"></div>`).join('')+
 notes.map(n=>n.rest?'':(n.voices||[n]).map(v=>`<div class="sustain" style="top:${y(v.string)-1}px;left:${x(n.t)};width:calc(${x(Math.min(32-n.t,v.duration??n.len))} - 9px)"></div><button data-t="${n.t}" aria-label="${v.string} 弦 ${v.fret} 品" class="num ${v.assessment?.[0]==='推定补音'?'supplement':v.assessment?.[0]==='推定保留'?'likely':v.assessment||n.review&&!n.voices.some(w=>w.assessment)?'uncertain':''}" style="top:${y(v.string)}px;left:${x(n.t)}">${v.fret}${n.fx?'<sup>'+(n.fx==='q'?'轻':n.fx)+'</sup>':''}</button>`).join('')).join('')+
 (bass&&!useOriginal?song.chords[row].map(({t})=>{
 const [str,f]=thumb(t)
 return `<button class="num low" data-t="${t}" style="top:${y(str)}px;left:${x(t)}">${f}</button>`
 }).join(''):'')+'<div class="beatcursor"></div>'
 qs('#legend').textContent=drill?'四拍预备，随后跟练八拍。默认 40 BPM，完成一轮后放松双手。':recorded?'原声、吉他分轨和去吉他伴奏可切换，再点同一按钮返回合成音。回听使用当前录音。分轨可能串音或丢音，橙色虚线为待核对音，谱面蓝色边框为推定保留，紫色边框为推定补音。弦位、手指及奏法为推定。轻表示轻拨，~ 音高波动（可能是揉弦），/ 滑入，h 击弦，p 勾弦，b 推弦。':'本曲没有对应原录音，谱面为教学编配。'

 updateButtons();draw(at)
}
const desc=n=>n?.voices?.length>1?n.voices.map(v=>v.string+'弦'+v.fret+'品').join(' + '):n&&!n.rest?n.string+' 弦 '+(n.fret?n.fret+' 品 · '+finger[n.f]:'空弦'):'休止'
function hand(n,next){
 const f=n.fret
 const start=n.position??Math.max(1,Math.min(f-2,...(n.voices||[]).filter(v=>v.fret).map(v=>v.fret)),...(n.voices||[]).map(v=>v.fret-4))
 const xp=v=>v===0?43:64+(v-start+.5)*64
 const yp=v=>26+16*(v-1)
 const bars=(n.barres||[]).map(({from,to,fret,f})=>`<path class="barre" d="M${xp(fret)} ${yp(from)}V${yp(to)}" stroke="#75cce6" stroke-width="16" stroke-linecap="round"><title>${finger[f]}横按 ${fret} 品 · ${from} 到 ${to} 弦</title></path>`).join('')
 const dot=(v,current)=>!v||v.rest||v.fret>start+4||v.fret&&v.fret<start?'':`<circle cx="${xp(v.fret)}" cy="${yp(v.string)}" r="9" fill="${current===2?'#75cce6':current?'#c0f869':'#25282b'}" stroke="${current?'#c0f869':'#ddd'}"/><text x="${xp(v.fret)}" y="${yp(v.string)+4}" fill="${current?'#111':'#eee'}" text-anchor="middle" font-size="14" font-weight="bold">${v.f}</text>`
 return `<svg viewBox="0 0 395 120">${repeat(6,i=>`<path d="M35 ${yp(i+1)}H384" stroke="${n.voices.some(v=>v.string===i+1)?'#c0f869':'#727879'}" stroke-width="${.8+i*.23}"/><text x="12" y="${yp(i+1)+4}" fill="#b4b8b8" font-size="12">${i+1}</text><path d="M${64+64*i} 20v92" stroke="#838885" stroke-width="${i||start!==1?1:4}"/>`)}${repeat(5,i=>`<text x="${xp(start+i)}" y="12" text-anchor="middle" fill="#aaa" font-size="12">${start+i} 品</text>`)}${(next?.voices||[]).map(v=>dot(v,false)).join("")}${bars}${(n.keep||[]).map(v=>dot(v,2)).join("")}${(n.voices||[n]).map(v=>dot(v,true)).join("")}</svg>`
}
function leftGrip(n){
 if(drill&&song.id==='change'&&n)return n.voices.length===6?'Em · 中指 5 弦，无名指 4 弦':'Am · 中指 4 弦，无名指 3 弦，食指 2 弦'
 if(!n)return '休止'
 if(n.barres){
  const label=b=>finger[b.f]+(b.from-b.to<=2?'小横按':'横按')+' '+b.fret+' 品 · '+b.from+'–'+b.to+' 弦'
  const other=n.voices.filter(v=>v.f&&!n.barres.some(b=>b.f===v.f)).map(v=>finger[v.f]+v.string+'弦'+v.fret+'品')
  return n.barres.map(label).join('<br>')+(other.length?'<br>'+other.join('、'):'')
 }
 if(n.voices.length===1)return desc(n)
 const show=v=>v.string+'弦'+(v.fret?v.fret+'品·'+finger[v.f]:'空弦')
 if(n.roll)return [1,2].map(g=>n.voices.filter(v=>v.group===g).map(show).join('、')).join(' → ')
 return n.voices.map(show).join('　')
}
function pick(n){
 if(n.pick)return n.pick
 if(drill&&n.voices.length===2)return "中指、无名指"
 if(['h','p','/'].includes(n.fx))return ''
 const strings=n.voices.map(v=>v.string).sort((a,b)=>b-a)
 if(n.roll)return '按箭头分组拨'
 if(strings.length>=5)return '从低音向高音轻扫，避开未标弦'
 const digits=['拇','食','中','无名']
 let last=-1
 return strings.map((s,i)=>{
  last=Math.min(4-strings.length+i,Math.max(last+1,4-s))
  return digits[last]+'指'
 }).join('、')
}
function draw(t){
 const head=Math.max(0,t),n=find(head),ch=harmony(head),next=notes.find(v=>!v.rest&&v.t>head)
 const line=qs('.beatcursor');line.style.left=x(head)
 const scroll=qs('.scrolltab'),px=qs('#tab').getBoundingClientRect().width*head/32
 if(scroll.scrollWidth>scroll.clientWidth){
 scroll.scrollLeft=Math.max(0,px-scroll.clientWidth*.36)
 scroll.style.setProperty('--pan',scroll.scrollLeft+'px')
 }
 const lyric=qs('#studioLyrics')
 if(song.lyrics.length){
  lyric.hidden=false
  const sec=soloTimes[row]+head*(soloTimes[row+1]-soloTimes[row])/32
  const line=song.lyrics.findLastIndex(l=>l[0]<=sec)
  const text=line<0?'前奏':sec-song.lyrics[line][0]>12?'间奏':song.lyrics[line][1]
  if(lyric.textContent!==text)lyric.textContent=text
 }
 const key=[row,n?.t,ch.name,t<0?Math.ceil(-t/4):0].join('/')
 if(seen===key)return;seen=key
 qs('#status').textContent=t<0?'预备 '+Math.ceil(-t/4):'第 '+(row+1)+' / '+count+' 句 · '+(notes.every(n=>n.rest)?'听原声':song.type)
 document.querySelectorAll('.chordlabel').forEach(el=>el.classList.toggle('lit',el.textContent===ch.name))
 document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('hit',!b.classList.contains('low')&&+b.dataset.t===n?.t))
 const rest=!n||n.rest,info=rest?next:n
 const sec=soloTimes[row]+(n?.t??head)*(soloTimes[row+1]-soloTimes[row])/32
 qs('#readout').textContent=stamp(Math.round(sec*100)/100)+'.'+String(Math.round(sec*100)%100).padStart(2,'0')+'　'+(rest?'休止':(n.voices||[n]).map(v=>v.name+String(Math.floor(v.pitch/12)-1)).join(' + '))+(n?.voices?.length>1?' · 多音':'')+(n?.fx==='q'?' · 轻拨':'')+(n?.review?' · 待核对':n?.voices?.some(v=>v.assessment)?' · '+n.voices.find(v=>v.assessment).assessment[0]:'')
 const reasons=(n?.voices||[]).filter(v=>v.assessment).map(v=>v.name+(Math.floor(v.pitch/12)-1)+' · '+v.assessment[0]+'　'+v.assessment[1])
 const reference=n?.voices?.find(v=>v.assessment?.[2]!=null)?.assessment[2]
 qs('#compare').hidden=reference==null
 qs('#compare').onclick=()=>{if(reference!=null)listenAt(reference,.85)}
 qs('#reason').textContent=reasons.join('\n')||'选择类别，点「下一处」定位试听。推定音仍需对照录音。'
 const nextRow=loop?notes:rows[row+1]
 const following=next||(!empty[row]&&nextRow?.find(v=>!v.rest))
 const target=info||following
 qs('#hand').innerHTML=`<div class="grip"><small>${rest?'准备':'左手'}</small><b>${leftGrip(target)}</b></div>${target?hand(target,rest?null:following):'<div></div>'}<small>${!rest&&n.hint?'<strong>'+n.hint+'</strong> · ':''}${rest?'休止时先找好弦位':(pick(n)?'右手 '+(n.barres?n.voices.map(v=>v.string).sort((a,b)=>b-a).join('、')+' 弦 · ':'')+pick(n)+'<br>':'')+'下一音　'+(following?song.id==='change'?(following.voices.length===6?'Em':'Am'):desc(following):'结束')}</small>`
 if(drill){
  const source=training.methods[training.source[song.id]]
  qs('#relation').innerHTML='<small>'+grade+' · 练习目标</small><h2>'+song.pass+'</h2><p>可以先逐音练习，再打开节拍。每轮结束后松手休息，觉得吃力就降低速度或回到上一级。</p>'+(source?'<a href="'+source[1]+'" target="_blank" rel="noopener">练法参考 · '+source[0]+' ↗</a>':'')
  return
 }
 const degree=['根音','小二度','九音','小三音','大三音','十一音','增四度','五音','小六度','十三音','小七音','大七音']
 qs('#relation').innerHTML=`<small>参考和弦 · ${ch.name}　·　${ch.notes.map(m=>nums[m%12]).join('　')}</small><h2>${rest?'留白，听伴奏':(n.voices||[n]).map(v=>v.name+' · '+degree[(v.pitch-ch.notes[0]+24)%12]+' <b>'+(ch.notes.some(m=>m%12===v.pitch%12)?'和弦内音':'和弦外音')+'</b>').join('<br>')}</h2><p>${prince&&row===0&&head<15.8?'可以先逐音按。熟练后用食指横按 7 品，按住 Emaj7。拨完 1 弦高音 B，轻轻回拨 2、3、4、5 弦，再从 4 弦往上弹。让各弦自然衔接，别把每个音都弹得一样重。':soloData[row].tip}</p><small>${n?.duration?n.voices.map(v=>v.string+' 弦 · '+(v.delay?'晚 '+Math.round(v.delay*(soloTimes[row+1]-soloTimes[row])*1000/32)+' 毫秒 · ':'')+'延音约 '+(v.duration*(soloTimes[row+1]-soloTimes[row])/32).toFixed(2)+' 秒').join('<br>')+(n.fx==='~'?' · 音高波动':n.fx==='q'?' · 轻拨':''):n?.fx?technique[n.fx]:rest?'空拍不拨弦':+(n.len/4).toFixed(2)+' 拍 · '+(n.fret?'靠近品丝轻按':'右手直接拨弦')}</small>`
}
// Sum playback time in this tab, excluding pauses and breaks.
let playSince=null,reminder,played=0,lastStop=0
try{
 const saved=JSON.parse(sessionStorage.getItem('practiceBreak'))
 if(saved&&Date.now()-saved.stop<300000){played=saved.ms;lastStop=saved.stop}
}catch{}
function stopClock(){
 clearTimeout(reminder)
 if(playSince===null)return
 played+=performance.now()-playSince
 playSince=null
 lastStop=Date.now()
 try{sessionStorage.setItem('practiceBreak',JSON.stringify({ms:played,stop:lastStop}))}catch{}
}
function startClock(){
 if(Date.now()-lastStop>=300000)played=0
 playSince=performance.now()
 reminder=setTimeout(()=>{
  mute()
  played=0
  try{sessionStorage.removeItem('practiceBreak')}catch{}
  show('<h2>休息一下</h2><p>本轮已累计播放 30 分钟。建议放下琴，休息 5 分钟，放松肩膀与双手。出现疼痛请停止练习。</p>')
 },Math.max(0,1800000-played))
}
function mute(){
 stopClock()
 active=false;cancelAnimationFrame(frame);original?.pause()
 qs("#snippet").textContent="▶ 回听这一音"
 if(mix)mix.gain.setTargetAtTime(0,ctx.currentTime,.006)
 updateButtons()
}
function initSound(){
 ctx??=new AudioContext();ctx.resume()
 mix=ctx.createGain();mix.gain.value=volume;mix.connect(ctx.destination)
}
function pluck(m,t,len,level,fx='',previous=null,bends=[]){
 len=Math.max(.05,len)
 for(const [i,gain] of [1,.37,.18,.08].entries()){
 const o=ctx.createOscillator(),g=ctx.createGain(),hz=freq(m)*(i+1)
 const from=fx==='b'?m-2:fx==='/'?previous??m-2:m
 o.frequency.setValueAtTime(freq(from)*(i+1),t)
 o.frequency.exponentialRampToValueAtTime(hz,t+Math.min(len*.5,fx==='b'?.35:.11))
 if(bends.length)bends.forEach((v,j)=>o.detune.linearRampToValueAtTime(v,t+j*len/bends.length))
 else if(fx==='~')for(let k=0;k<len*30;k++)o.detune.setValueAtTime(Math.sin(k*1.1)*15,t+k/30)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level*gain,t+.009)
 g.gain.exponentialRampToValueAtTime(level*gain*.35,t+len*.72)
 g.gain.exponentialRampToValueAtTime(.00001,t+len)
 o.connect(g).connect(mix);o.start(t);o.stop(t+len+.01)
 }
}
function tick(i,k,t,d){
 if(k<0&&k%4===0)pluck(k%(compound?8:16)===0?88:81,t,.085,.16)
 if(click&&k>=0)for(const [u,num] of grids[i]){
  if(Math.floor(u)===k&&u>=clipFrom&&(!compound||num===1||num===4))pluck(num===1?88:81,t+(u-k)*d,.085,.16)
 }
 if(k<0)return
 const ns=rows[i]
 for(const [j,ch] of song.chords[i].entries()){
  if(Math.floor(ch.t)!==k||ch.t<clipFrom)continue
  const time=t+(ch.t-k)*d,len=d*((song.chords[i][j+1]?.t??32)-ch.t)
  if(back)ch.notes.forEach((m,h)=>pluck(m,time+.017*h,len,.07))
  if(bass){
   const [str,f]=thumb(ch.t,ns,i)
   pluck(song.opens[6-str]+f,time,Math.min(d*6,len),.23)
  }
 }
 if(melody)for(const [j,n] of ns.entries()){
  if(n.rest||Math.floor(n.t)!==k||n.t<clipFrom)continue
  for(const v of n.voices){
   const level=(n.fx==='q'&&!v.duration ? .17:.35)*n.volume/Math.sqrt(n.voices.length)
   const sustain=Math.min(v.duration??n.len,loop?32-n.t:Infinity)
   pluck(v.pitch,t+(n.t-k+(v.delay||0))*d,d*sustain,level,n.fx,ns[j-1]?.pitch,v.bends)
  }
 }
}
let clipFrom=0
function end(){
 mute();at=0;stepStarted=false;draw(0)
 qs('#status').textContent=drill?'八拍结束 · 松手休息':'本段结束 · 可重新播放'
 record(drill?grade+' · '+song.title+' · 八拍示范结束':'六线谱 · '+song.title+' · 播放至结尾')
}
function revealScore(){
 const pair=qs('.scorePair').getBoundingClientRect()
 const nav=qs('nav').getBoundingClientRect()
 const bottom=nav.top>innerHeight/2?nav.top:innerHeight
 if(pair.top<0||pair.bottom>bottom-6){
  const space=bottom-pair.height
  window.scrollBy(0,pair.top-Math.max(0,Math.min(72,space-149)))
 }
}
function start(countIn=true){
 revealScore()
 mute();stepStarted=false;active=true;startClock();updateButtons()
 if(useOriginal){playReference();return}
 initSound()
 const unit=i=>(soloTimes[i+1]-soloTimes[i])*tempo/(32*rate)
 let initial=countIn&&at===0?-16:at
 clockStart=ctx.currentTime+.04
 scheduled=Math.floor(initial)
 clipFrom=initial%1?initial:0
 function run(){
  if(!active)return
  const t=ctx.currentTime
  let d=unit(row)
  let elapsed=Math.max(0,t-clockStart)/d+initial
  while(elapsed>=32){
   clockStart+=(32-initial)*d
   if(!loop&&row===count-1){end();return}
   initial=scheduled=clipFrom=at=0
   if(!loop){row++;render()}
   d=unit(row)
   elapsed=(t-clockStart)/d
  }
  while(scheduled<32&&clockStart+(scheduled-initial)*d<=t+.1){
   tick(row,scheduled,clockStart+(scheduled-initial)*d,d)
   scheduled++;clipFrom=0
  }
  at=Math.max(0,elapsed)
  draw(elapsed)
  frame=requestAnimationFrame(run)
 }
 run()
}
function playReference(){
 original.volume=volume;original.playbackRate=rate/tempo
 original.currentTime=soloTimes[row]+(soloTimes[row+1]-soloTimes[row])*at/32
 original.play().catch(trackError)
 function sync(){
 if(!active)return
 if(original.ended||original.currentTime>=soloTimes[row+1]-.002){
 if(loop){original.currentTime=soloTimes[row];if(original.paused)original.play().catch(trackError)}
 else if(row===count-1){end();return}
 else{row++;at=0;render()}
 }
 const t=Math.min(31.99,Math.max(0,(original.currentTime-soloTimes[row])*32/(soloTimes[row+1]-soloTimes[row])))
 at=t;draw(t)
 frame=requestAnimationFrame(sync)
 }
 frame=requestAnimationFrame(sync)
}
function jump(i){
 const resume=active;mute();row=(i+count)%count;at=0;stepStarted=false;render()
 if(resume)start(false)
}
function preview(k,low=false){
 mute();initSound();at=k;stepStarted=true;draw(k);revealScore()
 const n=find(k),b=thumb(k)
 if(low)pluck(song.opens[6-b[0]]+b[1],ctx.currentTime+.01,1,.32)
 else if(n&&!n.rest)for(const v of n.voices){
  const unit=(soloTimes[row+1]-soloTimes[row])*tempo/(32*rate)
  pluck(v.pitch,ctx.currentTime+.01+(v.delay||0)*unit,Math.min(1.6,Math.max(.18,(v.duration??n.len)*unit)),.32*n.volume/Math.sqrt(n.voices.length),n.fx,notes[notes.indexOf(n)-1]?.pitch,v.bends)
 }
}
qs('#snippet').onclick=()=>{
 mute()
 const n=notes.findLast(v=>!v.rest&&v.t<=at)||notes.find(v=>!v.rest),scale=(soloTimes[row+1]-soloTimes[row])/32
 if(!n)return
 at=n.t;draw(at);stepStarted=true
 const start=soloTimes[row]+at*scale
 const end=start+Math.max(.38,Math.min(1.55,Math.max(...n.voices.map(v=>(v.delay||0)+(v.duration??n.len)))*scale+.24))
 listenAt(start,end-start)
}
function listenAt(start,length){
 mute()
 const end=start+length
 original.currentTime=Math.max(0,start-.13)
 original.playbackRate=Math.min(1,rate/tempo);original.volume=volume
 qs('#snippet').textContent='正在回听…'
 original.play().catch(trackError)
 function poll(){
  if(original.currentTime>=end||original.ended){mute();return}
  frame=requestAnimationFrame(poll)
 }
 frame=requestAnimationFrame(poll)
}
function step(dir){
 if(empty[row]){
  mute()
  for(let j=1;j<count;j++){
   const dest=(row+dir*j+count)%count
   if(!empty[dest]){jump(dest);break}
  }
 }
 const seq=notes.filter(n=>!n.rest);if(!seq.length)return
 const n=dir<0?seq.findLast(n=>n.t<at)??seq.at(-1):seq.find(n=>n.t>at||!stepStarted&&n.t===at)??seq[0]
 preview(n.t)
}
function adjust(fn){
 const resume=active;mute();fn();stepStarted=false;render();if(resume)start(false)
}
function seekFinding(first=false){
 const list=findings.filter(item=>item.v.assessment[0]===qs('#filter').value)
 const dest=first?list[0]:list.find(item=>item.i>row||item.i===row&&item.n.t>at)??list[0]
 if(!dest)return
 mute()
 if(row!==dest.i)jump(dest.i)
 preview(dest.n.t)
}
qs('#auditNext').onclick=()=>seekFinding()
qs('#filter').onchange=()=>seekFinding(true)
qs('#play').onclick=()=>active?mute():start()
qs('#speed').onchange=e=>{const v=+e.target.value;adjust(()=>rate=v)}
qs('#prev').onclick=()=>jump(row-1);qs('#next').onclick=()=>jump(row+1)
if(!drill)qs('#phrase').onchange=e=>jump(+e.target.value)
qs('.segments').onclick=e=>{if(e.target.dataset.row!==undefined)jump(+e.target.dataset.row)}
qs('#step').onclick=()=>step(1);qs('#stepBack').onclick=()=>step(-1)
qs('.scrolltab').onscroll=e=>e.target.style.setProperty('--pan',e.target.scrollLeft+'px')
qs('#tab').onclick=e=>{const el=e.target.closest('[data-t]');if(el)preview(+el.dataset.t,el.classList.contains('low'))}
qs('#loop').onclick=()=>adjust(()=>loop=!loop)
qs('#back').onclick=()=>adjust(()=>back=!back)
qs('#click').onclick=()=>adjust(()=>click=!click)
qs('#bass').onclick=()=>adjust(()=>{bass=!bass;if(bass)back=false})
qs('#melody').onclick=()=>adjust(()=>melody=!melody)
for(const [id,track] of Object.entries(tracks)){
 qs('#'+id).onclick=()=>adjust(()=>{
  useOriginal=!useOriginal||original!==track
  original=useOriginal?track:tracks.original
  original.preservesPitch=true
  qs('#file').hidden=true
 })
}
qs('#file').onchange=e=>{if(e.target.files[0]){mute();original=tracks.original;useOriginal=true;updateButtons();original.src=URL.createObjectURL(e.target.files[0]);at=0;qs('#status').textContent='原声已加载'}}
window.addEventListener('pagehide',mute)
document.addEventListener('visibilitychange',()=>{if(document.hidden)mute()})
document.addEventListener('keydown',e=>{
 if(modal.open||['SELECT','INPUT','BUTTON'].includes(e.target.tagName))return
 if(e.key===' '){e.preventDefault();qs('#play').click()}
 if(e.key==='ArrowRight')step(1)
 if(e.key==='ArrowLeft')step(-1)
})
function openPhrase(){
 const match=prince&&location.hash.match(/^#([1-9]|1[0-8])(?:-([0-9]+(?:\.[0-9]+)?))?$/)
 if(match){
  mute();row=Number(match[1])-1;at=0;stepStarted=false
  if(match[2]){
   const t=(Number(match[2])-soloTimes[row])*32/(soloTimes[row+1]-soloTimes[row])
   at=parse(row).filter(n=>!n.rest).reduce((a,b)=>Math.abs(a.t-t)<=Math.abs(b.t-t)?a:b).t
   stepStarted=true
  }
 }
 render()
}
if(song.id==='change'){
 qs('#relation').insertAdjacentHTML('afterend',`<section class="minute"><h2>一分钟换和弦</h2>
 <p>先逐弦检查 Em 和 Am，再轮流换和弦。换到下一个和弦且每根弦都清楚才计一次。自己默数，结束后填入次数。</p>
 <button id="oneMinute">开始 60 秒</button>
 <form id="minuteResult" hidden><label>清晰换和弦次数 <input type="number" required min="0" max="999" step="1"></label><button>保存到学习记录</button></form>
 <small id="lastMinute"></small></section>`)
 const timerBtn=qs('#oneMinute'),result=qs('#minuteResult')
 let interval
 function stopMinute(){
  clearInterval(interval);interval=null
  timerBtn.textContent='开始 60 秒'
 }
 timerBtn.onclick=()=>{
  if(interval){stopMinute();return}
  mute()
  result.hidden=true
  const stop=performance.now()+60000
  timerBtn.textContent='60 秒 · 结束计时'
  interval=setInterval(()=>{
   const left=Math.ceil((stop-performance.now())/1000)
   if(left>0){timerBtn.textContent=left+' 秒 · 结束计时';return}
   stopMinute();result.hidden=false;result.reset()
  },100)
 }
 result.onsubmit=e=>{
  e.preventDefault()
  const label='L4 · Em ↔ Am · 一分钟自评 '+result.querySelector('input').value+' 次'
  record(label);result.hidden=true;qs('#lastMinute').textContent=label+' · 已保存'
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMinute()})
}
window.pauseStudio=mute
window.addEventListener('hashchange',()=>{if([...training.menu,...training.drillsMenu].some(([id])=>routeId()===id)&&routeId()!==song.id)location.reload();else openPhrase()})
openPhrase()
})()
