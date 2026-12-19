const vm=require('node:vm'),ctx=require('./dom16.cjs')
vm.runInContext(String.raw`
{
 code.value='';code.selectionStart=code.selectionEnd=0
 changed();complete(true)
 assert.deepEqual(Array.from(menu.children.slice(0,2),b=>b.textContent),['unit','point'])
 assert.equal(menu.children[2].textContent,'triangle')
 assert.match(menu.children[2].commandDoc.note,/単位円上.*三角形 ABC を作る/)
 assert.equal(menu.children[2].commandDoc,commandHelp('triangle','first'))
 assert.equal(menu.children[0].commandDoc.line,'unit A B C')
 for(const word of ['conj','abs2','re','im','arg','area','area_signed','angle','angle_directed','real']){
  const doc=editorDoc(word,'goal',true)
  assert(doc.line.startsWith(word+'(')&&doc.note)
 }
 assert(editorDoc('foot','construction').note.includes('垂線'))
 function fill(line,wanted){
  code.value='triangle A B C\n'+line
  code.selectionStart=code.selectionEnd=code.value.length
  changed()
  complete(true,true)
  assert(!menu.hidden,line)
  menu.children[0].onclick()
  assert.equal(code.value.split('\n')[1],wanted)
 }
 // Match both the current prefix and legacy search terms. Tab inserts only the preferred spelling.
 fill('un','unit ')
 fill('unit','unit ')
 fill('var_','var_real ')
 fill('varu','var_unit ')
 fill('varr','var_real ')
 fill('unit_v','var_unit ')
 fill('real_var','var_real ')
 fill('D = point','D = point ')
 fill('D = midpointa','D = midpoint_arc ')
 fill('P = reflectp','P = reflect_point ')
 fill('prove angled','prove angle_directed(')
 fill('prove arg','prove arg(')
 fill('prove arg(conj(A)) = arg','prove arg(conj(A)) = arg(')
 for(const prefix of ['prove 0 = ','prove 2*','prove (-2)*','prove arg(A)*2 + ','prove 2*(arg(A) + ']){
  fill(prefix+'arg',prefix+'arg(')
 }
 for(const prefix of ['prove 1 = ','prove 2 + ','prove arg(A)*','prove (arg(A)-arg(B))*(',
                       'prove 4097*','prove arg(A) = arg(B) = ','P = point ','let t = ','calculate ','assume ','prove A = ','prove real(','prove arg(','prove angle(ABC) = ']){
  code.value='unit A B C\n'+prefix+'ar'
  code.selectionStart=code.selectionEnd=code.value.length
  changed();complete(true,true)
  assert(menu.hidden||!menu.children.some(b=>b.textContent==='arg'),prefix)
 }
 fill('prove strict similard','prove strict similar_direct ')
 fill('let s = areas','let s = area_signed(')
 fill('r = similarity_ratios','r = similarity_ratio_strict ')
 for(const [old,name] of spelling29){
  const slot=variableOps.includes(old)?'':old==='dangle'||similarGoals.includes(old)?'prove ':'D = '
  const output=slot+name+(old==='dangle'?'(':' ')
  for(const prefix of [old,name,name.replaceAll('_','')])fill(slot+prefix,output)
 }
 fill('D = mid','D = midpoint ')
 fill("D_1' = fo","D_1' = foot ")
 fill('D E = ','D E = intersections ')
 fill('D = unique_i','D = intersection_unique ')
 fill('D = distance_r','D = distance_ratio ')
 fill('prove coll','prove collinear ')
 fill('prove strict equi','prove strict equilateral ')
 const hint=line=>arguments28(assignment28(line))
 assert.equal(hint('D = foot '),'点 直線')
 assert.equal(hint('D = foot A '),'直線')
 assert.equal(hint('D = foot A B '),'点')
 assert.equal(hint('D = foot A BC'),'')
 assert.equal(hint('D = foot A B C'),'')
 assert.equal(hint('D E = foot '),'')
 assert.equal(hint('D = intersection AB (ABC) '),'forward/backward')
 assert.equal(hint('D E = intersections AB (ABC) backward '),'forward')
 assert.equal(hint('D E = contacts (ABC) P left '),'right')
 assert.equal(hint('D = unknown '),'')
 code.value='triangle A B C\nD = midpoint A B  # @aux'
 code.selectionStart=code.selectionEnd=code.value.length
 changed();complete(true,true)
 assert(menu.hidden)
 assert($('paint').innerHTML.includes('<mark>D</mark>'))
 assert($('paint').innerHTML.includes('@aux</b>'))
 activate('prove collinear')
 assert(!$('goalGuide').hidden)
 for(const id of ['A','D','B'])create(id,model.objects.get(id))
 assert(code.value.endsWith('prove collinear A D B'))
 assert($('goalGuide').hidden)
}
{
 const base='triangle A B C\n'
 function suggest(text,tail=''){
  code.value=base+text+tail
  code.selectionStart=code.selectionEnd=base.length+text.length
  changed();complete(true,true)
  return [...(argumentPick?.keys()||[])]
 }
 assert.deepEqual(suggest('D = foot A '),['BC','AB','CA'])
 assert.deepEqual(suggest('D = midpoint ','\npoint Z'),['A','B','C'])
 assert.deepEqual(suggest('D = center '),['(ABC)'])
 assert.deepEqual(suggest('w = circle A B C\nP = center '),['w','(ABC)'])
 assert.deepEqual(suggest('l = line A B\nD = foot C '),['l','AB','BC','CA'])
 assert.deepEqual(suggest('prove perpendicular AB '),['BC','CA','AB'])
 assert.deepEqual(suggest('D = foot A BC'),[])
 assert.deepEqual(suggest('D = foot A # '),[])
 assert.deepEqual(suggest('let x = '),[])
 assert.deepEqual(suggest('prove im(A) = '),[])
 suggest('D = midpont A B # midpont')
 assert.equal(typoFix(2).replacement,'midpoint')
 $('codeIssue28').onclick()
 assert.equal(code.value,base+'D = midpoint A B # midpont')
 assert(!model.warning)
 suggest('prove colinear A B C')
 assert.equal(typoFix(2).replacement,'collinear')
 suggest('D = midpoint A U')
 assert(!typoFix(2))
 assert(commandHelp('foot','construction').note.includes('垂線'))
 assert(commandHelp('parallel','goal').line.startsWith('prove parallel'))
 assert(commandHelp('parallel','construction').line.includes(' = parallel'))
 assert(commandHelp('triangle','first').line==='triangle A B C')
 switchSample(6,true)
 assert(!snapshot().source)
 assert(code.placeholder.includes(starterCode))
 code.value=starterCode;changed()
 assert(!model.warning&&model.kind==='parallel')
 assert(model.lets.has('d')&&model.lets.has('e'))
 assert.equal(model.goals.length,2)
 assert.equal(model.goals[1].raw,'prove 4*d = e')
 assert(!code.placeholder)
}
`,ctx)
