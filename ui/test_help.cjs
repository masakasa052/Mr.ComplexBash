// The catalogue lists current spellings, even when found via an older name.
const vm=require('node:vm'),ctx=require('./dom16.cjs')
vm.runInContext(String.raw`
{
 const rows=commandRows49()
 const lines=new Set(rows.map(r=>r.line))
 assert.equal(rows.length,lines.size)
 assert.deepEqual(new Set(rows.map(r=>r.group)),new Set(Object.keys(helpGroups49)))
 for(const row of rows){
  assert(row.label && row.note && row.note.length>12,row.line)
  assert.doesNotMatch(row.line+' '+row.note,/\b(unit_var|real_var|unitvar|realvar|dangle|incenter|rect|equal_length)\b/)
  assert.doesNotMatch(row.line,/^cyclic\s/)
  for(const old of spelling29.keys())assert(!row.line.split(/[ (]/).includes(old),row.line)
 }
 for(const op of [...Object.keys(grammar),...Object.keys(branches)]){
  if(op==='incenter')continue
  assert(rows.some(r=>r.line.includes(' = '+preferred29(op)+' ')),op)
 }
 for(const [term,target] of [
   ['unit_var','var_unit u'],['realvar','var_real t'],['cyclic','unit A B C D'],
   ['prove cyclic','prove cyclic A B C D'],['triangle','triangle A B C'],
   ['external_divide','X = divide_external A B 2 3'],['incenter','X = inc A B C'],
   ['equal_length','prove abs2(A-B) = abs2(C-D)'],['rect','prove rectangle A B C D'],
   ['equal_area','prove area(AMC) = area(BMC)'],['dangle','prove angle_directed(BAC) = angle_directed(BDC) mod 180']
 ]){
  assert(rows.some(r=>r.line===target&&commandTerms29(r.search,term.split(' '))),term)
 }
 assert(lines.has('prove equal_area A B C D W X Y Z'))
 const oldSource='cyclic A B C D\nunit_var u\nreal_var t\nprove cyclic A B C D'
 assert(!parse(oldSource).warning)
 assert.equal(commandRows49().length,rows.length)
}
`,ctx)
