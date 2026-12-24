// From guitar-studio: node <skill>/scripts/audit.cjs songid [--csv path]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const [id,flag,output]=process.argv.slice(2)
assert(id && (!flag || (flag==='--csv' && output)), 'Usage: audit.cjs songid [--csv new-file.csv]')
const {loadStudio}=require(path.resolve('analysis/load-studio.cjs'))
const {studio,sandbox}=loadStudio({grips:true})
assert.equal(studio.menu.filter(([k])=>k===id).length,1,'Unknown or duplicate song id')
const song=studio.load(id)
assert.equal(song.id,id)
assert(song.file && song.optimized,'Missing recording or optimized grips')
const score=sandbox.window.recordingScores[song.file]
assert(score && score.events.length && sandbox.window.scoreReview[song.file],'Missing notes or review layer')
assert(fs.readFileSync('solo.html','utf8').includes('data/score-'+song.file+'.js'),'Missing browser score script')
vm.runInContext(fs.readFileSync('src/js/training.js','utf8'),sandbox)
const training=vm.runInContext('training',sandbox)
const grade=training.grades[id]?.[0]
assert(Number.isInteger(grade)&&grade>=1&&grade<=10&&!training.drills.some(d=>d.id===id))
assert(song.tempo>0&&Number.isFinite(song.tempo))
assert.equal(song.times.length,song.rows.length+1)
assert(Math.abs(song.times.at(-1)-score.duration)<.1,'Missing ending')
const missing=[],longGaps=[],counts={},rows=[['乐句','起音秒','时长秒','音名','弦','品','左手编号','分组','参考和弦','奏法','校订','依据']]
let end=0,events=0
for(const [i,seq] of song.rows.entries()){
 const start=song.times[i],unit=(song.times[i+1]-start)/32
 assert(start>=0&&unit>0&&song.info[i]&&song.chords[i].length)
 if(seq.every(n=>n.rest))missing.push([i+1,start,song.times[i+1]])
 let prev=-1
 for(const n of seq){
  assert(n.t>=0&&n.t<32&&n.t>prev&&n.len>0)
  prev=n.t
  if(n.rest)continue
  events++
  const sec=start+unit*n.t
  if(sec-end>3)longGaps.push([+end.toFixed(2),+sec.toFixed(2)])
  const ch=song.chords[i].findLast(c=>c.t<=n.t)
  assert(ch&&ch.notes.every(Number.isFinite))
  const strings=new Set(),fingers=new Map()
  for(const v of n.voices){
   assert(v.string>=1&&v.string<=6&&!strings.has(v.string))
   strings.add(v.string)
   assert(v.pitch===(song.opens||sandbox.base)[6-v.string]+v.fret && v.fret>=0&&v.fret<=24)
   assert(v.f>=0&&v.f<=4&&(!v.f===!v.fret))
   const key=(v.group||0)+'/'+v.f
   if(v.f&&fingers.has(key))assert.equal(fingers.get(key),v.fret,'Conflicting finger assignment')
   fingers.set(key,v.fret)
   const onset=sec+unit*(v.delay||0),duration=unit*(v.duration??n.len)
   assert(duration>0&&onset<score.duration+.05)
   end=Math.max(end,onset+duration)
   const [status,why]=v.assessment||[n.review&&!n.voices.some(w=>w.assessment)?'待核对':'未标记','']
   counts[status]=(counts[status]||0)+1
   rows.push([i+1,onset.toFixed(3),duration.toFixed(3),v.name+(Math.floor(v.pitch/12)-1),
    v.string,v.fret,v.f,v.group||'',ch.name,n.fx,status,why])
  }
 }
}
if(score.duration-end>3)longGaps.push([+end.toFixed(2),score.duration])
assert(events>0)
if(output){
 const quote=value=>'"'+String(value).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"'
 fs.writeFileSync(output,'\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n'),{flag:'wx'})
}
console.log(JSON.stringify({id,file:song.file,grade,seconds:score.duration,phrases:song.rows.length,
 events,voices:rows.length-1,counts,emptyPhrases:missing,inspectGapsOver3s:longGaps},null,2))
