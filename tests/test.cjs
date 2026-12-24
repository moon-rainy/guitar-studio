const pitch=require('../src/js/pitch.js'),assert=require('node:assert/strict')
for(const rate of [44100,48000,96000]){
 for(const note of [38,39,40,44,45,49,50,54,55,58,59,63,64])for(const cents of [-35,0,35]){
 const f=440*2**((note-69+cents/100)/12)
 const buf=Float32Array.from({length:4096},(_,i)=>{
 const t=2*Math.PI*f*i/rate
 return .22*(Math.sin(t)+.45*Math.sin(2*t)+.25*Math.sin(3*t))*Math.exp(-i/rate*3)})
 assert(Math.abs(1200*Math.log2(pitch(buf,rate)/f))<2)
 }
 assert.equal(pitch(new Float32Array(4096),rate),0)
}
console.log('117 tones and 3 silence tests passed')

const fs=require('node:fs'), vm=require('node:vm')
const {root,loadStudio}=require('../analysis/load-studio.cjs')
const {sandbox,studio}=loadStudio({grips:true})
assert.equal(studio.menu.length,10)
for(const [id] of studio.menu){
 const {rows,times,chords,info,file,optimized,opens}=studio.load(id)
 assert(optimized,id)
 const plans=sandbox.window.gripPlans
 sandbox.window.gripPlans=null
 const original=studio.load(id)
 sandbox.window.gripPlans=plans
 const music=seq=>seq.map(row=>row.map(n=>[n.t,n.len,n.fx,n.voices?.map(v=>[v.pitch,v.delay,v.duration])]))
 assert.deepEqual(music(rows),music(original.rows))
 const attacks=rows.flat().filter(n=>!n.rest)
 if(id==='laojie'){
  assert.deepEqual(Array.from(opens),[39,44,49,54,58,63])
  assert.equal(attacks.slice(0,6).map(n=>n.string+'-'+n.fret).join(),'6-3,4-0,3-0,2-3,3-2,3-0')
  assert.equal(attacks[12].pitch,51)
  for(const r of rows.slice(0,2))assert.equal(r.filter(n=>!n.rest).length,24)
  assert(rows.every(row=>row.some(n=>!n.rest)))
 }
 if(id==='shouzi'||id==='mingnian')assert(attacks.some(n=>n.voices.some(v=>v.pitch===(id==='shouzi'?38:39)&&!v.fret)))
 if(id==='jimo')assert.equal(opens[0],41)
 if(id==='laojie')assert.equal(attacks.slice(0,6).map(n=>n.f).join(''),'200310')
 for(const [i,n] of attacks.entries()){
  if(id==='prince'&&i<16)assert.equal(JSON.stringify(n.barres),JSON.stringify([{from:5,to:1,fret:7,f:1}]))
  if(id==='laojie'&&i<48)assert(!n.barres)
  for(const b of n.barres||[]){
   assert(b.from>b.to&&b.fret>0&&b.fret>=n.position&&b.fret<=n.position+4,id)
   for(const v of [...n.voices,...n.keep]){
    if(v.string<=b.from&&v.string>=b.to)assert(v.fret>b.fret||v.fret===b.fret&&v.f===b.f,id)
    if(v.f===b.f)assert(v.fret===b.fret&&v.string<=b.from&&v.string>=b.to,id)
   }
  }
  assert.equal(n.voices.length,new Set(n.voices.map(v=>v.string)).size)
  for(const v of n.voices){
   assert.equal(v.pitch,opens[6-v.string]+v.fret)
   assert.equal(!v.f,!v.fret)
   assert(!v.f||v.fret>=n.position&&v.fret<=n.position+4)
   for(const w of n.voices)if(w.group===v.group&&v.f&&w.f===v.f)assert.equal(v.fret,w.fret,id)
  }
  if(['h','p','/'].includes(n.fx))assert(attacks[i-1].voices.some(v=>v.string===n.string&&(n.fx==='/'?v.f===n.f:n.fx==='h'?v.f<n.f:v.f>n.f)),id)
 }
 if(file){
  const checks=sandbox.window.scoreReview[file]
  const voices=rows.flatMap(r=>r.flatMap(n=>n.voices||[]))
  const audited=voices.filter(v=>v.assessment)
  assert.equal(audited.length,Object.values(checks.reviews).reduce((sum,item)=>sum+Object.keys(item).length,0)+checks.additions.length+sandbox.window.recovered[file].length,id)
  assert.equal(audited.filter(v=>v.assessment[0]==='推定补音').length,checks.additions.length+sandbox.window.recovered[file].length,id)
 }
 assert.equal(rows.length,times.length-1)
 assert.equal(rows.length,info.length)
 assert.equal(rows.length,chords.length)
 rows.forEach((row,i)=>{
  assert(times[i+1]>times[i] && row.length && chords[i].length,id)
  for(const c of chords[i])assert(c.notes.every(Number.isFinite),id)
  for(const n of row){
   assert(n.t>=0 && n.t<32 && n.len>0,id)
   if(n.rest)continue
   assert(n.voices.length>0,id)
   for(const v of n.voices){
    assert(v.string>=1 && v.string<=6 && v.fret>=0 && v.fret<=24,id)
    assert(v.f>=0 && v.f<=4 && Number.isFinite(v.pitch),id)
   }
  }
 })
}
console.log('10 studio scores passed')

vm.runInContext(fs.readFileSync(root+'/src/js/training.js','utf8'),sandbox)
const training=vm.runInContext('training',sandbox)
assert.equal(training.drills.length,17)
for(const [id] of [...training.menu,...training.drillsMenu])assert(training.levels[training.grades[id][0]])
for(const d of training.drills){
 const a=training.load(d),opens=a.opens
 assert.equal(a.rows[0].reduce((sum,n)=>sum+n.len,0),32)
 for(const n of a.rows[0])for(const v of n.voices||[]){
  assert.equal(v.pitch,opens[6-v.string]+v.fret)
  assert(!v.f||v.fret>=n.position&&v.fret<=n.position+4)
 }
}
for(let level=1;level<=10;level++){
 assert(training.drills.some(d=>d.level===level))
 assert(training.menu.some(([id])=>training.grades[id][0]===level))
}
console.log('17 training scores and all ten levels passed')

for(const file of ['index.html','solo.html','theory.html','src/js/solo.js']){
 const text=fs.readFileSync(root+'/'+file,'utf8')
 for(const [,url] of text.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(url.startsWith('https:')||url.startsWith('local-audio/')||url.includes('$')||url.includes("'"))continue
  assert(!url.startsWith('legacy/'),url)
  assert(fs.existsSync(root+'/'+url.split('#')[0]),file+' cannot find '+url)
 }
}
console.log('Page and download paths passed')
