'use strict'
const $=id=>document.getElementById(id), code=$('code'), svg=$('canvas')
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const el=(tag,text,cls)=>{
 const node=document.createElement(tag)
 if(text!=null)node.textContent=text
 if(cls)node.className=cls
 return node
}
function button(label,fn,title=''){
 const b=el('button',label)
 b.onclick=fn;b.title=title
 return b
}
const tau=2*Math.PI,initial=[119.4,204,336,378].map(a=>a*Math.PI/180)
let editorLineHeight=26
let angles=initial.slice(),zoom=1.26,x=0,y=0,labels=new Map(),styles=new Map(),invisible=new Set()
let selected='',model,ready=false,job=null,revision=0,coords={},tex={},collapsed=new Map()
let tool='select',picks=[],drag=null
const names=()=>Array.from(model.objects).filter(([,q])=>Array.isArray(q)).map(([n])=>n)
 .concat([...model.parameters].filter(([,m])=>m.op!=='angle'&&!variableOps.includes(m.op)).map(([n])=>n))
const selectedLine=()=>model.lines.get(selected)
function toSvg(e,matrix=svg.getScreenCTM()){
 const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY
 const r=p.matrixTransform(matrix.inverse())
 return [r.x,r.y]
}
const world=([i,j])=>[(i-x)/zoom,(j-y)/zoom]
function project(p){
 const pt=svg.createSVGPoint();[pt.x,pt.y]=add([x,y],mul(p,zoom))
 return pt.matrixTransform(svg.getScreenCTM())
}
function correspondence(ids){
 return ids.slice(0,3).map((v,i)=>v+' → '+ids[i+3]).join('　')
}
// F2 uses the same implicit edge names as the renderer. The Simson
// examples use the first three vertices, irrespective of their spelling.
function baseEdges(scene){
 const {base,unitRow}=scene
 if(!unitRow)return scene.edges
 if(base.length<3||!base.every(n=>scene.objects.has(n)))return []
 const simson=base.length===4&&['simson','simson-pair'].includes(examples[diagramExampleIndex()]?.[1])
 if(base.length!==3&&scene.namesByRow.get(unitRow)?.length!==3&&!simson)return []
 return base.slice(0,3).map((a,j)=>{
  const b=base[(j+1)%3]
  return [a+b,[a,b]]
 })
}
function draw(next){
 clearConstructionPreview()
 const previousWarning=model?.warning
 model=next&&next.objects?next:parse()
 const {objects,base,extra,goal,kind,handles,auxIds,hidden}=model
 const active=new Set([...chosen,...picks,...pendingPoints,selected].filter(Boolean))
 const issue=previewIssue(kind,goal)
 const notice=(model.warningKind==='syntax'?'入力エラー　':'')+(model.warning||'')||model.orderWarning||(issue?'数値例　'+issue:'')
 $('freePreview').hidden=!model.assumption||!!notice
 $('warning').hidden=!notice
 $('warning').textContent=notice
 const blue='#086cc6',black='#1e2730'
 const strokes=[]
 const lesson=typeof lessonDiagram==='function'&&lessonDiagram()
 const marks=[...objects].filter(([n,p])=>Array.isArray(p)&&!hidden.has(n)&&!invisible.has(n))
 // Keep the actual supporting line, even when a user's dragged preview
 // no longer satisfies the goal. Clip only its painted extent.
 function lessonLine(q){
  const ts=marks.map(([,p])=>sub(p,q.a))
   .filter(v=>Math.abs(dot(v,turn(q.d)))<1e-5).map(v=>dot(v,q.d))
  // Include pairwise intersections without forcing three lines to concur.
  if(kind==='concurrent'&&goal.includes(q))for(const other of goal){
   if(Math.abs(dot(q.d,turn(other.d)))<1e-9)continue
   const t=dot(sub(meet(q,other),q.a),q.d)
   if(Math.abs(t)*zoom<2500)ts.push(t)
  }
  if(!ts.length)return null
  const pad=(ts.length===1?75:14)/zoom
  return [Math.min(...ts)-pad,Math.max(...ts)+pad].map(t=>add(q.a,mul(q.d,t)))
 }
 let s='<g transform="translate('+x+' '+y+') scale('+zoom+')">'
 function shape(q,id,col=black,width=1.45,dash=''){
  id=model.viewId(id)
  if(invisible.has(id)||hidden.has(id))return
  const style=styles.get(id)||{}
  let attr
  if(q.o){
   strokes.push(q)
   attr='circle cx="'+q.o[0]+'" cy="'+q.o[1]+'" r="'+q.r+'"'
  }else{
   let pts=q.pts
   if(q.d){
    const o=foot([-x/zoom,-y/zoom],q),d=mul(q.d,5000/zoom)
    pts=lesson?lessonLine(q):[sub(o,d),add(o,d)]
    if(!pts)return
   }else if(q.u)pts=[q.u,q.ray?add(q.u,mul(norm(sub(q.w,q.u)),len(q.u)+len([x,y])/zoom+5000/zoom)):q.w]
   for(let j=1;j<pts.length;j++)strokes.push({start:pts[j-1],end:pts[j]})
   attr='polyline points="'+pts.join(' ')+'"'
  }
  const idAttr=id?' data-id="'+esc(id)+'"':' pointer-events="none"'
  if(id)s+='<'+attr+idAttr+' fill="none" stroke="transparent" stroke-width="'+(13/zoom)+'"/>'
  const stroke=active.has(id)?blue:(style.color||col)
  const pattern=style.pattern===undefined?dash:style.pattern
  s+='<'+attr+idAttr+' fill="none" stroke="'+stroke+'" stroke-width="'+((active.has(id)?2.6:style.width||width)/zoom)+'" stroke-dasharray="'+(pattern||'none')+'"/>'
 }
 if(unitGuide()){
  const ref=unitGuideId()
  const scale=svg.getScreenCTM?.()?.a||1
  if(!extra.has(ref))shape(circle([0,0],unitRadius),ref,'#92aec7',1.2/scale)
  if(!lesson&&![...objects.values()].some(p=>Array.isArray(p)&&len(p)<eps))
   s+='<g pointer-events="none" fill="#637f99" transform="scale('+1/(zoom*scale)+')"><circle r="2.5"/><text x="6" y="15" font-size="13">0</text></g>'
 }else if(!model.unitRow&&base.length&&base.every(n=>objects.has(n))){
  const ref='('+base.slice(0,3).join('')+')'
  if(!extra.has(ref)&&(lesson?lesson.unit&&$('aux').checked:base.length===4||$('aux').checked))shape(circle([0,0],unitRadius),ref)
 }
 if(model.unitRow||base.length===3||$('aux').checked){
  for(const [id,[a,b]] of baseEdges(model)){
   // A polygon's explicit segment replaces the automatic stroke and hit
   // target, including while the user has hidden that segment.
   if(extra.has(id)||extra.has('segment '+a+' '+b)||extra.has('segment '+b+' '+a))continue
   shape({u:objects.get(a),w:objects.get(b)},objects.has(id)?'':id)
  }
 }
 if(typeof illustration25==='function'){
  for(const path of illustration25()){
   const ids=path.includes('-')?path.split('-'):Array.from(path)
   if(ids.every(n=>objects.has(n)&&!invisible.has(n)&&!hidden.has(n))){
    const side=ids.length>2
    const focus=lesson.focus?.includes(path)
    shape({pts:ids.map(n=>objects.get(n))},'',focus?blue:side?black:'#657e97',focus?2.2:side?1.8:1.35,
     lesson.dashes?.includes(path)?'6 4':'')
   }
  }
 }
 // A lesson may illustrate an incenter using its distance to a named side.
 // This is only a guide. It adds no construction or tangency assumption.
 if($('aux').checked&&lesson?.incircles)for(const ids of lesson.incircles){
  const [o,a,b]=ids.map(n=>objects.get(n))
  if(![o,a,b].every(Array.isArray)||len(sub(b,a))<=eps)continue
  const r=Math.abs(dot(sub(o,a),turn(norm(sub(b,a)))))
  if(Number.isFinite(r)&&r>eps)shape(circle(o,r),'','#607e99',1.55)
 }
 for(const [name,tri] of model.triangles){
  if(!objects.has(name)||hidden.has(name)||invisible.has(name))continue
  const pts=tri.ids.map(id=>objects.get(id))
  if(selected===name)shape({pts:[...pts,pts[0]]},'',blue,1.7)
  if(tri.op.endsWith('bisector')&&$('aux').checked){
   shape({pts},'','#778596',1.1,'4 4')
  }
 }
 const goalCircle=kind==='on_circle'&&goal&&auxIds.get(goal[1])
 if($('aux').checked)for(const q of model.aux){
  const id=auxIds.get(q)
  if(lesson){
   if(id!==goalCircle&&lesson.circles?.includes(id))shape(q,id,lesson.focus?.includes(id)?blue:'#607e99',1.55,'4 4')
   continue
  }
  if(q.o&&len(q.o)<eps&&Math.abs(q.r-unitRadius)<eps&&base.length)continue
  if(q.d&&(model.edges.has(id)||model.edges.has(id.split('').reverse().join(''))))continue
  if(q.u&&Array.from(extra.values()).some(t=>t.u===q.u&&t.w===q.w))continue
  if(!id||!q.d)shape(q,id||'','#6d8094',1.2,'4 4')
  else shape(q,id,'#89919b',1,'5 4')
 }
 if(!lesson&&$('aux').checked)for(const {u,w,l} of model.feet){
  const d=sub(u,w)
  if(len(d)<eps)continue
  let side=l.d
  if(l.end){
   const t=dot(sub(w,l.a),l.d)
   if(t<0||t>len(sub(l.end,l.a)))shape({u:w,w:t<0?l.a:l.end},'','#697889',1.2,'4 4')
   if(t>len(sub(l.end,l.a))/2)side=mul(side,-1)
  }
  const f=mul(norm(d),11/zoom),g=mul(side,11/zoom)
  shape({pts:[add(w,f),add(add(w,f),g),add(w,g)]},'','#697889',1.1)
 }
 const lineLabels=lesson?.lineLabels
 const guideColor='#116760'
 for(const [n,q] of objects)if(type(q)!=='p')shape(q,n,lineLabels?.[n]?guideColor:black,lineLabels?.[n]?1.85:1.45)
 function compareFigures(points,op,count=points.length){
  const half=count/2
  for(const offset of [0,half]){
   const group=points.slice(offset,offset+half)
   if(group.length<2||group.some(p=>!p))continue
   const trace=pts=>shape({pts},'',offset?'#b25106':blue,2.4,offset?'7 3':'')
   if(op==='equal_product'){
    for(let i=0;i+1<group.length;i+=2)trace(group.slice(i,i+2))
   }else trace(group.length===half?[...group,group[0]]:group)
  }
 }
 const picking=tool.split(' ').pop()
 const preview=compareOps.includes(picking)&&picks.length>0
 for(const [n,m] of model.parameters)if(!preview&&(selected===n||model.goal&&model.references.get(model.rowsGoal)?.has(n))){
  if(similarRatios.includes(m.op))compareFigures(m.points)
  else for(let i=0;i<m.points.length;i+=2)shape({pts:m.points.slice(i,i+2)},'',blue,2)
 }
 for(const [n,q] of extra)shape(q,n,q.u?'#526780':black,1.4)
 if(preview)compareFigures(picks.map(n=>objects.get(n)),picking,signature().length)
 else if(goal&&!anglePicking()){
  if(compareOps.includes(kind))compareFigures(goal,kind)
  else if(['rect','rectangle','equilateral'].includes(kind))shape({pts:[...goal,goal[0]]},'',blue,2)
  else if(kind==='collinear'||kind==='cyclic'){
   // Draw a reference through the defining points only. Never move the test point.
   const [a,b,c]=goal,ab=sub(b,a),length=len(ab)
   if(length>eps){
    const axis=mul(ab,1/length),height=Math.abs(dot(turn(axis),sub(c,a)))
    if(kind==='collinear'){
     const t=dot(axis,sub(c,a)),pad=32/zoom
     shape({pts:[add(a,mul(axis,Math.min(0,t)-pad)),add(a,mul(axis,Math.max(length,t)+pad))]},'',blue,2,'6 4')
    }else if(height>eps&&!hidden.has(model.cyclicGuide)&&!invisible.has(model.cyclicGuide)){
     try{
      const o=circum(a,b,c),r=len(sub(a,o))
      if(Number.isFinite(r)&&r>eps)shape(circle(o,r),'',blue,2,'6 4')
     }catch(error){
      if(!(error instanceof PreviewError))throw error
     }
    }
   }
  }else if(kind==='on_line'||kind==='on_circle'){
   const q=goal[1],id=Array.from(objects).find(([,obj])=>obj===q)?.[0]||auxIds.get(q)||''
   if(!hidden.has(model.viewId(id))&&!invisible.has(model.viewId(id)))shape(q,'',blue,2,'6 4')
  }else if(kind==='equal_length'){shape({pts:goal.slice(0,2)},'',blue,2);shape({pts:goal.slice(2)},'',blue,2)}
  else for(const q of goal)if(type(q)!=='p'){
   const id=Array.from(objects).find(([,obj])=>obj===q)
   shape(q,id?id[0]:auxIds.get(q)||'',blue,2)
  }
 }
 const readings=$('angleReadings')
 readings.textContent=''
 if(tool==='polygon'&&picks.length>1){
  const path=picks.map(n=>objects.get(n))
  if(path.every(Array.isArray))shape({pts:path},'',blue,2,'5 4')
 }
 if(anglePicking())s+=angleMarks(picks,angleMode)
 else if(tool==='select'&&model.anglePair){
  const {ids,mode}=model.anglePair
  s+=angleMarks(ids,mode)
  for(const i of [0,3])readings.append(el('span',angleReading(ids.slice(i,i+3),mode)))
  if(mode!=='ordinary')readings.append(el('span','mod '+mode))
 }
 // On a narrow diagram keep vertex labels readable and scale their offsets
 // in the same units. Stored label positions remain independent of viewport.
 const labelScale=lesson||anglePicking()||model.anglePair?Math.max(1,.62/(svg.getScreenCTM?.()?.a||1)):1
 const placed=[]
 // Work in scaled drawing coordinates. Manual offsets are in pixels and
 // take precedence, including labels later in the construction order.
 for(const [name,[a,b]] of marks)if(labels.has(name)){
  const [u,v]=mul(labels.get(name),labelScale)
  placed.push([a*zoom+u,b*zoom+v,(8+name.length*6)*labelScale])
 }
 function strokeDistance(x,y,stroke){
  if(stroke.o)return Math.abs(Math.hypot(x-stroke.o[0]*zoom,y-stroke.o[1]*zoom)-stroke.r*zoom)
  const {start,end}=stroke
  const dx=(end[0]-start[0])*zoom,dy=(end[1]-start[1])*zoom
  const u=x-start[0]*zoom,v=y-start[1]*zoom
  const t=Math.max(0,Math.min(1,(u*dx+v*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(u-t*dx,v-t*dy)
 }
 function placeLabel(name,[a,b],theta){
  const width=(8+name.length*6)*labelScale
  let best,score=Infinity
  for(const offset of [0,1,-1,2,-2,3,-3,4]){
   const t=theta+offset*Math.PI/4,u=(width+7*labelScale)*Math.cos(t),v=22*labelScale*Math.sin(t)
   const x=a*zoom+u,y=b*zoom+v
   const overlap=placed.filter(([p,q,w])=>Math.abs(x-p)<width+w&&Math.abs(y-q)<23*labelScale).length
   const near=marks.filter(([,p])=>Math.abs(p[0]*zoom-x)<width+4&&Math.abs(p[1]*zoom-y)<16*labelScale).length
   const clearance=Math.min(16,width-2)
   let gap=clearance
   for(const stroke of strokes)gap=Math.min(gap,strokeDistance(x,y,stroke))
   const cost=overlap*3+near+(clearance-gap)/clearance
   if(cost<score){best=[u,v];score=cost}
   if(!cost)break
  }
  placed.push([a*zoom+best[0],b*zoom+best[1],width])
  return best
 }
 // Separate the hit area from the printed radius, keeping labels readable at any zoom.
 for(const [n,q] of objects){
  if(type(q)!=='p'||invisible.has(n)||hidden.has(n))continue
  const [a,b]=q,theta=Math.atan2(b,a),sel=active.has(n)
  const [u,w]=labels.has(n)?mul(labels.get(n),labelScale):placeLabel(n,q,theta)
  const imagePoint=!preview&&goal&&compareOps.includes(kind)&&goal.slice(goal.length/2).includes(q)&&!goal.slice(0,goal.length/2).includes(q)
  const c=sel?blue:(styles.get(n)||{}).color||(imagePoint?'#b25106':!preview&&goal&&goal.includes(q)?blue:'#111820')
  s+='<g transform="translate('+a+' '+b+') scale('+1/zoom+')" data-id="'+n+'">'
  if(sel)s+='<circle r="10" fill="#d6ebff" stroke="'+blue+'"/>'
  s+='<circle r="'+4*labelScale+'" fill="'+c+'"/><circle class="hit" r="'+(anglePicking()?15:10)*labelScale+'" fill="transparent"/>'
  s+='<text data-label="'+n+'" data-label-scale="'+labelScale+'" x="'+u+'" y="'+(w+7*labelScale)+'" font-family="Times New Roman,Liberation Serif,serif" font-style="italic" font-size="'+23*labelScale+'" text-anchor="middle" stroke="white" stroke-width="3" paint-order="stroke" fill="'+c+'">'+n.replace(/_([a-zA-Z0-9]+)/g,'<tspan font-size="'+15*labelScale+'" baseline-shift="sub">$1</tspan>').replace(/'/g,'′')+'</text></g>'
 }
 // Place each bisector name beside its visible segment. Recompute after
 // dragging so the lettering stays next to the actual line.
 for(const [id,[from,to,symbol]] of Object.entries(lineLabels||{})){
  if(!objects.get(id)?.d||hidden.has(id)||invisible.has(id))continue
  const a=objects.get(from),b=objects.get(to)
  if(!a||!b||len(sub(a,b))*zoom<45*labelScale)continue
  const d=sub(b,a),normal=turn(norm(d))
  let best=null,score=-Infinity
  for(const t of [.55,.38,.72,.25])for(const sign of [1,-1]){
   const [cx,cy]=add(mul(add(a,mul(d,t)),zoom),mul(normal,sign*18*labelScale))
   if(Math.max(Math.abs(cx+x),Math.abs(cy+y))>332)continue
   if(placed.some(([p,q,w])=>Math.abs(cx-p)<w+9*labelScale&&Math.abs(cy-q)<25*labelScale))continue
   const gap=strokes.reduce((g,l)=>Math.min(g,strokeDistance(cx,cy,l)),16*labelScale)
   if(gap>score){best=[cx,cy];score=gap}
  }
  if(!best)continue
  const [cx,cy]=best
  placed.push([cx,cy,12*labelScale])
  const color=styles.get(id)?.color||guideColor
  s+='<text data-line-label="'+esc(id)+'" pointer-events="none" x="'+cx/zoom+'" y="'+(cy+7*labelScale)/zoom+'" text-anchor="middle" font-family="Times New Roman,Liberation Serif,serif" font-style="italic" font-size="'+25*labelScale/zoom+'" stroke="white" stroke-width="'+3/zoom+'" paint-order="stroke" fill="'+esc(color)+'">'+esc(symbol)+'</text>'
 }
 svg.innerHTML=s+crossMarkers()+'</g>'
 if(!next&&previousWarning!==model.warning){paint();pointRows();policy()}
 $('fit').textContent=Math.round(zoom/1.26*100)+'%'
}
function policy(){
 const {kind,strict}=model
 if(kind==='equal_area'&&model.goal?.length===8){
  $('policy').textContent='辺が交差しない四角形の頂点を、辺に沿って順に選ぶ'
  return
 }
 if(similarGoals.includes(kind)&&model.goal){
  const toggle=button(strict?'面積 0 を除く':'面積 0 も含む',()=>{
   const rows=code.value.split('\n'),i=model.rowsGoal-1
   rows[i]=rows[i].replace(/^(\s*prove\s+)(?:strict\s+)?/,(_,start)=>start+(strict?'':'strict '))
   code.value=rows.join('\n');changed()
  },'両方の三角形の面積が 0 でないことも示すか切り替える')
  toggle.id='strictToggle'
  $('policy').textContent='';$('policy').append(toggle)
  return
 }
 $('policy').textContent=['rectangle','rect','equilateral'].includes(kind)?
  strict?'長さ 0 の辺を除く':'長さ 0 の辺も含む':''
}
function paint(){
 starterPreview()
 const warningLine=parseInt(model.warning),fix=typoFix(warningLine)
 const keywords=['area_signed','angle_directed','var_real','var_unit','real_var','unit_var','assume','let','real','conj','abs2','re','im','angle','dangle','arg','area','mod','left','right','forward','backward','unique','external','internal','triangle','cyclic','order','point','draw','hide','unit','var','realvar','unitvar','on','prove','calculate','strict']
 $('paint').innerHTML=code.value.split('\n').map((line,i)=>{
  const parts=line.split('#')
  const body=parts.shift()
  const highlight=body.replace(/[A-Za-z_][A-Za-z_0-9'′]*|[0-9]+|./g,(s,j)=>{
   if(fix&&warningLine===i+1&&j===fix.start&&s===fix.word)return '<b class="typo">'+esc(s)+'</b>'
   if(/^\d/.test(s))return '<strong>'+s+'</strong>'
   if(keywords.includes(s))return '<em>'+s+'</em>'
   if([grammar,branches,targets].some(map=>Object.prototype.hasOwnProperty.call(map,internal29(s)))||['segment','ray'].includes(s))return '<b>'+s+'</b>'
   if(/^[A-Za-z]/.test(s)&&/^\s*=/.test(body.slice(j+s.length)))return '<mark>'+s+'</mark>'
   return esc(s)
  })
  const cls=i+1===selectedLine()?'chosen':model.warningKind!=='numeric'&&parseInt(model.warning)===i+1?'invalid':''
  const tri=model.triangles.get(model.namesByRow.get(i+1)?.[0])
  const heavy=heavyBisector(tri)
  return '<span class="'+cls+'"><i>'+(i+1)+(heavy?weightSvg:'')+'</i>'+highlight+(parts.length?'<u>#'+esc(parts.join('#')).replace(/^(\s*@(aux|problem)\b)/,'<b>$1</b>')+'</u>':'')+'</span>'
 }).join('\n')+'\n '
 scrollCode()
}
function scrollCode(){
 $('paint').scrollTop=code.scrollTop;$('paint').scrollLeft=code.scrollLeft
}
code.onscroll=scrollCode
function cursor(){
 const rows=code.value.slice(0,code.selectionStart).split('\n')
 $('pos').textContent='行 '+rows.length+'、列 '+(rows[rows.length-1].length+1)
 return rows.length
}
function select(n,from=''){
 if(from!=='canvas')chosen=[]
 selected=n||''
 draw(model);paint()
 for(const row of $('points').children){
  row.classList.toggle('selected',row.dataset.name===n)
  if(n===row.dataset.name&&from!=='coords')row.scrollIntoView({block:'nearest'})
 }
 if(from!=='code'&&selectedLine()){
  const j=(selectedLine()-1)*editorLineHeight
  if(j<code.scrollTop||j+45>code.scrollTop+code.clientHeight)code.scrollTop=Math.max(0,j-64)
 }
 hint()
}
function followCode(){
 const i=cursor(),list=model.namesByRow.get(i)||[]
 if(!job&&model.goals.length>1&&i!==model.rowsGoal&&model.goals.some(g=>g.line===i)){
  $('goalRows').value=String(i)
  $('goalRows').onchange()
 }
 const token=code.value.slice(0,code.selectionStart).match(/[a-zA-Z0-9_'′]+$/)
 const id=(token?token[0]:'')+(code.value.slice(code.selectionStart).match(/^[a-zA-Z0-9_'′]+/)||[''])[0]
 select(model.objects.has(id)?id:list.find(n=>!model.lets.has(n)),'code')
}
code.onclick=followCode
code.onkeyup=e=>{cursor();if(e.key.startsWith('Arrow')&&!e.isComposing&&$('menu').hidden)followCode()}
let coordState=''
let rootDefs={},rootTex={}
function forgetCoordinates(){
 coordState=''
 coords={};tex={};rootDefs={};rootTex={}
 if($('formulaView').open)$('formulaView').close()
 $('setup').textContent=''
}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
// Follow whole identifiers, including roots inside earlier root definitions.
function definitionsFor(raw){
 const seen=new Set(),ids=[]
 function visit(expr){
  for(const id of String(expr).match(/[a-zA-Z_][a-zA-Z0-9_'′]*/g)||[]){
   if(seen.has(id)||!own(rootDefs,id))continue
   seen.add(id);visit(rootDefs[id]);ids.push(id)
  }
 }
 visit(raw)
 return ids
}
function withDefinitions(n,ids){
 const latex=own(tex,n)&&ids.every(k=>own(rootTex,k))
 if(!latex)return [coords[n],...ids.map(k=>k+' = '+rootDefs[k])].join('\n')
 return ['\\begin{gathered}',[tex[n],...ids.map(k=>rootTex[k])].join(' \\\\\n'),'\\end{gathered}'].join('\n')
}
async function copyFormula(value){
 const host=$('formulaView').open?$('formulaBody'):document.body
 const field=el('textarea')
 field.value=value;field.className='copyBuffer';field.readOnly=true
 field.setAttribute('aria-label','コピーする式')
 const prev=document.activeElement
 host.append(field);field.select()
 // Some local WebViews only allow synchronous copying during a click.
 let copied=false
 try{copied=document.execCommand('copy')}catch{}
 if(!copied)try{await navigator.clipboard.writeText(value);copied=true}catch{}
 if(copied){
  field.remove();if(prev&&prev.isConnected)prev.focus({preventScroll:true})
  notice('コピー済み')
 }else{
  field.className='copyManual';field.focus();field.select()
  field.onblur=()=>field.remove()
  notice('Ctrl+C でコピー')
 }
}
function rootList(parent,ids){
 for(const k of ids){
  const line=el('div',null,'equation')
  if(own(rootTex,k))line.append(renderMath(rootTex[k]))
  else line.textContent=k+' = '+rootDefs[k]
  parent.append(line)
 }
}
function viewFormula(n){
 const panel=$('formulaView'),body=$('formulaBody'),ids=definitionsFor(coords[n])
 $('formulaTitle').textContent=n+'　'+(model.parameters.has(n)?'測定値':'複素座標')
 body.textContent=''
 const row=el('div',null,'equation')
 if(own(tex,n))row.append(renderMath(tex[n]))
 else row.textContent=coords[n]
 const buttons=el('div',null,'copyActions')
 buttons.append(button(own(tex,n)?'LaTeX をコピー':'式をコピー',()=>copyFormula(own(tex,n)?tex[n]:coords[n])))
 if(ids.length){
  buttons.append(button('定義ごとコピー',()=>copyFormula(withDefinitions(n,ids))))
  body.append(row,el('strong','正の平方根'))
  rootList(body,ids)
 }else body.append(row)
 body.append(buttons)
 panel.showModal()
}
function syncPointEye(eye,n){
 const locked=model.hidden.has(n)
 const shown=!locked&&!invisible.has(n)
 eye.disabled=locked
 eye.title=locked?proofLanguage(n+' はコードの hide で非表示',n+' is hidden by hide in the code'):
  shown?proofLanguage(n+' を隠す','Hide '+n):proofLanguage(n+' を表示','Show '+n)
 eye.setAttribute('aria-label',eye.title)
 eye.dataset.state=locked?'locked':shown?'shown':'hidden'
 eye.innerHTML=icon(shown?'visible':'hide')
}
function syncPointEyes(){
 for(const eye of $('points').querySelectorAll?.('.pointEye')||[])syncPointEye(eye,eye.dataset.point)
}
function pointRows(){
 const roots=$('roots')
 roots.textContent=''
 if(Object.keys(rootDefs).length){
  const box=el('details')
  box.append(el('summary','正の平方根 ('+Object.keys(rootDefs).length+')'))
  rootList(box,Object.keys(rootDefs));roots.append(box)
 }
 const scroll=$('coords').scrollTop
 $('points').textContent=''
 for(const [n,m] of model.parameters)if(m.op==='var'||m.op==='realvar'){
  const row=el('div'),parts=m.op==='var'?['re('+n+')','im('+n+')']:[n]
  row.title=proofLanguage('図の数値例','Preview values')
  parts.forEach((title,i)=>{
   const label=el('label',title+' '),input=el('input')
   input.type='number';input.step='any';input.style.width='6em'
   input.value=m.value[i];input.setAttribute('aria-label',title)
   input.onchange=()=>{
    if(!input.isConnected||!Number.isFinite(input.valueAsNumber))return
    const next=model.parameters.get(n).value.slice()
    next[i]=input.valueAsNumber
    variableValues.set(n,next);draw();checkpoint()
   }
   label.append(input,' ');row.append(label)
  })
  $('points').append(row)
 }else if(m.op==='angle'||m.op==='unitvar'){
  const title=m.op==='unitvar'?'arg('+n+')':n
  const label=el('label',title+'（数値例） '),input=el('input')
  input.type='number';input.value=m.value;input.style.width='6em'
  input.onchange=()=>{
   if(!input.isConnected||!Number.isFinite(input.valueAsNumber))return
   angleValues.set(n,input.valueAsNumber);draw();checkpoint()
  }
  label.append(input,' °');$('points').append(label)
 }
 for(const n of names()){
  const measure=model.parameters.get(n)
  if(measure&&similarRatios.includes(measure.op)){
   $('points').append(el('div',toolNames[measure.op]+'　像 ÷ 元　'+correspondence(measure.ids),'ratioInfo'))
  }
  const row=el('div',null,'row'+(n===selected?' selected':''))
  row.dataset.name=n;row.onclick=()=>select(n,'coords')
  const has=Object.prototype.hasOwnProperty.call(coords,n),value=has?String(Object.prototype.hasOwnProperty.call(tex,n)?tex[n]:coords[n]):''
  const fold=value.length>=60&&(collapsed.has(n)?collapsed.get(n):value.length>125)
  const arrow=button(!has?'':fold?'▸':'▾',e=>{e.stopPropagation();collapsed.set(n,!fold);pointRows()},'折り畳み / 展開')
  arrow.disabled=!has
  arrow.className='coordFold'
  arrow.hidden=!has||value.length<60
  const label=el('span',n,'symbol')
  const formula=el('div',null,'formula')
  if(!has){
   const title=measure?proofLanguage(n+' の値を計算','Calculate '+n):
    proofLanguage(n+' の複素座標を計算','Calculate the complex coordinate of '+n)
   const calc=button(coordState||'',()=>compute([n]),title)
   if(!coordState){
    calc.ariaLabel=title
    calc.innerHTML='<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2.5" y="1.5" width="11" height="13" rx="1.5"/><path d="M5 4h6v2H5zM5 9h1m1.5 0h1m1.5 0h1M5 12h1m1.5 0h1m1.5 0h1"/></svg>'
   }
   formula.append(calc)
  }else if(fold)formula.append(button('式を表示',()=>{collapsed.set(n,false);pointRows()}))
  else if(Object.prototype.hasOwnProperty.call(tex,n))formula.append(renderMath(value))
  else formula.textContent=value
  if(has){
   const open=e=>{e.stopPropagation();select(n,'coords');viewFormula(n)}
   if(fold)formula.children[0].onclick=open
   else{
    formula.tabIndex=0;formula.title='拡大・定義・コピー'
    formula.onclick=open
    formula.onkeydown=e=>{if(e.key==='Enter')open(e)}
   }
  }
  const ids=has?definitionsFor(coords[n]):[]
  const copy=button('',e=>{
   e.stopPropagation()
   copyFormula(ids.length?withDefinitions(n,ids):value)
  },ids.length?'根の定義ごとコピー':own(tex,n)?'LaTeX をコピー':'式をコピー')
  copy.className='copy';copy.innerHTML=icon('copy');copy.disabled=!has
  const center=model.centers.get(n)
  if(center&&!center.onUnit){
   const mark=weight()
   mark.onclick=e=>{e.stopPropagation();$('info').textContent=costTip();$('dialog').showModal()}
   label.append(mark)
  }
  const eye=button('',e=>{
   e.stopPropagation()
   hideObject(n)
  })
  eye.className='pointEye'
  eye.dataset.point=n
  if(!measure){
   syncPointEye(eye,n)
   row.append(eye)
  }
  row.append(arrow,label,el('span','='),formula,copy)
  $('points').append(row)
 }
 $('coords').scrollTop=scroll
}
function detail(title,body,open=false){
 if(!body)return
 const d=el('details');d.open=open;d.append(el('summary',title),body);$('extra').append(d)
}
// Both presentations are derived from the response. The preview is never
// substituted for missing evidence, even when the goal looks identical.
// Expand only engine notation. User-defined names and the proof data stay intact.
function expandProof(text,syntax=false){
 return text.replace(/\b([KSN])\(((?:[^(),\n]|\([^()\n]*\))+)(?:,\s*((?:[^(),\n]|\([^()\n]*\))+))?\)/g,
  (raw,op,u,v)=>{
   if(op==='N')return v?raw:syntax?'abs2('+u+')':'|'+u+'|²'
   if(!v)return raw
   const part=op==='K'?'Im':'Re'
   if(syntax)return part.toLowerCase()+'(conj('+u+')*('+v+'))'
   return part+'(conj('+u+') · '+(/^[\w₀-₉′']+$/.test(v)?v:'('+v+')')+')'
  })
}
// A synthetic center belongs to this goal only, even when two goals share a label.
function circleNotation(proof,goal){
 const cmd=goal?.split('#')[0].trim().match(/^prove\s+on_circle\s+(\S+)\s+(.+)$/)
 const eq=proof?.equation?.match(/^abs2\((\S+) - (O_circle_*)\) - abs2\((\S+) - \2\) = 0$/)
 if(!cmd||!eq||cmd[1]!==eq[1]||!own(proof.definitions||{},eq[2]))return
 const name=eq[2],circle=cmd[2].trim()
 let base
 if(expressionName.test(circle))base=mathName(circle)
 else if(/^\([A-Za-z0-9_'′ ,]+\)$/.test(circle)){
  const inner=circle.slice(1,-1).trim()
  if(!/[_, ]/.test(inner))base=circle
  else{
   try{
    const names=/[, ]/.test(inner)?inner.split(/[, ]+/):triple29(inner,model.objects)
    base='('+names.map(mathName).join('\\,')+')'
   }catch{return}
  }
 }else return
 return {name,tex:'{'+base+'}_{\\mathrm{center}}',label:circle+' ('+proofLanguage('中心','center')+')'}
}
function checkedEquation(raw,center,bindings){
 // Resolve the synthetic center as an identifier before TeX conversion. A
 // user-defined point such as O_circle' shares its prefix, but is distinct.
 const name=id=>id===center?.name?center.tex:bindings?expressionNameTex(id,bindings):mathName(id)
 const det=raw.match(/^det\(\[(.+)\]\) = 0$/)
 if(!det)return expressionPreview(expandProof(raw,true).replace(/−/g,'-'),true,()=>{},false,name)
 const rows=det[1].split('], [').map(row=>row.split(', '))
 check(rows.every(row=>row.length===rows.length),'det')
 const body=rows.map(row=>row.map(cell=>expressionPreview(cell,false,()=>{})).join(' & '))
 return '\\begin{vmatrix}'+body.join(' \\\\ ')+'\\end{vmatrix}=0'
}
// Each cell is a standalone expression. Use the same checked TeX for
// display and copying, without relying on stretchy MathML table fences.
function renderEquation(tex){
 if(!tex.startsWith('\\begin{vmatrix}')||!tex.endsWith('\\end{vmatrix}=0'))return renderMath(tex)
 const rows=tex.slice('\\begin{vmatrix}'.length,-'\\end{vmatrix}=0'.length).split(' \\\\ ').map(row=>row.split(' & '))
 if(!rows.every(row=>row.length===rows.length))return renderMath(tex)
 const wrapper=el('span',null,'detEquation'),grid=el('span',null,'detGrid')
 grid.style.gridTemplateColumns='repeat('+rows.length+',max-content)'
 grid.setAttribute('role','math')
 grid.setAttribute('aria-label',proofLanguage('行列式','Determinant')+' '+rows.length+' × '+rows.length)
 for(const row of rows)for(const cell of row)grid.append(renderMath(cell))
 wrapper.append(grid,renderMath('=0'))
 return wrapper
}
function notationGuide(text){
 const lang=proofLanguage,box=el('div',null,'notation')
 function note(formula,ja,en){
  const row=el('div')
  if(formula)row.append(renderMath(formula),el('br'))
  row.append(lang(ja,en));box.append(row)
 }
 if(/\bdir\s*\(/.test(text))note('', 'dir(l) は直線 l の方向ベクトルを表す。','dir(l) denotes a direction vector of the line l.')
 if(box.children.length)detail(lang('記号の意味','Notation'),box,true)
}
// Typeset known indexed names only, leaving diagnostics and other text alone.
function indexedLabel(node,text){
 if(!text.includes('_')){node.textContent=text;return}
 node.textContent=''
 for(const token of text.split(/([A-Za-z][A-Za-z0-9_]*['′]*)/g)){
  const indexed=token.includes('_')&&(model.objects.has(token)||model.parameters.has(token))
  node.append(indexed?renderMath(mathName(token)):token)
 }
}
function evidenceLine(parent,label,raw,tex,compact=false){
 const head=el('div',label,'evidenceLabel')
 if(label.includes('_')){
  const title=el('span')
  indexedLabel(title,label)
  head.textContent=''
  head.append(title)
 }
 const copy=button('',()=>copyFormula(tex||raw),tex?'LaTeX をコピー':'式をコピー')
 copy.className='copy';copy.innerHTML=icon('copy')
 const line=el('div',null,'evidenceMath')
 head.hidden=compact
 if(!compact)head.append(copy)
 line.tabIndex=0
 line.append(tex?renderEquation(tex):el('code',raw))
 if(compact)line.append(copy)
 parent.append(head,line)
}
function texText(text){
 return '\\text{'+text.replace(/[\\{}#$%&_~^]/g,c=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]||'\\'+c))+'}'
}
// Only typeset recognized notation. Unknown diagnostics remain intact.
function conditionMath(s){
 const raw=s.replace(/^分母 /,'').replace(/−/g,'-')
 const dirs=raw.match(/^K\(dir\((\w+)\),dir\((\w+)\)\) ≠ 0$/)
 if(dirs&&dirs.slice(1).every(n=>expressionName.test(n))){
  const [l,m]=dirs.slice(1).map(mathName)
  return '\\operatorname{Im}(\\overline{\\operatorname{dir}('+l+')}\\,\\operatorname{dir}('+m+')) \\ne 0'
 }
 if(!raw.endsWith(' ≠ 0'))return ''
 // Keep the imaginary constant distinct from I and a later user-defined i.
 let marker='ImaginaryUnit'
 while(raw.includes(marker))marker+='_'
 const name=id=>id===marker?'\\mathrm{i}':mathName(id)
 try{return expressionPreview(expandProof(raw,true).replace('≠','!=').replaceAll('ⅈ',marker),true,()=>{},false,name)}catch{return ''}
}
// The engine owns the verdict and groups equivalent obligations. Only shorten
// their labels here. Retain every formula, source and reason in the disclosure.
function proofLanguage(ja,en){return typeof english!=='undefined'&&english?en:ja}
function proofMessage(s){
 if(typeof s!=='string')return s
 const translated=typeof translate==='function'?translate(s):s
 return expandProof(translated.replace(/の方向の K/g,'の方向ベクトルの行列式').replace(/K of directions of lines/g,'Determinant of the direction vectors of lines').replace(/^(?:K\(u,v\)|N\(u\)) = [^。.]+[。.]\s*/, ''))
}
function conditionLabel({text,sources=[],code:predicate,args=[]}){
 const lang=proofLanguage
 const distinct=(a,b)=>lang(a+' と '+b+' は異なる',a+' and '+b+' are distinct')
 const meet=(a,b)=>lang(a+' と '+b+' は一点で交わる',a+' and '+b+' meet in one point')
 const triangle=(a,b,c)=>lang(a+', '+b+', '+c+' は一直線上にない',a+', '+b+', '+c+' are not collinear')
 const differentCenters=(a,b)=>lang('円 '+a+' と '+b+' の中心は異なる','Circles '+a+' and '+b+' have distinct centers')
 const at=sources.map(proofMessage).join(', ')
 function denominator(expr){
  if(expr.length<=22)return lang('分母 ','Denominator ')+expandProof(expr)+' ≠ 0'
  return (at?at+' · ':'')+lang('分母が 0 でない','The denominator is nonzero')
 }
 const [a,b,c]=args
 if(predicate){
  switch(predicate){
   case 'distinct':if(b)return distinct(a,b);break
   case 'circle_exists':
   case 'noncollinear':if(c)return triangle(a,b,c);break
   case 'finite_intersection':
   case 'nonparallel':if(b)return meet(a,b);break
   case 'point_off_center':if(b)return lang(b+' は円 '+a+' の中心と異なる',b+' differs from the center of circle '+a);break
   case 'distinct_centers':if(b)return differentCenters(a,b);break
   case 'not_tangent':if(c)return lang(a+' と '+b+' は '+c+' で接しない',a+' and '+b+' are not tangent at '+c);break
   case 'positive_discriminant':if(b)return lang(a+' と '+b+' は二点で交わる',a+' and '+b+' intersect in two distinct points');break
   case 'external_point':if(b)return lang(b+' は円 '+a+' の外にある',b+' lies outside circle '+a);break
   case 'cyclic_order':if(c)return lang('反時計回りに ','Counterclockwise order ')+args.join(' → ');break
   case 'denominator':if(a)return denominator(a);break
   case 'positive':if(a)return lang(a+' の符号条件（> 0）','Positivity condition for '+a);break
  }
  if(predicate!=='nonzero')return proofMessage(text)
 }
 // Legacy responses carry no argument list. Match entire known forms only.
 const diff=text.match(/^([\w'′]+)−([\w'′]+) ≠ 0$/)
 if(diff)return distinct(diff[2],diff[1])
 const area=text.match(/^K\(([\w'′]+)−([\w'′]+),([\w'′]+)−\2\) ≠ 0$/)
 if(area)return triangle(area[2],area[1],area[3])
 const centers=text.match(/^center\((.+)\)−center\((.+)\) ≠ 0$/)
 if(centers)return differentCenters(centers[2],centers[1])
 const dirs=text.match(/^K\(dir\((.+)\),dir\((.+)\)\) ≠ 0$/)
 if(dirs)return meet(proofMessage(dirs[1]),proofMessage(dirs[2]))
 const pivot=text.match(/^存在の追加条件 直線 ([123]),([123]) の方向の K = .+ ≠ 0$/)
 if(pivot){
  const refs=goalText()?.split('#')[0].trim().split(/\s+/)
  if(refs?.length===5&&refs[1]==='concurrent')return meet(refs[1+Number(pivot[1])],refs[1+Number(pivot[2])])
  return meet(lang('直線 ','Line ')+pivot[1],lang('直線 ','line ')+pivot[2])
 }
 if(/^分母 .+ ≠ 0$/.test(text))return denominator(text.slice(3,-4))
 return proofMessage(text)
}
function revealConditionLine(line,name=''){
 const rows=code.value.split('\n')
 if(!Number.isInteger(line)||line<1||line>rows.length)return
 if(widePanel)widen(widePanel)
 document.body.classList.remove('hideLeft')
 selectPane25('left')
 const start=rows.slice(0,line-1).reduce((sum,row)=>sum+row.length+1,0)
 const row=rows[line-1]
 const token=name&&Array.from(row.split('#')[0].matchAll(/[A-Za-z][A-Za-z0-9_'′]*/g)).find(m=>m[0]===name)
 const col=token?token.index:0
 code.focus()
 code.setSelectionRange(start+col,start+col+(token?name.length:row.length))
 code.scrollTop=Math.max(0,(line-2)*editorLineHeight)
 code.scrollLeft=Math.max(0,col*parseFloat(getComputedStyle(code).fontSize)*.6-code.clientWidth*.45)
 scrollCode()
 followCode()
}
function showConditions(r){
 const groups=(r.condition_groups||[]).filter(g=>g.kind==='additional'||g.kind==='diagnostic')
 const pending=$('pending')
 pending.textContent=''
 // Older adapters supply only pending. Their free-form diagnostics are not
 // reliably parseable and must never be mistaken for proved conditions.
 if(!groups.length){
  const notices=[...new Set(r.pending||[])]
  pending.textContent=notices.map(proofMessage).join('\n')
  return notices
 }
 const notices=new Set(),rows=new Map()
 for(const g of groups){
  // Preserve the engine's typed groups. For legacy duplicates merge sources
  // and reasons, never dropping a location that may need attention.
  const key=g.code?g:g.kind+' '+g.text
  if(!rows.has(key))rows.set(key,{...g,sources:[],reasons:[]})
  const row=rows.get(key)
  for(const field of ['sources','reasons']){
   for(const s of g[field]||[])if(!row[field].includes(s))row[field].push(s)
  }
 }
 for(const g of rows.values()){
  const sources=g.sources.map(proofMessage),reasons=g.reasons.map(proofMessage)
  const raw=proofMessage(g.text),label=g.kind==='diagnostic'?raw:conditionLabel(g)
  const values=new Set([g.text,...(g.items||[]).map(item=>item.text)])
  for(const value of values)notices.add(value)
  if(label===raw&&!sources.length&&!reasons.length&&values.size===1){
   pending.append(el('div',label,'obligation'));continue
  }
  const box=el('details',null,'obligation')
  box.append(el('summary',label))
  // Keep the provenance of each equivalent guard, including repeated uses.
  const byValue=new Map()
  for(const item of g.items||[]){
   if(!Number.isInteger(item.line)||item.line<1)continue
   if(!byValue.has(item.text))byValue.set(item.text,new Set())
   byValue.get(item.text).add(item.line)
  }
  if(values.size===1&&!byValue.size&&g.lines?.length)byValue.set(g.text,new Set(g.lines))
  for(const value of values){
   const refs=byValue.get(value)
   if(refs){
    const links=el('div',null,'conditionLines')
    for(const line of refs){
     if(!Number.isInteger(line)||line<1)continue
     const label=proofLanguage(line+'行目','Line '+line)
     links.append(button(label,()=>revealConditionLine(line),proofLanguage('コードで確認','Show in code')))
    }
    box.append(links)
   }
   const formula=conditionMath(value)
   if(formula)box.append(renderMath(formula))
   if((!formula||expandProof(value)===value)&&(value!==g.text||raw!==label))box.append(el('div',proofMessage(value),'conditionRaw'))
  }
  const complete=g.lines?.length&&g.lines.every(n=>[...byValue.values()].some(set=>set.has(n)))
  const notes=complete?reasons:[...sources,...reasons]
  if(notes.length)box.append(el('div',notes.join(' · '),'minor'))
  pending.append(box)
 }
 return [...notices]
}
function proofSummary(r){
 $('given').textContent=''
 const lang=proofLanguage
 const a=r.assumption,groups=r.condition_groups||[]
 const given=groups.filter(g=>g.kind==='construction')
 if(given.length){
  const box=el('details')
  box.append(el('summary',lang('作図の成立条件','Construction assumptions')+' ('+given.length+')'))
  for(const g of given){
   const src=(g.sources||[]).map(proofMessage).join(', ')
   box.append(el('div',[src,proofMessage(g.text)].filter(Boolean).join(' · ')),
    el('div',(g.reasons||[]).map(proofMessage).join(' '),'minor'))
  }
  $('given').append(box)
 }
 const notices=showConditions(r)
 const lines=[texText(proofMessage(r.status))]
 if(a||model.assumption){
  const label=model.assumptions?.length>1?lang('共通の仮定','Shared assumptions'):a?.used===true?lang('使用した仮定','Assumption used'):
   a?.used===false?lang('未使用の仮定','Unused assumption'):lang('仮定','Assumption')
  const inputs=model.assumptions?.map(g=>g.tex)||[]
  $('given').append(el('div',label,'minor'))
  lines.push(texText(label))
  if(!inputs.length){$('given').append(el('code',a?.input));lines.push(texText(a?.input||''))}
  for(const tex of inputs){
   $('given').append(renderMath(tex),el('br'))
   lines.push(tex)
  }
  if(a){
   const calculating=model.kind==='calculate'||r.calculation!==undefined
   if(calculating&&a.symbolic)$('statusNote').append(el('div',lang('仮定で簡約した式に文字が残っている。','The simplified expression still contains variables.')))
   const scope=calculating?lang('定義域 '+a.domain+'　存在 '+a.existence,
    'Domain '+proofMessage(a.domain)+' · Existence '+proofMessage(a.existence)):lang('含意 '+(a.implication?'確認済み':'未確認')+'　定義域 '+a.domain+'　存在 '+a.existence,
    'Implication '+(a.implication?'verified':'unverified')+' · Domain '+proofMessage(a.domain)+' · Existence '+proofMessage(a.existence))
   detail(lang('仮定の検証','Assumption checks'),scope)
   lines.push(texText(scope))
   if((calculating||a.implication)&&a.equations?.length){
    const usage=a.equations.map(e=>lang(e.line+' 行目', 'Line '+e.line)+' · '+e.input+' · '+proofMessage(e.used?'使用':'未使用'))
    detail(lang('仮定の使用状況','Assumption usage'),usage.join('\n'))
   }
   const identity=a.contradiction?.identity||a.certificate?.identity
   if(a.reductions){
    const {numerator,denominator}=a.reductions
    detail(lang('変形の検算','Reduction checks'),
     lang('分子の差','Numerator difference')+' · '+numerator.target+' = 0\n'+
     lang('分母の差','Denominator difference')+' · '+denominator.target+' = 0')
   }
   if(identity)detail(lang('検算の記録','Verification'),identity)
  }
 }
 const p=r.proof
 notationGuide(JSON.stringify([p?.equation,p?.conditions,r.goals,r.pending,r.checks,r.assumptions,groups]))
 if(p?.equation){
  $('goal').hidden=!!model.expression
  const center=circleNotation(p,goalText())
  const equations=p.equation.split('\n').map(raw=>{
   try{
    return {raw,tex:checkedEquation(raw,center,model.expression?model.lines:null)}
   }catch{return {raw:expandProof(raw)}}
  })
  const main=model.expression||equations[0].tex
  const done=p.verified===true&&['証明済み','追加条件の下で証明済み'].includes(r.status)
  const label=done?(r.status==='証明済み'?lang('確認した式','Verified equation'):lang('条件の下で確認した式','Equation verified under the conditions')):
   lang('判定対象（未証明）','Unproved claim')
  if(model.expression){
   evidenceLine($('evidence'),label,p.equation,main,done)
  }
  for(const [name,value] of model.lets){
   if(p.definitions&&!own(p.definitions,name))continue
   const def=mathName(name)+' = '+value
   $('shortDefs').append(renderMath(def),el('br'))
   lines.push(def)
  }
  if(model.expression)lines.push(texText(label)+main)
  const multiple=equations.length>1
  const values=p.reduced?.split('\n')||[],formatted=p.reduced_tex?.split('\n')||[]
  if(multiple||!model.expression||model.expression!==equations[0].tex){
   const block=el('div')
   for(const [name,line] of Object.entries(p.directions||{})){
    const before=lang('直線 ','Direction vector of '),after=lang(' の方向ベクトル','')
    const caption=before+line+after
    const value=p.definition_tex?.[name],raw=p.definitions[name]
    const tex=value?mathName(name)+' = '+value:null
    evidenceLine(block,caption,name+' = '+raw,tex)
    const title=line.includes('_')&&expressionName.test(line)?
     texText(before)+mathName(line)+texText(after+'　'):texText(caption+'　')
    lines.push(title+(tex||texText(name+' = '+raw)))
   }
   equations.forEach(({raw,tex},i)=>{
    const title=multiple?label+' '+(i+1):label
    evidenceLine(block,title,raw,tex)
    if(!model.expression||multiple)lines.push(texText(title)+(tex||texText(raw)))
    if(multiple&&values[i]){
     const result=el('div',null,'evidenceMath')
     result.append(lang('整理後　','Reduced to '),formatted[i]?renderMath(formatted[i]):values[i])
     block.append(result)
    }
   })
   detail(lang('判定式','Equation checked'),block,!model.expression||multiple)
  }
  if(p.reduced&&!multiple){
   const block=el('div',null,'evidenceMath')
   block.append(p.reduced_tex?renderMath(p.reduced_tex):p.reduced);detail(lang('整理した式','Simplified expression'),block)
  }
  const defs=Object.entries(p.definitions||{}).filter(([n])=>!own(p.directions||{},n))
  if(defs.length){
   const block=el('div')
   for(const [n,v] of defs)evidenceLine(block,n===center?.name?center.label:n,v,p.definition_tex?.[n])
   detail(lang('中間式の値','Intermediate values'),block)
  }
  $('bundle').textContent=notices.length||a?lang('式と条件を LaTeX でコピー','Copy with conditions as LaTeX'):lang('証明を LaTeX でコピー','Copy proof as LaTeX')
  $('bundle').hidden=false
  $('bundle').onclick=()=>copyFormula(['\\begin{gathered}',[...lines,...notices.map(s=>texText(lang('条件・理由　','Condition or reason '))+(conditionMath(s)||texText(proofMessage(s))))].join(' \\\\\n'),'\\end{gathered}'].join('\n'))
 }
 const trace=groups.filter(g=>g.kind==='guaranteed').map(g=>
  [g.text,...(g.sources||[]),...(g.reasons||[])].map(proofMessage).join('　'))
 const records=[...(r.assumptions||[]).filter(x=>!x.startsWith('assume ')),...(p?.conditions||[]),...(r.pending||[]),...(r.checks||[])]
 if(records.length||trace.length)detail(lang('条件の根拠と計算過程','Condition checks and calculations'),[...new Set([...trace,...records.map(proofMessage)])].join('\n'))
}
let widePanel=''
function widen(id){
 widePanel=widePanel===id?'':id
 for(const k of ['top','proof']){
  $(k).classList.toggle('wide',widePanel===k)
  const control=$('wide-'+k)
  control.textContent=widePanel===k?'戻す':'拡大'
  control.title=control.textContent
 }
}
for(const k of ['top','proof'])$('wide-'+k).onclick=()=>widen(k)
// Only the current editor revision owns these reports. Selecting a line
// changes the diagram and the report, never the submitted program.
const lineReports=new Map()
function goalText(){
 return code.value.split('\n')[model.rowsGoal-1]||code.value.split('\n').find(proofLine)
}
function discardReports(){
 lineReports.clear()
 $('goalRows').hidden=true
 $('goalRows').textContent=''
}
function goalOptions(){
 const picker=$('goalRows')
 picker.hidden=model.goals.length<2
 if(picker.hidden)return
 picker.textContent=''
 picker.setAttribute('aria-label',proofLanguage('行番号と式で結果を選択','Select a result by line and expression'))
 for(const g of model.goals){
  const r=lineReports.get(g.line)
  const status=r?proofMessage(r.status):g.warning?proofLanguage('要確認','Check'):''
  const text=proofLanguage(g.line+'行目','Line '+g.line)+' · '+(status?status+' · ':'')+g.raw
  const option=el('option',text)
  option.value=String(g.line)
  picker.append(option)
 }
 picker.value=String(model.rowsGoal)
 picker.disabled=!!job
}
function selectedReport(){
 const r=lineReports.get(model.rowsGoal)
 if(!r)return
 forgetCoordinates()
 pointRows()
 display(r)
}
$('goalRows').onchange=()=>{
 if(job)return
 const line=Number($('goalRows').value)
 if(!model.goals.some(g=>g.line===line))return
 selectedGoalLine=line
 lastInput=0
 // Changing the selected row is navigation, not an edit. Undo should
 // restore the row that was selected just before the next edit.
 const current=past.at(-1)
 if(current&&current.index===index&&current.source===code.value)current.goalLine=line
 draw();paint();policy()
 retry28=''
 clearResult();previewGoal()
 selectedReport()
 controls()
 if(typeof localStorage!=='undefined')scheduleSave()
}
function receiveReports(data,elapsed){
 if(!Array.isArray(data.results))return display(data)
 const commands=new Map(model.goals.map(g=>[g.line,g.command]))
 for(const entry of data.results){
  if(!entry||commands.get(entry.line)!==entry.kind)continue
  if(typeof entry.result?.status==='string')lineReports.set(entry.line,{...entry.result,elapsed,all:true})
 }
 for(const {line} of model.goals){
  if(!lineReports.has(line))lineReports.set(line,{status:'計算失敗',pending:[proofLanguage('この行の結果がない','Missing result for this line')]})
 }
 goalOptions()
 selectedReport()
}
function showAssumptions(){
 if(!model?.assumptions?.length)return
 $('given').append(el('div',proofLanguage('仮定','Assumptions'),'minor'))
 for(const {tex} of model.assumptions)$('given').append(renderMath(tex),el('br'))
}
function clearResult(){
 $('goalLabel').hidden=$('goal').hidden=false
 $('bundle').hidden=true;$('bundle').onclick=null
 $('shortDefs').textContent=$('given').textContent=''
 $('statusNote').textContent=''
 $('fix28').hidden=true
 $('proofDetails').hidden=true;$('proofDetails').open=false
 showAssumptions()
 for(const id of ['result','evidence','reduced','pending','extra','time'])$(id).textContent=''
 $('result').className='';$('out').scrollTop=0
}
function display(r,isCoord=false){
 clearResult()
 const {status,pending=[],assumptions=[],goals=[]}=r
 const err=status==='入力エラー'
 if(r.calculation!==undefined){
  r={...r,coordinates:{...coords,...r.coordinates},latex:{...tex,...r.latex},roots:{...rootDefs,...r.roots},root_latex:{...rootTex,...r.root_latex}}
  isCoord=true
  evidenceLine($('evidence'),proofLanguage('式の値','Value'),r.calculation,r.calculation_tex)
 }
 $('result').textContent=err?'入力エラー　'+r.line+' 行目　'+r.message:({'追加条件の下で証明済み':'条件付きで証明','構成不能':'作図できません','判定不能':'証明できませんでした'}[status]||status)
 $('result').className=err||['構成不能','計算失敗','反例あり'].includes(status)?'error':status==='判定不能'||pending.length||status.includes('条件')?'warn':status==='証明済み'?'good':''
 $('statusNote').textContent=status==='判定不能'?proofLanguage('この結果だけでは、命題が正しいかどうかは分かりません。','The calculation does not determine whether the claim is true.'):''
 if(status==='判定不能'&&model.kind==='calculate'){
  $('result').textContent=proofLanguage('計算できませんでした','Could not calculate')
  $('statusNote').textContent=''
 }
 $('result').classList.toggle('conditional',status==='追加条件の下で証明済み')
 if(status==='評価エラー'){
  $('result').className='error'
  $('result').textContent=proofMessage(status)+' · '+proofLanguage(r.line+' 行目','Line '+r.line)
  $('statusNote').textContent=r.message||''
  return
 }
 if(status==='判定不能'&&r.assumption?.existence==='矛盾'){
  $('statusNote').textContent=proofLanguage('仮定が矛盾しています。','The assumptions are inconsistent.')
 }else if(status==='判定不能'&&model.kind==='calculate'){
  $('statusNote').textContent=proofMessage(pending.at(-1)||'')
 }else if(!isCoord&&status==='判定不能')suggestConstruction()
 const example=r.assumption?.counterexample
 if(status==='反例あり'&&example){
  $('statusNote').textContent=Object.entries(example).map(([k,v])=>k+' = '+v).join(', ')
 }
 if(err){
  coordState='入力エラー';pointRows()
  if(!isCoord)retry28=action28()
  correction28(r.line,r.message||'',true)
  if(model.warningKind==='syntax')$('warning').hidden=true
 }else{
  if(!isCoord&&!status.includes('証明済み')){
   r={...r,coordinates:{...coords,...r.coordinates},latex:{...tex,...r.latex},roots:{...rootDefs,...r.roots},root_latex:{...rootTex,...r.root_latex}}
  }
  forgetCoordinates()
  coordState=['構成不能','計算失敗'].includes(status)?'取得不能':!isCoord&&r.proof&&status.includes('証明済み')?'未使用':''
  coords={...r.coordinates,...r.scalars};tex=r.latex||{}
  rootDefs=r.roots||{};rootTex=r.root_latex||{}
  pointRows()
  const row=$('points').querySelector('.selected')
  if(row)row.scrollIntoView({block:'nearest'})
  if(r.setup)$('setup').textContent=r.setup.split('。実平方根（')[0]
  if(!isCoord||r.calculation!==undefined)proofSummary(r)
  else{
   showConditions(r)
   detail(proofLanguage('計算記録','Calculation log'),[...assumptions,...pending,...(r.checks||[])].map(proofMessage).join('\n'))
  }
  if(r.counterexample){
   const value=typeof r.counterexample==='string'?r.counterexample:JSON.stringify(r.counterexample)
   detail(proofLanguage('反例','Counterexample'),value)
  }
  if(!r.proof)detail(proofLanguage('判定の内訳','Goal results'),goals.map(proofMessage).join('\n'))
  for(const [key,title] of [['roots','実根の定義'],['scalars','長さ・比']]){
   const entries=Object.entries(r[key]||{})
   if(entries.length)detail(title,entries.map(([n,v])=>n+' = '+v).join('\n'),false)
  }
  $('proofDetailsLabel').textContent=isCoord?proofLanguage('計算の詳細','Calculation details'):proofLanguage('証明の詳細','Proof details')
  $('proofDetails').hidden=false
  const seconds=n=>n.toFixed(3)+proofLanguage(' 秒',' s')
  const timing=[]
  if(Number.isFinite(r.elapsed))timing.push((r.all?proofLanguage('合計時間 ','Total time: '):proofLanguage('経過時間 ','Elapsed: '))+seconds(r.elapsed))
  if(r.cached)timing.push(proofLanguage('保存済みの結果を再利用','Cached result'))
  else if(Number.isFinite(r.seconds))timing.push(proofLanguage('この行の計算時間 ','Time for this line: ')+seconds(r.seconds))
  $('time').textContent=timing.join(' · ')
 }
}
// A failed or interrupted calculation can be repeated in the same place.
// This state is presentation only and never changes the solver request.
let retry28='',connection28='loading'
function action28(){
 if(model?.goals?.length>1)return model.goals.find(g=>g.line===model.rowsGoal)?.command||'prove'
 const statement=code.value.split('\n').find(proofLine)
 return !statement?'':statement.trim().startsWith('calculate')?'calculate':'prove'
}
function starterHint(){
 return unitGuide()?proofLanguage('「点」→「直線上・円周上の点」で円周をクリック。','Choose Point → Point on line or circle, then click the circle.'):
  proofLanguage('図に点を置くか、コードを入力。','Place points or enter code.')
}
function starter28(){
 return typeof index!=='undefined'&&index===6&&!code.value.trim()
}
function correction28(line,message,submitted){
 const rows=code.value.split('\n')
 if(!Number.isInteger(line)||line<1||line>rows.length)return
 const match=message.match(/(?:未定義の(?:名前|角)|未定義または分割不能) (\S+)$/)||message.match(/^(?:点|直線|円|角|名前) (\S+) は未定義$/)
 const name=match&&expressionName.test(match[1])?match[1]:''
 const label=proofLanguage(line+'行目'+(name?'の '+name+' ':'')+'を直す',
  'Fix '+(name?name+' on ':'')+'line '+line)
 for(const id of submitted?['fix28','codeIssue28']:['codeIssue28']){
  const item=$(id)
  item.hidden=false
  item.textContent=label
  item.title=proofMessage(message)
  item.onclick=()=>revealConditionLine(line,name)
  const fix=!submitted&&typoFix(line)
  if(fix){
   item.textContent=proofLanguage(fix.replacement+' に修正','Use '+fix.replacement)
   item.title=fix.word+' → '+fix.replacement
   item.onclick=()=>applyTypo(line,fix)
  }
 }
}
function controls(){
 const control=$('proveHere'),lang=proofLanguage,op=action28()
 const retry=retry28&&retry28===op,starter=starter28()
 $('goalRows').disabled=!!job
 $('lang').disabled=!!job
 $('calcGo').disabled=!!job||!ready
 control.textContent=job?lang('中断','Stop'):retry?lang('再実行','Retry'):
  starter?lang('三角形を置く','Place a triangle'):op==='calculate'?lang('計算する','Calculate'):lang('証明する','Prove')
 control.dataset.action=job?'stop':retry?'retry':starter?'triangle':'start'
 control.title=job?lang('計算を中断','Stop this computation'):'Ctrl+Enter'
 control.disabled=!job&&((!ready&&!starter)||tool==='equal_angles')
 const reason=$('availability28')
 reason.textContent=''
 reason.hidden=!!job||ready
 if(!reason.hidden){
  if(connection28==='loading')reason.textContent=lang('計算の準備中…','Preparing the solver…')
  else if(static24){
   reason.append(el('span',lang('計算用ファイルを読み込めませんでした。','Could not load the solver.')),
    button(lang('再読み込み','Reload'),()=>location.reload()))
  }else{
   reason.append(el('span',lang('サーバーに接続できません。','Cannot reach the server.')),
    button(lang('再接続','Reconnect'),connect))
  }
 }
}
// The local Python server embeds this script inline. Static builds must
// never send a project to HTTP endpoints if the browser adapter fails.
const static24=!!document.currentScript?.src
async function connect(){
 connection28='loading';controls()
 try{
  if(static24)await globalThis.browser24Loaded
  if(globalThis.ComplexGeo24){
   // Load Pyodide and SymPy while the user is reading or drawing.
   globalThis.ComplexGeo24.prepare?.().catch(()=>{})
   ready=true;$('mode').textContent='● Browser';controls();return}
  if(static24){connection28='failed';ready=false;$('mode').textContent='browser24.js unavailable';controls();return}
  const r=await fetch('/ready',{cache:'no-store'})
  ready=r.ok&&(await r.json())===true
 }catch{ready=false}
 connection28=ready?'ready':'failed'
 $('mode').textContent=ready?'●　接続済み':'○　再接続'
 controls()
}
// Mr.'s comments are ephemeral. Never put them in a saved drawing or proof.
const mr=(()=>{
 const lines=new Map([
  [5,['やめてください。','Please stop.']],
  [20,['何してるんですか？','What are you doing?']],
  [50,['そろそろ離れてみてはいかがでしょうか。','Perhaps you could step away for a bit.']],
  [150,['幾何を終わらせたいんです。','I’d like to finish geometry.']],
  [250,['こうも計算をすれば解ける問題を初等的に解かなきゃいけないなんて，人間は虚しいですね。','To think you have to find an elementary solution when you could just calculate the answer. How empty human life must be.']],
  [350,['いや，虚しいのは私の方かもしれない。計算すれば全て解けてしまうのだから。','Then again, perhaps it’s my life that’s empty. I can solve everything just by calculating.']],
  [450,['大切なことは目に見えない、とはよく言ったものです。','How true it is that what matters most is invisible to the eye.']],
  [500,['もう何もないですよ。','That’s all there is.']]
 ])
 let clicks=0,expiry,owner
 function hide(){
  clearTimeout(expiry)
  $('mrSpeech').hidden=true
  owner=null
 }
 function say(ja,en,session=null){
  const bubble=$('mrSpeech')
  hide()
  owner=session
  bubble.textContent=proofLanguage(ja,en)
  bubble.hidden=false
  expiry=setTimeout(hide,Math.max(3000,bubble.textContent.length*proofLanguage(160,65)))
 }
 function click(){
  const line=lines.get(++clicks)
  if(line)say(...line)
 }
 function watch(session){
  const timers=[
   [30000,'まだ計算しています。','I’m still calculating.'],
   [120000,'チョコレートケーキが食べたい。','I’d like some chocolate cake.']
  ].map(([ms,ja,en])=>setTimeout(()=>{
   if(job===session)say(ja,en,session)
  },ms))
  session.endWatch=()=>{
   timers.forEach(clearTimeout)
   if(owner===session)hide()
  }
 }
 function react(raw,result){
  if(!result)return false
  if(/^calculate\s+i\s*\^\s*2$/.test(raw)&&result.calculation!==undefined){
   say('はい。','Yes.')
  }else if(/^prove\s+1\s*=\s*1$/.test(raw)&&result.status==='証明済み'){
   say('そうですね。','That’s right.')
  }else if(/^prove\s+1\s*=\s*0$/.test(raw)&&['判定不能','反例あり'].includes(result.status)){
   say('困ります。','That’s a problem.')
  }else return false
  return true
 }
 function report(data,line){
  const results=data.results||[{line,result:data}]
  let failed=false
  for(const entry of results){
   const goal=model.goals.find(g=>g.line===entry.line)
   if(!goal)continue
   if(react(goal.raw,entry.result))return
   if(goal.command==='prove'&&['判定不能','反例あり','構成不能','計算失敗'].includes(entry.result?.status))failed=true
  }
  if(failed)silent()
 }
 function silent(){say('……。','……。')}
 return {click,hide,watch,report,react,silent,named:()=>say('私ですか？','Me?')}
})()
function stop(manual=false){
 if(!job)return
 const old=job;job=null
 old.endWatch?.()
 if(manual)mr.silent()
 if(!old.coordinates)retry28=old.op
 clearInterval(old.timer);old.controller.abort()
 if(!static24&&!globalThis.ComplexGeo24)fetch('/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:old.id})}).catch(()=>notice('中断通知を送信できない'))
 if(!old.batch){clearResult();$('result').textContent='中断した'}
 else $('calcRows').append(el('div',proofLanguage('中断した','Stopped')))
 controls()
}
async function readProof(response,active){
 if(!response.body?.getReader||!response.headers?.get('Content-Type')?.includes('ndjson'))return response.json()
 const reader=response.body.getReader(),decoder=new TextDecoder()
 let buffer='',nextPaint=0
 while(active()){
  const {done,value}=await reader.read()
  if(!active())return
  if(done)throw Error('計算が完了しなかった')
  buffer+=decoder.decode(value,{stream:true})
  const rows=buffer.split('\n');buffer=rows.pop()
  for(const row of rows){
   if(!active())return
   const event=JSON.parse(row)
   if(event.final)return event.final
   if(event.current)$('result').textContent='座標を計算中　'+event.current
   if(event.coordinates){
    Object.assign(coords,event.coordinates);Object.assign(tex,event.latex)
    Object.assign(rootDefs,event.roots);Object.assign(rootTex,event.root_latex)
    $('setup').textContent='途中結果（条件は未確認）'
    $('result').textContent='証明中…'
    // Store every update, but avoid typesetting the entire coordinate table
    // once per point during a burst. display() always paints the final state.
    if(performance.now()<nextPaint)continue
    nextPaint=performance.now()+120
    const focused=document.activeElement
    const key=focused?.closest?.('.row')?.dataset.name
    pointRows()
    if(key)document.querySelector('[data-name="'+key+'"] '+(focused.className==='copy'?'.copy':'.formula'))?.focus({preventScroll:true})
   }
  }
 }
}
// Blank only the other goals. Keep every construction and assumption,
// including auxiliary annotations, and preserve diagnostic line numbers.
function selectedSource(source,goals,line){
 const skip=new Set(goals.filter(g=>g.line!==line).map(g=>g.line))
 return source.split('\n').map((row,i)=>skip.has(i+1)?'':row).join('\n')
}
async function compute(wanted,all=false){
 if(job)return
 if(!ready){notice('サーバーに再接続してから実行');return}
 if(job)return
 const source=code.value,stamp=revision,id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 const start=performance.now(),controller=new AbortController()
 clearResult()
 const calc=!!wanted
 const one=!calc&&!all&&model.goals.length>1
 const line=model.rowsGoal
 if(!calc){
  if(one)lineReports.delete(line)
  else lineReports.clear()
  goalOptions()
 }
 $('result').textContent=calc?'座標を計算中…':action28()==='calculate'?proofLanguage('計算中…','Calculating…'):'証明中…'
 const timer=setInterval(()=>{$('time').textContent=((performance.now()-start)/1000).toFixed(1)+' 秒'},100)
 if(!calc)retry28=''
 job={id,timer,controller,op:action28(),coordinates:calc};controls()
 mr.watch(job)
 try{
  const payload={source:one?selectedSource(source,model.goals,line):source,construction_mode:constructionMode}
  if(calc){
   // Coordinate-only jobs do not use the claim. Keep assumptions and setup.
   if(!model.warning||model.goals.length>1)payload.source=workSource()
   payload.names=wanted.length?Array.from(new Set([...Object.keys(coords),...wanted])):[]
  }
  const cached=reports.has(JSON.stringify(payload))
  const data=await requestReport(payload,()=>stamp===revision&&job?.id===id&&code.value===source)
  if(stamp===revision&&job&&job.id===id&&code.value===source){
   const elapsed=(performance.now()-start)/1000
   if(!calc)mr.report(data,line)
   if(data.results)receiveReports(data,elapsed)
   else{
    const report={...data,elapsed,cached}
    if(one){lineReports.set(line,report);goalOptions();selectedReport()}
    else display(report,calc)
   }
  }
 }catch(e){
  if(job&&job.id===id){
   if(!calc)retry28=action28()
   clearResult();$('result').className='error';$('result').textContent='結果を取得できない　'+e.message
   if(!calc)suggestConstruction()
   connect()
  }
 }finally{
  clearInterval(timer)
  if(job&&job.id===id){job.endWatch();job=null;controls()}
 }
}
let sheetKey=''
function update(){
 const key=JSON.stringify([index,constructionMode,workSource()])
 if(key!==sheetKey){sheetKey=key;$('calcRows').textContent=''}
 revision++;stop();discardReports();clearResult()
 resetPicks();forgetCoordinates();picks=[];pendingPoints=[];hideMenu()
 draw()
 if(!model.lines.has(selected))selected=''
 paint();policy();cursor();pointRows()
 $('pickUnit').hidden=starter28()||!!model.unitRow&&!model.unit
 $('setup').textContent=model.unit?'単位円　'+model.unit+'（指定）':model.unitRow?'単位円（中心 0、半径 1）':'座標設定　自動'
 $('given').textContent=''
 showAssumptions()
 selectedGoalLine=model.goals.length>1?model.rowsGoal:0
 goalOptions()
 previewGoal()
}
function previewGoal(){
 const goal=goalText()
 $('goal').textContent=goal?goal.split('#')[0].trim():''
 if(model.expression){
  $('goal').textContent=''
  $('goal').append(renderMath(model.expression))
  if(model.lets.size){
   const list=el('details');list.append(el('summary','中間式の定義'))
   for(const [n,v] of model.lets)list.append(renderMath(mathName(n)+' = '+v),el('br'))
   $('goal').append(list)
  }
 }else if(goal&&model.goal){
  const op=goal.trim().split(/\s+/)[1]==='strict'?3:2
  const args=goal.split('#')[0].trim().match(/\([^()]*\)|\S+/g).slice(op)
  const text=args.join(', '),[a,b,c,d]=args
  const sign={equal:'=',parallel:'∥',perpendicular:'⊥',on_line:'∈',on_circle:'∈'}[model.kind]
  let label=sign&&args.length===2?a+' '+sign+' '+b:text+'　'+goalNames[model.kind]
  if(similarGoals.includes(model.kind))label=goalNames[model.kind]
  if(typeof english==='undefined'||!english){
   const shape={cyclic:'は同一円周上にある',concurrent:'は1点で交わる',tangent:'は接する'}
   if(shape[model.kind])label=text+' '+shape[model.kind]
   if(['rectangle','rect','equilateral'].includes(model.kind))label=args.join(text.includes('_')?' ':'')+' は'+goalNames[model.kind]+'である'
  }
  if(model.kind==='collinear')label=text+proofLanguage(' は同一直線上にある',' are collinear')
  if(['equal_area','equal_product'].includes(model.kind))label=formatComparison(model.kind,args)
  if(model.kind==='equal_length'&&args.length===4){
   $('goal').textContent='';$('goal').append(renderMath('\\left|'+mathName(a)+'-'+mathName(b)+'\\right| = \\left|'+mathName(c)+'-'+mathName(d)+'\\right|'))
  }else indexedLabel($('goal'),label)
  if(similarGoals.includes(model.kind)){
   const mapping=el('div',null,'mapping')
   indexedLabel(mapping,correspondence(args))
   $('goal').append(mapping)
  }
  if(compareOps.includes(model.kind)){
   const legend=el('div',null,'sides')
   const sim=similarGoals.includes(model.kind)
   legend.append(el('span',sim?'元':'左辺'),el('span',sim?'像':'右辺'))
   $('goal').append(legend)
  }
 }
 $('codeIssue28').hidden=true
 if(model.warningKind==='syntax'){
  const line=parseInt(model.warning)
  correction28(line,model.warning.replace(/^\d+ 行目　/,''),false)
 }
 if(!goal&&!model.warning){
  $('goal').textContent=names().length?proofLanguage('「目標を設定」で証明したい関係を選びます。','Use “Set goal” to choose what to prove.'):
   starterHint()
  $('result').textContent=''
 }
 hint();controls()
 if(typeof syncStudy25==='function')syncStudy25()
}
$('mode').onclick=connect
$('proveHere').onclick=()=>{
 if(job)return stop(true)
 if(tool==='equal_angles')return hint(isEnglish()?'Finish selecting the two angles':'2つの角を選択')
 if(typeof Option!=='undefined'){
  selectPane25('proof')
  if(starter28()){
   activate('triangle')
   return create('',[-x/zoom,-y/zoom])
  }
  if(!action28()&&!model.warning)return openReference(true)
 }
 return compute()
}
// Only cache complete solver reports, including their hypotheses and root definitions.
// Keep every source line and the construction policy in the key.
const reports=new Map()
function workSource(){
 return code.value.split('\n').filter(line=>!proofLine(line)).join('\n').trimEnd()
}
async function requestReport(payload,active,batch=false){
 const {source,construction_mode:mode,names}=payload
 const path=names?'/coordinates':'/prove'
 const key=JSON.stringify(payload)
 if(reports.has(key))return reports.get(key)
 const {controller,id}=job
 let data
 if(globalThis.ComplexGeo24){
  data=await globalThis.ComplexGeo24.run(path,payload,{signal:controller.signal})
 }else{
  if(static24)throw Error('browser24.js unavailable')
  const body=mode==='legacy'?(names?{source,names}:source):payload
  const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Job':id,Accept:names||batch||model.goals.length>1?'application/json':'application/x-ndjson'},signal:controller.signal,body:JSON.stringify(body)})
  if(!res.ok)throw Error('HTTP '+res.status)
  data=batch?await res.json():await readProof(res,active)
 }
 const complete=data&&(data.calculation!==undefined||['証明済み','追加条件の下で証明済み','座標計算済み','追加条件付きで座標計算済み'].includes(data.status))
 const sheet=batch&&data?.results?.length&&data.results.every(e=>e.kind==='calculate'&&e.result?.calculation!==undefined)
 if(active()&&(sheet||complete&&!data.results)){
  if(reports.size>=32)reports.delete(reports.keys().next().value)
  reports.set(key,data)
 }
 return data
}
function setupCalculations(){
 const en=english,input=$('calcExpressions')
 const ask=$('askNames')
 try{ask.value=localStorage.getItem(storageKey+'.ask')==='no'?'no':'yes'}catch{}
 ask.onchange=()=>{try{localStorage.setItem(storageKey+'.ask',ask.value)}catch{}}
 $('calcPlus').title=en?'Calculate expressions':'式を計算'
 $('calcPlus').setAttribute('aria-label',$('calcPlus').title)
 input.placeholder='conj(A)\nabs2(A-B)'
 input.setAttribute('aria-label',en?'One expression per line':'1行に1式')
 $('calcGo').textContent=en?'Calculate':'計算する'
 $('calcClose').title=en?'Close':'閉じる'
 $('calcPlus').onclick=()=>{
  $('calcPlus').hidden=true;$('calcForm').hidden=false
  input.focus()
 }
 $('calcClose').onclick=()=>{
  if(job?.batch)stop(true)
  $('calcPlus').hidden=false;$('calcForm').hidden=true
 }
 $('calcGo').onclick=runExpressions
 input.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing)return
  if(e.key==='Escape')$('calcClose').click()
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runExpressions()}
 }
}
function showCalculation(expr,r){
 mr.react('calculate '+expr,r)
 const row=el('div',null,'calcAnswer')
 row.append(el('code',expr))
 if(r.calculation!==undefined){
  row.append(renderMath('= '+r.calculation_tex))
  for(const [name,v] of Object.entries(r.roots||{}))row.append(el('div',name+' = '+v))
 }else row.append(el('span',proofMessage(r.message||r.status),'calcFailure'))
 const conditions=[...(r.pending||[]),...(r.assumptions||[])]
 if(conditions.length){
  const d=el('details')
  d.append(el('summary',r.pending?.length?proofLanguage('追加条件・詳細','Conditions & details'):proofLanguage('仮定','Assumptions')))
  for(const text of conditions)d.append(el('div',proofMessage(text)))
  row.append(d)
 }
 $('calcRows').append(row)
}
async function runExpressions(){
 if(job||!ready)return
 const input=$('calcExpressions'),base=workSource(),button=$('calcGo')
 const expressions=[...new Set(input.value.split(/\r?\n/).map(s=>s.trim().replace(/^calculate\s+/, '')).filter(Boolean))]
 if(!expressions.length)return input.focus()
 const session={batch:true,coordinates:true,controller:new AbortController()}
 const active=()=>job===session
 job=session;controls()
 mr.watch(session)
 const caption=proofLanguage('計算する','Calculate')
 input.disabled=button.disabled=true
 $('calcRows').textContent=''
 try{
  // The text adapter isolates each goal. Group short requests so a sheet
  // does not start a fresh Python interpreter for every expression.
  const query=async group=>{
   const source=(base?base+'\n':'')+group.map(expr=>'calculate '+expr).join('\n')
   session.id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
   return requestReport({source,construction_mode:constructionMode},active,true)
  }
  for(let i=0;i<expressions.length;){
   let group=expressions.slice(i,i+8)
   if(group.some(expr=>!proofLine('calculate '+expr)||/[\r\v\f\u0085\u2028\u2029]/.test(expr)))group=group.slice(0,1)
   button.textContent=(i+group.length)+' / '+expressions.length
   const r=await query(group)
   if(!active())return
   if(group.length===1)showCalculation(group[0],r)
   else if(r.results?.length===group.length&&r.results.every(e=>e.kind==='calculate')){
    group.forEach((expr,k)=>showCalculation(expr,r.results[k].result))
   }else{
    // An invalid shared construction can prevent per-line reports.
    for(const expr of group){
     const single=await query([expr])
     if(!active())return
     showCalculation(expr,single)
    }
   }
   i+=group.length
  }
 }catch(err){
  if(active())$('calcRows').append(el('div',err.message,'calcFailure'))
 }finally{
  if(active()){
   session.endWatch()
   job=null;controls()
   $('calcRows').scrollIntoView({block:'nearest'})
  }
  if(!job?.batch){button.textContent=caption;input.disabled=false;button.disabled=!!job||!ready}
 }
}
function suggestConstruction(){
 const en=isEnglish(),box=el('details',null,'suggest')
 box.append(el('summary',en?'Try a simpler construction':'計算を軽くするには'))
 let warn=false
 if(model.centers.size){
  for(const [n,{op,ids:points,onUnit}] of model.centers){
   if(onUnit){
    if(op==='circumcenter'||op==='orthocenter'){
     const formula=op==='circumcenter'?'0':points.join('+')
     box.append(el('p',en?'For three noncollinear vertices on the unit circle, use this formula:':'3頂点が単位円上にあり、一直線上にない場合は、次の式で指定できます。'),el('code',n+' = point '+formula))
    }
   }else{
    warn=true
    box.append(el('p',en?'Check the construction of '+n+' from '+points.join(', ')+'.':'点 '+n+' の作図に使った '+points.join('、')+' の定義を確認してください。'))
   }
  }
  if(warn)box.append(el('p',costTip()))
  else if(box.children.length===1)return
 }else box.append(el('p',en?'If you can place the vertices freely, try unit A B C. You can also define a point directly from its coordinates. For example, M = point (A+B)/2 gives the midpoint of AB.':'3頂点を自由に置けるなら、unit A B C で外接円を単位円にできます。中点のように座標が分かる点は、M = point (A+B)/2 と直接指定できます。'))
 box.append(el('small',en?'Check that the formula gives the same point in every allowed configuration and that no denominator vanishes.':'式に置き換えるときは、元の作図と同じ点が得られることと、分母が 0 にならないことを確認してください。'))
 $('statusNote').append(box)
}
