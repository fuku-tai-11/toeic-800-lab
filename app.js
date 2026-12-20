const el=id=>document.getElementById(id)
const key='toeic800lab-v1'
let state={answers:{},pos:[0,100],mode:0},saved=true
try{state=JSON.parse(localStorage.getItem(key))||state}catch{saved=false}
let mode=state.mode,q=questions[state.pos[mode]],retry=false,queue=[]
const answer=x=>state.answers[x.id]
const status=x=>!answer(x)?'':answer(x)===x.correct?'good':'bad'
const misses=()=>questions.filter(x=>status(x)==='bad')
const letters='ABCD'
const categoryOf=g=>g.category||g.topic
const categories=groups.map(gs=>[...new Set(gs.map(categoryOf))])
const filter=n=>state.filters?.[n]||''
const selected=n=>groups[n].filter(g=>!filter(n)||categoryOf(g)===filter(n)).flatMap(g=>g.items)
function setFilter(n,value){
 state.filters??=['','']
 state.filters[n]=value
}
function pick(index){
 setFilter(mode,categories[mode][index]||'')
 const items=selected(mode)
 go((items.find(x=>!answer(x))||items[0]).id)
}
function showFilters(){
 const box=el('filters')
 box.className=mode===1?'reading':''
 if(mode===2){box.innerHTML='';return}
 box.innerHTML=['',...categories[mode]].map((name,i)=>{
  const gs=groups[mode].filter(g=>!name||categoryOf(g)===name)
  const count=gs.filter(g=>g.items.every(answer)).length
  return `<button class="${filter(mode)===name?'active':''}" onclick="pick(${i-1})">${name||'すべて'}<small>${count}/${gs.length}</small></button>`
 }).join('')
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{saved=false}
}
function go(id,review=false,again=false){
 const samePassage=q.group===questions[id].group&&q.group.mode===1
 q=questions[id]
 retry=again
 mode=review?2:q.group.mode
 if(!review&&filter(mode)&&filter(mode)!==categoryOf(q.group))setFilter(mode,'')
 if(!review){state.mode=mode;state.pos[mode]=id}
 save()
 render()
 if(samePassage&&innerWidth<=760)document.querySelector('#quiz section').scrollIntoView()
 else window.scrollTo(0,0)
}
function tab(n){
 if(n===2){
  queue=misses()
  if(!queue.length){mode=2;render();return}
  go(queue[0].id,true,true)
 }else go(state.pos[n])
}
function choose(i){
 if(!retry&&answer(q))return
 state.answers[q.id]=q.opts[i]
 retry=false
 save()
 render()
 el('feedback').scrollIntoView({block:'nearest'})
}
function step(d){
 if(mode===2){
  const i=queue.indexOf(q)+d
  if(queue[i])go(queue[i].id,true,true)
  else tab(2)
  return
 }
 const items=selected(mode)
 const next=items[items.indexOf(q)+d]
 if(next)go(next.id)
 else list()
}
function render(){
 showFilters()
 const done=questions.filter(answer).length,wrong=misses().length
 el('score').innerHTML='<div><b>'+done+'</b> / 250 問</div><div>正答率　<b>'+(done?Math.round(100*(done-wrong)/done):'–')+'</b> %</div>'
 el('bar').style.width=done/2.5+'%'
 el('nav').innerHTML=['文法','長文読解','復習'].map((label,i)=>'<button class="'+(mode===i?'active':'')+'" onclick="tab('+i+')">'+label+'<span>'+(i===2?wrong+' 問':groups[i].filter(g=>g.items.every(answer)).length+' / '+groups[i].length+(i?' 大問':' 問'))+'</span></button>').join('')
 el('note').textContent=(saved?'このブラウザに自動保存 ・ 正答率は最新の回答で集計':'保存できません。画面を閉じると記録が失われます。')+' ｜ 非公式オリジナル教材'
 const box=el('quiz')
 if(mode===2&&!wrong&&!queue.length){
  box.className='panel single'
  box.innerHTML='<h2>復習する問題はありません</h2><p>間違えた問題はここに集まります。正解すると復習から外れます。</p><button onclick="tab(state.mode)">学習に戻る</button>'
  return
 }
 const g=q.group,a=retry?null:answer(q),ok=a===q.correct,review=mode===2
 const items=review?queue:selected(mode)
 const first=q===items[0],last=q===items.at(-1)
 const title=(g.mode?'大問 ':'問題 ')+(g.num+1)+(g.mode?' / 50':' / 100')
 box.className=g.mode?'dual':'single'
 box.innerHTML=(g.mode?`<aside class="panel"><div class="row"><span class="tag">${title}</span><small>${g.category}</small></div><h2 lang="en">${g.topic}</h2><article lang="en">${g.docs.map((s,i)=>(g.docs.length>1?'<h4>DOCUMENT 0'+(i+1)+'</h4>':'')+'<p>'+s.replace('\n','\n\n')+'</p>').join('')}</article></aside>`:'')+
 `<section class="panel">
 <div class="row"><span class="tag">${g.mode?'設問 '+(q.sub+1)+' / 3':title}</span><small>${review?'復習 '+(queue.indexOf(q)+1)+' / '+queue.length:g.mode?'READING':'PART 5　'+g.topic}</small></div>
 ${g.mode&&!review?'<div class="dots">'+g.items.map(x=>'<button class="'+status(x)+(x===q?' current':'')+'" onclick="go('+x.id+')">'+(x.sub+1)+(status(x)==='good'?' ✓':status(x)?' ×':'')+'</button>').join('')+'</div>':''}
 <h2 lang="en">${q.prompt.replace('_','<span class="blank">'+(a?q.correct:'&nbsp;')+'</span>')}</h2>
 <div class="opts">${q.opts.map((o,i)=>{
 const c=!a?'':o===q.correct?'good':o===a?'bad':''
 return `<button class="opt ${c}" onclick="choose(${i})" ${a?'disabled':''}><b>${letters[i]}</b><span lang="en">${o}</span><em>${c==='good'?'✓ 正解':c?'× 選択':''}</em></button>`
 }).join('')}</div>
 ${a?`<div role="status" id="feedback" class="result ${ok?'good':'bad'}"><b>${ok?'✓ 正解':'× 不正解'}　正答は ${letters[q.opts.indexOf(q.correct)]}. ${q.correct}</b>
 <p>${q.why}</p>${g.tip?'<p>'+g.tip+'</p>':''}</div>`:''}
 <div class="row bottom"><button onclick="step(-1)" ${first?'disabled':''}>← 前へ</button>
 ${a?'<button onclick="go(q.id,mode===2,true)">解き直す</button>':''}
 <button class="primary" onclick="step(1)">${last?(review?'復習結果':'問題一覧'):g.mode&&q.sub===2&&!review?'次の大問 →':'次へ →'}</button></div></section>`
}
function list(n=mode===2?q.group.mode:mode){
 const dialog=el('picker')
 dialog.innerHTML=`<div class="row"><b>問題一覧</b><button onclick="el('picker').close()">閉じる</button></div>
 <nav class="dots"><button class="${n?'':'active'}" onclick="list(0)">文法 100問</button><button class="${n?'active':''}" onclick="list(1)">長文 50大問</button></nav>
 <small>✓ 全問正解　× 誤答あり　• 途中</small>${categories[n].map(name=>'<div><b>'+name+'</b></div><div class="grid">'+groups[n].filter(g=>categoryOf(g)===name).map(g=>{
 const c=g.items.some(x=>status(x)==='bad')?'bad':g.items.every(answer)?'good':''
 const target=g.items.find(x=>!answer(x))||g.items[0]
 return '<button title="'+g.topic+'" class="'+c+(g===q.group?' current':'')+'" onclick="el(\'picker\').close();go('+target.id+')">'+(g.num+1)+(c==='good'?'✓':c?'×':g.items.some(answer)?'•':'')+'</button>'
 }).join('')+'</div>').join('')}<button onclick="resetAll()">記録をリセット</button>`
 if(!dialog.open)dialog.showModal()
}
function resetAll(){
 if(!confirm('全250問の回答と進捗を消去しますか？'))return
 state={answers:{},pos:[0,100],mode:0}
 el('picker').close()
 go(0)
}
render()
