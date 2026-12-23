function concertTime(sec){
 const s=Math.floor(sec)
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function princePanel(){
 return `<div class="row gigbar">
 <select aria-label="现场段落" id="gigPart" onchange="jump(+this.value)">${liveRows.map((row,i)=>row.part?`<option value="${i*8}">${concertTime(row.time)}　${row.part}</option>`:'').join('')}</select>
 <button onclick="showChart()">段落索引</button><button onclick="toggleRich()">${rich?"七和弦":"加九音"}</button></div>
 <div class="words"><strong id="concert"></strong><small id="gigTip"></small><a href="solo.html" style="display:inline-block;margin-top:6px">跟练主音 Solo · 六线谱 ↗</a></div>`
}
function drawConcert(k){
 const row=liveRows[k>>3],ch=songBeats()[k].ch
 $('#gigPart').value=row.section
 $('#concert').textContent=ch==='休止'?'停扫 · 右手轻触琴弦':ch+' 指法　→　实音 '+concertNames[ch]
 $('#gigTip').textContent='现场约 '+concertTime(row.time)+'　'+row.hint
}
function showChart(){
 pauseSong()
 show(`<h2>Do Me, Baby</h2><p>东京巨蛋 · 1990　｜　变调夹 4 品<br>每行八拍，选一行定位。点击时间可对照现场。</p>
 <div class="chordList">${liveRows.map((row,i)=>`<div>${row.part?'<h3>'+row.part+'</h3>':''}
 <div class="row"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=o5RguQlSBd8&t=${Math.floor(row.time)}s">${concertTime(row.time)} ↗</a>
 <button class="${cursor>>3===i?'here':''}" onclick="modal.close();jump(${i*8})">${groupNames(row.chords).map(([c,n])=>`<span>${c}<small>${concertNames[c]} · ${n} 拍</small></span>`).join('')}</button>
 </div></div>`).join('')}</div>`)
 modal.classList.add('chartModal')
 modal.addEventListener('close',()=>modal.classList.remove('chartModal'),{once:true})
 modal.scrollTop=0
}
function groupNames(chords){
 const out=[]
 for(const c of chords){if(out.length&&out.at(-1)[0]===c)out.at(-1)[1]++;else out.push([c,1])}
 return out
}
function expandConcert(rows){
 let section=0,hint=''
 return rows.flatMap((row,i)=>{
 if(row.part)section=i*8
 row.section=section
 if(row.hint)hint=row.hint
 row.hint=hint
 row.chords=row.pattern.split(' ').flatMap(x=>{
 const [name,n]=x.split(':')
 if(!shapes[name]&&name!=='休止')throw Error('未知指法 '+name)
 return Array(Number(n)).fill(name)
 })
 if(row.chords.length!==8)throw Error('拍数错误 '+i)
 return row.chords.map(ch=>({ch,note:'-'}))
 })
}
