let round,score,first,second,answered,beat,chord
function lesson(i){
 halt()
 main.innerHTML=`<button onclick="go(1)">‹ 返回练习室</button><section class="lesson"><h2>${lessons[i]}</h2><div id="task"></div></section>`
 if(i===0){round=score=0;quiz()}
 if(i===1){
 beat=0
 $('#task').innerHTML='<p>左手不按弦，右手拇指每拍拨一次。先拨两次最粗的 6 弦，再拨两次相邻的 5 弦。共四轮。</p><div class="beats">'+[6,6,5,5].map(x=>'<b>'+x+' 弦</b>').join('')+'</div><p id="count">每分钟 60 拍</p><button class="primary" onclick="rhythm(this)">开始跟拍</button>'
 }
 if(i===2){chord=0;diagram()}
}
function pair(){tone(freq(base[first]),0,1);tone(freq(base[second]),.95,1)}
function quiz(){
 first=Math.floor(Math.random()*6);second=(first+1+Math.floor(Math.random()*5))%6;answered=false
 $('#task').innerHTML=`<p>第 ${round+1} / 5 题 · 第二个音比第一个音怎样？</p><button onclick="pair()">${icon('sound')} 再听一次</button><p><button class="answer" onclick="answer(true)">更高 ↑</button> <button class="answer" onclick="answer(false)">更低 ↓</button></p><div id="feedback"></div>`
 pair()
}
function answer(up){
 if(answered)return;answered=true;round++
 const correct=up===(second>first);if(correct)score++
 $('#feedback').innerHTML=`<p>${correct?'答对了！':'再听听这两个音。'}第二个音更${second>first?'高':'低'}（${6-first} 弦 → ${6-second} 弦）。</p><button class="primary" onclick="${round===5?'finish(0)': 'quiz()'}">${round===5?'查看结果':'下一题'}</button>`
}
function rhythm(btn){
 if(job){clearInterval(job);job=null;btn.textContent='继续跟拍';return}
 function tick(){
 if(beat===16){finish(1);return}
 document.querySelectorAll('.beats b').forEach((b,i)=>b.classList.toggle('active',i===beat%4))
 $('#count').textContent='第 '+(1+Math.floor(beat/4))+' / 4 轮'
 tone(beat%4?680:980,0,.14);beat++
 }
 btn.textContent='暂停';job=setInterval(tick,1000);tick()
}
const fingers=[[0,2,2,0,0,0],[-1,0,2,2,1,0]]
function strum(){fingers[chord].forEach((v,i)=>{if(v>=0)tone(freq(base[i]+v),i*.075,2)})}
function diagram(){
 $('#task').innerHTML=`<h2>${chord?'Am':'Em'}</h2><svg width="210" viewBox="0 0 210 174">${repeat(5,i=>`<path d="M20 ${32+i*34}h170" stroke="#888" stroke-width="${i?1:4}"/>`)}${fingers[chord].map((f,i)=>`<g transform="translate(${20+i*34} 0)"><path d="M0 32v136" stroke="#ccc" stroke-width="${3-i*.4}"/>${f>0?`<circle cy="${15+34*f}" r="13" fill="var(--green)"/>`:''}<text y="${f>0?20+34*f:20}" text-anchor="middle" fill="${f>0?'black':'white'}">${f===0?'○':f<0?'×':f===1?1:i-chord+1}</text></g>`).join('')}</svg>
 <p>从左到右是 6 到 1 弦，横格从上往下数品。○ 空弦，× 不弹。<br>${chord?'中指按 4 弦 2 品，无名指按 3 弦 2 品，食指按 2 弦 1 品。从 5 弦扫下。':'中指按 5 弦 2 品，无名指按 4 弦 2 品。慢慢扫过六根弦。'}</p>
 <button onclick="strum()">${icon('sound')} 听示范</button><button onclick="chord=1-chord;diagram()">切换到 ${chord?'Em':'Am'}</button><p>试着各弹四拍，来回切换三次。</p><button class="primary" onclick="finish(2)">我练完了</button>`
}
function finish(i){
 halt();job=null
 const label=lessons[i]+(i===0?' · 答对 '+score+'/5':'')
 record(label);$('#task').innerHTML=`<h2>✓ 练习完成</h2><p>${label}</p><button onclick="lesson(${i})">再练一次</button><button class="primary" onclick="go(1)">返回练习室</button>`
}
function records(){
 main.innerHTML='<h1>学习记录</h1><section><h2>已完成 '+historyLog.length+' 次练习</h2><div id="logs"></div><button class="primary" onclick="go(1)">去练习</button></section>'
 if(!historyLog.length)$('#logs').textContent='完成第一次练习后，这里会显示你的练习日期和成绩。'
 for(const item of historyLog){const p=document.createElement('p');p.textContent=item.date+'　'+item.label;$('#logs').append(p)}
}
go(({tune:0,practice:1,records:2})[location.hash.slice(1)]??3)



