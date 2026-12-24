// Precompute paths so opening a song on mobile does not run a search.
const fs=require('node:fs')
const {root,loadStudio}=require('./load-studio.cjs')
const {studio}=loadStudio({review:true})

let open
const abs=Math.abs
function shapes(n,id,index){
 const orig=n.voices.map(v=>[v.string,v.fret,v.f])
 const fixed=vs=>[{vs,cost:0,pos:Math.max(1,...vs.map(([s,f,h])=>f-h+1))}]
 if(id==='sunny'||id==='prince'&&index<16)return fixed(orig)
 if(id==='laojie'&&index<48){
  const seq=index%24<12?[[6,3,2],[4,0,0],[3,0,0],[2,3,3],[3,2,1],[3,0,0]]:
    [[4,2,1],[4,4,4],[3,0,0],[2,3,3],[3,0,0],[4,4,4]]
  const v=seq[index%6]
  if(orig.length===1&&open[v[0]]+v[1]===n.pitch)return fixed([v])
 }
 const out=[],vs=[]
 function place(i,lo,hi,used){
  if(i<orig.length){
   const pitch=n.voices[i].pitch
   for(let s=1;s<=6;s++){
    const f=pitch-open[s]
    if(used>>s&1||f<0||f>20)continue
    const low=f?Math.min(lo,f):lo,high=Math.max(hi,f)
    if(high-low>4)continue
    vs[i]=[s,f,0]
    place(i+1,low,high,used|1<<s)
   }
   return
  }
  const held=vs.filter(v=>v[1]).sort((a,b)=>a[1]-b[1]||b[0]-a[0])
  const layout=vs.reduce((a,[s,f],i)=>a+(s!==orig[i][0]?(id==='prince'?1.8:.65):0)+.065*f+(f?0:-.35),0)
  function fingers(k,prev,bar){
   if(k===held.length){
    const offsets=held.map(([s,f,h])=>f-h+1)
    const pos=offsets.length?Math.max(1,Math.round(offsets.reduce((a,b)=>a+b)/offsets.length)):0
    let cost=layout+bar+Math.max(0,hi-lo-3)*5+offsets.reduce((a,b)=>a+abs(b-pos)*.85,0)
    for(const [s,f,h] of held)cost+=h===4?.25:0
    if(n.fx==='b')cost+=!held.length?25:held[0][2]===3?0:3
    out.push({vs:vs.map(v=>v.slice()),cost,pos})
    return
   }
   const [s,f]=held[k]
   for(let h=prev+1;h<=4;h++){
    held[k][2]=h
    fingers(k+1,h,bar)
   }
   if(k&&held[k-1][1]===f){
    const end=held[k-1][0]
    if(!vs.some(([st,ft])=>st>s&&st<end&&ft<f)){
     held[k][2]=prev
     fingers(k+1,prev,bar+(prev===1?1.5:prev===3?14:50)+.45*(end-s))
    }
   }
  }
  fingers(0,0,0)
 }
 place(0,99,0,0)
 if(!out.length){
  // Two successive grips for dense recorded voicings; last digit is the attack group.
  const rolls={
   '67,63,62,55,46':[[1,3,1,2],[2,4,2,2],[3,7,4,1],[4,5,3,2],[6,6,3,1]],
   '69,62,59,50,47,43':[[1,5,4,2],[2,3,2,2],[3,4,3,2],[4,0,0,2],[5,2,1,1],[6,5,4,1]],
   '69,57,53,50,41':[[1,5,4,2],[3,2,1,2],[4,3,2,2],[5,5,3,2],[6,1,1,1]]
  }
  const group=rolls[n.voices.map(v=>v.pitch).join(',')]
  if(!group||group.some(([s,f],i)=>open[s]+f!==n.voices[i].pitch))throw Error('Review grip '+id+' '+index)
  return fixed(group)
 }
 return out.sort((a,b)=>a.cost-b.cost).slice(0,60)
}
function tension(a,b){
 const [s,f,h]=a,[t,g,k]=b
 if(s===t)return f!==g||h!==k
 if(h===1&&k===1&&f===g)return false
 if(!h||!k)return false
 return h===k||(f-g)*(h-k)<0||abs(f-g)>3
}
function plan(track){
 open=[0,...track.opens.slice().reverse()]
 const events=[]
 track.rows.forEach((row,i)=>{
  const unit=(track.times[i+1]-track.times[i])/32
  for(const n of row)if(!n.rest)events.push({n,t:track.times[i]+unit*n.t,unit})
 })
 let beam=[{cost:0,vs:[],pos:1,active:[]}]
 for(const [i,{n,t,unit}] of events.entries()){
  const dt=i?t-events[i-1].t:1
  const speed=Math.min(2,.36/dt)
  const next=[]
  for(const shape of shapes(n,track.id,i)){
   const vs=shape.vs
   let best=Infinity,from
   for(const last of beam){
    let cost=last.cost+shape.cost
    const shift=shape.pos?abs(shape.pos-last.pos):0
    cost+=shift*(.66+speed)+Math.max(0,shift-2)*speed
    for(const v of vs){
     const [s,f,h]=v
     for(const w of last.vs){
      if(w[0]===s&&w[1]===f&&w[2]!==h)cost+=4
      if(h&&w[2]===h&&tension(v,w))cost+=(s===w[0]?2:4)*speed
      if(h===1&&w[2]===1&&f===w[1]&&s!==w[0])cost-=speed
      if(h&&w[2]&&abs(h-w[2])===1&&abs(f-w[1])>=2)cost+=3*speed
      if(h===4&&w[2]===4&&s!==w[0])cost+=2*speed
      if(h&&w[2]&&(f-w[1])*(h-w[2])<0)cost+=1.2*speed
     }
     if(last.vs.length>1&&['h','p','/'].includes(n.fx)&&!last.vs.some(([st,ft,hand])=>st===s&&(n.fx==='/'?hand===h:n.fx==='h'?ft<f&&hand<h:ft>f&&hand>h)))cost+=65
     if(last.vs.length===1&&vs.length===1){
      const [st,ft,hand]=last.vs[0]
      cost+=.24*abs(st-s)
      if(['h','p','/'].includes(n.fx)){
       if(s!==st)cost+=70
       if(n.fx==='/')cost+=h===hand&&h?0:25
       else if(f&&ft&&(f-ft)*(h-hand)<=0)cost+=22
      }
     }
    }
    for(const a of last.active)if(a.end>t+.035&&vs.some(v=>tension(v,a.v)))cost+=3+Math.min(7,(a.end-t)*12)
    if(cost<best){best=cost;from=last}
   }
   const active=from.active.filter(a=>a.end>t+.035&&!vs.some(v=>v[0]===a.v[0]||tension(v,a.v)))
   for(const [j,v] of vs.entries()){
    const w=n.voices[j]
    const end=t+unit*((w.delay||0)+(w.duration??n.len))
    active.push({v,end})
   }
   next.push({cost:best,vs,active,pos:shape.pos||from.pos,from})
  }
  beam=next.sort((a,b)=>a.cost-b.cost).slice(0,18)
 }
 let path=beam[0],res=[]
 for(let i=events.length-1;i>=0;i--){
  const {n}=events[i]
  res[i]=path.vs.map(([s,f,h,g],j)=>[n.voices[j].pitch,s,h,...(g?[g]:[])])
  path=path.from
 }
 return res
}
const plans={}
for(const [id] of studio.menu)plans[id]=plan(studio.load(id))
fs.writeFileSync(root+'/data/fingerings.js','window.gripPlans='+JSON.stringify(plans)+'\n')

