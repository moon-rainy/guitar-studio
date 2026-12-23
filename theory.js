// Intervals are measured from the chord root. Spell each degree by letter first.
const Theory=(()=>{
const letters='CDEFGAB',natural=[0,2,4,5,7,9,11]
const roots=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const degrees={'1':0,'2':2,'♭3':3,'3':4,'4':5,'♭5':6,'5':7,'♭7':10,'7':11,'9':14}
const quality={
 '':['大三和弦','1 3 5','从根音出发，往上数 4 个半音找到大三度，再数 3 个半音到纯五度。先听根音，再听三个音合起来。','m'],
 m:['小三和弦','1 ♭3 5','大三和弦的三音降低半音，根音和五音保持不变。听一听，哪一个音让你感觉发生了变化？',''],
 dim:['减三和弦','1 ♭3 ♭5','从小三和弦出发，再把五音降低半音。两个相邻音程都是小三度，根音和五音相隔 6 个半音。','m'],
 sus2:['挂二和弦','1 2 5','用大二度替代三音。少了三音，就不再用它来判断大、小。试着接回大三和弦。',''],
 sus4:['挂四和弦','1 4 5','用纯四度替代三音。回到大三和弦时，四音下行半音到三音，听听紧张感是否缓解。',''],
 maj7:['大七和弦','1 3 5 7','在大三和弦上加入大七度。这个音只比高八度的根音低半音。再选符号只写 7 的属七和弦，听最上面那个音。',''],
 '7':['属七和弦','1 3 5 ♭7','在大三和弦上加入小七度。符号单写 7 指这种结构。与 maj7 相比，只把七音降了半音。','maj7'],
 m7:['小七和弦','1 ♭3 5 ♭7','从小三和弦出发，加上小七度。与属七和弦相比，只有三音低了半音。','m'],
 add9:['加九和弦','1 3 5 9','直接在大三和弦上加大九度，不加七音。九音与二音同名，理论上高一个八度。弹吉他时可以重排。',''],
 maj9:['大九和弦','1 3 5 7 9','在大七和弦上再叠一个大九度。与 add9 相比多了大七度。听完可以去指板页试试只抬一根手指。','maj7'],
 '9':['属九和弦','1 3 5 ♭7 9','单写 9 通常在属七和弦上加大九度。与 maj9 的区别仍然在七音。','7'],
 m9:['小九和弦','1 ♭3 5 ♭7 9','小七和弦加上大九度。m 指小三度，九音仍然是大九度。','m7']
}
const order=['','m','dim','sus2','sus4','maj7','7','m7','add9','maj9','9','m9']
const interval={'1':'根音','2':'大二度','♭3':'小三度','3':'大三度','4':'纯四度','♭5':'减五度','5':'纯五度','♭7':'小七度','7':'大七度','9':'大九度'}
function pc(r){return (natural[letters.indexOf(r[0])]+[...r.slice(1)].reduce((a,c)=>a+(c==='♯'?1:-1),0)+12)%12}
function spell(r,d,semi){
 const l=(letters.indexOf(r[0])+d-1)%7
 const delta=(pc(r)+semi-natural[l]+18)%12-6
 return letters[l]+(delta<0?'♭':'♯').repeat(Math.abs(delta))
}
function tones(r,s){
 return quality[s][1].split(' ').map(d=>({d,name:spell(r,Number(d.slice(-1)),degrees[d]),step:degrees[d],m:48+pc(r)+degrees[d]}))
}
let r='C',s='maj7',chapter=0,bus,events=[],example=0,capo=0,caseId=0,key='G'
function stop(){
 if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.008)
 events.forEach(clearTimeout);events=[]
 document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'))
}
function soundSeq(seq){
 stop();ctx??=new AudioContext();ctx.resume()
 bus=ctx.createGain();bus.connect(ctx.destination)
 const origin=ctx.currentTime+.025
 for(const [notes,delay,selector,spacing=.024,len=1.45] of seq){
 notes.forEach((m,j)=>{
 const start=origin+delay+j*spacing
 for(const [harm,level] of [[1,1],[2,.31],[3,.14],[4,.06]]){
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.value=harm*freq(m)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume*.21*level,start+.012)
 gain.gain.exponentialRampToValueAtTime(.00001,start+len)
 osc.connect(gain).connect(bus);osc.start(start);osc.stop(start+len)
 }
 })
 if(selector)events.push(setTimeout(()=>{
 document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'))
 document.querySelectorAll(selector).forEach(el=>el.classList.add('sounding'))
 },delay*1000+25))
 }
 const last=seq.at(-1)
 events.push(setTimeout(()=>document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding')),1000*(last[1]+1.1)))
}
function listenTo(action){
 const now=tones(r,s),old=tones(r,quality[s][3])
 if(action==='compare')soundSeq([[old.map(t=>t.m),0,'#before'],[now.map(t=>t.m),1.6,'#after']])
 else if(action==='split')soundSeq(now.map((t,i)=>[[t.m],i*.56,'.pitch'+t.m]))
 else soundSeq([[now.map(t=>t.m),0,'.noteCard']])
}
const options=(list,current)=>list.map(item=>`<option ${item===current?'selected':''}>${item}</option>`).join('')
const nav=['和弦构成','吉他指板','歌曲进行','举一反三']
function open(i){
 stop();chapter=i
 main.innerHTML=`<div class="row title"><h1>和弦拆解</h1><button class="quiet" onclick="Theory.intro()">零基础导读 ${icon('help')}</button></div>
 <div class="chapters">${nav.map((t,j)=>`<button aria-pressed="${i===j}" onclick="Theory.open(${j})"><small>0${j+1}</small>${t}</button>`).join('')}</div><div id="learn"></div>`
 ;[build,board,progression,quiz][i]()
 window.scrollTo(0,0)
}
function intro(){
 show('<h2>先学会数半音</h2><p>吉他同一根弦向琴身移动一品，升高一个半音。两品就是全音。12 个半音组成一个八度，音名从头循环。</p><p>自然音 C D E F G A B 中，E 到 F、B 到下一个 C 只有半音，其余相邻音相隔全音。♯ 表示升半音，♭ 表示降半音。同一格可以有不同写法，比如 C♯ 和 D♭。</p><p>音程表示两音的距离。C、D、E 数三个字母，所以 C 到 E 是三度。C 到 E 是 4 个半音，叫大三度。C 到 E♭ 是 3 个半音，叫小三度。</p><p>建议先听 C 和 Cm，再听 C 和 Cmaj7。听出差异后，去指板页把音名对应到琴弦。</p>')
}
function change(root,type,hear=true){stop();r=root;s=type;build();if(hear)listenTo('all')}
function build(){
 const [title,formula,desc,parent]=quality[s],now=tones(r,s),old=tones(r,parent)
 const diff=now.filter(t=>!old.some(p=>p.step===t.step)),gone=old.filter(t=>!now.some(p=>p.step===t.step))
 const detail=diff.length&&gone.length?gone[0].name+' → '+diff[0].name:diff.length?'加入 '+diff[0].name:'去掉 '+gone[0].name
 $('#learn').innerHTML=`<section class="lab">
 <div class="row pickRoot"><label>根音 <select aria-label="根音" onchange="Theory.change(this.value,'${s}')">${options(roots,r)}</select></label><small>选择和弦，听同一根音的变化</small></div>
 <div class="types">${order.map(q=>`<button aria-pressed="${q===s}" onclick="Theory.change('${r}','${q}')">${r+q}</button>`).join('')}</div>
 <div class="labGrid"><div class="name"><small>${title}</small><h2>${r+s}</h2><div class="formula">${formula}</div>
 <button class="playGreen" onclick="Theory.listenTo('all')">${icon('sound')} 合奏</button><button onclick="Theory.listenTo('split')">逐音听</button></div>
 <div class="notes">${now.map(t=>`<button class="noteCard pitch${t.m} ${diff.includes(t)?'changed':''}" onclick="Theory.note(${t.m})"><small>${t.d} · ${interval[t.d]}</small><b>${t.name}</b><small>${t.step} 半音</small></button>`).join('')}</div></div>
 <div class="keys">${repeat(15,i=>{
 const t=now.find(t=>t.step===i),m=48+pc(r)+i
 return `<button class="pitch${m} ${t?'lit':''}" onclick="Theory.note(${m})" aria-label="高 ${i} 个半音">${t?.name||''}<small>${i}</small></button>`})}</div>
 <small>每格一个半音，相当于同一根弦上的一品。点任意格试听。</small></section>
 <section class="contrast"><div><small>对照听 · ${detail}</small><h2><span id="before">${r+parent}</span>　→　<span id="after">${r+s}</span></h2><button class="soft" onclick="Theory.listenTo('compare')">▶ 依次播放</button></div>
 <div><p>${desc}</p><small>${old.map(t=>t.name).join(' · ')}　→　${now.map(t=>t.name).join(' · ')}</small></div></section>
 <details><summary>怎么看公式里的 1、3、5 和 ♭？</summary><p>这里把和弦根音当作 1，沿它的大调音阶往上数。3 是第三级，5 是第五级。♭3 表示大调第三级降低半音。它可能写成自然音，比如 E 大调的 3 是 G♯，降半音后就变成 G。音名要保留正确的字母顺序，所以有时会出现 E♯ 或重降号。</p><p>调内的三和弦常用隔一个音取一个音的方式构成。C 大调从 C 开始取 C、E、G，从 D 开始就得到 D、F、A。前者是大三和弦，后者是小三和弦。</p></details>
 ${next(1)}`
}
function next(i){return `<button class="forward" onclick="Theory.open(${i})">下一节 · ${nav[i]} ${icon('arrow')}</button>`}

const examples=[
 ['C','Cmaj7','松开 2 弦 1 品的食指。原先重复的 C 变成 B，5 弦上的 C 仍是根音。'],
 ['Cmaj7','Cmaj9','松开 4 弦 2 品的中指，E 变成 D。1 弦仍有 E，所以三音还在，新增的 D 是九音。'],
 ['Em','Em7','松开 4 弦 2 品的无名指，重复的 E 变成 D。D 比高八度的 E 低两个半音，是小七度。'],
 ['Em7','Em9','在 1 弦 2 品加上无名指，E 变成 F♯。6 弦已有根音 E，新出现的 F♯ 是九音。'],
 ['Bm7','Em7','看 4、2 弦。两个手型都保留了空弦 D 和 B。同一个 D 在 Bm7 里是小三度，在 Em7 里却是小七度。'],
 ['G','D','两者都有 D。它在 G 里是五音，到了 D 就成了根音。听听最低音从 6 弦换到 4 弦时的变化。']
]
const real={C:'E',Cmaj7:'Emaj7',Cmaj9:'Emaj9',Bm7:'D♯m7',Em:'G♯m',Em7:'G♯m7',Em9:'G♯m9',G:'B',D:'F♯'}
function voicing(ch){
 const name=capo?real[ch]:ch,root=name.match(/^[A-G]♯?/)[0]
 const ns=tones(root,name.slice(root.length))
 return [...shapes[ch][0]].map((f,i)=>{
 if(f==='x')return null
 const m=base[i]+Number(f)+capo
 return {...ns.find(t=>pc(t.name)===m%12),m,f}
 })
}
function guitar(ch,id){
 const vs=voicing(ch),other=voicing(examples[example][1-id])
 return `<section><div class="row"><div><small>${ch} 手型 · 实音</small><h2>${capo?real[ch]:ch}</h2></div><button class="soft" onclick="Theory.pick(${id})">${icon('sound')} 听扫弦</button></div>
 <div class="neck">${vs.map((n,i)=>`<button ${n?'':'disabled'} class="string s${id}-${i} ${n?.m!==other[i]?.m?'moved':''}" onclick="Theory.pick(${id},${i})"><small>${6-i} 弦</small><span>${n?n.f==='0'?'○':'　':'×'}</span><div style="--w:${3-i*.4}px">${n&&n.f!=='0'?`<b style="top:${(+n.f-.5)*100/3}%">${shapes[ch][1][i]}</b>`:''}</div><strong>${n?.name||'—'}</strong><small>${n?.d||'×'}</small></button>`).join('')}</div>
 <small>从低到高　${vs.filter(Boolean).map(v=>v.name).join(' · ')}</small></section>`
}
function board(){
 const [a,b,explain]=examples[example]
 $('#learn').innerHTML=`<div class="row settings"><label>指法对比 <select aria-label="指法对比" onchange="Theory.boardSet(+this.value,${capo})">${examples.map(([x,y],i)=>`<option value="${i}" ${i===example?'selected':''}>${x} → ${y}</option>`).join('')}</select></label>
 <label>变调夹 <select aria-label="变调夹" onchange="Theory.boardSet(${example},+this.value)"><option value="0">不夹</option><option value="4" ${capo?'selected':''}>第 4 品</option></select></label></div>
 <div class="paired">${guitar(a,0)}${guitar(b,1)}</div>
 <section class="description"><button class="soft" onclick="Theory.pick(2)">▶ 先后听两种指法</button><p>${capo?'夹 4 品后，所有声音升高 4 个半音。下文按手型讲解，图上标的是实音。':''}${explain}</p>
 <small>亮色音名表示改变的琴弦。点弦试听。横格从上往下为第 1 至 3 品，○ 空弦，× 不弹。圆点 1、2、3 表示食指、中指、无名指。音名下方数字表示和弦内的音程。</small></section>
 <details><summary>六根弦为什么能弹三和弦？根音一定最低吗？</summary><p>C 手型有五根弦发声，从低到高是 C、E、G、C、E。去掉不同八度的重复音只剩三种音，所以仍叫三和弦。同一批音可以有不同排列，称为不同的和弦配置。</p><p>根音决定和弦的名字，低音是实际听到的最低音。把 C 和弦里的 E 放到最低，就写作 C/E，这是第一转位。Prince 尾奏练习里的 Cmaj7/G 用 G 作低音，根音仍是 C。</p></details>${next(2)}`
}
function pick(id,i){
 const seq=[]
 for(const j of id===2?[0,1]:[id]){
 voicing(examples[example][j]).forEach((v,k)=>{if(v&&(i===undefined||i===k))seq.push([[v.m],(id===2?1.8*j:0)+(i===undefined?k*.065:0),'.s'+j+'-'+k])})
 }
 if(seq.length)soundSeq(seq)
}
const scales=['C','G','D','A','E','B','F','B♭','E♭','A♭','D♭']
const songCases=[
 {name:'晴天',key:'G',ids:[5,3,0,4],types:['m','','',''],roman:['vi','IV','I','V'],lengths:[2,2,2,2]},
 {name:'Do Me, Baby',key:'B',ids:[3,2,5],types:['maj7','m7','m7'],roman:['IVmaj7','iii7','vi7'],lengths:[4,2,2]}
]
function scale(k){return natural.map((n,i)=>spell(k,i+1,n))}
function progression(){
 const song=songCases[caseId],ns=scale(key),symbols=['I','ii','iii','IV','V','vi','vii°']
 const line=song.ids.map((i,j)=>ns[i]+song.types[j])
 const common=song.ids.map((i,j)=>{
 const nx=(j+1)%line.length,to=tones(ns[song.ids[nx]],song.types[nx]).map(t=>t.name)
 return tones(ns[i],song.types[j]).filter(t=>to.includes(t.name)).map(t=>t.name).join('、')||'无共同音'
 })
 $('#learn').innerHTML=`<div class="row settings"><select aria-label="歌曲案例" onchange="Theory.caseSet(+this.value)">${songCases.map((c,i)=>`<option value="${i}" ${caseId===i?'selected':''}>${c.name}</option>`).join('')}</select><label>换调 <select aria-label="大调" onchange="Theory.keySet(this.value)">${options(scales,key)}</select></label></div>
 <section class="sequence"><div class="row"><h2>${key} 大调里的七个和弦</h2><button class="soft" onclick="Theory.playScale()">▶ 听音阶</button></div>
 <div class="scale">${ns.map((n,i)=>`<button class="degree${i}" onclick="Theory.scaleChord(${i})"><small>${symbols[i]}</small><b>${n+['','m','m','','','m','dim'][i]}</b><small>${[0,2,4].map(d=>ns[(d+i)%7]).join(' ')}</small></button>`).join('')}</div>
 <p>从 ${key} 起，按「全 全 半 全 全 全 半」走出大调音阶。每一级都隔一个音取一个音，得到大、小、小、大、大、小、减。大写是大三和弦，小写是小三和弦，° 表示减。</p></section>
 <section class="sequence"><div class="row"><h2>${song.name} · ${key===song.key?'练习原调':'移调示例'}</h2><button class="soft" onclick="Theory.playLine()">▶ 听进行</button></div>
 <div class="prog">${line.map((ch,j)=>`<button class="bar${j}" onclick="Theory.playLine(${j})"><small>${song.roman[j]} · ${song.lengths[j]} 拍</small><b>${ch}</b><small>${tones(ns[song.ids[j]],song.types[j]).map(t=>t.name).join(' ')}</small></button>`).join('')}</div>
 <p>${caseId?`这里用 ${key} 大调分析，也可以从关系小调 ${ns[5]} 小调来听。三和弦上继续隔一个音加七音，就得到这一组七和弦。第一对根音从 ${ns[3]} 下行半音到 ${ns[2]}，后两个和弦共享 ${common[1]}。`:`在这个循环里，${line[0]} 和 ${line[1]} 共有 ${common[0]}，${line[1]} 和 ${line[2]} 共有 ${common[1]}。最后的 ${line[3]} 是第五级，接回第六级 ${line[0]} 时，试着听 ${ns[6]} 向上走半音到 ${key} 的感觉。`}</p>
 <small>${caseId?'夹 4 品弹 Cmaj7、Bm7、Em7，对应 B 大调的 Emaj7、D♯m7、G♯m7。换到 G 大调就能看到不夹时的和弦名。':'这里用 G 大调分析主歌。换到 C 大调，同样的级数会变成 Am、F、C、G。'} 换调只改变本页的试听，不会修改跟弹谱。</small></section>
 <details><summary>为什么别的和弦也可能好听？</summary><p>调内和弦给了你一组容易尝试的选择。决定怎么接时，还可以听旋律长音有没有落在和弦里、低音怎样移动，以及各个声部怎样走到下一个音。共同音会让衔接更平稳，半音移动会带来方向感。</p><p>例如在 C 大调里，G7 的 B 可上行到 C，F 可下行到 E。两个半音移动会让 G7 接 C 听起来有落点。调外音、借用和弦和延迟解决也可以有意制造张力。</p><button class="soft" onclick="Theory.resolve()">听 G7 → C</button></details>
 ${caseId?`<details><summary>尾奏的 G9sus4 和 Cmaj7/G 怎么读？</summary>
 <p>回到现场练习谱的实音。G9sus4 从 G、B、D、F、A 出发，把三音 B 换成四音 C，得到 G、C、D、F、A。为了只用四根弦，省去五音 D，留下 G、C、F、A。这里的省略是这份吉他编配的选择。</p>
 <p>Cmaj7/G 读作「以 G 为低音的 C 大七和弦」。按练习谱弹出来是 G、C、E、B。两个和弦的低音 G 和中间的 C 留在原处，F 降半音到 E，A 升全音到 B。先听这一对，再看指板上哪些手指可以留住。</p>
 <button class="soft" onclick="Theory.ending()">听尾奏的两个和弦</button></details>`:''}
 <div class="row"><a href="index.html#${caseId?'prince':'sunny'}">回到这首歌跟弹 ↗</a>${next(3)}</div>`
}
function playLine(selected){
 let time=0
 const c=songCases[caseId],seq=[]
 c.ids.forEach((i,j)=>{
 if(selected!==undefined&&selected!==j)return
 const duration=c.lengths[j]*.68
 seq.push([tones(scale(key)[i],c.types[j]).map(t=>t.m),time,'.bar'+j,.025,duration+.35])
 time+=duration
 })
 soundSeq(seq)
}

let questions=[],qNo=0,points=0
function quiz(){
 const random=a=>a[Math.floor(Math.random()*a.length)]
 const keyA=random(['C','G','D','F','A']),a=scale(keyA),target=random(['m','maj7','7','m7']),map=['m','maj7','7','m7']
 const chord=tones(keyA,target).map(t=>t.name).join(' · '),minor=Math.random()<.5
 const keyB=random(['C','G','D','A','F','E']),b=scale(keyB)
 questions=[
 ['听两组和弦。第二组比第一组改变了什么？',['三音降半音','三音升半音','根音升半音'],minor?0:1,minor?'大三和弦变成小三和弦，只有中间的三音降低半音。':'小三和弦变成大三和弦，只有中间的三音升高半音。',()=>soundSeq([[tones(keyA,minor?'':'m').map(t=>t.m),0],[tones(keyA,minor?'m':'').map(t=>t.m),1.6]])],
 [keyA+' 大三和弦的五音是哪个音？',[a[2],a[3],a[4]],2,'从 '+keyA+' 起数，'+a.slice(0,5).join('、')+'。第五个音是 '+a[4]+'，离根音 7 个半音。'],
 [chord+' 构成哪个和弦？',map.map(t=>keyA+t),map.indexOf(target),'把这些音换成音程就是 '+quality[target][1]+'，符合'+quality[target][0]+'的公式。'],
 ['夹第 4 品弹 Cmaj7，实际听到哪个和弦？',['Cmaj7','Emaj7','Em7'],1,'所有音升高 4 个半音，C、E、G、B 变为 E、G♯、B、D♯，音程关系没变。'],
 ['把《晴天》的 vi → IV → I → V 移到 '+keyB+' 大调，第一和弦是什么？',[b[3],b[5]+'m',b[1]+'m'],1,'音阶是 '+b.join('、')+'。第六级是 '+b[5]+'，取第六、第一、第三音得到 '+b[5]+'m。完整进行是 '+b[5]+'m → '+b[3]+' → '+b[0]+' → '+b[4]+'。']
 ]
 qNo=points=0;ask()
}
function ask(){
 stop()
 const [title,choices,answer,why,replay]=questions[qNo]
 const ids=choices.map((_,i)=>i)
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 $('#learn').innerHTML=`<section class="test"><small>第 ${qNo+1} / 5 题　·　答对 ${points} 题</small><h2>${title}</h2>${replay?'<button class="playGreen" id="hear">▶ 试听两组和弦</button>':''}<div class="choices">${ids.map(i=>`<button data-answer="${i}">${choices[i]}</button>`).join('')}</div><div id="why" aria-live="polite"></div></section>`
 if(replay)$('#hear').onclick=replay
 document.querySelectorAll('.choices button').forEach(btn=>btn.onclick=()=>{
 const ok=+btn.dataset.answer===answer
 if(ok)points++
 document.querySelectorAll('.choices button').forEach(b=>{b.disabled=true;b.classList.toggle('correct',+b.dataset.answer===answer)})
 if(!ok)btn.classList.add('wrong')
 qNo++
 if(qNo===questions.length)record('和弦拆解 · 答对 '+points+'/5')
 $('#why').innerHTML=`<p>${ok?'答对了。':'正确答案是 '+choices[answer]+'。'}${why}</p><button class="soft">${qNo<5?'下一题 →':'答对 '+points+'/5 · 再练一轮'}</button>`
 $('#why button').onclick=qNo<5?ask:quiz
 })
}
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
return {open,intro,change,listenTo,pick,playLine,
 note:m=>soundSeq([[[m],0,'.pitch'+m]]),
 boardSet:(i,c)=>{stop();example=i;capo=c;board()},
 caseSet:i=>{stop();caseId=i;key=songCases[i].key;progression()},
 keySet:k=>{stop();key=k;progression()},
 playScale:()=>soundSeq([...natural,12].map((n,i)=>[[48+pc(key)+n],i*.42,'.degree'+i%7])),
 scaleChord:i=>soundSeq([[tones(scale(key)[i],['','m','m','','','m','dim'][i]).map(t=>t.m),0,'.degree'+i]]),
 ending:()=>soundSeq([[[55,60,65,69],0],[[55,60,64,71],2]]),
 resolve:()=>soundSeq([[[43,53,59,62],0],[[48,52,60,64],1.6]])}
})()
page=4
navigation(4)
Theory.open(0)
