// One interface for recordings and teaching scores. Each row spans 32 display units.
const studioLibrary=(()=>{
 const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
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
  const rows=times.slice(1).map(()=>[])
  for(const [sec,pitches,gain,review,why,reference] of [...score.events,...additions].sort((a,b)=>a[0]-b[0])){
   const i=times.findLastIndex(v=>v<=sec)
   if(!rows[i])continue
   const scale=32/(times[i+1]-times[i])
   const vs=pitches.map(([s,f,hand,delay,duration,confidence,bends])=>voice(s,f,hand,{delay:delay*scale,duration:duration*scale,confidence,bends}))
   if(why)vs[0].assessment=['推定补音',why,reference]
   const fx=gain<.42?'q':vs.some(v=>v.bends.length>6&&Math.max(...v.bends)-Math.min(...v.bends)>35)?'~':''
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
    info.push({name:part.name+' · '+(j+1),tip:'按标准调弦标注实音。先对照吉他分轨，分辨哪些弦还在延续。和弦是参考和声，虚线音需要回听确认。'})
   }
  }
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
     Object.assign(v,{string,fret:pitch-base[6-string],f,group})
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
     if((k===3||k===4)&&!n.keep.some(v=>v.string===4))n.keep.push({string:4,fret:4,f:4})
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
  }
  if(track.id==='laojie')for(const part of track.info.slice(0,2))part.tip='开头先用中指按 6 弦 2 品，无名指和小指分别按 5、4 弦 4 品。中指移到 2 弦 2 品时，保留 4 弦小指，食指按 3 弦 1 品，最后回拨 4 弦。'
  track.optimized=true
 }
 function load(id){
  const [key,title,artist]=menu.find(m=>m[0]===id)||menu[0]
  const song=popSongs.find(s=>s.id===key)
  const track={id:key,title,artist,...(key==='prince'?princeTrack():song?recording(song):teaching(key))}
  const map=window.scoreReview?.[track.file]?.reviews
  if(map)track.rows.forEach((seq,i)=>{
   for(const n of seq){
    if(!n.review)continue
    const sec=track.times[i]+(track.times[i+1]-track.times[i])*n.t/32
    const entry=map[Math.round(sec*1000)]
    if(!entry)continue
    for(const v of n.voices)if(entry[v.string])v.assessment=entry[v.string]
    n.review=n.voices.some(v=>v.assessment?.[0]==='待核对')
   }
  })
  applyGrips(track,window.gripPlans?.[key])
  return track
 }
 return {menu,load}
})()
