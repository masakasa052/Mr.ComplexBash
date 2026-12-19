const vm=require('node:vm'),ctx=require('./dom16.cjs')
vm.runInContext(`
{
 globalThis.english=false
 const saved=new Map([[storageKey,'draft'],[storageKey+'.layout24','layout']])
 let reloads=0
 globalThis.localStorage={removeItem:k=>saved.delete(k),setItem:(k,v)=>saved.set(k,v)}
 globalThis.location={reload:()=>reloads++}
 drafts.set(6,{});past.push({});future.push({})
 let warning=''
 index=0
 drafts.set(6,{source:'point P'})
 globalThis.confirm=message=>{warning=message;return false}
 assert.equal(replaceWorkspace(),false)
 assert(warning.includes('point P')&&warning.includes('白紙')&&warning.includes('例題'))
 assert.equal(replaceWorkspace('next.cg'),false)
 assert(warning.includes('next.cg')&&warning.includes('point P'))
 index=6;code.value='point Q'
 assert.equal(replaceWorkspace(),false)
 assert(warning.includes('point Q')&&warning.includes('現在の作図'))
 globalThis.confirm=()=>false
 clearHistory()
 assert.equal(saved.get(storageKey),'draft')
 assert.equal(reloads,0)
 assert.equal(past.length,1)
 globalThis.confirm=()=>true
 clearHistory()
 saveLocal()
 assert.equal(reloads,1)
 assert(!saved.has(storageKey))
 assert.equal(saved.get(storageKey+'.layout24'),'layout')
 assert.equal(drafts.size+past.length+future.length,0)
}
`,ctx)
