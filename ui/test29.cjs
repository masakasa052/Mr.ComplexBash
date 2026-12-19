const vm=require('node:vm'),ctx=require('./dom16.cjs')
global.window={}
require('./katex.js')
ctx.render29=tex=>window.katex.renderToString(tex,{throwOnError:true})
vm.runInContext(String.raw`
{
 const base='triangle A B C\n'
 const cases=[
  ['realvar t','var_real t'],['unitvar z','var_unit z'],
  ['prove dangle(ABC) = dangle(BCA) mod 180','prove angle_directed(ABC) = angle_directed(BCA) mod 180'],
  ['l = internal_bisector A B C','l = bisector_internal A B C'],
  ['l = external_bisector A B C','l = bisector_external A B C'],
  ['l = perp_bisector A B','l = bisector_perp A B'],
  ['P = external_divide A B 2 1','P = divide_external A B 2 1'],
  ['P = point_reflect A B','P = reflect_point A B'],
  ['P = arc_midpoint A B C','P = midpoint_arc A B C'],
  ['P = chord_midpoint AB (ABC)','P = midpoint_chord AB (ABC)'],
  ['w = centered A B','w = circle_center A B'],
  ['w = diameter A B','w = circle_diameter A B'],
  ['l = common_tangent w v external left','l = tangent_common w v external left','w = centered A B\nv = centered B A\n'],
  ['P = unique_contact (ABC) A','P = contact_unique (ABC) A'],
  ['P = unique_intersection l (ABC)','P = intersection_unique l (ABC)','l = tangent (ABC) A\n'],
  ['prove direct_similar A B C A B C','prove similar_direct A B C A B C'],
  ['prove strict opposite_similar A B C C B A','prove strict similar_opposite A B C C B A'],
  ['r = strict_similarity_ratio A B C A B C','r = similarity_ratio_strict A B C A B C']
 ]
 assert.equal(cases.length,spelling29.size)
 function valid(src){
  const m=parse(src)
  assert(!m.warning,src+' '+m.warning)
  if(m.expression)render29(m.expression)
  for(const formula of m.lets.values())render29(formula)
  return m
 }
 for(const [old,line,setup=''] of cases){
  const a=valid(base+setup+old),b=valid(base+setup+line)
  const view=m=>JSON.stringify([[...m.objects],[...m.parameters],m.anglePair,m.expression,m.goal,m.kind,m.strict])
  assert.equal(view(a),view(b),old)
 }
 for(const [alias,op] of [['unit_var','unitvar'],['real_var','realvar']]){
  const m=valid(alias+' x y')
  for(const name of ['x','y'])assert.equal(m.parameters.get(name).op,op)
  assert(valid(alias+' = point 1').objects.has(alias))
 }
 for(const [old,name] of spelling29){
  assert.equal(preferred29(old),name)
  const src='point '+old+'\nlet '+name+' = '+old+'\nP = point '+name+' # '+old
  assert(valid(src).objects.has(old))
  assert.equal(generated29('prove '+old+' = '+name),'prove '+old+' = '+name)
 }
 const coords='A = point 0\nB = point 1\nC = point i\n'
 const sample=(src,expr)=>valid(src+'X = point '+expr).objects.get('X')
 function test(src,expr,x,y=0){
  assert(len(sub(sample(src,expr),mul([x,-y],unitRadius)))<eps,expr)
 }
 test('','i*i',-1)
 test('','conj(i)',0,-1)
 test('I = point 5\n','I+i',5,1)
 test('let a = i\ni = point 2\n','a+i',2,1)
 for(const src of ['let i = 2','let i=2','let u = i\nlet i = 2'])assert.match(parse(src).warning,/虚数単位/)
 test('let i2 = 2\n','i2+i',2,1)
 test(coords,'area_signed(ABC)',.5)
 test(coords,'area_signed(A,C,B)',-.5)
 test(coords,'area(ACB)',.5)
 test(coords,'area_signed(AAB)',0)
 test(coords+'D = point 2\n','area(ABD)',0)
 test(coords+'let s = area_signed(ABC)\n','(s-area_signed(ACB))*area(ABC)/s',1)
 assert.equal(parse(coords+'X = point 1/area(AAB)').warningKind,'numeric')
 valid(coords+'calculate area_signed(ABC)+area(ACB)')
 valid(coords+'assume area_signed(ABC) = area(ABC)\nprove area(ACB) = area(ABC)')
 assert(parse(base+'prove angle_directed(ABC) = angle_directed(ABC)').warning)
 assert(parse('var_real t\n'+coords+'calculate area(A,B,t)').warning)
 assert(parse(coords+'calculate sarea(ABC)').warning)
}
`,ctx)
console.log('UI29 aliases, bindings, area arithmetic and TeX OK')
