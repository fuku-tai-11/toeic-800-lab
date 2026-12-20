const groups=[[],[]], questions=[]
let seed=1329
function add(group,row){
 const [prompt,choices,why]=row.split('|')
 const opts=choices.split(choices.includes('/')?'/':' ')
 if(!prompt||!why||opts.length!==4||new Set(opts).size!==4)throw Error(row)
 const correct=opts[0]
 for(let i=3;i;i--){
  seed=seed*16807%2147483647
  const j=seed%(i+1)
  ;[opts[i],opts[j]]=[opts[j],opts[i]]
 }
 const q={id:questions.length,prompt,opts,correct,why,group,sub:group.items.length}
 group.items.push(q)
 questions.push(q)
}
let topic,tip
for(const line of grammar.split('\n')){
 if(line.startsWith('#')){[topic,tip]=line.slice(1).split('|');continue}
 const num=groups[0].length
 const category=topic==='接続詞と前置詞'?([41,42,44,45,49].includes(num)?'接続詞':'前置詞'):
  topic==='比較と数量'?([65,66,69].includes(num)?'数量表現':'比較'):topic
 const group={mode:0,num,topic:category,tip,items:[]}
 groups[0].push(group)
 add(group,line)
}
for(const passage of passages){
 const [topic,body,...rows]=passage.split('\n')
 const num=groups[1].length
 const docs=body.split(' // ')
 const extra=extras[num].split('|')
 if(num>=30&&num<40)docs.push(...extra)
 else {
  if(extra.length!==docs.length)throw Error(topic)
  extra.forEach((s,i)=>docs[i]+='\n'+s)
 }
 const category=['','シングル','ダブル','トリプル'][docs.length]+'パッセージ'
 const group={mode:1,num,topic,docs,category,items:[]}
 groups[1].push(group)
 for(const row of rows)add(group,row)
}
