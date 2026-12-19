// Minimal DOM for numerical and lifecycle tests, independent of the desktop renderer.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const elements=new Map()
class Element {
 setAttribute(name,value){(this.attributes??={})[name]=String(value)}
 constructor(){this.dataset={};this.children=[];this.style={};this.value='';this.selectionStart=0;this.selectionEnd=0;this.classList={toggle(){}}}
 append(...items){this.children.push(...items)}
 set textContent(s){this.text=s;this.children=[]}
 get textContent(){return this.text||''}
 add(){} focus(){} scrollIntoView(){} querySelector(){return new Element()}
 getBoundingClientRect(){return {left:0,top:0,bottom:300}}
 setRangeText(t,i,j){this.value=this.value.slice(0,i)+t+this.value.slice(j)}
}
const document={
 getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id)},
 createElement(){return new Element()},addEventListener(){},querySelectorAll(){return []}
}
document.getElementById('aux').checked=true
const ctx=vm.createContext({document,renderMath:s=>s,assert,console,innerWidth:1400,innerHeight:900,
 performance:require('node:perf_hooks').performance,AbortController,crypto:require('node:crypto').webcrypto,
 setTimeout(){},clearTimeout(){},setInterval,clearInterval})
for(const f of ['expression','geometry','icons','app','tools','help','help_docs','io']){
 let source=fs.readFileSync(__dirname+'/'+f+'.js','utf8')
 if(f==='io')source=source.replace(/boot\(\)\s*$/, '')
 vm.runInContext(source,ctx,{filename:f+'.js'})
}
module.exports=ctx
