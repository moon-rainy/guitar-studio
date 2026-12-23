// Run with node analysis/export-solo.cjs after editing the live TAB.
const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(require('node:path').join(__dirname,'..'))
const {soloTimes:times,soloPositions:positions,liveSolo:rows}=require('node:vm').runInNewContext(
 ['solo-data.js','solo-live.js'].map(f=>fs.readFileSync('data/'+f,'utf8')).join('\n')+'\n;({soloTimes,soloPositions,liveSolo})')
const grips=require('node:vm').runInNewContext(fs.readFileSync('data/fingerings.js','utf8')+';window.gripPlans.prince',{window:{}})
const lines=['乐句,原声起点秒,建议时值秒,音名,弦,品,左手编号(0空弦),参考和弦,建议技巧,复核']
const events=[[0,192,27]]
function tempo(t,micros){events.push([t,255,81,3,micros>>16,(micros>>8)&255,micros&255])}
tempo(0,Math.round(times[0]*1e6))
let count=0,review=0
rows.forEach((seq,i)=>{
 const unit=(times[i+1]-times[i])/32
 const tick=t=>960+i*7680+Math.round(t*240)
 tempo(tick(0),Math.round(unit*4e6))
 seq.forEach(([t,keys,fx,flag],j)=>{
  const end=seq[j+1]?.[0]??32
  assert(t>=0&&end<=32&&end>t)
  if(!keys)return
  count++
  review+=flag
  assert.equal(new Set([...keys].map(k=>positions[k][0])).size,keys.length)
  for(const k of keys){
   const [s,f]=positions[k]
   const open=[0,64,59,55,50,45,40]
   const midi=open[s]+f
   const [,string,finger]=grips[count-1].find(([pitch])=>pitch===midi)
   const fret=midi-open[string]
   const name='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[midi%12]+(Math.floor(midi/12)-1)
   const technique={q:'轻拨',h:'击弦',p:'勾弦','/':'滑入','~':'揉弦',b:'推弦'}[fx]||''
   lines.push([i+1,(times[i]+unit*t).toFixed(3),((end-t)*unit).toFixed(3),name,string,fret,finger,t<16?'Emaj7':t<24?'D♯m7':'G♯m7',technique,flag?'待核对':''].join(','))
   events.push([tick(t),144,midi,fx==='q'?50:keys.length===2?72:88],[tick(end),128,midi,0])
  }
 })
})
let last=0
const track=[]
events.sort((a,b)=>a[0]-b[0]).forEach(([t,...bytes])=>{
 let delta=t-last
 const data=[delta&127]
 while(delta>>=7)data.unshift(128|(delta&127))
 track.push(...data,...bytes)
 last=t
})
track.push(0,255,47,0)
const header=Buffer.from('4d546864000000060000000103c04d54726b00000000','hex')
header.writeUInt32BE(track.length,18)
fs.writeFileSync('exports/Do-Me-Baby-Solo.mid',Buffer.concat([header,Buffer.from(track)]))
fs.writeFileSync('exports/Do-Me-Baby-Solo.csv','\ufeff'+lines.join('\r\n'))
console.log({count,notes:lines.length-1,review})
