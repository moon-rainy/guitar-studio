// Export untouched transcriptions so re-running inference never compounds edits.
process.chdir(require('path').join(__dirname,'..'))
const fs=require('fs'),vm=require('vm');
const sandbox={paths:{},window:{},base:[40,45,50,55,59,64]};
vm.createContext(sandbox);
for(const file of ['songs','solo-data','solo-live','sunny','pop-songs','score-tokyo','score-pop0','score-pop1','score-pop2','score-pop3','score-pop4',...(process.argv.includes('--grips')?['score-review','fingerings']:[]),'studio-library'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),sandbox);
const studio=vm.runInContext('studioLibrary',sandbox);

const scores={},grips=process.argv.includes('--grips')
const table=[['曲名','乐句','录音时间','音名','弦','品','参考和弦','处理','依据','左手编号（0 空弦）','分组']]
function timecode(t){
 const cs=Math.round(t*100)
 return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0')
}
for(const [id,title] of studio.menu.slice(0,6)){
 const a=studio.load(id)
 const events=[]
 a.rows.forEach((row,i)=>{
  const scale=(a.times[i+1]-a.times[i])/32
  for(const n of row){
   if(n.rest)continue
   const ch=a.chords[i].findLast(c=>c.t<=n.t)
   if(grips)for(const v of n.voices)if(v.assessment){
    table.push([title,i+1,timecode(a.times[i]+scale*(n.t+(v.delay||0))),v.name+(Math.floor(v.pitch/12)-1),v.string,v.fret,ch.name,...v.assessment.slice(0,2),v.f,v.group||''])
   }
   events.push({t:+(a.times[i]+scale*n.t).toFixed(3),row:i+1,ch:ch.name,pcs:ch.notes.map(m=>m%12),review:!!n.review,
    vs:n.voices.map(v=>[v.pitch,v.string,v.fret,v.confidence??null,(v.delay||0)*scale,(v.duration??n.len)*scale])})
  }
 })
 scores[a.file]={title,events,times:a.times,harmony:a.chords.flatMap((cs,i)=>cs.map(c=>[a.times[i]+(a.times[i+1]-a.times[i])*c.t/32,c.name,c.notes.map(m=>m%12)]))}
}
if(grips)fs.writeFileSync('音符校订.csv','\ufeff'+table.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n'))
else process.stdout.write(JSON.stringify(scores))

