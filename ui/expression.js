'use strict'
// The same closed grammar renders TeX and computes numerical previews.
// No symbolic cancellation or proof decisions are made here.
// Products and quotients of nonzero complex numbers cannot vanish.
function checkedPair(v,zeroAllowed){
 numeric(v.every(Number.isFinite)&&(zeroAllowed||v[0]!==0||v[1]!==0),'数値範囲外')
 return v
}
function complexProduct([a,b],[c,d]){
 return checkedPair([a*c-b*d,a*d+b*c],(a===0&&b===0)||(c===0&&d===0))
}
function complexQuotient([a,b],[c,d]){
 const scale=Math.max(Math.abs(c),Math.abs(d))
 numeric(scale>0,'点の式の分母が零')
 c/=scale;d/=scale
 const den=c*c+d*d
 return checkedPair([((a/scale)*c+(b/scale)*d)/den,((b/scale)*c-(a/scale)*d)/den],a===0&&b===0)
}
function complexPower(z,n){
 numeric(Number.isSafeInteger(n),'指数が数値範囲外')
 let result=[1,0]
 while(n){
  if(n%2)result=complexProduct(result,z)
  n=Math.floor(n/2)
  if(n)z=complexProduct(z,z)
 }
 return result
}
function complexFunction(name,[a,b]){
 switch(name){
 case 'conj':return [a,-b]
 case 'abs2':return checkedPair([a*a+b*b,0],a===0&&b===0)
 case 're':return [a,0]
 case 'im':return [b,0]
 }
}
// "prove" and "let" can also be the first output of a construction.
function pairedOutput(line){
 return /^\s*(?:let|prove|assume|calculate)\s+[A-Za-z][A-Za-z0-9_]*['′]*\s*=\s*(?:intersections|contacts)(?:\s+[A-Za-z]|\s*\()/.test(line)
}
function onReference(body){
 return /^on(?:\s+[A-Za-z][A-Za-z0-9_'′]*|\s*\([^()=]*\))$/.test(body)
}
function proofLine(line){
 const command=line.split('#',1)[0].trim()
 const goal=/^(?:prove|calculate)(?:\s+(.*))?$/.exec(command)
 if(!goal||pairedOutput(command))return false
 const body=goal[1]||''
 return !body.startsWith('=')&&!onReference(body)
}
const expressionName=/^[A-Za-z][A-Za-z0-9_]*['′]*$/
function mathName(name){
 check(expressionName.test(name),'名前が不正 '+name)
 const base=name.replace(/['′]+$/,'')
 const suffix=name.slice(base.length).replace(/′/g,"'")
 const part=word=>word.length===1?word:'\\mathrm{'+word+'}'
 const sub=base.match(/^([A-Za-z][A-Za-z0-9]*)_([A-Za-z0-9]+)$/)
 if(sub)return part(sub[1])+'_{'+part(sub[2])+'}'+suffix
 return part(base.replace(/_/g,'\\_'))+suffix
}
// Bind the imaginary unit when the expression is read. A later declaration
// may introduce a user identifier i, rendered in the usual mathematical italic.
function expressionNameTex(id,lines){
 return id==='i'&&!lines.has(id)?'\\mathrm{i}':mathName(id)
}
const pointFunctions=['conj','abs2','re','im']
// Iterative like complexgeo.expression_syntax. A sign binds after a power.
// The stack holds either LaTeX fragments or (real, imaginary) pairs.
function triple29(word,objects){
 const matches=[]
 function visit(rest,path){
  if(matches.length>1)return
  if(path.length===3){if(!rest)matches.push(path);return}
  for(const [id,p] of objects)if(Array.isArray(p)&&rest.startsWith(id))visit(rest.slice(id.length),[...path,id])
 }
 visit(word,[])
 check(matches.length===1,'未定義または分割不能 '+word)
 return matches[0]
}
function expressionPart(tokens,useName,evaluate,formatName=useName.formatName||mathName){
 const stack=[],values=[],priority={'+':1,'-':1,'*':2,'/':2,pos:3,neg:3}
 const top=()=>stack[stack.length-1]
 function apply(){
  const op=stack.pop(),b=values.pop()
  if(op==='neg'||op==='pos'){
   const sign=op==='neg'?-1:1
   values.push(evaluate?mul(b,sign):(sign<0?'- ':'+ ')+b)
   return
  }
  const a=values.pop()
  if(evaluate){
   const v=op==='+'?add(a,b):op==='-'?sub(a,b):op==='*'?complexProduct(a,b):complexQuotient(a,b)
   numeric(v.every(Number.isFinite),'数値範囲外')
   values.push(v)
  }else values.push(op==='/'?'\\frac{'+a+'}{'+b+'}':a+' '+(op==='*'?'\\cdot':op)+' '+b)
 }
 function close(fn,arg){
  if(!fn)return evaluate?arg:'\\left('+arg+'\\right)'
  if(evaluate)return complexFunction(fn,arg)
  if(fn==='conj')return '\\overline{'+arg+'}'
  if(fn==='abs2')return '\\left|'+arg+'\\right|^{2}'
  return '\\operatorname{'+(fn==='re'?'Re':'Im')+'}\\left('+arg+'\\right)'
 }
 let needValue=true
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i]
  if(needValue){
   if(t==='+'||t==='-'){stack.push(t==='-'?'neg':'pos');continue}
   if(t==='('){stack.push('(');continue}
   if(expressionName.test(t)){
    if((t==='area'||t==='area_signed')&&tokens[i+1]==='('){
     const end=tokens.indexOf(')',i+2)
     check(end>=0,'閉じ括弧が足りない')
     let ids=tokens.slice(i+2,end)
     if(ids.length===1&&useName.triple)ids=useName.triple(ids[0])
     else if(ids.length===5&&ids[1]===','&&ids[3]===',')ids=[ids[0],ids[2],ids[4]]
     check(ids.length===3&&ids.every(id=>expressionName.test(id)),'3点を指定')
     const [a,b,c]=ids.map(id=>useName(id,true))
     if(evaluate){
      const u=sub(b,a),v=sub(c,a),s=(u[0]*v[1]-u[1]*v[0])/2
      numeric(Number.isFinite(s),'数値範囲外')
     values.push([t==='area'?Math.abs(s):s,0])
     }else values.push('\\operatorname{'+(t==='area'?'area':'area\\_signed')+'}('+ids.map(formatName).join('\\,')+')')
     i=end;needValue=false;continue
    }
    if(tokens[i+1]==='('){
     check(pointFunctions.includes(t),'未対応の関数 '+t+'（積には * を使用）')
     stack.push(t,'(');i++;continue
    }
    const v=useName(t)
    values.push(evaluate?v:formatName(t))
   }else{
    check(/^\d+$/.test(t),'点名・中間式・整数が必要')
    if(evaluate)numeric(Number.isSafeInteger(Number(t)),'数値範囲外')
    values.push(evaluate?[Number(t),0]:t)
   }
   needValue=false
  }else if(t===')'){
   while(stack.length&&top()!=='(')apply()
   check(stack.pop()==='(','開き括弧が必要')
   const fn=pointFunctions.includes(top())?stack.pop():null
   values.push(close(fn,values.pop()))
  }else if(t==='^'){
   const n=tokens[++i],v=values.pop()
   check(/^\d+$/.test(n)&&/[1-9]/.test(n)&&tokens[i+1]!=='^','指数は正の整数')
   values.push(evaluate?complexPower(v,Number(n)):'{'+v+'}^{'+n+'}')
  }else{
   check(['+','-','*','/'].includes(t),'演算子が必要（積には * を使用）')
   while(priority[top()]>=priority[t])apply()
   stack.push(t);needValue=true
  }
 }
 check(!needValue,'点名・中間式・整数が必要')
 while(stack.length){check(top()!=='(',') が必要');apply()}
 return values[0]
}
function expressionPreview(text,claim,useName,evaluate=false,formatName){
 const tokens=text.match(/[A-Za-z][A-Za-z0-9_]*['′]*|\d+|!=|\S/g)||[]
 const part=xs=>expressionPart(xs,useName,evaluate,formatName)
 if(!claim)return part(tokens)
 const i=tokens.findIndex(t=>['=','!=','>'].includes(t))
 if(i<0&&tokens[0]==='real'&&tokens[1]==='('&&tokens[tokens.length-1]===')')
  return part(tokens.slice(2,-1))+' \\in \\mathbb{R}'
 check(i>0,'=、!=、> または real(式) を指定')
 const op=tokens[i],rhs=tokens.slice(i+1)
 if(op!=='=')check(/^\(*0+\)*$/.test(rhs.join('')),'右辺には 0 を指定')
 return part(tokens.slice(0,i))+' '+(op==='!='?'\\ne':op)+' '+part(rhs)
}
// Once an arg(...) is balanced, its contents are validated separately
// by expressionPart. Share the outer grammar with editor completions.
function linearAngleSyntax(tokens,prefix=false){
 // Track only operand types. Directed angle comparisons allow
 // sums of angles, the constant zero and integer multiples of angles.
 const stack=[]
 let term=null,factor=null,sum=false,equal=false
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i]
  if(t==='+'||t==='-'){
   if(term===null)continue // unary sign
   if(term!=='angle'&&term!==0)return false
   term=null;sum=true;continue
  }
  if(t==='='){
   if(equal||stack.length||term!=='angle'&&term!==0)return false
   equal=true;term=null;sum=false;continue
  }
  if(t==='*'&&term!==null){factor=term;term=null;continue}
  if(t==='('&&term===null){stack.push([factor,sum]);factor=null;sum=false;continue}
  if(t===')'&&term!==null&&stack.length){
   if(sum&&term!=='angle'&&term!==0)return false
   if(sum)term='angle'
   ;[factor,sum]=stack.pop()
  }else if(term!==null)return false
  else if(/^\d+$/.test(t)&&Number(t)<=4096)term=Number(t)
  else if(['arg','angle_directed','dangle'].includes(t)&&tokens[i+1]==='('){
   let depth=1
   i++
   while(depth&&++i<tokens.length)depth+=Number(tokens[i]==='(')-Number(tokens[i]===')')
   if(depth)return false
   term='angle'
  }else return false
  if(factor!==null){
   if((term==='angle')===(factor==='angle'))return false
   term='angle';factor=null
  }
 }
 if(prefix)return term===null&&factor!=='angle'&&!stack.some(([f])=>f==='angle')
 return equal&&!stack.length&&(term==='angle'||term===0)
}
