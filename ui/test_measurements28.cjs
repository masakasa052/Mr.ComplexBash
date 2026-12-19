const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const ctx=require('./dom16.cjs')
global.window={}
require('./katex.js')
const manual=fs.readFileSync(__dirname+'/../docs/CODE_EXAMPLES.md','utf8')
const examples=Array.from(manual.matchAll(/^(```|~~~)text\n([\s\S]*?)\n\1$/gm),m=>m[2])
for(const source of examples){
 const model=vm.runInContext('parse('+JSON.stringify(source)+')',ctx)
 assert(!model.warning,source+'\n'+model.warning)
}
const cases=examples.filter(src=>/prove (?:area|angle|angle_directed|dangle|arg)\(/.test(src))
assert(cases.length>=4)
cases.push('triangle A B C\nprove 2*dangle(A,B,C) + 2*dangle(C B A) = 0 mod 360')
for(const src of cases){
 const model=vm.runInContext('parse('+JSON.stringify(src)+')',ctx)
 assert(!model.warning,model.warning)
 assert(model.expression)
 window.katex.renderToString(model.expression,{throwOnError:true})
}
assert(vm.runInContext("parse('triangle A B C\\nprove angle(ABZ) = angle(CBA)').warning",ctx))

// Keep immediately visible input errors consistent with the engine.
const goal=s=>vm.runInContext('parse('+JSON.stringify('unit A B C\nprove '+s)+')',ctx)
for(const claim of ['angle(ABC) = angle(CBA) mod 180','angle(ABC) + angle(CBA) = 0',
                    'angle(ABC) = arg(A)','2*angle(ABC) = angle(CBA)',
                    'arg(A) =','arg(A)*arg(B) = 0','arg(A) + 1 = 0',
                    'arg(A)/2 = arg(B)','arg(A) = (arg(B)','4097*arg(A) = 0']){
 assert.equal(goal(claim).warningKind,'syntax',claim)
}
for(const claim of ['(angle(ABC)) = ((angle(CBA)))',
                    'arg(i*A) = arg(A)+arg(i)','2 * (arg(A)-arg(B)) = arg(A/B)*2',
                    'dangle(ABC) = arg((C-B)/(A-B)) mod 360',
                    'angle_directed(ABC) + (-1)*dangle(ABC) = 0 mod 180']){
 const m=goal(claim)
 assert(!m.warning,claim+' '+m.warning)
 window.katex.renderToString(m.expression,{throwOnError:true})
}
