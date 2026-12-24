// One interface for recordings and teaching scores. Each row spans 32 display units.
const studioLibrary=(()=>{
 const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
 function setup(id){
  const half=['laojie','mingnian','streetprep'].includes(id),drop=id==='shouzi',capo=id==='jimo'?1:0
  const tuning=half?'全弦降半音 · E♭ A♭ D♭ G♭ B♭ E♭':drop?'Drop D · 仅 6 弦降至 D2':capo?'标准调弦 · 夹 1 品，夹后算 0 品':'标准调弦'
  return {opens:base.map((p,i)=>p+capo-(half?1:drop&&!i?2:0)),tuning:tuning+(capo?'':' · 不夹变调夹'),capo}
 }
 const roots={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
 function chord(label,offset=0){
  if(!label)return {name:'待辨',notes:[],bass:[6,0]}
  const pc=(roots[label[0]]+offset)%12,quality=label.slice(1)
  const minor=quality.startsWith('m')&&!quality.startsWith('maj')
  const root=48+pc
  const notes=[root,root+(minor?3:4),root+(quality.includes('♭5')?6:7)]
  if(quality.includes('7'))notes.push(root+(quality==='maj7'?11:10))
  const low=40+(pc+8)%12
  return {name:names[pc]+quality,notes,bass:low<45?[6,low-40]:low<50?[5,low-45]:[4,low-50]}
 }
 const chordLine=(list)=>list.filter((v,i)=>!i||v.ch!==list[i-1].ch).map(v=>({...chord(v.ch,v.offset),t:v.t}))
 const menu=[['prince','Do Me, Baby','Prince'],...popSongs.map(s=>[s.id,s.title,s.artist]),['sunny','晴天','周杰伦'],...tunes.slice(0,3).map((s,i)=>[['ode','star','tigers'][i],s.title,s.author])]
 function voice(string,fret,f,extra={}){
  const pitch=base[6-string]+fret
  return {string,fret,f,pitch,name:names[pitch%12],...extra}
 }
 function event(t,voices,fx='',review=false,volume=1){
  if(!voices.length)return {t,rest:true}
  voices.sort((a,b)=>a.string-b.string)
  return {...voices[0],voices,t,fx,review,volume}
 }
 function finish(seq){
  if(!seq.length)return [{t:0,rest:true,len:32}]
  seq.forEach((v,j)=>{v.len=(seq[j+1]?.t??32)-v.t})
  return seq
 }
 function splitTrack(score,times,file){
  const extra=window.scoreReview?.[file]?.additions||[]
  const additions=extra.map(([sec,s,f,duration,why,reference])=>[sec,[[s,f,Math.min(4,f),0,duration,null,[]]],.4,0,why,reference])
  for(const [sec,m,dur,score] of window.recovered?.[file]||[]){
   const i=Math.max(0,base.findLastIndex(p=>p<=m))
   additions.push([sec,[[6-i,m-base[i],0,0,dur,score,[]]],.4,0,'分轨起音与基频同时检出 · MIDI '+m+' · 模型强度 '+score,null])
  }
  const rows=times.slice(1).map(()=>[])
  for(const [sec,pitches,gain,review,why,reference] of [...score.events,...additions].sort((a,b)=>a[0]-b[0])){
   const i=times.findLastIndex(v=>v<=sec)
   if(!rows[i])continue
   const scale=32/(times[i+1]-times[i])
   const vs=pitches.map(([s,f,hand,delay,duration,confidence,bends])=>voice(s,f,hand,{delay:delay*scale,duration:duration*scale,confidence,bends}))
   if(why)vs[0].assessment=['推定补音',why,reference]
   const fx=gain<.42?'q':vs.some(v=>v.bends.length>6&&Math.max(...v.bends)-Math.min(...v.bends)>35)?'~':''
   const prev=rows[i].at(-1)
   if(prev&&prev.t===(sec-times[i])*scale){
    prev.voices.push(...vs)
    continue
   }
   rows[i].push(event((sec-times[i])*scale,vs,fx,review,gain))
  }
  return rows.map(seq=>{
   const result=[]
   let stop=0
   seq.forEach((n,j)=>{
    stop=Math.max(stop,...n.voices.map(v=>n.t+v.delay+v.duration))
    result.push(n)
    if((seq[j+1]?.t??32)-stop>1.1)result.push(event(stop,[]))
   })
   return finish(result)
  })
 }
 function princeTrack(){
  const times=[...soloTimes],info=[...soloData]
  const score=window.recordingScores.tokyo
  if(score){
   for(let t=144.38;t<score.duration-4;t+=7.56)times.push(+t.toFixed(3))
   times.push(score.duration)
   while(info.length<times.length-1)info.push({name:info.length>=30?'尾奏':'人声段 · 吉他声部',tip:'注意人声之间的吉他回应。分轨较弱时，先对照原声辨别乐器。'})
  }
  const rows=score?splitTrack(score,times,'tokyo'):[]
  liveSolo.forEach((seq,i)=>rows[i]=finish(seq.map(([t,ks,fx,review])=>event(t,[...ks].map(k=>voice(...soloPositions[k])),fx,review))))
  const chords=info.map((_,i)=>i===30?[{t:0,name:'G9sus4',notes:[43,48,50,53,57],bass:[6,3]},{t:16,name:'Cmaj7/G',notes:[48,52,55,59],bass:[6,3]}]:chordLine([{t:0,ch:'Emaj7'},{t:16,ch:'Dm7',offset:1},{t:24,ch:'Gm7',offset:1}]))
  return {times,rows,info,chords,file:'tokyo',tempo:63.5,lyrics:[],type:'现场分轨'}
 }
 function recording(song){
  const file='pop'+song.file,score=window.recordingScores[file]
  const tempo=[60,78,89,81,63][song.file]
  const times=[],info=[],chords=[]
  const segments=[...song.sections]
  if(segments[0].start>1)segments.unshift({name:'前奏',start:0,end:segments[0].start})
  else segments[0]={...segments[0],start:0}
  const last=segments.at(-1)
  if(score.duration-last.end>480/tempo)segments.push({name:'尾声',start:last.end,end:score.duration})
  else segments[segments.length-1]={...last,end:score.duration}
  for(const part of segments){
   const count=Math.max(1,Math.round((part.end-part.start)*tempo/480))
   for(let j=0;j<count;j++){
    const size=(part.end-part.start)/count,start=part.start+size*j
    const beats=song.beats.filter(b=>b.t>start+.12&&b.t<start+size-.12)
    const first=song.beats.findLast(b=>b.t<=start+.12)||song.beats[0]
    chords.push(chordLine([{ch:first.ch,t:0},...beats.map(b=>({ch:b.ch,t:(b.t-start)*32/size}))].map(c=>({...c,offset:song.capo}))))
    times.push(start)
    info.push({name:part.name+' · '+(j+1),tip:'和弦名为实音，按页首调弦读谱。先对照吉他分轨，分辨哪些弦还在延续。和弦是参考和声，虚线音需要回听确认。'})
   }
  }
  if(song.id==='laojie')times[1]=8.85 // first attack follows 0.85 s of lead-in
  times.push(score.duration)
  const rows=splitTrack(score,times,file)
  return {times,info,rows,chords,tempo,file,lyrics:window.popLyrics?.[song.file]||[],type:'吉他分轨 · 待校谱'}
 }
 function teaching(id){
  const isSunny=id==='sunny',track=isSunny?sunny:['ode','star','tigers'].indexOf(id)
  const beats=tunes[track].beats,tempo=isSunny?69:72,rows=[],times=[],chords=[],info=[]
  const positions={L:[3,0,0],1:[2,1,1],2:[2,3,3],3:[1,0,0],4:[1,1,1],5:[1,3,3],6:[1,5,4]}
  for(let k=0;k<beats.length;k+=8){
   const part=beats.slice(k,k+8),seq=[]
   times.push(k*60/tempo)
   chords.push(chordLine(part.map((b,j)=>({t:j*4,ch:b.ch}))))
   info.push({name:isSunny?part[0].section[0]:'旋律 '+(k/8+1),tip:isSunny?'左手保持和弦，右手拇指拨低音，食指、中指、无名指依次拨细弦。':'先把每个乐句哼出来，再逐音对照音高和品位。'})
   part.forEach(({ch,note},j)=>{
    if(isSunny){
     const [frets,fingers]=shapes[ch],bass=6-frets.search(/\d/)
     for(const [offset,s] of (j%2?[2,1]:[bass,3]).entries())seq.push(event(j*4+offset*2,[voice(s,+frets[6-s],+fingers[6-s])]))
    }else if(note!=='-')Array.from(note,(n,i)=>seq.push(event(j*4+i*4/note.length,[voice(...positions[n])])))
   })
   rows.push(finish(seq))
  }
  times.push(beats.length*60/tempo)
  return {info,times,rows,chords,tempo,type:'教学编配 · 无原录音',lyrics:isSunny?lines.map(l=>[(l.beat+shift)*60/tempo,l.text]):[]}
 }
 // Look for a stationary chord across successive plucks. Never cover a lower or open note.
 function markBarres(row,unit){
  for(let i=0;i<row.length;i++){
   const first=row[i]
   if(first.rest||first.roll||first.barres)continue
   let best
   for(const anchor of first.voices.filter(v=>v.f)){
    const {f,fret}=anchor
    const fingers=new Map(),strings=new Map(),ends=new Set()
    for(let j=i;j<row.length;j++){
     const n=row[j]
     if(n.rest||n.roll||j>i&&(f!==1||(n.t-first.t)*unit>4.5||['/','b','h','p'].includes(n.fx)))break
     let clash=false
     for(const v of n.voices){
      if(strings.has(v.string)&&(strings.get(v.string).fret!==v.fret||strings.get(v.string).f!==v.f))clash=true
      strings.set(v.string,v)
      if(v.f===f&&v.fret===fret)ends.add(v.string)
      if(!v.f)continue
      if(fingers.has(v.f)&&fingers.get(v.f)!==v.fret)clash=true
      fingers.set(v.f,v.fret)
     }
     if(clash)break
     const from=Math.max(...ends),to=Math.min(...ends)
     const grip=[...strings.values()]
     if(ends.size<2||grip.some(v=>v.string<=from&&v.string>=to&&(v.fret<fret||v.fret===fret&&v.f!==f)))continue
     if(j>i&&(!n.voices.some(v=>v.f===f)||grip.length<3&&j-i<2))continue
     if(j>i&&grip.some(v=>v.f&&v.f!==f&&grip.some(w=>w.f===v.f&&w.string!==v.string)))continue
     if(!best||j>best.j)best={j,bar:{from,to,fret,f},grip}
    }
   }
   if(!best)continue
   const {j,bar,grip}=best
   const pressed=grip.filter(v=>v.f)
   const low=Math.min(...pressed.map(v=>v.fret)),high=Math.max(...pressed.map(v=>v.fret))
   if(high-low>4)continue
   for(let k=i;k<=j;k++){
    const n=row[k]
    n.barres=[bar]
    for(const f of new Set(pressed.map(v=>v.f))){
     const span=pressed.filter(v=>v.f===f)
     if(f!==bar.f&&span.length>1)n.barres.push({f,fret:span[0].fret,from:Math.max(...span.map(v=>v.string)),to:Math.min(...span.map(v=>v.string))})
    }
    n.position=Math.max(1,high-4,Math.min(low,n.position))
    n.keep=pressed.filter(v=>v.f!==bar.f&&!n.voices.some(w=>w.string===v.string))
    n.hint=k===i?'横按就位，只拨谱上标出的弦':'保持横按，换右手拨弦'
    if(k===j&&j>i)n.hint='拨完这音再松横按'
   }
  }
 }
 function applyGrips(track,plan){
  const notes=track.rows.flat().filter(n=>!n.rest)
  if(!plan||plan.length!==notes.length||notes.some((n,i)=>plan[i].length!==n.voices.length||n.voices.some((v,j)=>v.pitch!==plan[i][j][0])))return
  let i=0,held=[],position=1,previous=null
  for(const [row,seq] of track.rows.entries()){
   // Each row can start independently or be looped without its previous row.
   held=[]
   const unit=(track.times[row+1]-track.times[row])/32
   for(const n of seq){
    if(n.rest)continue
    const time=track.times[row]+unit*n.t
    const grip=plan[i++]
    for(const [j,v] of n.voices.entries()){
     const [pitch,string,f,group]=grip[j]
     Object.assign(v,{string,fret:pitch-track.opens[6-string],f,group})
    }
    Object.assign(n,n.voices[0])
    const vs=n.voices, pressed=vs.filter(v=>v.f)
    n.roll=!!vs[0].group
    const frets=pressed.map(v=>v.fret)
    const low=Math.min(...frets),high=Math.max(...frets)
    if(frets.length&&(low<position||high>position+4||!previous))
     position=Math.max(1,high-4,Math.min(low,...pressed.map(v=>v.fret-v.f+1)))
    n.position=position
    const barre=pressed.find(v=>pressed.some(w=>w!==v&&v.f===w.f&&v.group===w.group))
    held=held.filter(h=>h.end>time+.035)
    const released=held.find(h=>h.f&&vs.some(v=>v.f===h.f&&v.string!==h.string))
    held=held.filter(h=>!vs.some(v=>h.string===v.string||h.f&&(v.f===h.f||v.f&&(Math.abs(h.fret-v.fret)>3||(v.f-h.f)*(v.fret-h.fret)<0))))
    n.keep=held.filter(h=>h.f&&h.fret>=position&&h.fret<=position+4)
    if(track.id==='laojie'&&i<=48&&(i-1)%24<12){
     const k=(i-1)%6
     if(k&&!n.keep.some(v=>v.string===6))n.keep.push({string:6,fret:3,f:2})
    }
    if(n.roll)n.hint='分两组拨，先低音再高音'
    else if(barre)n.hint=['','食指','中指','无名指','小指'][barre.f]+'横按 '+barre.fret+' 品'
    else if(['h','p','/'].includes(n.fx))n.hint={h:'击弦，不重复拨弦',p:'提前按好低音，再勾弦','/':'同指沿弦滑动'}[n.fx]
    else if(released)n.hint='先松开 '+released.string+' 弦再换指位'
    else if(n.keep.length)n.hint='保留 '+n.keep.map(v=>v.string).join('、')+' 弦'
    else if(previous&&Math.abs(position-previous.position)>=2)n.hint='换到 '+position+' 品附近'
    for(const v of vs)if(v.group!==1)held.push({...v,end:time+unit*((v.delay||0)+(v.duration??n.len))})
    previous=n
   }
   markBarres(seq,unit)
  }
  if(track.id==='laojie')for(const part of track.info.slice(0,2))part.tip='6/8 拍，数 123、456。中指留在 6 弦 3 品，无名指按 2 弦 3 品。食指按 3 弦 2 品，松开后再拨空弦。第三小节低音改用 4 弦 2 品。'
  const advice={
   jimo:'先按标准调弦调好，再夹 1 品。用拇指拨低音，尽量让高音空弦延续到换和弦。',
   mingnian:'降半音后，6 弦空弦就是 E♭2。先单练低音，再把同一列的高音一起拨响。',
   shouzi:'只把 6 弦降到 D2。可用 4 弦空弦 D3 对照八度。休止处轻触琴弦收音。',
   putong:'前奏先慢练低音到高音的衔接。快速音优先逐个拨清，听到连奏再尝试同弦击勾。'
  }
  if(advice[track.id])track.info[0].tip=advice[track.id]
  track.optimized=true
 }
 function load(id){
  const [key,title,artist]=menu.find(m=>m[0]===id)||menu[0]
  const song=popSongs.find(s=>s.id===key)
  const track={...setup(key),id:key,title,artist,...(key==='prince'?princeTrack():song?recording(song):teaching(key))}
  const map=window.scoreReview?.[track.file]?.reviews
  if(map)track.rows.forEach((seq,i)=>{
   for(const n of seq){
    if(!n.review)continue
    const sec=track.times[i]+(track.times[i+1]-track.times[i])*n.t/32
    const entry=map[Math.round(sec*1000)]
    if(!entry)continue
    for(const v of n.voices)if(!v.assessment&&entry[v.string])v.assessment=entry[v.string]
    n.review=n.voices.some(v=>v.assessment?.[0]==='待核对')
   }
  })
  // Join staggered bass attacks after matching review timestamps. Preserve each voice's offset.
  if(key==='mingnian'||key==='shouzi')track.rows.forEach((row,i)=>{
   const unit=(track.times[i+1]-track.times[i])/32
   for(let j=row.length-1;j>0;j--){
    const a=row[j-1],b=row[j]
    if(a.rest||b.rest||(b.t-a.t)*unit>.052||Math.min(a.pitch,b.pitch)>=40)continue
    for(const v of b.voices)v.delay+=b.t-a.t
    a.voices.push(...b.voices)
    a.review ||= b.review
    a.volume=Math.max(a.volume,b.volume)
    row.splice(j,1)
   }
   finish(row)
  })
  if(key==='laojie'){
   track.meter='6/8'
   for(let i=0;i<2;i++)track.chords[i]=[
    {name:'F♯sus2',t:0,notes:[54,56,61],bass:[6,2]},
    {name:'D♯m9',t:(4.85+i*8-track.times[i])*32/(track.times[i+1]-track.times[i]),notes:[51,54,58,61,65],bass:[4,1]}]
  }
  for(const c of track.chords.flat()){
   const [s,f]=c.bass
   let p=base[6-s]+f
   if(p<track.opens[0])p+=12
   const j=track.opens.findLastIndex(o=>o<=p)
   c.bass=[6-j,p-track.opens[j]]
  }
  applyGrips(track,window.gripPlans?.[key])
  return track
 }
 return {menu,load,setup}
})()
