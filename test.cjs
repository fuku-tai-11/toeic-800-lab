const {chromium}=require('playwright-core'), assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:375,height:812}})
 p.on('pageerror',e=>{throw e})
 await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href)
 const click=s=>p.locator(s).first().click({timeout:3000})
 await p.locator('.opt').nth(await p.evaluate(()=>q.opts.findIndex(o=>o!==q.correct))).click()
 assert(await p.locator('#feedback.bad').count())
 await p.reload()
 assert(await p.locator('#feedback.bad').count())
 await click('nav button:last-child')
 await p.locator('.opt').nth(await p.evaluate(()=>q.opts.indexOf(q.correct))).click()
 await click('.primary')
 assert((await p.innerText('#quiz')).includes('ありません'))
 await click('header button')
 await click('dialog nav button:last-child')
 await p.locator('.grid button').last().click()
 assert.equal(await p.evaluate(()=>q.id),247)
 assert.equal(await p.locator('article p').count(),3)
 await p.evaluate(()=>{
  for(const n of [1,0]){
   tab(n)
   for(const [i,name] of categories[n].entries()){
    document.querySelectorAll('#filters button')[i+1].click()
    const xs=selected(n)
    if(q!==(xs.find(x=>!answer(x))||xs[0]))throw Error('resume '+name)
    go(xs[0].id)
    for(const [j,x] of xs.entries()){
     if(q!==x||categoryOf(q.group)!==name||document.documentElement.scrollWidth>innerWidth)throw Error(name)
     if(j<xs.length-1)step(1)
    }
   }
   pick(-1)
  }
 })
 await p.evaluate(()=>{
 for(const x of questions){
 go(x.id)
 if(document.querySelectorAll('.opt').length!==4||document.documentElement.scrollWidth>innerWidth)throw Error('layout '+x.id)
 choose(x.opts.indexOf(x.correct))
 if(!document.querySelector('#feedback.good')||!document.body.innerText.includes(x.why)||document.documentElement.scrollWidth>innerWidth)throw Error('feedback '+x.id)
 }
 })
 await p.reload()
 assert((await p.innerText('#score')).includes('250 / 250'))
 await p.setViewportSize({width:1280,height:800})
 await click('header button')
 p.once('dialog',d=>d.accept())
 await click('dialog > button')
 assert.equal(await p.evaluate(()=>Object.keys(state.answers).length),0)
 console.log('PASS 250 + persistence, review, navigation, reset')
 }finally{await b.close()}
})()
