// Run in a disposable workspace. Exercise the actual file import handler.
const vm=require('node:vm'),ctx=require('./dom16.cjs')
vm.runInContext(require("node:fs").readFileSync(__dirname+"/locale.js","utf8"),ctx)
ctx.confirm=()=>true
vm.runInContext(String.raw`
(async()=>{
 const load=async s=>{
  const file={name:'copy.json',text:async()=>JSON.stringify(s)}
  await $('load').onchange({target:{files:[file]}})
  assert.equal(index,6)
  assert.equal(code.value,s.source)
 }
 for(const id of new Set([...featured,...islExamples.keys()])){
  switchSample(id,true)
  const before=svg.innerHTML
  const original=snapshot()
  await load(original)
  assert.equal(diagramExampleIndex(),id)
  assert(svg.innerHTML===before,examples[id][1])
  assert.equal(drafts.get(id).index,id)
  const roundtrip=snapshot()
  switchSample(6,true)
  assert.equal(diagramExampleIndex(),6)
  await load(roundtrip)
  assert(svg.innerHTML===before,examples[id][1]+' second import')
 }
 const id=lessonId('23G5')
 switchSample(id,true)
 const stock=snapshot()
 code.value+='\n# keep this draft';changed()
 await load(stock)
 assert(lessonDiagram())
 code.value+='\n# different drawing';changed()
 assert(!lessonDiagram())
 switchSample(id)
 assert.equal(code.value,stock.source+'\n# keep this draft')

 // A pair of undo operations can occur before the scheduled save.
 switchSample(6,true)
 code.value='point A';changed()
 switchSample(0,true)
 const clean=code.value
 code.value+='\n# edit';changed()
 drafts.set(0,snapshot())
 undo();undo()
 assert.equal(index,6)
 assert.equal(code.value,'point A')
 assert.equal(drafts.get(0).source,clean)
 redo();redo()
 assert.equal(code.value,clean+'\n# edit')
 undo();undo()
 switchSample(0)
 assert.equal(code.value,clean)

 switchSample(6,true)
 const src='unit A B C\nprove A = B\nprove A = A'
 code.value=src;changed()
 $('goalRows').value='3';$('goalRows').onchange()
 function type(s,pos){
  code.value=s
  code.selectionStart=code.selectionEnd=pos
  changed(true)
 }
 for(const prefix of ['\n','# note\n\n','']){
  type(prefix+src,prefix.length)
  assert.equal(goalText(),'prove A = A')
  assert.equal(model.rowsGoal,prefix.split('\n').length+2)
 }
 type(src.replace('prove A = B','prove A = C'),src.indexOf('B\nprove A = A'))
 assert.equal(goalText(),'prove A = C')
 // Freeze the clock to reproduce edits within the 550 ms typing group.
 const now=Date.now
 Date.now=()=>1100
 switchSample(6,true)
 type(src,src.length)
 $('goalRows').value='3';$('goalRows').onchange()
 type('\n'+src,1)
 undo()
 assert.equal(code.value,src)
 assert.equal(model.rowsGoal,3)
 for(const inputType of ['insertFromPaste','insertFromDrop','deleteByCut']){
  switchSample(6,true)
  const before=inputType==='deleteByCut'?'point A\npoint B':'point A'
  const after=inputType==='deleteByCut'?'point A':'point A\npoint B'
  type(before,before.length)
  code.value=after;code.selectionStart=code.selectionEnd=after.length
  code.oninput({inputType})
  type(after+' ',after.length+1)
  undo();assert.equal(code.value,after)
  undo();assert.equal(code.value,before)
  redo();assert.equal(code.value,after)
 }
 Date.now=now
 console.log('Workspace: imported diagram fidelity, rapid undo, goal tracking OK')
})().catch(e=>{console.error(e);throw e})
`,ctx)

// Explicit and automatic second intersection using an antipode.
{
 const context=require('./dom16.cjs')
 require('node:vm').runInContext(`(()=>{
  assert(groups.some(g=>g[0]==='meet'&&g.includes('second')))
  const src='unit A B C\\nD = midpoint A B\\nE = point (A+C)/2\\nl = line D E\\nF G = intersections l (A B C) forward backward\\nO = point 0\\nH = reflect_point A O\\nm = line H D'
  model=parse(src)
  let result=''
  select=()=>{};hint=()=>{};commitPick=line=>{result=line}
  for(const pair of [['m','(A B C)'],['(A B C)','m']]){
   tool='second';picks=[];crossing=null;result=''
   for(const id of pair)create(id)
   create('D');assert.equal(result,'')
   create('H');assert.equal(result,'I = second m (A B C) H')
   assert(!parse(src+'\\n'+result).warning)
  }
  tool='cross'
  for(const origin of ['point 0','circumcenter A B C','center (ABC)']){
   model=parse(src.replace('point 0',origin))
   for(const circle of ['(ABC)','(A B C)']){
    crossing=null;picks=['m'];result=''
    chooseCross(circle,0)
    assert.equal(result,'I = second m '+circle+' H')
   }
  }
  model=parse(src.replace('point 0','point (A-A)'))
  assert(!model.figure('(ABC)').members.includes('H'))
  model=parse(src.replace('reflect_point A O','point -A'))
  assert(model.figure('(ABC)').members.includes('H'))
  model=parse('unit A B C\\nD = midpoint B C\\nw = centered D A\\nH = reflect_point A D')
  assert(model.figure('w').members.includes('H'))
 })()`,context)
}
