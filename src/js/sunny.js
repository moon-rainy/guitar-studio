// Two beats per symbol. This arrangement deliberately uses four open chord shapes.
const sections=[
 ['前奏','ECGD ECGD','拇指弹低音，再依次拨 3、2、1 弦'],
 ['主歌','ECGD ECGD ECGD ECGD','指尖放轻，按顺序拨弦'],
 ['过渡','ECGD ECGD ECGD ECDD','看右侧指法，提前准备换弦'],
 ['副歌','GGEE CDGG GGEE CCCD GGEE CDGG GGEE CCDD','第一拍稍重，第三拍轻拨'],
 ['间奏','ECGD ECGD','放松右手，跟着鼓点'],
 ['过渡 Ⅱ','ECGD ECGD ECGD ECDD','每次分解和弦后，听一听是否清晰'],
 ['副歌 Ⅱ','GGEE CDGG GGEE CCCD GGEE CDGG GGEE CCDD','跟着和弦轻轻哼唱'],
 ['尾奏','GECD GECD GGGG','最后一个和弦让它自然结束']
]
const sunnyBeats=[]
for(const section of sections){
 section[3]=sunnyBeats.length
 for(const code of section[1].replaceAll(' ','')){
 const ch=code==='E'?'Em':code
 for(let i=0;i<2;i++)sunnyBeats.push({ch,note:'-',section})
 }
}
const sunny=tunes.length
tunes.push({title:'晴天',author:'周杰伦',beats:sunnyBeats})
Object.assign(shapes,{Em:['022000','023000'],D:['xx0232','000132']})
let lines=[],shift=0,pattern=0
try{
 const saved=JSON.parse(localStorage.getItem('sunnyPractice'))
 if(saved){lines=saved.lines;shift=saved.shift;pattern=saved.pattern}
}catch{}
function saveSunny(){
 try{localStorage.setItem('sunnyPractice',JSON.stringify({lines,shift,pattern}))}catch{}
}
function editLyrics(){
 pauseSong()
 show(`<h2>同步歌词</h2><p>导入本地 LRC 或 TXT，也可以直接粘贴。仅保存在此浏览器。</p>
 <input type="file" accept=".lrc,.txt,text/plain" onchange="loadText(this)">
 <textarea aria-label="歌词" placeholder="每行一句，或用 [17] 标明从第 17 拍开始" id="raw"></textarea>
 <p>普通文本从主歌开始，每 8 拍一句。LRC 按首句对齐主歌，并将时间间隔换算成拍数。可直接编辑方括号中的拍号。</p>
 <label>原版速度 <input id="sourceTempo" type="number" min="30" max="200" value="69"> BPM</label>
 <label>整体移动 <input id="shift" type="number" value="${shift}"> 拍</label>
 <div id="problem" role="alert"></div>
 <button onclick="clearText()">清空</button><button class="primary" onclick="applyText()">保存歌词</button>`)
 $('#raw').value=lines.map(r=>'['+(r.beat+1)+'] '+r.text).join('\n')
}
function clearText(){$('#raw').value='';$('#shift').value=0}
async function loadText(input){
 if(!input.files.length)return
 const file=input.files[0]
 if(file.size>300000){$('#problem').textContent='请使用小于 300 KB 的文本文件';return}
 $('#raw').value=await file.text();$('#shift').value=0
}
function readLyrics(raw,tempo){
 const timed=[],plain=[]
 for(let line of raw.split(/\r?\n/)){
 line=line.trim()
 if(!line||/^\[[a-z]+:/i.test(line))continue
 const tags=[...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]
 const text=line.replace(/\[[^\]]+\]/g,'').trim()
 if(!text)continue
 if(tags.length){for(const m of tags)timed.push({sec:+m[1]*60 + +m[2],text})}
 else{const tag=line.match(/^\[(\d+)\]/);plain.push({beat:tag?+tag[1]-1:16+8*plain.length,text})}
 }
 if(timed.length&&plain.length)throw Error('请统一使用 LRC 时间或按拍标注。')
 timed.sort((a,b)=>a.sec-b.sec)
 return timed.length?timed.map(r=>({beat:16+Math.round((r.sec-timed[0].sec)*tempo/60),text:r.text})):plain.sort((a,b)=>a.beat-b.beat)
}
function applyText(){
 try{
 const tempo=Number($('#sourceTempo').value),offset=Number($('#shift').value)
 if(!Number.isInteger(offset)||tempo<30||tempo>200)throw Error('请检查速度与移动拍数。')
 const next=readLyrics($('#raw').value,tempo)
 if(next.some((r,i)=>r.beat<0||r.beat+offset<0||r.beat+offset>=sunnyBeats.length||r.beat===next[i-1]?.beat))throw Error('存在重叠或超出范围的歌词，请调整拍号或原版速度。全曲共 '+sunnyBeats.length+' 拍。')
 lines=next;shift=offset;saveSunny();modal.close();location.reload()
 }catch(e){$('#problem').textContent=e.message}
}
Object.assign(shapes,{Cmaj7:['x32000','032000'],Bm7:['x20202','010203'],Em7:['020000','020000'],
 Cmaj9:['x30000','030000'],Em9:['020002','020003'],'E♭9sus':['xx1121','001121'],'A♭Δ/E♭':['xx1113','001113']})
