// Mock the browser's image encoder and clipboard boundary; use the real SVG drawing code.
const vm=require('node:vm'),ctx=require('./dom16.cjs')
ctx.Blob=Blob
vm.runInContext(String.raw`
(async()=>{
 globalThis.english=false
 $('file').onclick()
 assert.equal(menu.children.find(b=>b.dataset.action==='copyDiagram').textContent,'図を画像としてコピー')
 hideMenu()
 const src='A = point 0\nB = point 1/2\nP = point 1\nc = centered A B'
 code.value=src;changed()
 activate('contact');create('c');create('P')
 const prior=crossing
 assert(prior)
 assert.match(svg.innerHTML,/data-direction=/)
 svg.clientWidth=540;svg.clientHeight=430
 svg.cloneNode=()=>{
  assert.doesNotMatch(svg.innerHTML,/data-(direction|cross)=/)
  assert.match(svg.innerHTML,/data-label="A"/)
  const copy=el('svg')
  copy.innerHTML=svg.innerHTML
  copy.querySelectorAll=selector=>{
   assert.match(selector,/data-construction-preview/)
   assert.match(selector,/\.hit/)
   return []
  }
  return copy
 }
 globalThis.XMLSerializer=class{
  serializeToString(copy){
   assert.equal(copy.attributes.width,'1080')
   assert.equal(copy.attributes.height,'860')
   return copy.innerHTML
  }
 }
 let file,revoked=0,loading,painted=false,failEncoding=false
 globalThis.URL={
  createObjectURL(blob){file=blob;return 'blob:diagram'},
  revokeObjectURL(url){assert.equal(url,'blob:diagram');revoked++}
 }
 globalThis.Image=class{set src(url){assert.equal(url,'blob:diagram');loading=this}}
 const makeElement=document.createElement
 document.createElement=tag=>tag!=='canvas'?makeElement(tag):{
  getContext(){return {
   fillRect(...args){assert.equal(this.fillStyle,'white');assert.deepEqual(args,[0,0,1080,860])},
   drawImage(img,...args){assert.equal(img,loading);assert.deepEqual(args,[0,0,1080,860]);painted=true}
  }},
  toBlob(done,type){
   assert(painted)
   assert.equal(type,'image/png')
   done(failEncoding?null:new Blob(['encoded'],{type}))
  }
 }
 let item,downloads=[]
 download=(blob,format)=>downloads.push([blob.type,format])
 globalThis.navigator={}
 await copyDiagram()
 assert.match($('notice').textContent,/PNG 出力/)
 globalThis.ClipboardItem=class{constructor(data){this.data=data}}
 navigator.clipboard={write:async items=>{item=items[0];await item.data['image/png']}}
 const request=copyDiagram()
 assert(item,'The write must start synchronously during the click')
 assert(!painted)
 assert.equal(file.type,'image/svg+xml')
 assert.equal(crossing,prior)
 assert.match(svg.innerHTML,/data-direction=/)
 loading.onload();await request
 assert.equal((await item.data['image/png']).type,'image/png')
 assert.equal(revoked,1)
 assert.match($('notice').textContent,/コピーしました/)
 assert.equal(code.value,src)
 assert.deepEqual(downloads,[])
 english=true
 const accepted=navigator.clipboard.write
 navigator.clipboard.write=async()=>{throw Error('denied')}
 const blocked=copyDiagram()
 loading.onload();await blocked
 assert.match($('notice').textContent,/Export PNG/)
 assert.deepEqual(downloads,[])
 navigator.clipboard.write=accepted
 failEncoding=true
 const failure=copyDiagram()
 loading.onload();await failure
 assert.match($('notice').textContent,/Export PNG/)
 failEncoding=false
 const savePng=exportImage('png')
 loading.onload();await savePng
 await exportImage('svg')
 assert.deepEqual(downloads,[['image/png','png'],['image/svg+xml','svg']])
 assert.equal(revoked,4)
 svg.cloneNode=()=>{throw Error('clone failed')}
 await copyDiagram()
 assert.equal(crossing,prior)
 assert.match(svg.innerHTML,/data-direction=/)
 console.log('Diagram clipboard and image exports OK')
})()
`,ctx).catch(error=>{console.error(error);process.exitCode=1})
