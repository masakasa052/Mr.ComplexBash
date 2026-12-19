'use strict'
// Only translate command slots, never source text or user-defined identifiers.
const spelling29=new Map([
 ["realvar","var_real"],
 ["unitvar","var_unit"],
 ["dangle","angle_directed"],
 ["internal_bisector","bisector_internal"],
 ["external_bisector","bisector_external"],
 ["perp_bisector","bisector_perp"],
 ["external_divide","divide_external"],
 ["point_reflect","reflect_point"],
 ["arc_midpoint","midpoint_arc"],
 ["chord_midpoint","midpoint_chord"],
 ["centered","circle_center"],
 ["diameter","circle_diameter"],
 ["common_tangent","tangent_common"],
 ["unique_contact","contact_unique"],
 ["unique_intersection","intersection_unique"],
 ["direct_similar","similar_direct"],
 ["opposite_similar","similar_opposite"],
 ["strict_similarity_ratio","similarity_ratio_strict"]
])
const legacy29=new Map([...spelling29].map(([old,name])=>[name,old]))
legacy29.set('unit_var','unitvar')
legacy29.set('real_var','realvar')
const internal29=name=>legacy29.get(name)||name
const preferred29=name=>spelling29.get(name)||name
function generated29(line){
 if(/^prove\s/.test(line)&&!line.includes('='))
  return line.replace(/^(prove\s+(?:strict\s+)?)(\w+)/,(_,slot,name)=>slot+preferred29(name))
 if(/^(?:prove|let|assume|calculate)\s/.test(line))return line
 return line.replace(/^((?:\w+['′]*\s+)?\w+['′]*\s*=\s*)(\w+)(?=\s|$)/,
  (_,slot,name)=>slot+preferred29(name)).replace(/^(realvar|unitvar)(?=\s+[A-Za-z]\w*['′]*$)/,preferred29)
}
const similarGoals=['direct_similar','opposite_similar','similar']
const similarRatios=['similarity_ratio','strict_similarity_ratio']
const isRatio=op=>op==='distance_ratio'||similarRatios.includes(op)
const grammar={similarity_ratio:'pppppp',strict_similarity_ratio:'pppppp',distance:'pp',distance_ratio:'pppp',similarity:'ppfn',
 divide:'ppii',external_divide:'ppii',perp_bisector:'pp',centroid:'ppp',point_reflect:'pp',translate:'ppp',
 dilate:'ppf',compass:'ppp',invert:'pc',internal_bisector:'ppp',external_bisector:'ppp',excenter:'ppp',arc_midpoint:'ppp',
 line:'pp',perp:'pl',parallel:'pl',meet:'ll',midpoint:'pp',foot:'pl',reflect:'pl',
 circle:'ppp',centered:'pp',diameter:'pp',center:'c',tangent:'cp',radical_axis:'rr',
 second:'ocp',circumcenter:'ppp',orthocenter:'ppp',inc:'ppp',incenter:'ppp',rotate:'ppn'
}
const targets={equal_area:'pppppp',equal_product:'pppppppp',direct_similar:'pppppp',opposite_similar:'pppppp',similar:'pppppp',tangent:'oc',equal:'pp',equal_length:'pppp',parallel:'ll',perpendicular:'ll',concurrent:'lll',
 cyclic:'pppp',on_line:'pl',on_circle:'pc',equilateral:'ppp',rectangle:'pppp',rect:'pppp',collinear:'ppp'}
let moves=new Map(),angleValues=new Map(),variableValues=new Map()
const variableOps=['var','realvar','unitvar']
const add=([a,b],[c,d])=>[a+c,b+d],sub=(a,b)=>add(a,mul(b,-1)),mul=([a,b],s)=>[a*s,b*s]
const dot=([a,b],[c,d])=>a*c+b*d,len=a=>Math.hypot(...a),turn=([a,b])=>[b,-a]
const unitRadius=215,eps=1e-7
function check(ok,msg){if(!ok)throw Error(msg)}
class PreviewError extends Error{}
function numeric(ok,msg){if(!ok)throw new PreviewError(msg)}
function norm(d){const k=len(d);numeric(k>eps,'方向が定まらない（点の一致）');return mul(d,1/k)}
function line(a,d){return {a,d:norm(d)}}
function circle(o,r){numeric(r>eps,'半径が零');return {o,r}}
function foot(p,l){return add(l.a,mul(l.d,dot(sub(p,l.a),l.d)))}
function meet(l,m){
 const n=turn(m.d),s=dot(l.d,n),h=dot(sub(m.a,l.a),n)
 numeric(Math.abs(s)>1e-10,Math.abs(h)<eps?'直線が一致':'直線が平行')
 return add(l.a,mul(l.d,h/s))
}
const mid=(a,b)=>mul(add(a,b),.5),bis=(a,b)=>line(mid(a,b),turn(sub(b,a)))
const circum=(a,b,c)=>meet(bis(a,b),bis(a,c))
function radical(a,b){
 const d=sub(b.o,a.o),s=dot(d,d)
 numeric(s>eps*eps,a.r===0||b.r===0?'点が円の中心と一致し、根軸が定まらない':
  Math.abs(a.r-b.r)<eps?'同一円':'同心円')
 return line(add(a.o,mul(d,(s+a.r*a.r-b.r*b.r)/(2*s))),turn(d))
}
function on(p,w){return w.o?Math.abs(len(sub(p,w.o))-w.r)<eps:len(sub(p,foot(p,w)))<eps}
function calc(k,a,b,c,ratio){
 const v=()=>sub(b,a)
 switch(k){
 case 'divide':case 'external_divide':{
  norm(v())
  const d=ratio
  numeric(k==='divide'||c!==d,'外分比が1')
  return add(a,mul(v(),c/(k==='divide'?c+d:c-d)))
 }
 case 'perp_bisector':return bis(a,b)
 case 'centroid':return mul(add(add(a,b),c),1/3)
 case 'point_reflect':return sub(mul(b,2),a)
 case 'translate':return add(a,sub(c,b))
 case 'dilate':return add(b,mul(sub(a,b),c))
 case 'compass':return circle(a,len(sub(b,c)))
 case 'invert':{
  const d=sub(a,b.o)
  numeric(len(d)>eps,'反転中心と一致')
  return add(b.o,mul(d,b.r*b.r/dot(d,d)))
 }
 case 'internal_bisector':case 'external_bisector':{
  circum(a,b,c)
  const u=norm(sub(a,b)),w=norm(sub(c,b))
  return line(b,k==='internal_bisector'?add(u,w):turn(add(u,w)))
 }
 case 'excenter':{
  circum(a,b,c)
  const x=-len(sub(b,c)),y=len(sub(c,a)),z=len(v())
  return mul(add(add(mul(a,x),mul(b,y)),mul(c,z)),1/(x+y+z))
 }
 case 'arc_midpoint':{
  const o=circum(a,b,c),m=mid(a,b),n=norm(turn(v()))
  return add(o,mul(n,(dot(n,sub(c,m))>0?-1:1)*len(sub(a,o))))
 }
 case 'line':return line(a,v())
 case 'parallel':return line(a,b.d)
 case 'perp':return line(a,turn(b.d))
 case 'meet':return meet(a,b)
 case 'midpoint':return mid(a,b)
 case 'foot':return foot(a,b)
 case 'reflect':return sub(mul(foot(a,b),2),a)
 case 'circle':{const o=circum(a,b,c);return circle(o,len(sub(a,o)))}
 case 'centered':return circle(a,len(v()))
 case 'diameter':return circle(mid(a,b),len(v())/2)
 case 'center':return a.o
 case 'tangent':numeric(on(b,a),'接点が円外または円内');return line(b,turn(sub(b,a.o)))
 case 'radical_axis':
  check(a.o||b.o,'根軸には2円、または点と円を指定する')
  return radical(a.o?a:{o:a,r:0},b.o?b:{o:b,r:0})
 case 'second':{
  numeric(on(c,a)&&on(c,b),'指定点が共有点でない')
  const q=foot(b.o,a.o?radical(a,b):a)
  numeric(len(sub(q,c))>eps,'接するため別の交点なし')
  return sub(mul(q,2),c)
 }
 case 'circumcenter':return circum(a,b,c)
 case 'orthocenter':return sub(add(add(a,b),c),mul(circum(a,b,c),2))
 case 'inc':case 'incenter':{
  circum(a,b,c)
  const x=len(sub(b,c)),y=len(sub(c,a)),z=len(v())
  return mul(add(add(mul(a,x),mul(b,y)),mul(c,z)),1/(x+y+z))
 }
 case 'similarity':return calc('rotate',calc('dilate',a,b,c),b,ratio)
 case 'rotate':{
  const t=c*Math.PI/180,d=sub(a,b)
  return add(b,add(mul(d,Math.cos(t)),mul(turn(d),Math.sin(t))))
 }
 }
}
const type=q=>Array.isArray(q)?'p':q.o?'c':'l'
// Share the mixed operand types across parsing, completion and canvas picks.
function acceptsKind(slot,kind){
 return slot===kind||slot==='o'&&['l','c'].includes(kind)||slot==='r'&&['p','c'].includes(kind)
}
// The document alone defines the construction. Coordinates and handles are for drawing.
// A branch is specified by the document, never inferred from a previous frame.
// turn is the mathematical +90° in the screen's downward y coordinate.
const branches={
 intersections:'oc',intersection:'oc',unique_intersection:'oc',chord_midpoint:'oc',
 contacts:'cp',contact:'cp',unique_contact:'cp',tangent_from:'cp',
 polar:'cp',pole:'cl',common_tangent:'cc'
}
const paired=k=>k==='contacts'||k==='intersections'
function choicesFor(op,linear){
 if(op==='common_tangent')return ['external','internal'].flatMap(f=>['left','right','unique'].map(side=>f+' '+side))
 if(!['contacts','contact','intersections','intersection','tangent_from'].includes(op))return ['']
 const [a,b]=linear?['forward','backward']:['left','right']
 return paired(op)?[a+' '+b,b+' '+a]:[a,b]
}
function conic(op,a,b,words){
 const sides=choicesFor(op,!!a.d)
 check(sides.includes(words.join(' ')),'枝の指定が不正。候補 '+sides.join(' / '))
 const side=words[words.length-1]
 const sign=['forward','left'].includes(side)?1:-1
 // Radius squared minus signed offset squared controls multiplicity.
 function height(r,t,unique){
  const h=(r-Math.abs(t))*(r+Math.abs(t))
  const tol=eps*Math.max(r,Math.abs(t),eps)
  numeric(h>=-tol,'交点または接線が存在しない')
  if(unique){numeric(h<=tol,'2解あり。一意でない');return 0}
  numeric(h>tol,'接触または数値精度の限界。異なる2解が必要')
  return Math.sqrt(h)
 }
 function pair(m,v){
  return (paired(op)?words:[side]).map(k=>add(m,mul(v,['forward','left'].includes(k)?1:-1)))
 }
 if(op==='pole'){
  const d=sub(foot(a.o,b),a.o)
  numeric(len(d)>eps,'直線が中心を通り有限の極なし')
  return [add(a.o,mul(d,a.r*a.r/dot(d,d)))]
 }
 if(op==='common_tangent'){
  const d=sub(b.o,a.o),u=norm(d),t=(a.r-(words[0]==='external'?b.r:-b.r))/len(d)
  const h=height(1,t,side==='unique')
  const v=mul(add(mul(u,t),mul(turn(u),h*sign)),a.r)
  return [line(add(a.o,v),turn(v))]
 }
 if(branches[op]==='cp'){
  if(op==='unique_contact'){numeric(on(b,a),'指定点が円周上にない');return [b.slice()]}
  const d=sub(b,a.o),r=len(d)
  numeric(r>eps,'円の中心を指定している')
  const u=norm(d),t=a.r*a.r/r,m=add(a.o,mul(u,t))
  if(op==='polar')return [line(m,turn(u))]
  numeric(r>=a.r-eps,'円内点から実接線を引けない')
  const points=pair(m,mul(turn(u),height(a.r,t,false)))
  if(op==='tangent_from')return [line(points[0],turn(sub(points[0],a.o)))]
  return points
 }
 const axis=a.d?a:radical(a,b)
 const m=foot(b.o,axis)
 const h=height(b.r,len(sub(m,b.o)),op==='unique_intersection')
 if(op==='chord_midpoint'||op==='unique_intersection')return [m]
 return pair(m,mul(axis.d,h))
}
// Numerical warnings belong to the preview, never to the proof request.
function polygonIssue(p){
 const n=p.length,span=Math.max(1,...p.map((a,i)=>len(sub(a,p[(i+1)%n]))))
 const sign=(a,b,c)=>{
  const d=dot(turn(sub(b,a)),sub(c,a))
  return Math.abs(d)<=eps*span?0:Math.sign(d)
 }
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(len(sub(p[i],p[j]))<=eps)return '頂点が重複'
 if(p.some((v,i)=>!sign(v,p[(i+1)%n],p[(i+2)%n])))return '三点が共線または数値精度の限界'
 const cross=(a,b,c,d)=>sign(a,b,c)!==sign(a,b,d)&&sign(c,d,a)!==sign(c,d,b)
 if(n===4&&(cross(...p)||cross(p[1],p[2],p[3],p[0])))return '辺が交差'
 return ''
}
function previewIssue(kind,goal){
 if(!goal||!(kind==='equal_area'||similarGoals.includes(kind)))return ''
 const half=goal.length/2
 return [goal.slice(0,half),goal.slice(half)].map((p,i)=>{
  const issue=polygonIssue(p)
  if(!issue)return ''
  const group=kind==='equal_area'?['左辺','右辺']:['元','像']
  return group[i]+'の'+issue
 }).filter(Boolean).join('、')
}
// Preview only. The engine checks the linear combination and all domain conditions.
function measurementPreview(source,objects,useName){
 const tokens=source.match(/[A-Za-z][A-Za-z0-9_]*['′]*|\d+|\S/g)||[]
 const output=[],angles=[]
 let equations=0,modulus
 for(let i=0;i<tokens.length;i++){
  const op=tokens[i]==='angle_directed'?'dangle':tokens[i]
  if(op==='mod'&&i===tokens.length-2&&['180','360'].includes(tokens[i+1])){
   modulus=tokens[++i]
   output.push('\\pmod{'+modulus+'}');continue
  }
  if(['angle','dangle','area','arg'].includes(op)&&tokens[i+1]==='('){
   const start=i+2
   let level=1
   i++
   while(level&&++i<tokens.length)level+=Number(tokens[i]==='(')-Number(tokens[i]===')')
   check(!level,'閉じ括弧が足りない')
   const body=tokens.slice(start,i)
   let value
   if(op==='arg')value=expressionPart(body,useName,false)
   else{
    let ids=body
    if(body.length===1){
     ids=triple29(body[0],objects)
    }else if(body.length===5&&body[1]===','&&body[3]===',')ids=[body[0],body[2],body[4]]
    check(ids.length===3,'3点を指定')
    for(const id of ids){check(Array.isArray(objects.get(id)),'未定義の名前 '+id);useName(id)}
    if(op==='angle'||op==='dangle')angles.push({op,ids})
    value=ids.map(mathName).join('\\,')
   }
   output.push(op==='angle'?'\\angle '+value:op==='dangle'?'\\measuredangle '+value:'\\operatorname{'+op+'}('+value+')')
  }else{
   check(/^(?:\d+|[()+*=/-])$/.test(op),'式が不正 '+op)
   if(op==='=')equations++
   output.push(op==='*'?'\\cdot':op)
  }
 }
 check(equations===1,'等式を指定')
 check(modulus||!angles.some(a=>a.op==='dangle'),'有向角には mod 180 または mod 360 を指定')
 if(angles.some(a=>a.op==='angle')){
  // Parentheses around a single angle are allowed, but sums, products,
  // mixed kinds and a modulus would change its ordinary-angle semantics.
  const single=side=>{
   let a=0,b=side.length-1
   while(side[a]==='('&&side[b]===')'){a++;b--}
   return a===b&&side[a]?.startsWith('\\angle ')
  }
  const eq=output.indexOf('=')
  check(!modulus&&single(output.slice(0,eq))&&single(output.slice(eq+1)),
   '通常角は angle(ABC) = angle(DEF) の形で、mod を付けずに比較する')
 }else check(linearAngleSyntax(modulus?tokens.slice(0,-2):tokens),
   '有向角と偏角の式には加減算と整数倍だけを指定し、定数は 0 を使う')
 // Draw a pair only for a simple equality. Reuse resolved names, including
 // multi-character names, rather than reinterpreting abbreviations in SVG.
 let anglePair
 if(angles.length===2&&output[1]==='='&&output.length===(modulus?4:3)
    &&angles.every(a=>a.op===(modulus?'dangle':'angle'))){
  anglePair={ids:angles.flatMap(a=>a.ids),mode:modulus||'ordinary'}
 }
 return {expression:output.join(' '),anglePair}
}

const angleBisectors=['internal_bisector','external_bisector']
const heavyBisector=tri=>!!tri&&!tri.onUnit&&angleBisectors.includes(tri.op)
const costlyCenters=['inc','incenter','excenter','circumcenter','orthocenter']
// Match the cyclic-subsequence check in complexgeo/unit.py. This is only
// a choice of initial positions. Never send the inferred total order to the solver.
function previewOrder(rows){
 if(rows.length<2)return rows[0]||[]
 const sorted=rows.slice().sort((a,b)=>b.length-a.length)
 const first=sorted[0],rest=[...new Set(sorted.flat())].filter(n=>!first.includes(n))
 // Insert one name at a time, keeping the first vertex fixed up to rotation.
 const stack=[{seq:first,next:first.length}]
 let budget=10000
 while(stack.length){
  const frame=stack.at(-1),{seq}=frame
  if(frame.next===seq.length){
   const rank=new Map(seq.map((n,i)=>[n,i]))
   if(!sorted.every(row=>{
    const r=row.filter(n=>rank.has(n)).map(n=>rank.get(n))
    return r.length<3||r.filter((v,i)=>v>r[(i+1)%r.length]).length===1
   })){stack.pop();continue}
   if(stack.length>rest.length)return seq
   // On budget exhaustion leave validation to the engine. Only a fully
   // exhausted search proves the orders contradictory.
   if((budget-=seq.length)<0)return first
  }
  if(!frame.next){stack.pop();continue}
  const j=frame.next--
  stack.push({seq:[...seq.slice(0,j),rest[stack.length-1],...seq.slice(j)],next:seq.length+1})
 }
 return null
}
function orderedVertices(names,sequence){
 const row=sequence?.filter(n=>names.includes(n))||[]
 return row.length<3?names:row.concat(names.filter(n=>!row.includes(n)))
}
// Place an unmoved P on the arc between its nearest already defined
// neighbours. P need not be one of the explicitly distinct unit vertices.
function orderedDirection(name,sequence,position){
 if(!sequence?.includes(name))return
 const i=sequence.indexOf(name)
 const around=sequence.slice(i+1).concat(sequence.slice(0,i)).filter(position)
 if(around.length<2)return
 const angle=n=>Math.atan2(-position(n)[1],position(n)[0])
 const left=angle(around.at(-1)),right=angle(around[0])
 const t=left+((right-left+tau)%tau)/2
 return [Math.cos(t),-Math.sin(t)]
}
// Lay out all unit rows together, but bind each name only at its own line.
// An earlier assignment in "unit w" names an existing circle, not a new point.
function unitLayout(rows,sequence){
 const assigned=new Set(),names=new Set()
 for(const [op,...args] of rows){
  if(args[0]==='=')assigned.add(op)
  if(op!=='unit'||!args.length||args.includes('=')||args[0]==='on'&&args.length===2)continue
  if(args.length===1&&(args[0].startsWith('(')||assigned.has(args[0])))continue
  args.forEach(n=>names.add(n))
 }
 const a=[...names]
 // Preview positions never imply an order assumption.
 const seq=orderedVertices(a,sequence)
 const placed=new Map()
 const free=q=>![...placed.values()].some(p=>len(sub(p,q))<eps)
 for(const n of a){
  const p=moves.get(n)
  if(p&&len(p)>eps){
   const q=mul(norm(p),unitRadius)
   if(free(q))placed.set(n,q)
  }
 }
 for(const n of a){
  let q=placed.get(n)
  if(!q){
   let h=seq.indexOf(n)
   do{
    // Avoid regular polygons and antipodal pairs in the default preview.
    const slot=h++%a.length,u=tau*slot/a.length
    const t=a.length===3?initial[slot]:
     a.length===4?[1.98,3.85,5.46,6.85][slot]:
     a.length===5?[1.65,2.99,4.12,5.44,6.65][slot]:
     1.84+u+(a.length<3 ? .23 : Math.min(.12,.9/a.length))*Math.sin(u+.64)
    q=[unitRadius*Math.cos(t),-unitRadius*Math.sin(t)]
   }while(!free(q))
   placed.set(n,q)
  }
 }
 return placed
}
let selectedGoalLine=0
function parse(source=code.value,focus=selectedGoalLine){
 // Incidence ignores line direction but preserves the order used to
 // construct a branch. Keep this key separate from the visible SVG id.
 const incidence=new Map(),supports=new Map()
 const through=ids=>'line:'+ids.slice().sort().join(',')
 // Bind equivalent spellings of an implicit circle by its defining point
 // names. A coincident preview of an unrelated circle is not an alias.
 const circleIds=new Map(),aliases=new Map()
 const viewId=id=>aliases.get(id)||id
 function circleId(n,ids,preview){
  if(base.length>=3&&ids.every(id=>base.includes(id)))
   return '('+base.slice(0,3).join(unitRow?' ':'')+')'
  const key=ids.slice().sort().join(',')
  if(preview)return circleIds.get(key)||n
  if(!circleIds.has(key))circleIds.set(key,n)
  return circleIds.get(key)
 }
 // Cost hints only. Preview coordinates and drag positions are not constraints.
 const unitPoints=new Set(),unitCircles=new Set(),centers=new Map()
 // Identify existing contacts by their construction, never by proximity in a preview.
 const circleKeys=new WeakMap(),contactNames=new Map()
 const circleTriples=new WeakMap(),orderRows=[]
 function identifyCircle(q,ids){
  circleTriples.set(q,ids)
  circleKeys.set(q,onUnit(ids)?'unit-circle':'through:'+ids.slice().sort().join(','))
 }
 function contactKey(q,circleName,pointName,side){
  return [circleKeys.get(q)||circleName,pointName,side].join('|')
 }
 const knownContact=(circle,point,side)=>contactNames.get(contactKey(circle.q,circle.name,point,side))
 const onUnit=ids=>ids.length===3&&ids.every(id=>unitPoints.has(id))
 // Exact construction facts for the ordinary intersection tool.
 const origins=new Set(),centerOf=new Map()
 const membersOf=id=>incidence.get(supports.get(id)||id)
 function remember(id,ids){
  id=supports.get(id)||id
  const list=incidence.get(id)||new Set()
  ids.forEach(n=>list.add(n))
  incidence.set(id,list)
 }
 // Resolve short names with the same parser as the generated command,
 // without extending the scene's auxiliary lines or dependency graph.
 const feet=[],lines=new Map(),namesByRow=new Map(),references=new Map(),auxIds=new Map(),edges=new Map()
 const lets=new Map(),definitions=new Map(),values=new Map()
 // Origin at the canvas centre. The same scale is used without a base circle.
 function resolve(n){
  if(n==='i'&&implicitI())return [0,1]
  // Resolve only reachable lets, in dependency order, without recursive expansion.
  const pending=[n]
  while(pending.length){
   const key=pending.pop()
   if(values.has(key))continue
   const p=objects.get(key)
   if(p){values.set(key,[p[0]/unitRadius,-p[1]/unitRadius]);continue}
   const dependencies=references.get(lines.get(key))||[]
   const missing=Array.from(dependencies).filter(id=>!values.has(id))
   if(missing.length){pending.push(key,...missing);continue}
   const {rhs,constantI,triples}=definitions.get(key)
   const lookup=id=>id==='i'&&constantI?[0,1]:values.get(id)
   lookup.triple=word=>triples.get(word)
   const z=expressionPreview(rhs,false,lookup,true)
   numeric(z.every(Number.isFinite),'数値範囲外')
   values.set(key,z)
  }
  return values.get(n)
 }
 const constrained=new Set(),parameters=new Map(),triangles=new Map()
 // Match the text reader: a free point on a circle can coincide with
 // another point until an order declaration excludes that coincidence.
 const freeUnit=n=>base.includes(n)||constrained.has(n)
 function baseCircle(q){
  const ids=circleTriples.get(q)
  return ids&&new Set(ids).size===3&&ids.every(freeUnit)&&
   ids.every((u,j)=>ids.slice(j+1).every(v=>base.includes(u)&&base.includes(v)||
    orderRows.some(row=>row.includes(u)&&row.includes(v))))
 }
 function parameter(n,op,value,points=[]){
  check(/^[A-Za-z][A-Za-z0-9_]*['′]*$/.test(n),'名前が不正')
  check(!objects.has(n)&&!parameters.has(n)&&!lets.has(n),'再定義 '+n)
  record(n);parameters.set(n,{op,value,points})
 }
 function record(n){
  lines.set(n,i)
  if(!namesByRow.has(i))namesByRow.set(i,[])
  namesByRow.get(i).push(n)
 }
 function depends(n){
  if(!references.has(i))references.set(i,new Set())
  references.get(i).add(n)
 }

 const lineSlots=new Map()
 const aux=[],objects=new Map(),handles=new Map(),extra=new Map(),hidden=new Set(),hiddenLines=new Map()
 const unitRows=new Set()
 let rowsGoal,base=[],unitRow,unitPositions,orderWarning='',order,unit,unitLine=0,goal,kind,strict=false,warning='',i=0
 let expression,anglePair,assumption,warningKind=''
 const implicitI=()=>!lines.has('i')
 function useName(n,pointOnly=false){
  if(pointOnly)check(Array.isArray(objects.get(n)),'未定義の名前 '+n)
  if(n==='i'&&implicitI())return
  if(variableOps.includes(parameters.get(n)?.op))return depends(n)
  check(lets.has(n)||objects.has(n),'未定義の名前 '+n)
  check(lets.has(n)||Array.isArray(objects.get(n)),'式には点または中間式を指定　'+n)
  depends(n)
 }
 useName.formatName=id=>expressionNameTex(id,lines)
 const clean=source.split(/\r\n?|\n/).map(l=>l.split('#')[0].trim())
 const goals=[],assumptions=[]
 const rows=clean.map(l=>l.match(/\([^()]*\)|[^()=\s]+|[()=]/g)||[])
 const requested=rows.filter(row=>row[0]==='order'&&row.length>=4&&!row.includes('='))
  .map(row=>row.slice(1)).filter(row=>new Set(row).size===row.length)
 const sequence=previewOrder(requested)
 function put(n,p,h){
  check(/^[A-Za-z][A-Za-z0-9_]*['′]*$/.test(n),'名前が不正 '+n)
  check(!objects.has(n)&&!parameters.has(n)&&!lets.has(n),'再定義 '+n)
  numeric(p&&[p].flatMap(q=>q.o?[...q.o,q.r]:q.d?[...q.a,...q.d]:q).every(Number.isFinite),'数値範囲外')
  record(n);objects.set(n,p);if(h)handles.set(n,h)
 }
 function ref(n,t,previewMembers){
  if(t==='i'||t==='f'){
   check((t==='i'?/^\+?\d+$/:/^[+-]?\d+(?:\/\d+)?$/).test(n),'比・倍率の書式が不正')
   const [a,b=1]=n.split('/').map(Number)
   check(a!==0&&b>0,'比・倍率・分母が零')
   numeric(Number.isSafeInteger(a)&&Number.isSafeInteger(b),'数値範囲外')
   return a/b
  }
  if(t==='n'&&!/^[+-]?\d+$/.test(n)){
   const alias=n.replace(/^-/,'')
   check(parameters.get(alias)?.op==='angle','未定義の角 '+alias)
   depends(alias)
   return parameters.get(alias).value*(alias===n?1:-1)
  }
  if(t==='n'){check(/^[+-]?\d+$/.test(n)&&BigInt(n)%30n===0n,'固定角は30度の整数倍');return Number(BigInt(n)%360n)}
  const q=objects.get(n),choices=[]
  const circ=/^\(.+\)$/.test(n),word=circ?n.slice(1,-1).trim():n
  if(t!=='p'){
   function split(s,path){
    if(path.length===(circ?3:2)){if(!s)choices.push(path);return}
    for(const [id,p] of objects)if(Array.isArray(p)&&s.startsWith(id))split(s.slice(id.length),[...path,id])
   }
   if(circ&&/[,\s]/.test(word.trim())){
    const ids=word.trim().split(/[,\s]+/)
    check(ids.length===3,'円には3点を指定')
    for(const id of ids)check(Array.isArray(objects.get(id)),'点 '+id+' は未定義')
    choices.push(ids)
   }else split(word,[])
  }
  check(choices.length+Number(!!q)<=1,'名前または分割が曖昧 '+n)
  check(t!=='p'||q,'点 '+n+' は未定義')
  check(q||choices.length,'未定義または分割不能 '+n)
  const ids=q?[]:choices[0]
  if(!previewMembers){
   if(q)depends(n)
   else ids.forEach(depends)
  }
  const r=q||calc(circ?'circle':'line',...ids.map(id=>objects.get(id)))
  if(circ)identifyCircle(r,ids)
  const key=q?supports.get(n)||n:circ?circleKeys.get(r):through(ids)
  if(previewMembers){
   // Include both endpoints even if a segment or implicit edge has never
   // appeared as a line in the code. Never infer membership from distance.
   for(const id of ids)previewMembers.add(id)
   for(const id of incidence.get(key)||[])previewMembers.add(id)
   if(key==='unit-circle')for(const id of unitPoints)previewMembers.add(id)
   return r
  }
  if(circ)aliases.set(n,circleId(n,ids))
  if(!q){
   supports.set(n,key)
   remember(n,ids)
   if(circ&&onUnit(ids))unitCircles.add(n)
  }
  if(!q){if(r.d)r.end=objects.get(ids[1]);if(!['draw','hide'].includes(rows[i-1][0]))aux.push(r);auxIds.set(r,n)}
  check(t==='any'||acceptsKind(t,type(r)),'型が異なる '+n)
  return r
 }
 function args(a,s){
  check(typeof s==='string','未対応の命令')
  check(a.length===s.length,'引数の個数が不正')
  return a.map((n,j)=>ref(n,s[j]))
 }
 try{
 for(const [j,[head,...a]] of rows.entries()){
  i=j+1;if(!head)continue
  const k=variableOps.includes(internal29(head))&&a[0]!=='='&&a[1]!=='='&&a[0]!=='on'?internal29(head):head
  const slot=a[0]==='='?1:a[1]==='='?2:0
  if(slot===1||slot===2&&!['let','assume','prove','calculate'].includes(head))a[slot]=internal29(a[slot])
  // Bind compact triples and implicit i at the definition, before any later
  // point can shadow i or introduce another split of the same abbreviation.
  const triples=new Map()
  useName.triple=word=>{
   const ids=triple29(word,objects)
   triples.set(word,ids)
   return ids
  }
  resolve.triple=word=>triples.get(word)
  const raw=clean[j],declaration=a[0]!=='='
  const target=proofLine(raw)
  check(!goals.length||target,'作図と仮定は目標の前に指定')
  const start=aux.length
  try{
  if(target){
   rowsGoal=i;goal=kind=expression=anglePair=undefined;strict=false
   check(a.length,'式または目標を指定')
   if(assumption&&k==='prove')check(/^prove\s+real\s*\(/.test(raw)||
    /^[^!><=]+=[^=]+$/.test(raw)&&!/(?:angle|dangle|angle_directed|arg)\s*\(/.test(raw),
    'assume を使うときの証明は prove f = g または prove real(f) に限る')
  }
  const coordinate=raw.match(/^([A-Za-z][A-Za-z0-9_]*['′]*)\s*=\s*point\b(.*)$/)
  if(coordinate){
   const [,name,rhs]=coordinate
   expressionPreview(rhs,false,useName)
   const [x,y]=expressionPreview(rhs,false,resolve,true)
   // Only a direct assignment or its conjugate has an unambiguous drag rule.
   const direct=rhs.trim(),conjugate=direct.match(/^conj\s*\(\s*([^\s()]+)\s*\)$/)
   const variable=conjugate?conjugate[1]:direct
   const handle=variableOps.includes(parameters.get(variable)?.op)?{variable,sign:conjugate?-1:1}:null
   put(name,[unitRadius*x,-unitRadius*y],handle)
   if(/^[+-]?0$/.test(direct))origins.add(name)
   const id=variable.replace(/^[+-]\s*/,'')
   if(id==='1'||(id==='i'&&implicitI())||unitPoints.has(id)||parameters.get(id)?.op==='unitvar')unitPoints.add(name)
  }else if(k==='assume'&&declaration&&!pairedOutput(raw)&&!onReference(raw.slice(6).trim())){
   const body=raw.slice(6).trim()
   check(/^[^=!>]+=[^=]+$/.test(body),'assume 左辺 = 右辺 を指定')
   assumption=expressionPreview(body,true,useName)
   assumptions.push({line:i,tex:assumption})
  }else if(k==='let'&&declaration&&!pairedOutput(raw)&&!onReference(raw.slice(3).trim())){
   const match=raw.match(/^let\s+([A-Za-z][A-Za-z0-9_]*['′]*)\s*=\s*(.+)$/)
   check(match,'let 名前 = 式 を指定')
   const [,name,rhs]=match
   check(name!=='i','i は虚数単位なので、let には別の名前を使ってください')
   check(!objects.has(name)&&!parameters.has(name)&&!lets.has(name),'再定義 '+name)
   const value=expressionPreview(rhs,false,useName)
   definitions.set(name,{rhs,constantI:implicitI(),triples});lets.set(name,value);record(name)
  }else if(k==='calculate'&&proofLine(raw)){
   rowsGoal=i;kind='calculate';goal=[]
   expression=expressionPreview(raw.slice(9).trim(),false,useName)
  }else if(proofLine(raw)&&(/(?:=|>)/.test(raw)||/^prove\s+(?:real|angle|dangle|angle_directed|arg)\s*\(/.test(raw))){
   rowsGoal=i;kind='expression'
   if(/\b(?:angle|dangle|angle_directed|arg)\s*\(/.test(raw)){
    const preview=measurementPreview(raw.slice(5),objects,useName)
    expression=preview.expression;anglePair=preview.anglePair
   }else expression=expressionPreview(raw.slice(5),true,useName)
   goal=[]
  }else if(a[1]==='='||a[0]==='='&&Object.prototype.hasOwnProperty.call(branches,a[1])){
   const two=a[1]==='=',out=two?[k,a[0]]:[k],op=a[two?2:1]
   check(Object.prototype.hasOwnProperty.call(branches,op)&&two===paired(op),'出力点の数または命令が不正')
   const arg=a.slice(two?3:2)
   const [first,second]=args(arg.slice(0,2),branches[op])
   const result=conic(op,first,second,arg.slice(2))
   check(new Set(out).size===out.length&&out.every(n=>!objects.has(n)&&!parameters.has(n)&&!lets.has(n)),'出力名の重複')
   out.forEach((n,j)=>put(n,result[j]))
   if(['intersection','intersections','unique_intersection'].includes(op)){
    remember(arg[0],out);remember(arg[1],out)
    if(arg.slice(0,2).some(n=>unitCircles.has(n)))out.forEach(n=>unitPoints.add(n))
   }
   if(['contacts','contact','unique_contact'].includes(op)){
    remember(arg[0],out)
    out.forEach((n,j)=>{
     const key=contactKey(first,arg[0],arg[1],arg[2+j]||'unique_contact')
     if(!contactNames.has(key))contactNames.set(key,n)
     if(unitCircles.has(arg[0]))unitPoints.add(n)
    })
   }
   if(op==='contacts'||op==='contact')for(const w of result)aux.push({u:second,w})
  }else if(a[0]==='on'&&a.length===2){
   const [w]=args(a.slice(1),'o'),u=moves.get(k)
   remember(a[1],[k])
   if(unitCircles.has(a[1]))unitPoints.add(k)
   if(baseCircle(w))constrained.add(k)
   if(w.o){
    // A later unit row has known preview coordinates, but its names must
    // still be unavailable to constructions until their declaration.
    const position=n=>unitPositions?.get(n)||(freeUnit(n)&&objects.get(n))
    const dir=u&&len(sub(u,w.o))>eps?norm(sub(u,w.o)):
     (constrained.has(k)&&orderedDirection(k,sequence,position))||[Math.cos(i*2.17),Math.sin(i*2.17)]
    put(k,add(w.o,mul(dir,w.r)),{w})
   }else{
    // Stagger repeated free points on a line when pasting code without a saved layout.
    const slot=lineSlots.get(a[1])||0
    lineSlots.set(a[1],slot+1)
    const offset=(slot%2?1:-1)*Math.ceil(slot/2)*36
    put(k,u?foot(u,w):add(foot([40,30],w),mul(w.d,offset)),{w})
   }
  }else if(declaration&&k==='unit'&&a.length&&
           (a.length>1||(!a[0].startsWith('(')&&!objects.get(a[0])?.o))){
   check(!base.length||unitRow,'基準の点を複数行に分けて定義する場合は、各行に unit を使う')
   if(!unitRow){
    unitRow=i
    unitPositions=unitLayout(rows,sequence)
   }
   unitRows.add(i)
   for(const n of a){
    put(n,unitPositions.get(n),{unitFree:true})
    base.push(n);unitPoints.add(n)
   }
   if(base.length>=3)remember('unit-circle',base)
  }else if(declaration&&(k==='triangle'||k==='cyclic')){
   check(!base.length&&a.length===(k==='triangle'?3:4),'頂点数または初期図形が不正')
   base=a
   a.forEach(n=>unitPoints.add(n))
   remember('unit-circle',base)
   const seq=orderedVertices(a,sequence)
   seq.forEach((n,h)=>put(n,[unitRadius*Math.cos(angles[h]),-unitRadius*Math.sin(angles[h])],{h}))
   for(let j=0;j<base.length;j++){
    const pair=[base[j],base[(j+1)%base.length]]
    edges.set(pair.join(''),pair);remember(through(pair),pair)
   }
  }else if(declaration&&k==='order'){
   check(a.length>=3&&new Set(a).size===a.length&&a.every(freeUnit),'円周順が不正')
   a.forEach(depends);order=a;orderRows.push(a)
   if(sequence===null)check(previewOrder(orderRows)!==null,'指定された反時計回りの円周順が矛盾している')
   const theta=a.map(n=>Math.atan2(-objects.get(n)[1],objects.get(n)[0]))
   const sweep=theta.slice(1).reduce((sum,t,j)=>sum+((t-theta[j]+tau)%tau),0)
   if(sweep>=tau-eps||theta.some((t,j)=>theta.some((u,k)=>j!==k&&Math.abs(t-u)<eps)))orderWarning=i+' 行目　数値例の円周順が指定と異なる。点を移動して調整'
  }else if(declaration&&k==='unit'){
   check(!unit&&a.length===1,'座標指定が不正')
   check(baseCircle(ref(a[0],'c')),'基準円上で相異なると確認できる三点を指定する')
   unit=a[0];unitLine=i
  }else if(declaration&&variableOps.includes(k)){
   check(a.length,'変数名を指定')
   for(const n of a){
    if(k==='unitvar'){
     const degrees=angleValues.get(n)??(113+137*parameters.size)%360
     parameter(n,k,degrees)
     const t=(degrees%360)*Math.PI/180
     values.set(n,[Math.cos(t),Math.sin(t)])
    }else{
     const j=parameters.size
     const [re,im]=variableValues.get(n)??[.4-.35*j,.6+.12*j]
     const value=[re,k==='realvar'?0:im]
     parameter(n,k,value)
     values.set(n,value)
    }
   }
  }else if(declaration&&k==='angle'){
   check(a.length===1,'角名を指定')
   parameter(a[0],k,angleValues.get(a[0])??45)
  }else if(declaration&&k==='point'){
   check(a.length===1,'点名を1件指定')
   put(a[0],moves.get(a[0])||[90*Math.cos(i*2),100*Math.sin(i*2)],{plane:true})
  }else if(a[0]==='='){
   const params=['foot','reflect','parallel','perp'].includes(a[1])&&a.length===5?
    [ref(a[2],'p'),calc('line',ref(a[3],'p'),ref(a[4],'p'))]:args(a.slice(2),grammar[a[1]])
   if(similarRatios.includes(a[1])){
    // A side ratio alone does not establish similarity. Only display the engine's measure.
    parameter(k,a[1],null,params)
    parameters.get(k).ids=a.slice(2)
    continue
   }
   if(['distance','distance_ratio'].includes(a[1])){
    const d=len(sub(params[0],params[1])),e=params.length===2?1:len(sub(params[2],params[3]))
    numeric(e>eps,'距離の比の分母が零')
    parameter(k,a[1],d/e,params)
    continue
   }
   if(a[1]==='arc_midpoint'){
    const ids=a.slice(2)
    check(new Set(ids).size===3,'同じ頂点名が重複している')
    for(const n of ids)check(freeUnit(n),n+' は基準円上の自由点ではない')
   }
   if(['inc','incenter','excenter',...angleBisectors].includes(a[1])){
    const [u,v,w]=params
    const d=sub(v,u),e=sub(w,u)
    numeric(Math.min(len(d),len(e),len(sub(w,v)))>eps,'三角形の頂点が重複')
    numeric(Math.abs(dot(turn(d),e))>eps*Math.max(len(d),len(e)),'三点が共線、または数値精度の限界')
    triangles.set(k,{op:a[1],ids:a.slice(2),onUnit:onUnit(a.slice(2))})
   }
   const result=calc(a[1],...params)
   put(k,result)
   const op=a[1]
   if(costlyCenters.includes(op))centers.set(k,{op,ids:a.slice(2),onUnit:onUnit(a.slice(2))})
   if(op==='circle'){
    identifyCircle(result,a.slice(2))
    supports.set(k,circleKeys.get(result))
    if(onUnit(a.slice(2)))unitCircles.add(k)
   }
   if((op==='arc_midpoint'&&onUnit(a.slice(2)))||
      (op==='second'&&a.slice(2,4).some(n=>unitCircles.has(n))))unitPoints.add(k)
   if(op==='centered'){
    centerOf.set(k,a[2])
    if(origins.has(a[2])&&unitPoints.has(a[3])){
     supports.set(k,'unit-circle');unitCircles.add(k)
    }
   }
   if(op==='center'||op==='circumcenter'){
    const key=op==='center'?(supports.get(a[2])||a[2]):
     onUnit(a.slice(2))?'unit-circle':'through:'+a.slice(2).sort().join(',')
    centerOf.set(key,k)
    if(key==='unit-circle')origins.add(k)
   }
   if(op==='point_reflect'){
    const [,,point,center]=a
    if(origins.has(center)&&unitPoints.has(point))unitPoints.add(k)
    for(const [circle,origin] of centerOf){
     if(origin===center&&membersOf(circle)?.has(point))remember(circle,[k])
    }
   }
   if(op==='line')supports.set(k,through(a.slice(2)))
   if(['circle','line','diameter'].includes(op))remember(k,a.slice(2))
   if(['parallel','perp'].includes(op))remember(k,[a[2]])
   if(['centered','tangent'].includes(op))remember(k,[a[3]])
   if(['meet','second'].includes(op)){remember(a[2],[k]);remember(a[3],[k])}
   if(op==='foot')remember(a.length===4?a[3]:through(a.slice(3)),[k])
   if(['midpoint','divide','external_divide'].includes(op))remember(through(a.slice(2,4)),[k])
   if(op==='tangent')remember(a[2],[a[3]])
   if(op==='radical_axis'){
    // A point has zero power at itself. For a pair of circles every
    // established common point belongs to their radical axis.
    const rim=id=>Array.isArray(objects.get(id))?new Set([id]):membersOf(id)
    const u=rim(a[2]),v=rim(a[3])
    if(u&&v)remember(k,[...u].filter(p=>v.has(p)))
   }
   if(a[1]==='foot')feet.push({u:params[0],w:result,l:params[1]})
   if(['foot','reflect'].includes(a[1]))aux.push({u:params[0],w:result})
  }else if(k==='prove'){
   rowsGoal=i;strict=a[0]==='strict';if(strict)a.shift()
   kind=internal29(a.shift())
   check(!strict||[...similarGoals,'equilateral','rectangle','rect'].includes(kind),'strict の対象が不正')
   if(kind==='equal'&&parameters.has(a[0])){
    const [lhs,rhs]=a,m=parameters.get(lhs)
    check(a.length===2&&m.op!=='angle'&&!variableOps.includes(m.op),'長さまたは比を2件指定')
    depends(lhs)
    if(parameters.get(rhs)?.op===m.op||isRatio(m.op)&&isRatio(parameters.get(rhs)?.op))depends(rhs)
    else check(isRatio(m.op)&&/^(?:\+?\d+|-0+)(?:\/\d+)?$/.test(rhs)&&Number(rhs.split('/')[1]||1)>0,'同種の測定値または非負の比を指定')
    goal=[]
   }else if(kind==='equal_area'){
    check(a.length===6||a.length===8,'三角形は6点、四角形は8点を周の順に指定')
    goal=args(a,'p'.repeat(a.length))
   }else goal=args(a,targets[kind])
  }else if(['draw','hide'].includes(k)&&a.length){
   if(['segment','ray'].includes(a[0])){
    const [u,w]=args(a.slice(1),'pp'),id=a.join(' ')
    if(a[0]==='ray')norm(sub(w,u))
    if(k==='draw'){
     record(id);extra.set(id,{u,w,ray:a[0]==='ray',ref:a.slice(1).join('')})
     hiddenLines.delete(id)
    }else{
     extra.delete(id);hiddenLines.set(id,i)
    }
    continue
   }
   for(const rawName of a){
    const q=ref(rawName,'any'),n=viewId(rawName)
    if(k==='draw'){
     if(!objects.has(n)){record(n);extra.set(n,q.d?{u:q.a,w:q.end}:q)}
     hidden.delete(n);hiddenLines.delete(n)
    }else{
     hidden.add(n);hiddenLines.set(n,i);extra.delete(n)
    }
   }
  }else throw Error('未対応の命令 '+k)
  }catch(e){
   if(!target)throw e
   warningKind=e instanceof PreviewError?'numeric':'syntax'
   warning=i+' 行目　'+(warningKind==='numeric'?'数値例で作図できない　':'')+e.message
  }
  // Record references for deletion on every line, but only draw the selected goal.
  if(target){
   // The dashed reference in a cyclic goal is the circle through its first
   // three points. Respect a hidden circle even when the aliases differ.
   const cyclicGuide=kind==='cyclic'&&goal?circleId('',a.slice(0,3),true):''
   goals.push({line:i,command:k,raw,kind,goal,cyclicGuide,strict,expression,anglePair,warning,warningKind,aux:aux.splice(start)})
   warning=warningKind=''
  }
 }
 }catch(e){
  warningKind=e instanceof PreviewError?'numeric':'syntax'
  warning=i+' 行目　'+(warningKind==='numeric'?'数値例で作図できない　':'')+e.message
 }
 // A degenerate numerical preview may stop before the symbolic goals.
 // Keep their original line numbers available for the solver's response.
 if(warning){
  for(let j=i;j<clean.length;j++){
   const raw=clean[j]
   if(proofLine(raw))goals.push({line:j+1,command:rows[j][0],raw,aux:[]})
  }
 }
 const current=goals.find(g=>g.line===focus)||goals[0]
 if(current){
  rowsGoal=current.line
  ;({kind,goal,strict,expression,anglePair}=current)
  if(!warning)({warning,warningKind}=current)
  for(const q of current.aux)aux.push(q)
 }
 function figure(id){
  const name=extra.get(id)?.ref||id
  if(!name)return null
  try{
   const members=new Set(),q=ref(name,'any',members)
   return {name,q,kind:type(q),members:[...members]}
  }catch{return null}
 }
 return {freeUnit,unitPoints,centers,figure,viewId,knownContact,goals,assumptions,warningKind,rowsGoal,lets,expression,anglePair,assumption,triangles,parameters,feet,lines,namesByRow,references,auxIds,edges,orderWarning,aux,objects,handles,unitLine,extra,hidden,hiddenLines,base,unitRow,unitRows,order,unit,goal,kind,strict,warning,cyclicGuide:current?.cyclicGuide}
}
const snippets=['triangle A B C','unit A B','var z','realvar t','unitvar u','cyclic A B C D','order A B C D','unit (ABC)','point P','D = point (A+B)/2','P on (ABC)','P on l',
 'draw AB BC','hide AB','draw segment A B','draw ray A B','hide segment A B','hide ray A B']
for(const [op,sig] of Object.entries(grammar)){
 const out=op==='distance'?'d':op==='distance_ratio'?'q':similarRatios.includes(op)?'r':['line','perp','parallel','tangent','radical_axis','perp_bisector','internal_bisector','external_bisector'].includes(op)?'l':['circle','centered','diameter','compass'].includes(op)?'w':'X'
 const params={pppppp:'A B C X Y Z',pppp:'A B C D',ppfn:'P A -2/3 alpha',pl:'P AB',ll:'l m',cp:'w P',rr:'w v',ocp:'l w P',ppn:'P A 60',ppii:'A B 2 3',ppf:'P A -2/3',pc:'P w',c:'w',pp:'A B',ppp:'A B C'}
 snippets.push(out+' = '+op+' '+params[sig])
}
snippets.push('Y = second w v P')
for(const [op,sig] of Object.entries(targets)){
 if(op==='tangent')continue
 const a={pppppppp:'X A X C X B X D',pppppp:'A B C X Y Z',pp:'P Q',ppp:'A B C',pppp:'A B C D',pl:'P l',pc:'P w',ll:'l m',lll:'l m n'}[sig]
 snippets.push('prove '+op+' '+a)
 if([...similarGoals,'rectangle','equilateral'].includes(op))snippets.push('prove strict '+op+' '+a)
}

for(const [op,sig] of Object.entries(branches)){
 const pairs=sig==='oc'?['l w','w v']:[{cp:'w P',cl:'w l',cc:'w v'}[sig]]
 for(const pair of pairs)for(const choice of choicesFor(op,pair==='l w')){
  const output=paired(op)?'X Y':['polar','common_tangent','tangent_from'].includes(op)?'t':'X'
  snippets.push((output+' = '+op+' '+pair+' '+choice).trim())
 }
}
snippets.push('prove equal_area A B C D W X Y Z','prove tangent l w','prove tangent w v')

snippets.push('angle alpha','X = rotate P A -alpha','prove equal d e','prove equal q 2/3')
snippets.push('prove conj(A) = 1/A','calculate conj(A)','calculate abs2(A-B)','calculate re((A-B)/(C-B))')
snippets.push('assume P = Q','let u = M - B','let v = C - B','prove u*conj(v) - conj(u)*v = 0',
 'prove real(u/v)','prove u != 0','prove abs2(P-Q) > 0','prove re(u) = im(v)')

snippets.push('calculate area_signed(ABC)','calculate area(ABC)','calculate conj(i)')
snippets.push('prove angle(ABC) = angle(CBA)','prove dangle(BAC) = dangle(BDC) mod 180','prove arg((C-B)/(A-B)) = arg((B-C)/(B-A))','prove area(AMC) = area(BMC)')
