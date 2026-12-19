'use strict'
const goalNames={tangent:'接する',equal:'一致',equal_length:'等長',parallel:'平行',perpendicular:'垂直',concurrent:'共点',cyclic:'共円',on_line:'直線上',on_circle:'円周上',collinear:'共線',equilateral:'正三角形',rectangle:'長方形',rect:'長方形',direct_similar:'同じ向きの相似',opposite_similar:'反対向きの相似',similar:'相似（向き不問）',equal_area:'面積の一致',equal_product:'距離の積の一致'}
const toolNames={measure_angle:'角度',similarity_ratio:'相似比',strict_similarity_ratio:'相似比（面積 0 を除く）',distance:'距離',distance_ratio:'距離の比',similarity:'相似変換',angle:'角度の変数',
 intersection:'交点の一方',intersections:'二交点',unique_intersection:'接する場合の交点',chord_midpoint:'共通弦の中点',
 contacts:'二接点',contact:'接点',unique_contact:'円周上の点での接点',tangent_from:'外点からの接線',
 polar:'極線',pole:'極',common_tangent:'共通接線',
 select:'選択・移動',point:'自由点',pointExpr:'数式で点を指定',objectList:'図形一覧',on:'直線上・円周上の点',origin:'原点',midpoint:'中点',line:'直線',segment:'線分',polygon:'多角形',ray:'半直線',
 meet:'直線の交点',second:'第2交点',perp:'垂線',parallel:'平行線',perp_bisector:'垂直二等分線',
 circle:'3点を通る円',centered:'中心と円周上の点で決まる円',diameter:'直径の両端で決まる円',center:'円の中心',compass:'コンパス',
 triangle:'三角形を置く',tangent:'円周上の点での接線',radical_axis:'根軸',internal_bisector:'内角の二等分線',external_bisector:'外角の二等分線',
 circumcenter:'外心',inc:'内心',excenter:'傍心',orthocenter:'垂心',centroid:'重心',arc_midpoint:'弧の中点',
 foot:'垂線の足',reflect:'線対称移動',point_reflect:'点対称移動',translate:'平行移動',rotate:'回転',dilate:'拡大・縮小',invert:'反転',
 divide:'内分点',external_divide:'外分点',unit:'単位円',hide:'非表示',delete:'削除',prove:'証明目標'
}
const groups=[
 ['select','hide','delete','objectList'],['on','point','pointExpr','midpoint','divide','external_divide','arc_midpoint','origin'],
 ['meet','second'],
 ['line','segment','polygon','ray','perp','parallel','foot','perp_bisector','internal_bisector','external_bisector'],
 ['inc','circumcenter','orthocenter','excenter','centroid'],
 ['circle','centered','diameter','compass','center'],
 ['tangent','tangent_from','contact','common_tangent','radical_axis','polar','pole'],
 ['reflect','point_reflect','translate','invert','rotate','dilate','angle','similarity'],
 ['distance','measure_angle',...similarRatios]
]
const categories=['選択','点','交点','直線','三角形','円','接線','変換','測定']
const categoriesEn=['Select','Point','Intersect','Line','Triangle','Circle','Tangent','Transform','Measure']
const menu=$('menu')
function costTip(op){
 if(angleBisectors.includes(op))return isEnglish()?
  'The calculation may involve square roots unless all three points are known to lie on the unit circle.':
  '3点すべてが単位円上にあると確認できない場合、角の二等分線の計算に平方根が必要になることがあります。'
 return isEnglish()?'Coordinates of triangle centers can be costly to compute. If you can choose the vertices freely, try unit A B C. You can also enter a known formula directly, as in M = point (A+B)/2.':
 '三角形の中心の座標は、計算に時間がかかることがあります。頂点を自由に置けるなら、unit A B C で単位円上に置くと式が簡単になります。座標が分かる点は、M = point (A+B)/2 のように直接指定できます。'
}
const weightSvg='<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7 7a4 4 0 1 1 6 0h3l3 11H1L4 7zm3-4a2 2 0 1 0 0 4 2 2 0 1 0 0-4"/></svg>'
function weight(op){
 const icon=el('span',null,'weight')
 icon.innerHTML=weightSvg
 icon.title=costTip(op)
 return icon
}
function askForPoints(ids){
 if($('askNames').value!=='yes')return ids
 const en=isEnglish()
 let label=en?(ids.length===1?'Point name':'Point names'):'点名',value=ids.join(' ')
 for(;;){
  const answer=prompt(label,value)
  if(answer===null)return null
  value=answer.trim()
  const names=value.split(/\s+/)
  if(names.length===ids.length&&new Set(names).size===ids.length&&names.every(n=>expressionName.test(n)&&!model.objects.has(n)&&!model.parameters.has(n)&&!model.lets.has(n)))return names
  label=ids.length===1?(en?'Enter an unused point name.':'未使用の点名を入力してください。'):
   (en?'Enter '+ids.length+' different unused names, separated by spaces.':'未使用の点名を '+ids.length+' 個、空白で区切って入力してください。')
 }
}
let focusIndex=-1
function hideMenu(){
 if(argumentPick){argumentPick=null;clearArgumentPreview()}
 if(menu.dataset.help==='yes'){
  delete menu.dataset.help
  menu.removeAttribute('role');menu.removeAttribute('aria-labelledby')
  $('help').setAttribute('aria-expanded','false')
 }
 menu.dataset.auto='no';menu.hidden=true;focusIndex=-1
}
function showMenu(anchor,items){
 menu.style.maxHeight='';menu.textContent='';focusIndex=-1
 const onlyUnit=model?.unitPoints.size>=3&&[...model.objects].every(([n,q])=>!Array.isArray(q)||model.unitPoints.has(n))
 for(const [label,fn,shortcut='',actionKey] of items){
  const item=button(label,()=>{
   const help=menu.dataset.help==='yes'
   hideMenu()
   if(help)$('help').focus({preventScroll:true})
   fn()
  })
  if(typeof actionKey==='string')item.dataset.action=actionKey
  if(!onlyUnit&&(costlyCenters.includes(actionKey)||angleBisectors.includes(actionKey))){
   item.prepend(weight(actionKey));item.title=costTip(actionKey)
  }
  if(shortcut)item.append(el('small',shortcut))
  menu.append(item)
 }
 if(!items.length)menu.append(el('span','候補なし'))
 menu.hidden=false
 const rect=anchor.getBoundingClientRect?anchor.getBoundingClientRect():anchor
 menu.style.left='0';menu.style.top='0'
 menu.style.left=Math.max(2,Math.min(innerWidth-menu.offsetWidth-5,rect.left))+'px'
 menu.style.top=Math.max(2,Math.min(innerHeight-menu.offsetHeight-5,rect.bottom+2))+'px'
}
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!(menu.dataset.help==='yes'&&$('help').contains(e.target)))hideMenu()})
let areaCount=6
const compareOps=[...similarGoals,...similarRatios,'equal_area','equal_product']
function formatComparison(op,ids){
 const half=ids.length/2,a=ids.slice(0,half),b=ids.slice(half)
 const name=f=>f.join(f.some(k=>k.length>1)?' ':'')
 const factor=f=>'|'+name(f.slice(0,2))+'| × |'+name(f.slice(2))+'|'
 if(op==='equal_product')return factor(a)+' = '+factor(b)
 if(op==='equal_area')return '['+name(a)+'] = ['+name(b)+']'
 return '△'+name(a)+' → △'+name(b)
}
function pickComparison(op){
 const board=$('comparison')
 board.hidden=!compareOps.includes(op)
 if(board.hidden)return ''
 const count=signature().length,j=picks.length,half=count/2
 const ratio=similarRatios.includes(op),similar=ratio||similarGoals.includes(op)
 const ids=Array.from({length:count},(_,i)=>picks[i]||'·')
 const en=isEnglish()
 const strict=en?' (nonzero area)':'（面積 0 を除く）'
 const title=ratio?toolNames[op]+(en?' · image ÷ original':'　像 ÷ 元'):goalNames[op]+(tool.includes('strict')?strict:'')
 const row=el('div',null,'pickHead')
 const back=button('戻す',()=>{picks.pop();select(picks[picks.length-1]||'')},'直前の点を取り消す')
 back.disabled=!j;back.id='unpick'
 row.append(el('strong',title),back,button('×',()=>activate('select'),'選択を中止'))
 board.textContent=''
 board.append(row,el('div',formatComparison(op,ids),'mapping'))
 if(similar)board.append(el('div',correspondence(ids),'mapping'))
 const side=j<half?'左辺':'右辺'
 const step=similar?(j<3?'元の第'+(j+1)+'頂点':picks[j-3]+' に対応する像の頂点'):
  op==='equal_area'?side+'の第'+(j%half+1)+'頂点（周の順）':
  side+'の第'+(j%half<2?1:2)+'因子の'+(j%2?'終点':'始点')
 const sideName=j<half?'Left':'Right'
 const instruction=similar?(j<3?'Original vertex '+(j+1):'Image of '+picks[j-3]):
  op==='equal_area'?sideName+' · vertex '+(j%half+1)+' in boundary order':
  sideName+' · factor '+(j%half<2?1:2)+' · '+(j%2?'end':'start')
 const prompt=(j+1)+' / '+count+'　'+(en?instruction:step)
 const names=el('div',null,'pickNames')
 for(const [id,q] of model.objects)if(type(q)==='p'){
  const item=button(id,()=>create(id,q))
  item.dataset.pick=id;names.append(item)
 }
 board.append(el('div',prompt,'prompt'),names)
 return prompt
}
function compareMeasurements(destination){
 const v=prompt(english?'Separate the two distances or ratios with a space (e.g. d e). You can also compare a ratio with a nonnegative rational number (e.g. r 2/3).':'距離どうし、比どうし、または比と非負の有理数を空白で区切って入力してください（例：d e、r 2/3）。','d e')?.trim()
 if(!v)return
 if(!/^[A-Za-z]\w*\s+(?:[A-Za-z]\w*|\d+(?:\/[1-9]\d*)?)$/.test(v))return notice(english?'Check both values':'比較する2つの値を確認')
 if(insert('prove equal '+v,'','prove',destination))activate('select')
}
function goalMenu(){openReference(true)}
// Only explicit canvas clicks participate in preselection. Code navigation,
// previous results and numerical coincidences must not become operands.
let chosen=[],crossing=null
const isEnglish=()=>typeof english!=='undefined'&&english
const toolPrompt=(label,value)=>prompt(isEnglish()?translate(label):label,value)
function pickKind(id){
 const q=model.objects.get(id)
 return q?type(q):model.figure(id)?.kind
}
function canvasPick(id){
 if(!id)chosen=[]
 else if(chosen.includes(id))chosen=chosen.filter(n=>n!==id)
 else{
  // Allow a point and its supporting line in either order, or a triangle.
  if(chosen.length>=2&&(chosen.length===3||![...chosen,id].every(n=>pickKind(n)==='p')))chosen=[]
  chosen.push(id)
 }
 select(chosen[chosen.length-1]||'','canvas')
}
function selectionActions(ids){
 const kinds=ids.map(pickKind).sort().join('')
 if(kinds==='pp')return ['line','midpoint']
 if(kinds==='ppp')return ['circumcenter','circle']
 if(kinds==='lp')return ['foot','perp']
 if(kinds==='cp')return ['contact','radical_axis']
 if(kinds==='cc')return ['cross','radical_axis']
 return /^[cl]{1,2}$/.test(kinds)?['cross']:[]
}
// Branch labels, marks and generated commands share the same ordered points.
// Keep the analytic signs in conic(). In SVG coordinates +y points down.
const branchTools=['intersection','intersections','contact','contacts','tangent_from','common_tangent']
function cancelSelection(){
 const cancel=button('×',()=>activate('select'),isEnglish()?'Cancel (Esc)':'取消（Esc）')
 cancel.ariaLabel=isEnglish()?'Cancel':'取消'
 return cancel
}
// Keep point positions stable while the user taps several vertices in a row.
// On a short canvas the selection bar fits next to Objects, outside the SVG.
const stepTools=['cross','midpoint','second','radical_axis',...branchTools]
function positionSelection(){
 if(!svg.parentElement)return
 const box=$('pickSteps'),hint=$('hint')
 const picking=tool==='select'?chosen.length:!crossing&&stepTools.includes(tool)
 const dock=picking&&hint.parentElement.clientHeight&&
  (svg.clientHeight<440||svg.clientWidth<440)
 const anchor=dock?hint:svg
 if(box.parentElement!==anchor.parentElement)anchor.before(box)
 if(isEnglish()&&tool==='select'&&chosen.length){
  const short={circle:'Circle',foot:'Foot',perp:'Perpendicular'}
  for(const action of box.querySelectorAll('[data-create]')){
   const op=action.dataset.create
   if(!short[op])continue
   action.textContent=dock?short[op]:toolNames[op]
   describeTool(action,toolNames[op])
  }
 }
}
function showSteps(message,action){
 const box=$('pickSteps'),en=isEnglish()
 svg.style.translate=''
 svg.classList.toggle('pickCurve',tool==='cross'&&!crossing)
 svg.classList.toggle('pickPoint',tool==='midpoint'||tool==='polygon'||anglePicking())
 box.classList.toggle('angleSteps',anglePicking())
 box.classList.toggle('directions28',!!crossing)
 if(tool!=='select'||!chosen.length)positionSelection()
 if(anglePicking())return showAngleSteps(box,message)
 const before=tool==='select'&&chosen.length>0
 box.hidden=!before&&!stepTools.includes(tool)
 if(box.hidden)return
 box.textContent=''
 const ids=before?chosen:picks
 const mid=tool==='midpoint'
 const label=mid?(en?'Midpoint':'中点'):(en?'Intersect':'交点')
 const summary=ids.join(' · ')
 if(before){
  // A canvas selection uses pickSteps in place of the editor hint.
  const names=el('strong')
  ids.forEach((id,i)=>{
   const tri=model.triangles.get(id)
   names.append((i?' · ':'')+id)
   if(heavyBisector(tri))names.append(weight(tri.op))
  })
  box.append(names)
  for(const op of selectionActions(ids)){
   const action=button(op==='cross'?label:toolNames[op],()=>activate(op))
   action.dataset.create=op
   box.append(action)
  }
 }else if(crossing){
  branchButtons(box,en)
 }else{
  const next=mid?(en?'Select a point':'点を選択'):(en?'Select a line or circle':'直線または円を選択')
  const custom=tool!=='cross'&&!mid
  const step=tool==='second'&&ids.length===2?(en?'Select the known intersection':'既知の交点を選択'):custom?action:next
  box.append(el('strong',(custom?toolNames[tool]:label)+'　'+summary),
   el('span',message||((ids.length+1)+'/'+(custom?signature().length:2)+'　'+step)))
 }
 if(tool==='radical_axis'&&signature()[ids.length]==='r'){
  const choose=button(en?'Circle through 3 points':'3点で円を指定',()=>{axisTriple=true;hint()})
  choose.dataset.axisCircle=''
  box.append(choose)
 }
 if(before){
  const name=ids[ids.length-1]
  const title=en?'Edit '+name:name+' を編集'
  const edit=button('',()=>styleMenu(edit),title)
  edit.setAttribute('aria-label',title)
  edit.innerHTML=icon('edit')
  edit.className='editSelection'
  box.append(edit)
  positionSelection()
 }else box.append(cancelSelection())
 if(crossing)placeCandidates()
}
// Keep the controls still. On short screens make room for the touch
// targets without changing the saved pan or zoom.
function placeCandidates(){
 if(!svg.querySelectorAll)return
 svg.style.translate=''
 const marks=Array.from(svg.querySelectorAll('[data-cross]'),m=>m.getBoundingClientRect())
 const covered=$('pickSteps').getBoundingClientRect().bottom+5-Math.min(...marks.map(r=>r.top))
 const free=svg.getBoundingClientRect().bottom-5-Math.max(...marks.map(r=>r.bottom))
 const shift=Math.max(0,Math.min(covered,free))
 if(shift)svg.style.translate='0 '+shift+'px'
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
 positionSelection()
 if(crossing){draw(model);placeCandidates()}
 else if(anglePicking()||model?.anglePair||model&&typeof lessonDiagram==='function'&&lessonDiagram())draw(model)
}).observe(svg)
function resetPicks(){
 chosen=[];crossing=null;angleMode='180';axisTriple=false
}
// The same numerical preview is used for a direct hit and for the two-object
// chooser. A unique_* instruction still has to pass the solver's checks.
function previewPair(a,b,contact=false){
 const sides=choicesFor('intersection',a.kind==='l')
 try{return conic(contact?'contacts':'intersections',a.q,b.q,sides)}
 catch{return conic(contact?'unique_contact':'unique_intersection',a.q,b.q,[])}
}
function directCross(e){
 if(!document.elementsFromPoint)return false
 // Use the actual rendered hit strokes. Unnamed guides, hidden curves and
 // extensions beyond a visible segment cannot create a point.
 const hits=document.elementsFromPoint(e.clientX,e.clientY).reverse().filter(node=>node.ownerSVGElement===svg&&node.dataset.id)
 const paths=hits.filter(node=>node.getAttribute('stroke')==='transparent')
 if(paths.length!==2||paths.some(p=>!p.isPointInStroke))return false
 let [a,b]=paths.map(path=>model.figure(path.dataset.id))
 if(!a||!b||a.kind==='p'||b.kind==='p'||a.name===b.name)return false
 if(a.kind==='c'&&b.kind==='l')[a,b]=[b,a]
 let points
 try{points=b.kind==='l'?[meet(a.q,b.q)]:previewPair(a,b)}
 catch{return false}
 // Overlapping invisible hit areas alone are not a crossing. Keep the
 // ordinary first pick when the pointer is on only one visible stroke.
 const painted=hits.filter(node=>node.getAttribute('stroke')!=='transparent')
 const onBoth=paths.every(path=>painted.some(p=>p.dataset.id===path.dataset.id))
 const radius=e.pointerType==='touch'?6:4
 const matches=points.map((p,i)=>{
  const {x,y}=project(p)
  if(Math.hypot(e.clientX-x,e.clientY-y)>radius)return -1
  const local=svg.createSVGPoint()
  local.x=p[0];local.y=p[1]
  return paths.every(path=>path.isPointInStroke(local))?i:-1
 }).filter(i=>i!==-1)
 if(matches.length!==1)return false
 const point=project(points[matches[0]])
 if(!onBoth&&Math.hypot(e.clientX-point.x,e.clientY-point.y)>1)return false
 picks=[a.name]
 chooseCross(b.name,matches[0])
 return true
}
function chooseCross(id,directIndex){
 if(crossing)return
 const target=model.figure(id)
 if(!target||target.kind==='p')return hint(isEnglish()?'Select a line or circle':'直線または円を選択')
 if(picks.includes(id))return hint(isEnglish()?'Choose another object':'別の図形を選択')
 if(!picks.length){picks=[id];select(id);return}
 let a=model.figure(picks[0]),b=target
 if(a.kind==='c'&&b.kind==='l')[a,b]=[b,a]
 if(b.kind==='l'){
  try{meet(a.q,b.q)}catch{return hint(isEnglish()?'No single intersection. Choose another line.':'交点が一つに定まらない。別の直線を選択')}
  const common=a.members.find(n=>b.members.includes(n))
  if(common){activate('select');select(common);return}
  return commitPick(fresh('p')+' = meet '+a.name+' '+b.name)
 }
 openBranches(a,b,'external',directIndex)
}
function lineAxis(a,points){
 // A line named by two points is reversible only if the opposite spelling
 // resolves to the same two points in reverse order.
 if(!model.objects.has(a.name)){
  for(const [n,q] of model.objects){
   if(q!==a.q.a||!a.name.startsWith(n))continue
   const end=a.name.slice(n.length),last=model.objects.get(end)
   if(!Array.isArray(last))continue
   const other=model.figure(end+n)
   const reverse=other?.kind==='l'&&other.q.a===last&&dot(other.q.d,a.q.d)<0?
    {...other,members:[...new Set([...a.members,...other.members])]}:null
   return {from:q,to:last,label:n+' → '+end,reverse}
  }
 }else{
  const row=code.value.split('\n')[model.lines.get(a.name)-1]
  const endpoints=row?.split('#')[0].trim().match(/^\S+\s*=\s*line\s+(\S+)\s+(\S+)$/)
  if(endpoints){
   const [,start,end]=endpoints
   return {from:a.q.a,to:model.objects.get(end),label:start+' → '+end}
  }
 }
 // Constructed lines have their own direction, even without named endpoints.
 const middle=mid(points[0],points[points.length-1])
 const offset=mul(a.q.d,Math.max(55/zoom,len(sub(middle,points[0]))*1.3))
 return {from:sub(middle,offset),to:add(middle,offset),label:a.name}
}
function openBranches(a,b,family='external',directIndex){
 const contact=b?.kind==='p',common=tool==='common_tangent'
 let sides=choicesFor('intersection',a?.kind==='l'),points
 try{
  if(common){
   const touch=side=>conic(tool,a.q,b.q,[family,side])[0].a
   try{points=sides.map(touch)}catch{points=[touch('unique')]}
  }else points=previewPair(a,b,contact)
 }catch{
  if(crossing)return notice(isEnglish()?'No tangent of this kind':'この種類の接線は引けない')
  picks=a?[a.name]:[]
  select('')
  return hint(contact?(isEnglish()?'No tangent passes through an interior point. Select a point on or outside the circle.':'円の内部の点からは接線を引けない。円周上または円の外部の点を選択'):
   (isEnglish()?'No solution for this configuration. Choose another object.':'この配置では作図できません。別の図形を選んでください。'))
 }
 const known=points.map(()=>null)
 if(tool==='cross'){
  // A tangent and its circle can also share an already defined point.
  // Positions only pick a branch after incidence has been established.
  for(const n of a.members){
   if(!b.members.includes(n))continue
   const p=model.objects.get(n)
   const distances=points.map(q=>len(sub(p,q)))
   known[distances.indexOf(Math.min(...distances))]=n
  }
 }
 const axis=a.kind==='l'?lineAxis(a,points):{
  from:a.q.o,to:contact?b.q:b.q.o,label:a.name+' → '+b.name,reverse:contact?null:b}
 if(points.length===1)sides=[common?'unique':tool==='tangent_from'?'tangent':contact?'unique_contact':'unique_intersection']
 if(tool==='contact')sides.forEach((side,i)=>{known[i]=model.knownContact(a,b.name,side)||null})
 const names=[]
 for(const n of known)names.push(n||fresh(outputType(tool),names))
 crossing={op:tool,pair:a.name+' '+b.name,a,b,axis,contact,common,family,points,sides,known,names}
 if(directIndex!==undefined)return finishCross(directIndex)
 picks=[a.name,b.name]
 select(b.name)
 $('pickSteps').querySelector('button[data-branch]')?.focus({preventScroll:true})
}
function commitPick(line){
 const [lhs,rhs]=line.split(' = ')
 if(rhs&&outputType(rhs.split(' ')[0])==='p'){
  const ids=askForPoints(lhs.split(' '))
  if(!ids)return activate('select')
  line=ids.join(' ')+' = '+rhs
 }
 if(insert(line))activate('select')
 else{crossing=null;picks=[];select('')}
}
function finishCross(i){
 if(!crossing)return
 const {op,pair,points,sides,known,names,common,family}=crossing
 if(known[i]){
  const n=known[i]
  activate('select')
  if(op==='contact'&&invisible.has(n)&&!model.hidden.has(n))hideObject(n)
  select(n)
  return
 }
 if(common)return commitPick(names[i]+' = common_tangent '+pair+' '+family+' '+sides[i])
 if(points.length===1)return commitPick(names[0]+' = '+sides[0]+' '+pair)
 if(i===-1||paired(op)){
  if(known.some(Boolean))return
  const order=i===1?[sides[1],sides[0]]:sides
  return commitPick(names.join(' ')+' = '+(op==='cross'?'intersections':op==='contact'?'contacts':op)+' '+pair+' '+order.join(' '))
 }
 const other=op==='cross'&&known[1-i]
 return commitPick(names[i]+' = '+(other?'second '+pair+' '+other:(op==='cross'?'intersection':op)+' '+pair+' '+sides[i]))
}
function branchButtons(box,en){
 const {op,a,b,axis,points,sides,names,known,contact,common,family}=crossing
 const linear=a.kind==='l',one=points.length===1
 const title=linear?(en?'Choose the first or second point along the arrow':'矢印の向きに沿って手前・奥'):
  contact?(en?'Left or right as viewed from the center toward '+b.name:'円の中心から '+b.name+' を見て左・右'):
  (en?'Left or right along the arrow':'矢印の向きに見て左・右')
 const heading=el('div',null,'directionHead')
 const single=outputType(op)==='l'?(en?'One tangent in this view':'この図では接線が1本'):
  (contact?(en?'One point of tangency':'接点は1つ'):(en?'One intersection':'交点は1つ'))
 heading.append(el('strong',axis.label),el('span',one?single:title))
 if(axis.reverse){
  const reverse=button(en?'Reverse':'反転',()=>linear?openBranches(axis.reverse,b):openBranches(b,a,family))
  reverse.dataset.reverse='';heading.append(reverse)
 }
 box.append(heading)
 if(common){
  for(const k of ['external','internal']){
   const name=en?k:k==='external'?'外共通':'内共通'
   const item=button(name,()=>openBranches(a,b,k))
   item.disabled=k===family
   box.append(item)
  }
 }
 const short={left:'左',right:'右',forward:'奥',backward:'手前'}
 const word=s=>en||!short[s]?s:short[s]
 const pair=paired(op)&&!one
 for(const [i,side] of sides.entries()){
  const other=known[1-i]
  let label=one?names[i]:names[i]+' · '+word(side),key=side
  if(pair){
   key=side+' '+sides[1-i]
   label=names[0]+' '+word(side)+' / '+names[1]+' '+word(sides[1-i])
  }else if(known[i]){
   key='known';label=names[i]+(en?' · known':' · 既知')
  }else if(other&&op==='cross'){
   key='second';label=names[i]+(en?' · other point':' · もう一方')
  }
  const item=button(label,()=>finishCross(i),one||key==='second'?key:'')
  item.dataset.branch=key
  function highlight(on){
   if(!crossing)return
   if(pair){
    // The first output name follows the first word in the selected order.
    crossing.swap=on&&i===1
    draw(model)
   }
   svg.querySelector('[data-cross="'+i+'"]')?.classList.toggle('over',on)
  }
  item.onmouseenter=item.onfocus=()=>highlight(true)
  item.onmouseleave=item.onblur=()=>highlight(false)
  box.append(item)
 }
 if((op==='cross'||op==='contact')&&!one&&known.every(n=>!n)){
  const both=button(en?'Both':'両方',()=>finishCross(-1))
  both.dataset.branch='both';box.append(both)
 }
}
function crossMarkers(){
 if(!crossing)return ''
 const {a,b,axis,contact,common,points,names,sides,swap}=crossing
 const [x1,y1]=axis.from,[x2,y2]=axis.to
 const kind=a.kind==='l'?'line':contact?'contact':'centers'
 const scale=1/(zoom*(svg.getScreenCTM?.()?.a||1))
 const color='#6430a1'
 const arrow=' x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" vector-effect="non-scaling-stroke"'
 let result='<g pointer-events="none" aria-hidden="true">'
 for(const p of points){
  if(contact)result+='<polyline points="'+[a.q.o,p,b.q].join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>'
  if(common){
   const tangent=line(p,turn(sub(p,a.q.o)))
   const extra=mul(tangent.d,38*scale)
   const start=points.length===1?sub(p,extra):p
   const end=points.length===1?add(p,extra):foot(b.q.o,tangent)
   result+='<line x1="'+start[0]+'" y1="'+start[1]+'" x2="'+end[0]+'" y2="'+end[1]+'" stroke="'+color+'" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>'
  }
 }
 result+='<line'+arrow+' stroke="white" stroke-width="5"/><line data-direction="'+kind+'"'+arrow+' stroke="'+color+'" stroke-width="2.5"/>'
 const at=add(axis.from,mul(sub(axis.to,axis.from),.65))
 const angle=Math.atan2(y2-y1,x2-x1)*180/Math.PI
 result+='<path transform="translate('+at.join(' ')+') rotate('+angle+') scale('+scale+')" d="M-8 -7 L8 0 L-8 7 Z" fill="'+color+'" stroke="white" stroke-width="1.2"/></g>'
 return result+points.map(([px,py],i)=>{
  const n=names[swap?1-i:i],side=sides[i]
  const sign=px*zoom+x>0?-1:1
  // Opposite sides of a nearly horizontal chord need different rows, even
  // when the drawing has been shrunk to the width of a phone.
  const stacked=points.length===2&&Math.abs(points[0][1]-points[1][1])<36*scale
  const top=points.length===2&&points[1][1]<points[0][1]?1:0
  const dy=stacked?(i===top?-17:27):5
  return '<g data-cross="'+i+'" data-name="'+esc(n)+'" data-side="'+side+'" transform="translate('+px+' '+py+') scale('+scale+')">'+
   '<circle r="12" fill="#1266cc" fill-opacity=".24" stroke="#124f9a" stroke-width="2"/>'+
   '<text x="'+sign*17+'" y="'+dy+'" text-anchor="'+(sign===1?'start':'end')+'" fill="#073c82" stroke="white" paint-order="stroke" stroke-width="4" font-weight="600" font-size="14">'+esc(n)+(points.length===2?' · '+side:'')+'</text></g>'
 }).join('')
}
function signature(){
 if(tool==='radical_axis'){
  // A single click selects a point. Keep the three-point circle shortcut explicit.
  if(axisTriple&&!picks.length)return 'cr'
  if(axisTriple||picks.length&&pickKind(picks[0])==='p')return 'rc'
 }
 if(tool==='prove equal_area')return 'p'.repeat(areaCount)
 if(tool.startsWith('prove '))return targets[tool.split(' ').pop()]
 return ({point:'',on:'o',segment:'pp',ray:'pp',triangle:'',unit:'c',hide:'*',delete:'*'})[tool]??branches[tool]??grammar[tool]??''
}
// Consume only compatible selections. Never turn a stale click into a
// deletion, a visibility change, a change of units or a new proof goal.
function constructionPicks(ids){
 if(!ids.length||tool.startsWith('prove ')||['select','delete','hide','unit','point','on'].includes(tool))return []
 const kinds=ids.map(pickKind).join('')
 if(kinds.length!==ids.length)return []
 if(tool==='polygon')return /^p+$/.test(kinds)?ids:[]
 if(tool==='radical_axis')return kinds==='ppp'?['('+ids.join(' ')+')']:/^(?:p|c|pc|cp|cc)$/.test(kinds)?ids:[]
 if(tool==='cross')return /^[lc]{1,2}$/.test(kinds)?ids:[]
 const sig=anglePicking()?'ppp':signature()
 if(sig.startsWith(kinds))return ids
 // Preserve point order for rays, angles, transformations and triangles.
 if(ids.length===2&&sig.startsWith(kinds[1]+kinds[0]))return ids.slice().reverse()
 // create() accepts two points for a line or three for a circle.
 if(kinds==='ppp'&&(sig.startsWith('pl')||sig.startsWith('c')))return ids
 return []
}
let drawingGoalDestination
function activate(key,count=6,destination){
 drawingGoalDestination=destination
 if((key.startsWith('prove ')||key==='equal_angles')&&widePanel)widen(widePanel)
 if(key==='prove equal_area')areaCount=count
 if(key.startsWith('prove ')||key==='equal_angles'||compareOps.includes(key.split(' ').pop()))$('out').scrollTop=0
 if(key==='angle'){
  const n=toolPrompt('実数角の名前（画面で数値例を調整）','alpha')
  if(n&&/^[A-Za-z]\w*$/.test(n))insert('angle '+n,n)
  return
 }
 const refresh=key==='equal_angles'||tool==='equal_angles'
 const initialPicks=chosen.slice()
 resetPicks()
 pendingPoints=[];picks=[];tool=key
 if(refresh)controls()
 document.querySelectorAll('.group').forEach(g=>g.classList.toggle('active',g.dataset.group.split(' ').includes(key)))
 select('')
 const source=code.value
 for(const id of constructionPicks(initialPicks)){
  if(tool!==key)break
  create(id,model.objects.get(id))
 }
 // A complete preselection is a one-shot action. Tool-first drawing keeps
 // its usual repeat mode. Partial picks and branch menus stay open.
 if(tool===key&&code.value!==source){
  const result=selected
  activate('select')
  if(result)select(result)
 }
}
function triangleHint(){
 return isEnglish()?'To join three existing points, use Line → Polygon.':'3点を結ぶには「直線」→「多角形」を使う'
}
function hint(message){
 const en=isEnglish(),isGoal=tool.startsWith('prove ')
 const role=en?{p:'a point',l:'a line or two points',c:'a circle or three points',o:'a line or circle',r:'a point or circle','*':'an object'}:
  {p:'点',l:'直線または2点',c:'円または3点',o:'直線・円',r:'点または円','*':'対象'}
 const label=anglePicking()?toolNames.measure_angle:tool==='cross'?(en?'Intersect':'交点'):isGoal?(en?'Goal · ':'証明 ')+goalNames[tool.split(' ').pop()]:toolNames[tool]
 const angle=en?['a point on one side','the vertex','a point on the other side']:['角の一方の辺上の点','角の頂点','もう一方の辺上の点']
 const help={
  rotate:en?['the point to rotate','the center']:['回す点','中心'],
  dilate:en?['the point to dilate','the center']:['変換する点','中心'],
  point_reflect:en?['a point','the reflection center']:['点','対称の中心'],
  translate:en?['the point to translate','the start point','the end point']:['移動する点','始点','終点'],
  second:en?['a line or circle','a circle','a known intersection']:['直線または円','円','既知の共有点'],
  internal_bisector:angle,external_bisector:angle,
  excenter:en?['the opposite vertex','the second vertex','the third vertex']:['求める傍心に対応する頂点','第2頂点','第3頂点'],
  arc_midpoint:en?['an endpoint','the other endpoint','the point to exclude']:['弧の端点','もう一端','弧に含めない点'],
  centered:en?['the center','a point on the circle']:['中心','円周上の点'],
  compass:en?['the center','the start of the radius segment','the end of the radius segment']:['中心','半径の長さを決める線分の一端','もう一方の端点'],
  tangent:en?['a circle or three points on it','a point on the circle']:['円または円周上の3点','円周上の点'],
  contact:en?['a circle or three points on it','a point on or outside the circle']:['円または円周上の3点','円周上または円の外部の点'],
  diameter:en?['one endpoint of the diameter','the other endpoint']:['直径の一端','もう一方の端点'],
  foot:en?['the point to project','a line or two points on it']:['垂線を下ろす点','直線または直線上の2点'],
  reflect:en?['the point to reflect','the line of reflection or two points on it']:['対称移動する点','対称軸またはその上の2点']
 }
 const j=picks.length
 let next=help[tool]?.[j]||role[signature()[j]]
 if(pendingPoints.length){
  const left=(signature()[j]==='c'?3:2)-pendingPoints.length
  next=en?left+' more point'+(left===1?'':'s'):'あと '+left+' 点'
 }
 const action=next?(en?'Select '+next:next+'を選択'):(en?'Click a position':'位置をクリック')
 let text=label+'　'+(picks.length?picks.join(' → ')+'　':'')+action
 if(tool==='cross')text=en?'Select two lines or circles':'直線または円を2つ選択'
 if(crossing)text=en?'Select a highlighted point':'強調された点を選択'
 if(tool==='select'){
  const line=selectedLine()
  text=selected?selected+'　'+(line?(en?'Line '+line:line+' 行目'):(en?'Guide':'補助図形')):''
 }
 const vertex=b=>en?' (vertex '+b+')':'（頂点 '+b+'）'
 const excenter=a=>en?'Excenter opposite '+a:'傍心（対頂点 '+a+'）'
 const tri=model.triangles.get(selected)
 if(tool==='select'&&tri){
  const {op,ids:[a,b,c]}=tri
  text=selected+'　'+(op.endsWith('bisector')?'∠'+a+b+c+'　'+toolNames[op]+vertex(b):
   '△'+a+b+c+'　'+(op==='excenter'?excenter(a):toolNames.inc))
 }
 if(tool==='excenter'&&j)text=excenter(picks[0])+'　'+action
 if(tool.endsWith('bisector')&&j===2)text='∠'+picks.join('')+'…'+vertex(picks[1])+'　'+action
 if(tool==='triangle')text=model.base.length?triangleHint():en?'Click to place the triangle':'三角形を置く位置をクリック'
 if(tool==='unit')text=en?'Click a circle to use as the unit circle':'単位円に使う円をクリック'
 if(tool==='point')text=en?'Click to place a free point. For intersections, use Intersect.':'自由点を置く位置をクリック。交点には「交点」を使う'
 if(tool==='on')text=en?'Click a line or circle to place a point on it':'直線上または円周上をクリック'
 const step=pickComparison(tool.split(' ').pop())
 const guide=$('goalGuide')
 const pair=tool==='equal_angles'
 $('out').classList.toggle('choosingAngles',pair)
 guide.hidden=!pair&&(!isGoal||!!step)
 if(pair){
  const name=i=>(angleMode==='ordinary'?'∠':'∡')+Array.from({length:3},(_,k)=>picks[i+k]||'·').join(' ')
  guide.textContent=name(0)+' = '+name(3)+(angleMode==='ordinary'?'':'  (mod '+angleMode+')')
 }else if(!guide.hidden){
  const name=goalNames[tool.split(' ').pop()]
  guide.textContent=''
  guide.append(cancelSelection(),el('strong',name+'　'+(j+1)+' / '+signature().length))
  guide.append(el('div',message||[...picks,...pendingPoints,action].join(' → ')))
 }
 showSteps(message,action)
 $('hint').classList.toggle('polygonInput',tool==='polygon')
 if(tool==='polygon')return polygonControls(message)
 $('hint').textContent=$('pickSteps').hidden?message||step||text:''
 $('hint').title=message||step||text
 if(!message&&$('hint').textContent&&heavyBisector(tri)){
  $('hint').append(weight(tri.op))
 }
}
function describeTool(button,description,label=description){
 button.toolTip=description
 button.setAttribute('aria-label',label)
}
function pointByExpression(){
 const en=isEnglish(),dialog=$('dialog'),form=el('form')
 form.id='pointByExpression'
 const title=el('strong',toolNames.pointExpr)
 title.id='pointExprTitle'
 const name=el('input'),expr=el('input'),error=el('div')
 name.value=fresh('p')
 name.id='pointName'
 expr.id='pointExpression'
 expr.placeholder=model.objects.has('A')&&model.objects.has('B')?'(A+B)/2':'1 + 2*i'
 error.setAttribute('role','alert')
 function field(text,input){
  const label=el('label',text)
  input.autocomplete='off'
  input.spellcheck=false
  label.append(input)
  return label
 }
 const submit=el('button',en?'Add point':'点を追加')
 form.append(title,field(en?'Name':'点名',name),field(en?'Complex expression':'複素数の式',expr),error,submit)
 form.onsubmit=e=>{
  e.preventDefault()
  const id=name.value.trim(),value=expr.value.trim()
  function invalid(input,message){
   error.textContent=message
   input.focus()
  }
  if(!expressionName.test(id)||model.lines.has(id))
   return invalid(name,en?'Enter an unused point name.':'未使用の点名を入力してください。')
  if(!value||/[#\r\n\v\f\u0085\u2028\u2029]/.test(value))
   return invalid(expr,en?'Enter one expression.':'式を1つ入力してください。')
  const line=id+' = point '+value
  const trial=parse([workSource(),line].filter(Boolean).join('\n'))
  if(!Array.isArray(trial.objects.get(id)))
   return invalid(expr,trial.warning?proofMessage(trial.warning.replace(/^\d+ 行目\s*/,'')):en?'Check the expression.':'式を確認してください。')
  if(!insert(line,id))return invalid(expr,en?'Check the code.':'コードを確認してください。')
  dialog.close()
  activate('select')
 }
 $('info').replaceChildren(form)
 dialog.setAttribute('aria-labelledby',title.id)
 dialog.addEventListener('close',()=>{dialog.removeAttribute('aria-labelledby');form.remove()},{once:true})
 dialog.showModal()
 expr.focus()
}
function toolbar(){
 for(const [j,items] of groups.entries()){
  
  const group=el('div',null,'group'),first=({on:'point',inc:'triangle'})[items[0]]||items[0]
  group.dataset.group=items.join(' ')+(first==='meet'?' cross':first==='distance'?' equal_angles':'')
  const main=button('',()=>choose(first))
  const category=isEnglish()?categoriesEn[j]:categories[j]
  function choose(op){
   if(op==='objectList')return objectList()
   if(op==='pointExpr')return pointByExpression()
   if(op==='origin')return placeOrigin()
   pendingPoints=[];activate(op)
  }
  main.className='mainicon';main.innerHTML=icon(first);main.append(el('span',category));main.dataset.tool=first
  group.append(main)
  if(first==='meet'){
   describeTool(main,isEnglish()?'Click an intersection or select two lines or circles':'交点をクリックするか、直線または円を2つ選択',category)
   main.onclick=()=>activate('cross')
  }
  if(items.length>1){
   const arrow=button('⌄',()=>{
    showMenu(group,items.map(k=>[toolNames[k],()=>choose(k),k==='measure_angle'?'∠ABC':k==='polygon'?'draw segment':k==='origin'?'point 0':k==='pointExpr'?'= point …':k==='objectList'?'':preferred29(k),k]))
    items.forEach((k,i)=>{
     const item=menu.children[i]
     item.toolKey=k
     item.costNote=item.title
     item.title=''
     const mark=item.querySelector('.weight')
     if(mark)mark.title=''
    })
   })
   describeTool(arrow,isEnglish()?category+' tools':category+'のツール')
   arrow.className='arrow';group.append(arrow)
   if(first!=='meet'){
    describeTool(main,first==='select'?toolNames.select:items.map(k=>toolNames[k]).join(isEnglish()?', ':'、'),category)
    main.onclick=()=>first==='select'?choose(first):arrow.click()
   }
  }
  $('tools').append(group)
 }
 $('tools').append(el('i'))
 for(const [key,label,fn] of [['undo','元に戻す',()=>undo()],['redo','やり直す',()=>redo()]]){
  const b=button('',fn);describeTool(b,isEnglish()?(key==='undo'?'Undo':'Redo'):label)
  b.innerHTML=icon(key);b.id=key;$('tools').append(b)
 }
 $('tools').onwheel=e=>{if(e.deltaY){e.preventDefault();$('tools').scrollLeft+=e.deltaY}}
 $('all').innerHTML=icon('fit')
}
function fresh(kind,extra=[]){
 const alphabet=kind==='l'?'lmnqrstuv':kind==='c'?'wvuk':kind==='distance'?'def':kind==='ratio'?'rst':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 for(let i=0;;i++){
  const n=alphabet[i%alphabet.length]+(i>=alphabet.length?Math.floor(i/alphabet.length):'')
  if(!model.objects.has(n)&&!model.parameters.has(n)&&!model.lets.has(n)&&!extra.includes(n))return n
 }
}
function unitGuideId(base=model.base){
 return base.length>=3?'('+base.slice(0,3).join(' ')+')':''
}
// With only one or two vertices the guide has no valid three-point
// reference. Keep its display preference out of the construction language.
const shortUnitGuide='#unit'
function guideKey(scene){
 return scene?.unitRow?(unitGuideId(scene.base)||shortUnitGuide):''
}
function retainGuide(previous){
 const before=guideKey(previous),after=guideKey(model)
 if(!before||before===after||model.warning||!invisible.has(before)&&!styles.has(before))return
 const same=after&&previous.base.some(n=>model.base.includes(n))
 if(!same&&before!==shortUnitGuide&&model.figure(before))return
 if(invisible.delete(before)&&same)invisible.add(after)
 if(styles.has(before)){
  if(same)styles.set(after,styles.get(before))
  styles.delete(before)
 }
 if(same)draw(model)
}
function placeOrigin(){
 const free=!model.objects.has('O')&&!model.lets.has('O')&&!model.parameters.has('O')
 const ids=askForPoints([free?'O':fresh('p')])
 if(!ids)return
 activate('select')
 insert(ids[0]+' = point 0',ids[0])
}
function placePlanePoint(pos,id=''){
 const ids=askForPoints([fresh('p')])
 if(!ids)return
 const n=ids[0]
 moves.set(n,pos)
 if(!insert(id?n+' on '+id:'point '+n,n))moves.delete(n)
}
function unitGuide(){
 const lesson=typeof lessonDiagram==='function'&&lessonDiagram()
 if(lesson&&!lesson.unit)return false
 const id=guideKey(model)
 if(id&&(model.hidden.has(id)||invisible.has(id)))return false
 return $('aux').checked&&(!!model.unitRow||diagramExampleIndex()===6&&!model.base.length)
}
function nearGuide(pos){
 return unitGuide()&&Math.abs(len(pos)-unitRadius)*zoom*(svg.getScreenCTM?.()?.a||1)<10
}
function placeUnitPoint(pos){
 if(model.warning)return notice(model.warning)
 const q=mul(norm(pos),unitRadius)
 if(model.base.some(n=>len(sub(model.objects.get(n),q))<eps))return hint('点と異なる位置をクリック')
 const ids=askForPoints([fresh('p')])
 if(!ids)return
 const n=ids[0],old=moves
 moves=new Map(moves)
 for(const name of model.base)moves.set(name,model.objects.get(name))
 moves.set(n,q)
 if(!model.unitRow){
  if(!insert('unit '+n,n))moves=old
  return
 }
 const rows=code.value.split('\n'),i=model.lines.get(model.base.at(-1))-1
 rows[i]=rows[i].replace(/\s*(#.*)?$/,end=>' '+n+end)
 const result=parse(rows.join('\n'))
 if(result.warning){moves=old;return notice(result.warning)}
 code.value=rows.join('\n');changed();select(n)
}
// Line numbers are one-based. A zero destination always adds a new goal.
// Remember the choice while the user selects the operands on the diagram.
function goalPlacement(host,replace=false){
 const line=model.rowsGoal,en=isEnglish()
 const destination={line:0,source:code.value}
 if(!line)return destination
 const group=el('div',null,'goalPlacement')
 group.setAttribute('role','group')
 group.setAttribute('aria-label',en?'Insert proof or calculation':'証明・計算の入力先')
 const add=button(en?'Add a new line':'新しい行に追加',()=>choose(0))
 const overwrite=button(en?'Replace line '+line:line+'行目を置き換え',()=>choose(line))
 add.dataset.goalAction='add'
 overwrite.dataset.goalAction='replace'
 function choose(n){
  destination.line=n
  add.setAttribute('aria-pressed',String(!n))
  overwrite.setAttribute('aria-pressed',String(!!n))
 }
 choose(replace?line:0)
 group.append(add,overwrite)
 host.append(group)
 host.hidden=false
 return destination
}
function writeGoal(rows,line,destination){
 const target=destination?.line??model.rowsGoal
 if(target){
  // A source edit during point selection can move the intended target.
  if((destination&&destination.source!==code.value)||!rows[target-1]||!proofLine(rows[target-1])){
   notice(isEnglish()?'The code changed. Choose the goal again.':'コードが変更されました。目標を選び直してください。')
   return 0
  }
  rows[target-1]=line
  return target
 }
 let end=rows.length
 while(end>0&&!rows[end-1].trim())end--
 rows.splice(end,0,line)
 return end+1
}
function insert(lineText,id='',replace='',destination){
 lineText=lineText.split('\n').map(generated29).join('\n')
 const rows=code.value.split('\n')
 let focus=selectedGoalLine
 if(replace==='prove'){
  focus=writeGoal(rows,lineText,destination)
  if(!focus)return false
 }else{
  // Only remove a parsed coordinate directive. Unparsed rows after an
  // error can still contain point declarations such as "unit D".
  const idx=replace==='unit'?model.unitLine-1:-1
  if(idx>=0)rows.splice(idx,1)
  let end=rows.findIndex(proofLine)
  if(end<0)end=rows.length
  while(end>0&&!rows[end-1].trim())end--
  rows.splice(end,0,lineText)
  if(focus>end)focus+=lineText.split('\n').length-(idx>=0&&idx<focus?1:0)
 }
 const previous=code.value
 code.value=rows.join('\n').trimEnd()
 const result=parse(code.value,focus)
 if(result.warning&&!model.warning){
  code.value=previous;hint(result.warning);notice(result.warning);return false
 }
 selectedGoalLine=focus
 changed();select(id)
 return true
}
const outputType=k=>['polar','common_tangent','tangent_from','line','perp','parallel','perp_bisector','internal_bisector','external_bisector','tangent','radical_axis'].includes(k)?'l':['compass','centered','circle','diameter'].includes(k)?'c':'p'
// A segment can be drawn in either direction. A ray has an origin.
// Reuse an existing stroke, even when hidden in the UI. An explicit hide
// command in the source still needs a new draw command to reverse it.
function drawEdges(op,pairs){
 const lines=[],reveal=[]
 let focus=''
 for(const [a,b] of pairs){
  const edge=op+' '+a+' '+b
  const keys=op==='segment'?[edge,'segment '+b+' '+a]:[edge]
  const existing=keys.filter(k=>model.extra.has(k))
  const id=existing.find(k=>!invisible.has(k))||existing[0]||edge
  if(!existing.length)lines.push('draw '+edge)
  if(invisible.has(id))reveal.push(id)
  if(pairs.length===1)focus=id
 }
 for(const id of reveal)invisible.delete(id)
 if(!lines.length){
  if(reveal.length)checkpoint()
  select(focus)
  return true
 }
 if(insert(lines.join('\n'),focus))return true
 for(const id of reveal)invisible.add(id)
 return false
}
function finishPolygon(){
 if(picks.length<3)return
 const pairs=picks.map((a,i)=>[a,picks[(i+1)%picks.length]])
 if(drawEdges('segment',pairs))activate('select')
}
function pickPolygon(id){
 const en=isEnglish()
 if(!Array.isArray(model.objects.get(id)))return hint(en?'Select a point':'点を選択')
 if(id===picks[0]&&picks.length>=3)return finishPolygon()
 if(picks.includes(id))return hint(en?'Choose another vertex':'別の頂点を選択')
 picks.push(id)
 select(id)
}
function polygonControls(message){
 const bar=$('hint'),en=isEnglish(),n=picks.length
 const next=n<3?(en?'Select vertices in order':'頂点を順に選択'):
  (en?'Click '+picks[0]+' to close':picks[0]+' を押して閉じる')
 bar.textContent=''
 bar.title=message||next
 const back=button(en?'Back':'戻す',()=>{picks.pop();select(picks.at(-1))})
 back.disabled=!n
 const close=button(en?'Close polygon':'確定',finishPolygon)
 close.id='closePolygon'
 close.disabled=n<3
 bar.append(el('span',message||next),back,close,cancelSelection())
}
let pendingPoints=[],axisTriple=false
function create(id,pos){
 if(crossing)return
 if(tool==='polygon')return pickPolygon(id)
 if(tool==='cross')return chooseCross(id)
 if(tool==='second'&&!id&&pos&&picks.length<2&&nearGuide(pos))id=unitGuideId()
 if(anglePicking())return pickAngle(id)
 const sig=signature()
 const obj=model.objects.get(id),ext=model.extra.get(id)
 let kind=obj?type(obj):id&&id[0]==='('?'c':id?'l':''
 if(ext&&ext.ref&&!['delete','hide'].includes(tool))id=ext.ref
 if(tool==='point'||tool==='on'){
  if(kind==='p')return hint('点と異なる位置をクリック')
  // A hit on a stroke is only a position unless the user chose a constraint.
  if(tool==='point')return placePlanePoint(pos)
  if(nearGuide(pos)&&(!id||id===unitGuideId()))return placeUnitPoint(pos)
  if(!['c','l'].includes(kind))return hint('直線または円を選択')
  return placePlanePoint(pos,id)
 }
 if(tool==='triangle'){
  if(model.base.length)return hint(triangleHint())
  const list=[]
  while(list.length<3)list.push(fresh('p',list))
  const ids=askForPoints(list)
  if(!ids)return
  x=pos[0]*zoom+x;y=pos[1]*zoom+y
  angles=initial.slice()
  insert('triangle '+ids.join(' '),ids[0]);activate('select');return
 }
 if(!id)return hint(isEnglish()?'Select an object or press Esc to cancel.':'図形を選択。Esc で選択ツールに戻る')
 if(tool==='hide'||tool==='delete'){
  if(tool==='hide')hideObject(id)
  else removeObject(id)
  return
 }
 if(tool==='second'){
  if(picks.includes(id))return hint(isEnglish()?'Choose another object':'別の図形を選択')
  if(picks.length===1&&kind==='l'&&model.figure(picks[0])?.kind==='c'){
   picks.unshift(id);pendingPoints=[];select(id);return
  }
  if(picks.length===2&&kind==='p'){
   try{calc('second',model.figure(picks[0]).q,model.figure(picks[1]).q,obj)}
   catch{return hint(isEnglish()?'Choose a shared point of two objects that intersect twice.':'2か所で交わる図形の共有点を選択')}
   const line=fresh('p')+' = second '+[...picks,id].join(' ')
   return commitPick(line)
  }
 }
 if(tool==='midpoint'&&picks.includes(id))return hint(isEnglish()?'Choose another point':'別の点を選択')
 const t=sig[picks.length]
 if(kind==='p'&&(t==='c'||t==='l')){
  if(pendingPoints.includes(id))return hint('異なる点を選択')
  pendingPoints.push(id)
  if(pendingPoints.length<(t==='c'?3:2)){select(id);return}
  id=t==='c'?'('+pendingPoints.join(' ')+')':pendingPoints.join('')
  pendingPoints=[]
 }else if(!acceptsKind(t,kind))return hint('対象の種類が違う。'+({l:'直線',c:'円',p:'点',o:'直線または円',r:'点または円'})[t]+'を選択')
 else pendingPoints=[]
 axisTriple=false
 picks.push(id)
 if(picks.length<sig.replace(/[inf]/g,'').length){select(id);return}
 const args=picks.slice();picks=[]
 if(tool==='similarity'||tool==='rotate'){
  const scale=tool==='similarity'
  const answer=toolPrompt(scale?'倍率と角度（空白区切り）':'角度または宣言した角名',scale?'-2/3 60':'60')
  if(answer===null)return
  if(!/^[a-zA-Z0-9_+ /-]+$/.test(answer))return hint('角または倍率を確認')
  args.push(answer.trim())
 }else if(/[inf]/.test(sig)){
  const label=sig.endsWith('ii')?'比が 2 : 3 なら「2 3」と入力':sig.endsWith('f')?'倍率を整数か分数で入力（例 2、1/2、-1。0 は不可）':'反時計回りに何度回すか（例 60）'
  const value=toolPrompt(label,sig.endsWith('ii')?'2 3':sig.endsWith('f')?'2':'60')
  if(value===null){select('');return}
  const parts=value.trim().split(/\s+/)
  if(!parts.every(s=>/^[+-]?\d+(\/\d+)?$/.test(s)))return hint('数値を確認して選び直す')
  args.push(...parts)
 }
 const tuple=args.join(' ')
 if(tool==='midpoint')return commitPick(fresh('p')+' = midpoint '+tuple)
 if(branchTools.includes(tool))return openBranches(model.figure(args[0]),model.figure(args[1]))
 if(branches[tool]){
  const name=fresh(outputType(tool))
  return insert(name+' = '+tool+' '+tuple,name)
 }
 if(tool==='unit'||tool.startsWith('prove ')){
  if(insert(tool+' '+tuple,'',tool.split(' ')[0],drawingGoalDestination))activate('select')
 }else if(['segment','ray'].includes(tool)){
  drawEdges(tool,[args])
 }else{
  const preferred={inc:'I',excenter:'J'}[tool]
  const kind=isRatio(tool)?'ratio':tool==='distance'?'distance':outputType(tool)
  let n=preferred&&!model.objects.has(preferred)&&!model.parameters.has(preferred)&&!model.lets.has(preferred)?preferred:fresh(kind)
  if(kind==='p'){
   const ids=askForPoints([n])
   if(!ids)return activate('select')
   n=ids[0]
  }
  if(insert(n+' = '+tool+' '+tuple,n)&&similarRatios.includes(tool)){
   activate('select');select(n)
  }
 }
}
function hideObject(id){
 if(!id||model.hidden.has(id))return
 if(invisible.has(id))invisible.delete(id)
 else invisible.add(id)
 select('');syncPointEyes();checkpoint()
}
// Deleting a definition can also remove dependent drawings and goals.
// Translate the original one-based line once, before reparsing the new source.
function goalAfterRemoval(removed,focus=selectedGoalLine){
 if(!focus||removed.has(focus))return 0
 let next=focus
 for(const line of removed)if(line<focus)next--
 return next
}
function removeObject(id){
 const row=model.lines.get(id)
 if(!row)return notice('自動描画の辺・円は非表示にできる')
 const unit=model.unitRows.has(row),single=unit&&model.namesByRow.get(row).length>1
 const removed=new Set(single?[]:[row]),ids=new Set(single?[id]:model.namesByRow.get(row))
 const rows=code.value.split('\n')
 if(model.warning)return notice('削除前に作図エラーを修正')
 for(const [i,refs] of model.references){
  if([...refs].some(n=>ids.has(n))){
   removed.add(i)
   for(const n of model.namesByRow.get(i)||[])ids.add(n)
  }
 }
 if(single){
  const rest=model.namesByRow.get(row).filter(n=>n!==id)
  rows[row-1]=rows[row-1].replace(/unit\s+[^#]*?([ \t]*)(?=#|$)/,'unit '+rest.join(' ')+'$1')
 }
 if((removed.size>(single?0:1)||ids.size>1)&&!confirm((isEnglish()?'Delete this definition and all dependent lines?\n':'この定義と、それを使っている行をすべて削除しますか？\n')+[...removed].map(i=>rows[i-1]).join('\n')))return
 if(unit){
  for(const n of model.base)moves.set(n,model.objects.get(n))
 }
 for(const n of ids){moves.delete(n);styles.delete(n);invisible.delete(n);labels.delete(n)}
 selectedGoalLine=goalAfterRemoval(removed)
 code.value=rows.filter((_,i)=>!removed.has(i+1)).join('\n');changed()
}
// Rename only bound point names. Command names, function names, comments,
// named lines and scalar identifiers are not references to those points.
function pointTokens(source,scene){
 const tokens=[],points=new Map()
 let offset=0
 for(const [index,row] of source.split('\n').entries()){
  const line=index+1,start=offset,text=row.split('#')[0]
  offset+=row.length+1
  const words=[...text.matchAll(/\([^()]*\)|[^()=\s]+|[()=]/g)]
  if(!words.length)continue
  const head=words[0][0],op=words[1]?.[0],eq=words.findIndex(w=>w[0]==='=')
  const output=eq===1||eq===2&&(!['let','assume','prove','calculate'].includes(head)||pairedOutput(text))?eq:0
  const on=op==='on'&&words.length===3
  const defs=scene.namesByRow.get(line)||[]
  const declared=n=>defs.includes(n)&&scene.lines.get(n)===line&&Array.isArray(scene.objects.get(n))
  const add=(i,ids,triple=false)=>tokens.push({start:start+i,ids,triple})
  const name=(w,define=false)=>{
   if(define?declared(w[0]):points.has(w[0]))add(w.index,[w[0]])
  }
  function figure(w){
   const id=w[0]
   if(id.startsWith('(')){
    const s=id.slice(1,-1).trim()
    if(/[\s,]/.test(s)){
     for(const n of id.matchAll(/[^\s(),]+/g))add(w.index+n.index,[n[0]])
    }else add(w.index+id.indexOf(s),triple29(s,points))
   }else if(points.has(id))name(w)
   else if(!scene.objects.has(id)||scene.lines.get(id)>line){
    const pair=[...points.keys()].find(n=>id.startsWith(n)&&points.has(id.slice(n.length)))
    if(pair)add(w.index,[pair,id.slice(pair.length)])
   }
  }
  const target=proofLine(text)
  if(output||on)for(const w of words.slice(0,output||1))name(w,true)
  if(output===1&&words[2]?.[0]==='point'||!output&&!on&&(
    head==='let'||head==='assume'||head==='calculate'||target&&(/[=>]/.test(text)||/^\s*prove\s+real\s*\(/.test(text)))){
   const i=output?words[2].index+5:head==='let'?text.indexOf('=')+1:words[0].index+head.length
   const expr=[...text.slice(i).matchAll(/[A-Za-z][A-Za-z0-9_]*['′]*|\S/g)]
   for(const [j,w] of expr.entries()){
    if(expr[j+1]?.[0]==='(')continue
    if(expr[j-1]?.[0]==='('&&expr[j+1]?.[0]===')'&&
       ['angle','angle_directed','dangle','area','area_signed'].includes(expr[j-2]?.[0])){
     add(i+w.index,triple29(w[0],points),true)
    }else if(points.has(w[0]))add(i+w.index,[w[0]])
   }
  }else if(output){
   const cmd=internal29(words[eq+1][0]),args=words.slice(eq+2)
   for(const w of (Object.hasOwn(branches,cmd)?args.slice(0,2):args))figure(w)
  }else if(on)figure(words[2])
  else if(head==='order')words.slice(1).forEach(w=>name(w))
  else if(target)words.slice(op==='strict'?3:2).forEach(figure)
  else if(head==='draw'||head==='hide')words.slice(['segment','ray'].includes(op)?2:1).forEach(figure)
  else if(head==='unit'&&!scene.unitRows.has(line))figure(words[1])
  else if(['unit','point','triangle','cyclic'].includes(head))words.slice(1).forEach(w=>name(w,true))
  for(const n of defs)if(declared(n))points.set(n,scene.objects.get(n))
 }
 return tokens
}
function renamePoint(id,fromCode=false){
 const en=isEnglish(),src=code.value
 if(model.warning||model.goals.some(g=>g.warning))return notice(en?'Resolve errors before renaming.':'エラーを修正してから点名を変更してください。')
 const tokens=pointTokens(src,model)
 let at=-1
 if(fromCode){
  const a=code.selectionStart,b=code.selectionEnd
  for(const [k,t] of tokens.entries()){
   let pos=t.start
   for(const [j,n] of t.ids.entries()){
    const end=pos+n.length
    if(a>=pos&&b<=end&&(a<end||j===t.ids.length-1)){id=n;at=k}
    pos=end
   }
  }
 }
 if(!Array.isArray(model.objects.get(id)))return notice(en?'Select a point or place the cursor on its name.':'図で点を選ぶか、コード欄で点名にカーソルを置いてください。')
 const replacement=prompt(en?'Rename point '+id+' to':id+' の新しい点名',id)?.trim()
 if(replacement===undefined||replacement===id)return
 if(!expressionName.test(replacement)||replacement==='i'||model.lines.has(replacement))
  return notice(en?'Enter an unused point name other than i.':'i 以外の未使用の点名を入力してください。')
 const rename=n=>n===id?replacement:n
 let next='',pos=0,caret
 for(const [k,t] of tokens.entries()){
  if(!t.ids.includes(id))continue
  const ids=t.ids.map(rename)
  // An interior prime would split the compact expression into several tokens.
  const sep=t.triple&&!expressionName.test(ids.join(''))?',':''
  next+=src.slice(pos,t.start)
  if(k===at)caret=next.length+ids.slice(0,t.ids.indexOf(id)).reduce((v,n)=>v+n.length+sep.length,0)
  next+=ids.join(sep)
  pos=t.start+t.ids.join('').length
 }
 next+=src.slice(pos)
 const remap=(map,fn)=>new Map([...map].filter(([n])=>n!==replacement).map(([n,v])=>[fn(n),v]))
 const oldMoves=moves
 moves=remap(moves,rename)
 let valid=false
 try{
  const result=parse(next)
  // A rename can change the split of an unrelated abbreviation.
  valid=!result.warning&&!result.goals.some(g=>g.warning)&&result.objects.has(replacement)&&
   [...baseEdges(result)].every(([name])=>result.figure(name)?.kind==='l')&&
   [...result.extra].every(([name,q])=>!q.ref||q.u===q.w||result.figure(name)?.kind==='l')&&
   JSON.stringify(pointTokens(next,result).flatMap(t=>t.ids))===JSON.stringify(tokens.flatMap(t=>t.ids.map(rename)))
 }finally{
  if(!valid)moves=oldMoves
 }
 if(!valid)return notice(en?'The new name makes a reference ambiguous or invalid.':'この名前ではコード中の点を特定できません。別の名前を指定してください。')
 function shape(n){
  if(model.objects.has(n))return rename(n)
  if(n.startsWith('(')||/^(segment|ray) /.test(n)){
   if(/[\s,]/.test(n))return n.replace(/[A-Za-z][A-Za-z0-9_]*['′]*/g,(part,i)=>i===0?part:rename(part))
   try{return '('+triple29(n.slice(1,-1),model.objects).map(rename).join('')+')'}catch{return n}
  }
  for(const [p,q] of model.objects)if(Array.isArray(q)&&n.startsWith(p)&&Array.isArray(model.objects.get(n.slice(p.length))))return rename(p)+rename(n.slice(p.length))
  return n
 }
 labels=remap(labels,shape);styles=remap(styles,shape)
 invisible=new Set([...invisible].filter(n=>n!==replacement).map(shape))
 code.value=next;changed();activate('select');select(replacement)
 if(caret!==undefined){
  code.focus();code.setSelectionRange(caret,caret+replacement.length)
 }
}
function styleMenu(anchor){
 const n=selected
 if(!n)return notice('先に図形を選択')
 const actions=[['削除',()=>removeObject(n),'Delete']]
 if(Array.isArray(model.objects.get(n)))actions.unshift([isEnglish()?'Rename point':'点名を変更',()=>renamePoint(n),'F2'])
 if(!model.hidden.has(n))actions.unshift([invisible.has(n)?'再表示':'非表示',()=>hideObject(n)])
 showMenu(anchor,actions)
 for(const [prop,title,values] of [['color','色'],['width','太さ',[1,1.5,2,3,4,6]],['pattern','線種',['','6 4','2 4','10 4 2 4']]]){
  const node=el('label',title),field=el(values?'select':'input'),style=styles.get(n)||{}
  if(values)values.forEach((v,i)=>field.add(new Option(prop==='width'?v+' px':['実線','破線','点線','一点鎖線'][i],v)))
  else field.type='color'
  field.value=style[prop]??({color:'#1e2730',width:1.5,pattern:''})[prop]
  field.setAttribute('aria-label',title)
  field.onchange=()=>{styles.set(n,{...styles.get(n),[prop]:field.value});select('');checkpoint()}
  node.append(field);menu.prepend(node)
 }
}
function objectList(hiddenOnly=false){
 const en=isEnglish(),anchor=$('tools').querySelector('[data-tool=select]')
 // A hide command takes precedence over saved display preferences.
 const locked=model.hiddenLines
 const local=[...invisible].filter(n=>!locked.has(n)&&(n===guideKey(model)||model.extra.has(n)||model.figure(n)))
 const hidden=new Set([...local,...locked.keys()])
 const names=hiddenOnly?hidden:new Set([...model.lines.keys()].filter(n=>
  !model.lets.has(n)&&!variableOps.includes(model.parameters.get(n)?.op)))
 for(const n of hidden)names.add(n)
 const items=[]
 if(hiddenOnly){
  items.push([en?'← All objects':'← 一覧に戻る',()=>objectList(),'','allObjects'])
  if(local.length>1)items.push([en?'Show all hidden objects':'図で隠したものをすべて再表示',()=>{
   for(const n of local)invisible.delete(n)
   select('');syncPointEyes();checkpoint()
  },String(local.length),'restoreHidden'])
 }else if(hidden.size){
  items.push([en?'Hidden only':'非表示のみ',()=>objectList(true),hidden.size+' ›','hiddenOnly'])
 }
 for(const n of names){
  const line=locked.get(n)
  if(line){
   items.push([n,()=>revealConditionLine(line),en?'Go to hide · line '+line:'hide の行へ · '+line+' 行目','locateHide'])
  }else if(hidden.has(n)){
   const short=n===shortUnitGuide
   items.push([short?(en?'Unit circle':'単位円'):n,()=>{
    hideObject(n);if(!short)select(n)
    if(hiddenOnly&&hidden.size>1)objectList(true)
   },en?'Show':'再表示','restoreObject'])
  }else{
   const row=model.lines.get(n)
   items.push([n,()=>select(n),en?'Line '+row:row+' 行目'])
  }
 }
 showMenu(anchor,items)
 menu.scrollTop=0
}
$('pickUnit').onclick=()=>{
 const ids=model.base.slice(0,3),unit=model.unit
 const items=[]
 if(ids.length===3){
  const triple='('+ids.join(' ')+')'
  items.push([(english?'Use circumcircle ':'外接円を指定 ')+triple,()=>insert('unit '+triple,'','unit')])
  items.push([english?'Select a base circle on the diagram':'図で基準円を選択',()=>activate('unit')])
 }else items.push([english?'Define a triangle or cyclic quadrilateral first':'先に三角形か円に内接する四角形を定義',()=>notice(english?'Example: triangle A B C':'例　triangle A B C')])
 if(unit)items.push([english?'Return to automatic selection':'自動選択に戻す',()=>{
  const rows=code.value.split('\n')
  if(!model.unitLine)return
  rows.splice(model.unitLine-1,1)
  selectedGoalLine=goalAfterRemoval(new Set([model.unitLine]))
  code.value=rows.join('\n');changed()
 }])
 showMenu($('pickUnit'),items)
 menu.prepend(el('div',english?'The selected circle sets the origin and unit of length. The diagram stays in place.':'選んだ円の中心を原点、半径を 1 とします。図の位置は変わりません。','unitHelp'))
}
$('target').onclick=()=>goalMenu($('target'))
function panZoom(f,p=[0,0]){
 const next=Math.min(10,Math.max(.03,zoom*f))
 x=p[0]+(x-p[0])*next/zoom;y=p[1]+(y-p[1])*next/zoom;zoom=next;draw(model)
}
svg.onwheel=e=>{e.preventDefault();panZoom(Math.exp(-.001*e.deltaY),toSvg(e));scheduleSave()}
$('plus').onclick=()=>{panZoom(1.2);checkpoint()}
$('minus').onclick=()=>{panZoom(1/1.2);checkpoint()}
$('fit').onclick=()=>{zoom=1.26;x=y=0;draw(model);checkpoint()}
$('all').onclick=()=>{
 const pts=[]
 for(const [n,q] of model.objects){
  if(invisible.has(n)||model.hidden.has(n))continue
  if(q.o)pts.push(add(q.o,[q.r,q.r]),sub(q.o,[q.r,q.r]))
  if(type(q)==='p')pts.push(q)
 }
 if(!pts.length)return
 const bounds=[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))])
 zoom=570/Math.max(100,...bounds.map(([a,b])=>b-a))
 ;[x,y]=bounds.map(([a,b])=>-zoom*(a+b)/2)
 draw(model);checkpoint()
}
$('aux').onchange=()=>{
 draw(model)
 if(starter28())$('goal').textContent=starterHint()
 checkpoint()
}
svg.oncontextmenu=e=>{
 e.preventDefault()
 const n=e.target.closest('[data-id]')?.dataset.id
 if(n){select(n);styleMenu({left:e.clientX,bottom:e.clientY})}
}
// Picking commits on pointerup. A subsequent compatibility click can hit
// a newly opened branch button at the same position and choose it too.
svg.addEventListener?.('touchstart',e=>{
 if(e.cancelable&&stepTools.includes(tool))e.preventDefault()
},{passive:false})
svg.onpointerdown=e=>{
 clearConstructionPreview()
 if(e.button!==0)return
 if(argumentPick&&tool==='select'&&!menu.hidden){
  const id=e.target.closest('[data-id]')?.dataset.id
  const choice=argumentPick.get(model.extra.get(id)?.ref||id)
  if(choice){
   e.preventDefault();e.stopPropagation();choice.click();return
  }
 }
 svg.focus();svg.setPointerCapture(e.pointerId)
 const id=e.target.closest('[data-id]')?.dataset.id||''
 const label=e.target.closest('[data-label]')
 const marker=e.target.closest('[data-cross]')
 drag={id,marker:marker?.dataset.cross,label:!!label,start:toSvg(e),x,y,px:e.clientX,py:e.clientY}
 if(label){
  drag.scale=Number(label.dataset.labelScale)||1
  drag.offset=[+label.getAttribute('x'),+label.getAttribute('y')-7*drag.scale]
 }
}
svg.onpointerleave=clearConstructionPreview
svg.onpointermove=e=>{
 if(!drag)return queueConstructionPreview(e)
 if(Math.hypot(e.clientX-drag.px,e.clientY-drag.py)<3&&!drag.moved)return
 drag.moved=true
 const p=toSvg(e),d=sub(p,drag.start),n=drag.id,h=model.handles.get(n)
 if(!n){x=drag.x+d[0];y=drag.y+d[1]}
 else if(drag.label)labels.set(n,mul(add(drag.offset,d),1/drag.scale))
 else if(h&&tool==='select'){
  if(h.variable){
   const v=world(p)
   const op=model.parameters.get(h.variable).op
   if(op==='unitvar'){
    if(len(v)<eps)return
    angleValues.set(h.variable,h.sign*Math.atan2(-v[1],v[0])*180/Math.PI)
   }else variableValues.set(h.variable,[v[0]/unitRadius,op==='realvar'?0:-h.sign*v[1]/unitRadius])
  }else if(h.unitFree){
   const v=world(p)
   if(len(v)<eps)return
   const q=mul(norm(v),unitRadius)
   if(model.base.some(id=>id!==n&&len(sub(model.objects.get(id),q))<eps))return
   for(const id of model.base)moves.set(id,model.objects.get(id))
   moves.set(n,q)
  }else if(h.h===undefined)moves.set(n,world(p))
  else{
   const i=h.h,k=model.base.length,a=Math.atan2(y-p[1],p[0]-x),mod=t=>(t%tau+tau)%tau
   const l=angles[(i+k-1)%k],r=angles[(i+1)%k]
   if(mod(a-l)>.015&&mod(a-l)<mod(r-l)-.015)angles[i]=a
  }
 }
 draw()
}
svg.onpointerup=e=>{
 if(!drag)return
 const last=drag;drag=null
 if(last.moved){
  if(model.handles.get(last.id)?.variable)pointRows()
  checkpoint();return
 }
 if(last.marker!==undefined)return finishCross(crossing&&paired(crossing.op)?Number(!!crossing.swap):Number(last.marker))
 if(tool==='cross'&&!crossing&&!picks.length&&directCross(e))return
 if(tool==='select'){
  const pos=world(toSvg(e))
  if(!last.id&&nearGuide(pos)){
   const circle=unitGuideId()
   canvasPick(circle)
   if(!circle)hint(isEnglish()?'Choose Point → Point on line or circle.':'「点」→「直線上・円周上の点」を選択。')
   return
  }
  canvasPick(last.id)
 }
 else create(last.id,world(toSvg(e)))
}
svg.onlostpointercapture=()=>drag=null

// The middle point is the vertex. turn() is counterclockwise in SVG coordinates.
// This is a reading of the current diagram only, never a proof condition.
function anglePreview(ids,mode){
 const [a,b,c]=ids.map(id=>model.objects.get(id))
 if(![a,b,c].every(Array.isArray))return null
 const first=sub(a,b),last=sub(c,b),left=len(first),right=len(last)
 const span=Math.min(left,right)
 if(!Number.isFinite(left)||!Number.isFinite(right)||span<=eps)return null
 const u=mul(first,1/left),v=mul(last,1/right)
 const sine=dot(turn(u),v),cosine=dot(u,v)
 // Avoid displaying a full turn for a zero angle due to floating-point noise.
 let theta=Math.atan2(Math.abs(sine)<1e-12?0:sine,cosine)
 if(mode==='ordinary')return {u,v,span,theta}
 // Lines modulo π use the shortest signed turn in (−90°, 90°].
 if(mode==='180'){
  if(Math.abs(cosine)<1e-12)return {u,v:turn(u),span,theta:Math.PI/2,extend:sine<0}
  if(cosine<0)return {u,v:mul(v,-1),span,theta:theta-Math.sign(theta)*Math.PI,extend:true}
 }else if(theta<0)theta+=tau
 return {u,v,span,theta}
}
function angleDegrees(ids,mode='ordinary'){
 const arc=anglePreview(ids,mode)
 return arc?(mode==='ordinary'?Math.abs(arc.theta):arc.theta)*180/Math.PI:null
}
function angleMarks(ids,mode='ordinary'){
 if(!ids.length)return ''
 const pixel=1/(zoom*(svg.getScreenCTM?.()?.a||1))
 let marks=''
 for(const offset of [0,3]){
  const group=ids.slice(offset,offset+3)
  if(!group.length||group.some(n=>invisible.has(n)||model.hidden?.has(n)))continue
  const points=group.map(n=>model.objects.get(n))
  if(!points.every(Array.isArray))continue
  const [a,b]=points
  const color=offset?'#b25106':'#086cc6'
  marks+='<g data-angle="'+(offset?2:1)+'" pointer-events="none" aria-hidden="true" fill="none" stroke="'+color+'" stroke-width="'+2.25*pixel+'">'
  if(!b)marks+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+11*pixel+'"/>'
  else marks+='<polyline points="'+points.join(' ')+'"'+(offset?' stroke-dasharray="'+7*pixel+' '+3*pixel+'"':'')+'/>'
  const arc=anglePreview(group,mode)
  if(arc){
   const {u,v,span,theta,extend}=arc
   const r=Math.min(30*pixel,.65*span)*(offset ? .72 : 1)
   const start=add(b,mul(u,r)),end=add(b,mul(v,r))
   // Modulo a half turn, the representative may end on the opposite ray.
   if(extend)marks+='<polyline points="'+[b,add(b,mul(v,r+7*pixel))].join(' ')+'" stroke-dasharray="'+3*pixel+' '+3*pixel+'"/>'
   if(theta){
    const path='M'+start+' A'+r+' '+r+' 0 '+Number(theta>Math.PI)+' '+Number(theta<0)+' '+end
    marks+='<path d="'+path+' L'+b+' Z" fill="'+color+'" fill-opacity=".12" stroke="none"/><path d="'+path+'"/>'
    if(mode!=='ordinary'&&r*Math.abs(theta)>10*pixel){
     const direction=Math.atan2(-v[0],v[1])*180/Math.PI+(theta<0?180:0)
     marks+='<path transform="translate('+end+') rotate('+direction+') scale('+pixel+')" d="M-7 -4 L0 0 L-7 4 Z" fill="'+color+'" stroke="none"/>'
    }
   }
  }
  marks+='</g>'
 }
 return marks
}

// A measurement is transient. Only a complete pair changes the proof goal.
let angleMode='180'
function anglePicking(){return tool==='measure_angle'||tool==='equal_angles'}
function pickAngle(id){
 const en=isEnglish(),obj=model.objects.get(id)
 if(!Array.isArray(obj))return hint(en?'Select a point':'点を選択')
 if(tool==='measure_angle'&&picks.length===3)picks=[]
 if(picks.length%3){
  const previous=model.objects.get(picks[picks.length-1])
  if(len(sub(obj,previous))<=eps)return hint(en?'Choose a point distinct from the vertex':'頂点と端点は別の位置を選択')
 }
 picks.push(id)
 if(picks.length<6)return select(id)
 const term=ids=>'angle_directed('+ids.join(ids.some(id=>id.length>1)?', ':'')+')'
 const line='prove '+term(picks.slice(0,3))+' = '+term(picks.slice(3))+' mod '+angleMode
 if(insert(line,'','prove',drawingGoalDestination)){
  activate('select')
  if(typeof Option!=='undefined'){
   document.body.classList.remove('hideRight')
   selectPane25('proof')
   $('out').scrollTop=0
  }
 }else picks.pop()
}
function angleReading(ids,mode){
 const degrees=angleDegrees(ids,mode)
 const value=degrees===null?(isEnglish()?'undefined':'未定義'):'≈ '+Number(degrees.toFixed(2))+'°'
 return (mode==='ordinary'?'∠':'∡')+ids.join(ids.some(k=>k.length>1)?' ':'')+' '+value
}
function showAngleSteps(box,message){
 const en=isEnglish(),compare=tool==='equal_angles',j=picks.length
 box.hidden=false
 box.textContent=''
 const mode=el('select')
 mode.id='angleMode'
 mode.setAttribute('aria-label',en?'Angle type':'角の種類')
 for(const [value,label] of [
  ['180',en?'Directed · mod π':'有向角（mod π）'],
  ['360',en?'Directed · mod 2π':'有向角（mod 2π）']
 ])mode.add(new Option(label,value))
 mode.value=angleMode
 mode.onchange=()=>{
  angleMode=mode.value
  draw(model);hint()
  $('angleMode').focus({preventScroll:true})
 }
 const back=button(en?'Undo':'戻す',()=>{picks.pop();select(picks.at(-1))})
 back.id='angleBack';back.disabled=!j
 const head=el('div',null,'angleControls')
 head.append(mode,back,cancelSelection())
 const guide=el('div',null,'angleReadout')
 if(j>=3)guide.append(el('strong',angleReading(picks.slice(0,3),angleMode)))
 if(!compare&&j===3){
  const destination=goalPlacement(guide,drawingGoalDestination?.line)
  drawingGoalDestination=destination
  const buttonCompare=button(en?'Compare angles':'別の角と比べる',()=>{
   tool='equal_angles';$('out').scrollTop=0;controls();hint()
  })
  buttonCompare.id='compareAngle'
  guide.append(buttonCompare)
 }else{
  const labels=en?['Point','Vertex','Point']:['点','頂点','点']
  const seq=el('span',null,'angleSequence'+(j>=3?' secondAngle':''))
  if(compare)seq.append(en?(j<3?'First angle  ':'Second angle  '):(j<3?'1つ目　':'2つ目　'))
  const picked=picks.slice(j<3?0:3)
  for(const [i,label] of labels.entries()){
   if(i)seq.append(' → ')
   seq.append(el(i===picked.length?'b':'span',picked[i]||label))
  }
  guide.append(message?el('span',message,'angleError'):seq)
 }
 box.append(head,guide)
}

// A provisional shape never enters model.objects or the undo stack. Use the
// same numerical constructors and the same SVG hit target as an actual pick.
const previewTools=new Set([
 'line','ray','segment','polygon','perp','parallel','perp_bisector','foot','reflect','point_reflect',
 'midpoint','translate','circle','centered','diameter','compass','arc_midpoint',
 'circumcenter','centroid','orthocenter','inc','excenter','internal_bisector','external_bisector'
])
function constructionPreview(pos,id){
 if(!previewTools.has(tool)||!picks.length||crossing)return []
 const args=picks.map(n=>model.objects.get(n))
 if(!args.every(Array.isArray))return []
 const hit=model.objects.get(id),p=Array.isArray(hit)?hit:pos
 const [a,b]=args,segment=(u,w)=>({u,w})
 try{
  if(tool==='polygon')return [segment(args.at(-1),p)]
  if(signature()[args.length]==='l'){
   // A line can be picked directly (including a triangle side), or by two points.
   const start=model.objects.get(pendingPoints[0])
   const direct=id&&!Array.isArray(hit)?model.figure(id):null
   const l=direct?.kind==='l'?direct.q:start?calc('line',start,p):null
   if(!l)return []
   const result=calc(tool,a,l)
   const shapes=[l,result]
   if(tool==='foot'||tool==='reflect')shapes.push(segment(a,result))
   return shapes
  }
  if(args.some(q=>len(sub(q,p))<eps))return []
  if(tool==='segment'||tool==='ray')return [{u:a,w:p,ray:tool==='ray'}]
  if(!b&&signature().length===3)return [segment(a,p)]
  const value=calc(tool,...args,p)
  if(['centered','diameter','point_reflect','midpoint'].includes(tool))
   return [segment(a,tool==='point_reflect'?value:p),value]
  if(tool==='translate')return [segment(b,p),segment(a,value),value]
  if(tool==='compass')return [segment(b,p),value]
  if(tool.endsWith('bisector')&&b)return [segment(a,b),segment(b,p),value]
  return [value]
 }catch(error){
  // Coincident endpoints or a collinear triple are normal while moving.
  if(!(error instanceof PreviewError))throw error
  return []
 }
}
function constructionPreviewMarkup(shapes,scale){
 const stroke=' stroke-width="'+1.65/scale+'" stroke-dasharray="'+5/scale+' '+4/scale+'"'
 const center=[-x/zoom,-y/zoom],extent=5000/zoom
 return shapes.map(q=>{
  if(Array.isArray(q))return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+4/scale+'" fill="#086cc6" stroke="white" stroke-width="'+1.25/scale+'"/>'
  if(q.o)return '<circle cx="'+q.o[0]+'" cy="'+q.o[1]+'" r="'+q.r+'"'+stroke+'/>'
  let {u,w}=q
  if(q.d){
   const base=foot(center,q),v=mul(q.d,extent)
   u=sub(base,v);w=add(base,v)
  }else if(q.ray)w=add(u,mul(norm(sub(w,u)),len(sub(u,center))+extent))
  return '<polyline points="'+u+' '+w+'"'+stroke+'/>'
 }).join('')
}
let previewFrame=null,previewPointer=null,previewLayer=null
function clearConstructionPreview(){
 if(previewFrame!==null)cancelAnimationFrame(previewFrame)
 previewFrame=null;previewPointer=null
 previewLayer?.remove();previewLayer=null
}
function queueConstructionPreview(e){
 if(!picks.length||crossing||!previewTools.has(tool)||e.pointerType==='touch'||e.buttons)return
 previewPointer={clientX:e.clientX,clientY:e.clientY,id:e.target.closest('[data-id]')?.dataset.id}
 if(previewFrame!==null)return
 previewFrame=requestAnimationFrame(()=>{
  previewFrame=null
  const at=previewPointer,matrix=svg.getScreenCTM()
  if(!at||!matrix||!matrix.a)return clearConstructionPreview()
  const shapes=constructionPreview(world(toSvg(at,matrix)),at.id)
  if(!shapes.length)return clearConstructionPreview()
  if(!previewLayer){
   previewLayer=document.createElementNS('http://www.w3.org/2000/svg','g')
   previewLayer.setAttribute('data-construction-preview','')
   previewLayer.setAttribute('aria-hidden','true')
   previewLayer.setAttribute('pointer-events','none')
   previewLayer.setAttribute('transform','translate('+x+' '+y+') scale('+zoom+')')
   previewLayer.setAttribute('fill','none')
   previewLayer.setAttribute('stroke','#086cc6')
   previewLayer.setAttribute('opacity','.65')
   svg.append(previewLayer)
  }
  previewLayer.innerHTML=constructionPreviewMarkup(shapes,zoom*matrix.a)
 })
}
