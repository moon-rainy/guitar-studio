// TAB positions are [string, fret] from the capo. Columns use the playback clock.
const guitarTab=(()=>{
 const melody={L:[3,0],1:[2,1],2:[2,3],3:[1,0],4:[1,1],5:[1,3],6:[1,5]}
 function chord(ch,strings){
  if(!shapes[ch])return []
  const frets=shapes[ch][0],bass=6-frets.search(/\d/)
  return Array.from(strings,s=>s==='R'?bass:+s).filter((s,i,all)=>all.indexOf(s)===i&&frets[6-s]!=='x').map(s=>[s,+frets[6-s]])
 }
 // Each pair of patterns covers a bar. R means the bass of the current voicing.
 const patterns={
  laojie:['R 3 2 1 2 3','R 3 2 12 2 3'],
  jimo:['R 3 21 3','R 2 1 2'],
  mingnian:['R 32 1 2','R 32 2 3'],
  shouzi:['R - x 321','- 3 x 1'],
  putong:['R - 321 -','R 3 - 21'],
  sunny:['R 3 2 1','R 3 2 1'],
  prince:['R 3 2 1','2 3 21 -']
 }
 function arrange(beats,id,end,sections){
  const events=[]
  beats.forEach((b,k)=>{
   const start=b.t??k,step=(beats[k+1]?.t??(b.t==null?k+1:end))-start
   const beat=b.beat??k%4,part=sections?.[b.section]?.name||''
   let slots,opening=false
   if(!patterns[id]){
    slots=b.note==='-'?['-','-']:Array.from(b.note)
    if(slots.length===1)slots.push('-')
   }else if(id==='laojie'&&part==='前奏'){
    opening=true
    // Low C of the piano is below the guitar's range. Play it one octave up.
    const figure=b.ch==='C'?['53','63','53','30','40','53']:['50','52','53','30','53','52']
    slots=figure.slice(beat%2*3,beat%2*3+3)
   }else{
    const reset=beats[k-1]?.ch!==b.ch
    let pattern=patterns[id][beat<2||reset?0:1]
    if(id==='prince'&&k>=240)pattern=beat===0?'R321 - - -':'- - - -'
    if(id==='shouzi'&&reset)pattern='R - x 321'
    if(part.startsWith('副歌')&&id==='mingnian')pattern='R 3 21 3'
    if(part.startsWith('副歌')&&id==='putong')pattern='R 3 21 -'
    slots=pattern.split(' ').slice(beat%2*2,beat%2*2+2)
   }
   slots.forEach((symbol,j)=>{
    const notes=opening?[[+symbol[0],+symbol[1]]]:!patterns[id]?(melody[symbol]?[melody[symbol]]:[]):chord(b.ch,symbol==='x'||symbol==='-'?'':symbol)
    events.push({t:start+step*j/slots.length,len:step/slots.length,notes,mute:symbol==='x',ch:b.ch,k,beat,j,bar:k-beat})
   })
  })
  return events
 }
 function describe(e){
  if(!e)return '结束'
  if(e.mute)return '掌侧轻碰琴弦止音'
  return e.notes.map(([s,f])=>s+' 弦 '+(f?f+' 品':'空弦')).join(' + ')||'延音'
 }
 function draw(host,events,index,select){
  const e=events[Math.max(0,Math.min(events.length-1,index))]
  const key=e.bar
  if(host.score!==events||host.bar!==key){
   host.score=events;host.bar=key
   const first=events.findIndex(n=>n.bar===key)
   let stop=first
   while(stop<events.length&&events[stop].bar===key)stop++
   const cols=events.slice(first,stop)
   host.style.setProperty('--cols',cols.length)
   host.innerHTML='<div class="tabStrings"><b aria-hidden="true">TAB</b>'+Array.from('EBGDAE',(s,i)=>'<i>'+(i+1)+' '+s+'</i>').join('')+'</div>'+cols.map((n,i)=>{
    const label=!n.j&&(!i||cols[i-1].ch!==n.ch)?n.ch:''
    const action=describe(n)
    return `<button class="tabCol ${n.j?'':'downbeat'}" data-slot="${first+i}" aria-label="${n.beat+1} 拍 · ${action}"><b>${label}</b>${repeat(6,r=>{
     const fret=n.notes.find(([s])=>s===r+1)?.[1]
     return '<i>'+(fret!=null?'<em>'+fret+'</em>':n.mute&&r>=1&&r<=3?'<em>×</em>':'')+'</i>'
    })}<small>${n.j?(cols.length===12?'·':'&'):n.beat+1}</small></button>`
   }).join('')
   host.onclick=ev=>{const btn=ev.target.closest('[data-slot]');if(btn)select(+btn.dataset.slot)}
  }
  host.querySelector('.active')?.classList.remove('active')
  host.querySelector('[data-slot="'+index+'"]')?.classList.add('active')
  const hint=host.parentElement.querySelector('.tabHint')
  if(!hint.children.length){
   hint.innerHTML='<button aria-label="上一小节">‹ 上一小节</button><span></span><button aria-label="下一小节">下一小节 ›</button>'
  }
  const bars=host.score
  const prev=bars.findLast(n=>n.bar<key)?.bar
  const next=bars.find(n=>n.bar>key)?.bar
  hint.firstElementChild.disabled=prev==null
  hint.lastElementChild.disabled=next==null
  hint.firstElementChild.onclick=()=>select(bars.findIndex(n=>n.bar===prev))
  hint.lastElementChild.onclick=()=>select(bars.findIndex(n=>n.bar===next))
  hint.querySelector('span').textContent=index<0?'准备 · '+describe(e):index>=events.length?'尾声':describe(e)
 }
 function preview(e,capo){
  e.notes.forEach(([s,f])=>tone(freq(base[6-s]+f+capo),0,.65))
 }
 const help='<h2>读六线谱</h2><p>最上面是最细的 1 弦，最下面是最粗的 6 弦。数字表示品位，0 是空弦。有变调夹时从夹子往下数。竖排数字一起拨，空白让声音延续，× 表示止音。</p><p>从左到右看一小节。下方数字是拍子，&amp; 是半拍，两个小点把一拍分成三份。点一列可定位试听。下方和弦图辅助按弦，实际拨哪根弦看谱上的数字。</p>'
 return {arrange,draw,describe,preview,help}
})()
