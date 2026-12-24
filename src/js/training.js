// Local progression for the arrangements in this practice room.
const training=(()=>{
 const levels=['全部','起步','入门','基础','衔接','提高','进阶','拓展','挑战','高阶','综合']
 const grades={
  ode:[1,'单音顺阶，练习一拍一音'],tigers:[2,'短句重复，练习换弦'],star:[3,'跨弦跳进与五品换位'],
  sunny:[4,'开放和弦与分解伴奏'],laojie:[6,'6/8 拍与开放弦延音'],jimo:[5,'多弦分解与延音衔接'],
  mingnian:[7,'低音移动、跨弦与多音配合'],shouzi:[8,'切分节奏与密集换和弦'],
  putong:[9,'快速装饰音与复杂和弦转换'],prince:[10,'推弦、击勾弦与高把位独奏']
 }
 const label=l=>'L'+l+' '+levels[l]
 const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
 const methods={
  pressure:['Classical Guitar Corner · 按弦力度','https://www.classicalguitarcorner.com/left-hand-exercises/'],
  fixed:['Classical Guitar Corner · 保留指','https://www.classicalguitarcorner.com/fixed-fingers-guitar-exercise/'],
  harmony:['Trinity College London · 音阶与分解和弦','https://www.trinitycollege.com/qualifications/music/grade-exams/classical-guitar'],
  changes:['JustinGuitar · 换和弦','https://www.justinguitar.com/guitar-lessons/perfect-fast-changes-b2-802'],
  barre:['Classical Guitar Corner · 横按力度','https://www.classicalguitarcorner.com/rene-izquierdos-barre-exercise/']
 }
 const source={pressure:'pressure',anchor:'fixed',cross:'fixed',scale:'harmony',arp:'harmony',change:'changes',double:'barre'}
 const prep={ode:'pressure',tigers:'alternate',star:'crawl',sunny:'change',jimo:'arp',laojie:'streetprep',mingnian:'double',shouzi:'offbeat',putong:'legato',prince:'lead'}
 const drills=[]
 function add(id,title,level,focus,tip,pass,beats){
  grades[id]=[level,focus]
  drills.push({id,title,level,focus,tip,pass,beats})
 }
 const alternate=(a,b)=>Array.from({length:8},(_,i)=>i%2?b:a)
 add('pressure','找到最小按弦力度',1,'轻触 → 加力 → 清音 → 放松','先关示范音，听自己的琴。前四拍用中指，后四拍用无名指。轻触琴弦，每拍拨一次，逐渐加力到刚好不打品就松开。','找到刚好弹清楚的力度，不继续捏紧琴颈。',Array.from({length:8},(_,i)=>i<4?[3,8,2]:[3,9,3]))
 add('alternate','中指与无名指交替',1,'3 弦 · 8、9 品','中指按 8 品，无名指落到 9 品。回到 8 品时只抬无名指。另一根手指跟着动一点也没关系。','八拍都能轻松发声，抬指时手腕不紧。',alternate([3,8,2],[3,9,3]))
 add('crawl','四指爬格子',2,'3 弦 · 7 至 10 品往返','食指从 7 品开始，每拍换一指。第 4、5 拍都用小指按 10 品，再依次回来。','八拍速度均匀，小指能轻落轻抬。',[1,2,3,4,4,3,2,1].map(f=>[3,6+f,f]))
 add('anchor','留一指，动一指',3,'中指轻留 · 无名指换弦','中指轻留在 3 弦 8 品。无名指在 2 弦和 4 弦的 9 品之间轮换。蓝点只需轻触，觉得紧就松开。','两次回到 3 弦都能弹清楚，不靠捏紧琴颈固定手指。',[[3,8,2],[2,9,3],[3,8,2],[4,9,3],[3,8,2],[2,9,3],[3,8,2],[4,9,3]])
 add('scale','C 大调音阶',3,'从 C 到高八度 C · 食中指交替','每拍一个音，轻声唱出 do、re、mi、fa、sol、la、si、do。换弦时右手继续食指、中指交替。','能按顺序弹到高音 C，换弦时节拍稳定。',[[5,3,3],[4,0,0],[4,2,2],[4,3,3],[3,0,0],[3,2,2],[2,0,0],[2,1,1]])
 add('arp','Em 分解和弦',4,'拇、食、中、无名指依次拨弦','先按住 4 弦 2 品，右手依次拨 4、3、2、1 弦，再重复。听 E、G、B 和高八度 E 怎样叠在一起。','每根弦清楚发声，换到细弦后低音还能延续。',Array.from({length:8},(_,i)=>[[4,2,3],[3,0,0],[2,0,0],[1,0,0]][i%4]))
 add('cross','跨弦与保留指',3,'4 弦 8 品 ↔ 3 弦 9 品','前四拍中指轻留在 4 弦，落下和抬起无名指。后四拍换无名指留在 3 弦，中指轻落轻抬。','能交替保留两根手指，不碰到旁边的弦。',alternate([4,8,2],[3,9,3]))
 ;[[8,9,3],[8,10,4],[5,7,5],[2,4,6]].forEach(([a,b,l],i)=>{
  add('reach'+(i+1),'跨度 '+(i+1)+' · '+a+' 到 '+b+' 品',l,'6 弦中指 → 5 弦无名指','每拍交替拨一根弦。先允许前一指松开，再试着轻留。只在手放松时增加跨度，不掰手指。','换弦清晰、手腕自然，没有紧绷感再进下一阶段。',alternate([6,a,2],[5,b,3]))
 })
 const em=[[6,0,0],[5,2,2],[4,2,3],[3,0,0],[2,0,0],[1,0,0]]
 const am=[[5,0,0],[4,2,2],[3,2,3],[2,1,1],[1,0,0]]
 add('change','Em 与 Am 换和弦',4,'每两拍向下扫一次','先按 Em。换到 Am 时中指和无名指一起移向细弦一根，再加食指按 2 弦 1 品。Am 从 5 弦开始扫。','换和弦时不抢拍，Am 不扫到 6 弦。',[em,null,em,null,am,null,am,null])
 add('streetprep','《老街》前奏准备',6,'前六音慢练 · 两拍放松','先全弦降半音。中指留在 6 弦 3 品，无名指按 2 弦 3 品，食指按 3 弦 2 品再松开。','六个音能放松连起来，再到歌曲里练 6/8 拍。',[[6,3,2],[4,0,0],[3,0,0],[2,3,3],[3,2,1],[3,0,0],[],[]])
 const pair=[[2,5,1],[1,5,1]]
 add('double','双音与移动低音',7,'两根高音弦小横按 · 低音轮换','食指轻按 1、2 弦 5 品，中指和无名指一起拨这两根弦。拇指轮流拨 5 弦、6 弦空弦，放松后再重复。','两根高音弦都清楚，低音能独立切换。',[[5,0,0],pair,[6,0,0],pair,[5,0,0],pair,[6,0,0],pair])
 add('offbeat','弱拍切分',8,'数「一、和、二、和」· 后半拍进入','先数八拍。低音落在第 1、5 拍，双音在第 2、4、6、8 拍的后半拍进入。先跟示范数拍，再拨弦。','后半拍能准确进入，低音不赶拍。',[[5,0,0],pair,null,pair,[5,0,0],pair,null,pair])
 add('legato','击弦与勾弦',9,'2 弦 5、7、8 品 · 一拨四音','食指按 5 品，拨一次。无名指击到 7 品，小指击到 8 品，再勾回 7 品。重复时重新拨响 5 品。','每四个音只拨一次，音量尽量均匀。',[1,3,4,3,1,3,4,3].map(f=>[2,f+4,f]))
 add('lead','滑音换把与连奏',10,'2 弦上行滑入 · 跨弦回应','无名指从 2 弦 7 品滑到 9 品，食指留在 7 品准备勾弦。随后转到 1 弦，末尾回到 2 弦。','滑音、勾弦与换弦衔接流畅，每拍落点清楚。',[[2,7,3],[2,9,3],[2,7,1],[2,9,3],[1,7,1],[1,9,3],[1,7,1],[2,9,3]])
 drills.sort((a,b)=>a.level-b.level)
 function load(d){
  const setup=studioLibrary.setup(d.id)
  const seq=[]
  const make=([string,fret,f])=>{
   const pitch=setup.opens[6-string]+fret
   return {string,fret,f,pitch,name:names[pitch%12]}
  }
  d.beats.forEach((b,i)=>{
   if(!b)return
   if(!b.length){seq.push({t:i*4,rest:true,len:4});return}
   const voices=(Array.isArray(b[0])?b:[b]).map(make)
   const n={...voices[0],voices,t:i*4,len:d.id==='change'?8:4,fx:'',volume:.8,position:Math.max(1,voices[0].fret-voices[0].f+1),keep:[]}
   if(d.id==='cross'||d.id==='alternate')n.position=7
   if(d.id.startsWith('reach'))n.position=Math.max(1,d.beats[0][1]-1)
   if(d.id==='pressure')n.hint=['轻触','一点点加力','清楚就停','松开'][i%4]
   if(d.id==='scale')n.pick=i%2?'中指':'食指'
   if(d.id==='arp'){
    n.duration=voices[0].duration=(4-i%4)*4
    n.delay=voices[0].delay=0
    if(i%4)n.keep=[make(d.beats[0])]
   }
   if(d.id==='anchor'&&i%2)n.keep=[make(d.beats[0])]
   if(d.id==='alternate'&&i%2)n.keep=[make(d.beats[0])]
   if(d.id==='cross'&&(i===1||i===3||i===4||i===6))n.keep=[make(d.beats[1-i%2])]
   if(d.id==='streetprep'&&i)n.keep=[make(d.beats[0])]
   if(n.keep.length)n.hint='轻留'+n.keep[0].string+'弦'+n.keep[0].fret+'品'
   if(d.id==='double'||d.id==='offbeat'){
    n.position=4
    n.barres=[{from:2,to:1,fret:5,f:1}]
    n.hint=i%2?'保持小横按，两弦同时拨':'食指保持小横按，拇指拨空弦'
    if(d.id==='offbeat'&&i%2)n.t+=2
   }
   if(d.id==='legato')n.fx=['','h','h','p'][i%4]
   if(d.id==='lead')n.fx=['','/','p','h','','h','p',''][i]
   if(n.fx)n.hint={h:'击弦',p:'勾弦','/':'滑入'}[n.fx]+' · 右手不再拨弦'
   if(d.id==='legato'||d.id==='lead'){
    n.position=d.id==='lead'&&i?7:5
    if(d.id==='legato'&&i%4===2)n.keep=[make(d.beats[1])]
   }
   seq.push(n)
  })
  seq.forEach((n,i)=>n.len=(seq[i+1]?.t??32)-n.t)
  const changes=d.id==='arp'?[{t:0,name:'Em',notes:[52,55,59]}]:d.id==='change'?[{t:0,name:'Em',notes:[52,55,59]},{t:16,name:'Am',notes:[57,60,64]}]:[{t:0,name:'',notes:[]}]
  return {...d,...setup,artist:'基本功',drill:true,type:'八拍练习',tempo:60,times:[0,8],rows:[seq],chords:[changes],lyrics:[],info:[{name:d.focus,tip:d.tip}]}
 }
 const menu=[...studioLibrary.menu].sort(([a],[b])=>grades[a][0]-grades[b][0])
 const drillsMenu=drills.map(d=>[d.id,d.title,'基本功'])
 return {levels,grades,label,drills,menu,drillsMenu,load,methods,source,prep}
})()

