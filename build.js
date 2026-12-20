const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
const data=['const passages=[]',...['grammar','reading1','reading2','reading3','reading4','reading5','extend','more','data'].map(n=>read(n+'.js'))].join('\n;\n')
const {groups,questions}=new Function(data+';return {groups,questions}')()
for(const [i,g] of groups[1].entries()){
 if(g.docs.length!==(i<20?1:i<35?2:3)||g.docs.some(d=>!d.trim()))throw Error(g.topic)
}
for(const n of [1,2,3]){
 const counts=groups[1].filter(g=>g.docs.length===n).map(g=>g.docs.join(' ').match(/[a-z0-9]+(?:['-][a-z0-9]+)*/gi).length)
 console.log(n,counts.length,Math.min(...counts),Math.max(...counts))
}
if(groups[0].length!==100||groups[1].length!==50||groups[1].some(g=>g.items.length!==3)||new Set(questions.map(q=>q.prompt)).size!==250)throw Error('Check counts')
console.log(groups.map(g=>g.length),questions.length,questions.reduce((a,q)=>{a[q.opts.indexOf(q.correct)]++;return a},[0,0,0,0]))
const js=data+'\n;'+read('app.js')
new Function(js)
fs.writeFileSync('index.html',read('template.html').replace('<!--APP-->',()=>'<script>'+js+'</script>'))
