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
 const group={mode:0,num:groups[0].length,topic,tip,items:[]}
 groups[0].push(group)
 add(group,line)
}
for(const passage of passages){
 const [topic,body,...rows]=passage.split('\n')
 const group={mode:1,num:groups[1].length,topic,body,items:[]}
 groups[1].push(group)
 for(const row of rows)add(group,row)
}
