const lessons=['听辨音高','空弦节奏','Em 与 Am']
const guideUrl='https://www.bapam.org.uk/wp-content/uploads/2021/03/BAPAM-Factsheet_Performance-Health-Guide-for-Instrumentalists.pdf'
function practice(){
 const {levels,grades,menu,drills}=training
 const card=(level,title,desc,action)=>`<button class="next" data-grade="${level}" onclick="${action}"><span>L${level}</span><div><b>${title}</b><small>${desc}</small></div>${icon('arrow')}</button>`
 const link=id=>"location.href='solo.html#"+id+"'"
 main.innerHTML=`<div class="row"><h1>练习室</h1><button id="toSongs">歌曲列表 ↓</button></div>
 <div class="courseIntro">先离琴热身。每练 30 分钟可休息 5 分钟，疼痛时立即停下。<a target="_blank" rel="noopener" href="${guideUrl}">BAPAM 指南 ↗</a></div>
 <div class="levelFilter" aria-label="按难度筛选">${levels.map((v,i)=>`<button aria-pressed="${!i}" data-filter="${i}">${i?training.label(i):v}</button>`).join('')}</div>
 <small>练习室十级按谱面跨度、换把、节奏和技巧划分，仅供选曲，不对应正式考级。选能放松弹清楚的一级，觉得吃力就退一级。</small>
 <div class="courseGroup"><h2>基本功</h2><div class="courseGrid">
 ${card(1,'离琴热身与桌面抬指','约 1 分钟 · 轻抬中指和无名指','warmup()')}
 ${drills.map(d=>card(d.level,d.title,d.focus,link(d.id))).join('')}</div></div>
 <div class="courseGroup" id="songList"><h2>歌曲练习</h2><div class="courseGrid">${menu.map(([id,title,artist])=>card(grades[id][0],title,artist+' · '+grades[id][1],link(id))).join('')}</div></div>
 <div class="courseGroup"><h2>听力与入门</h2><div class="courseGrid">${lessons.map((name,i)=>card(i===2?2:1,name,['比较两次拨弦的音高','低音弦四拍跟练','认识两个开放和弦手型'][i],'lesson('+i+')')).join('')}</div></div>`
 $('#toSongs').onclick=()=>$('#songList').scrollIntoView({block:'start'})
 $('.levelFilter').onclick=e=>{
  if(!e.target.dataset.filter)return
  const level=+e.target.dataset.filter
  main.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.filter===level))
  main.querySelectorAll('[data-grade]').forEach(el=>el.hidden=!!level&&+el.dataset.grade!==level)
  main.querySelectorAll('.courseGroup').forEach(el=>el.hidden=!el.querySelector('[data-grade]:not([hidden])'))
 }
}
function warmup(){
 halt()
 const steps=['放下吉他，放松肩膀，双手轻轻张开再合拢。','指尖自然搭在桌上，中指轻轻抬起再放下。','换成无名指。其他手指可以跟着动，不要用力压桌面。','中指和无名指轮流轻抬，然后让双手放松。']
 main.innerHTML=`<button onclick="go(1)">‹ 返回练习室</button><section class="lesson"><small>L1 起步 · 离琴热身</small><h2 id="clock"></h2><p id="cue"></p><progress max="60" value="0"></progress><p>每步约 15 秒，按舒适节奏活动。出现疼痛立即停止。</p><button class="primary" id="warmPlay">开始热身</button><button onclick="go(1)">结束并返回</button></section>`
 let elapsed=0,playing=false,last=0
 const button=$('#warmPlay')
 function update(){
  if(document.hidden){last=performance.now();return}
  if(playing){const now=performance.now();elapsed+=(now-last)/1000;last=now}
  $('progress').value=elapsed
  $('#clock').textContent=Math.max(0,Math.ceil(60-elapsed))+' 秒'
  $('#cue').textContent=steps[Math.floor(elapsed/15)]||'双手放松后，再开始持琴。'
  if(elapsed>=60){
   clearInterval(job);playing=false
   record('L1 · 离琴热身与桌面抬指')
   button.textContent='练最小按弦力度 →'
   button.onclick=()=>location.href='solo.html#pressure'
  }
 }
 button.onclick=()=>{
  playing=!playing
  last=performance.now()
  button.textContent=playing?'暂停':'继续'
  if(playing)job=setInterval(update,100)
  else clearInterval(job)
 }
 update()
}
