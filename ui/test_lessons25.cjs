// Structural checks only. They cannot validate a translation or a geometric proof.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const ctx=require('./dom16.cjs')
const keys=('18G1 18G2 18G4 18G5 18G7 '+
            '19G1 19G2c 19G3e 19G4 19G5forward 19G5reverse 19G6b 19G7 '+
            '20G1 20G2 20G3 20G5 20G6 20G7 20G8 '+
            '21G1 21G2b 21G4 21G5 21G7 21G8c '+
            '22G1 22G2 22G3 22G4 22G5 22G6 22G7 22G8 '+
            '23G1 23G2b 23G3 23G4 23G5 23G6 23G7 23G8c').split(' ')
const current=names=>Array.from(names).filter(k=>k!=='19G5d').sort()
const rows=vm.runInContext('[...islExamples].map(([id,m])=>[m.key,sample(id).source])',ctx)
assert.deepEqual(current(rows.map(([key])=>key)),keys)
const inputs=new Map(rows)
const forward=inputs.get('19G5forward'),reverse=inputs.get('19G5reverse')
assert.match(forward,/^P on CE\b/m)
assert.match(forward,/^prove s\s*=\s*0\b/m)
assert.match(forward,/^l = bisector_perp P E\b/m)
assert.match(forward,/^m = bisector_perp P C\b/m)
const reference=inputs.get('19G5d')
const prefix=reverse.split('assume ')[0]
assert.equal(reference,prefix+'calculate s/area_signed(CEP)')
assert.match(prefix,/^var_unit u v$/m)
assert(prefix.includes('A = point (P-u*E)/(1-u)\nB = point (P-v*C)/(1-v)'))
assert(reverse.endsWith('assume s = 0\nprove area_signed(CEP)*(u*E-v*C) = 0'))
assert.notEqual(forward,reverse)

function check(data){
 assert.deepEqual(current(Object.keys(data)),keys)
 for(const key of keys){
  const {url,ja,en}=data[key]
  assert.equal(typeof url,'string',key)
  const link=new URL(url)
  assert.equal(link.protocol,'https:',key)
  assert.match(link.hostname,/^(www\.)?imo-official\.org$/,key)
  assert.match(link.pathname,new RegExp('20'+key.slice(0,2)+'.*\\.pdf$','i'),key)
  if(data[key].linkOnly===true&&!ja&&!en){
   assert.deepEqual(Object.keys(data[key]).sort(),['linkOnly','url'])
   continue
  }
  for(const page of [ja,en]){
   assert(typeof page.title==='string'&&page.title.trim(),key)
   const linked=data[key].linkOnly===true
   if(linked)assert(!('problem' in page),key)
   for(const section of linked?['python','finish']:['problem','python','finish']){
    const paragraphs=page[section]
    assert(Array.isArray(paragraphs)&&paragraphs.length>0,key+' '+section)
    for(const p of paragraphs){
     assert(typeof p==='string'&&p.trim(),key+' '+section)
     const prose=p.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g,'')
     assert.doesNotMatch(prose,/<\/?[a-z][\w-]*(?:\s+[^<>]*)?\/?>/i,key)
    }
   }
  }
 }
}

// Pass a staged file path to check a separate integration copy.
const path=process.argv[2]||__dirname+'/lessons25.js'
if(fs.existsSync(path)){
 const context=vm.createContext({})
 vm.runInContext(fs.readFileSync(path,'utf8'),context,{filename:path})
 check(context.lessons25)
 console.log('Lessons25: 41 ISL problems, 42 bilingual entries, both 19G5 directions')
}else{
 assert(!process.argv[2]&&!fs.readFileSync(__dirname+'/index.html','utf8').includes('lessons25.js'),
        'Missing lessons25.js')
 console.log('Lessons25: 42 input keys and both 19G5 directions OK. Lesson text pending integration.')
}
