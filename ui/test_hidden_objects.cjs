const fs=require('node:fs'),vm=require('node:vm'),ctx=require('./dom16.cjs')
vm.runInContext(fs.readFileSync(__dirname+'/locale.js','utf8'),ctx)
vm.runInContext(String.raw`
{
 const action=k=>menu.children.find(b=>b.dataset.action===k)
 const row=name=>menu.children.find(b=>b.textContent===name)
 const open=()=>objectList()
 const source='unit A B C\nl = line A B\ndraw segment A B\nhide segment A B\nhide B C\ndraw B\nhide ray B C\ndraw ray B C'
 let target
 revealConditionLine=n=>{target=n}
 for(const en of [false,true]){
  english=en
  invisible.clear()
  code.value=source;changed()
  assert(!model.warning,model.warning)
  hideObject('A');hideObject('l')
  open()
  assert.equal(action('hiddenOnly').textContent,en?'Hidden only':'非表示のみ')
  assert.equal(action('hiddenOnly').children[0].textContent,'4 ›')
  action('hiddenOnly').onclick()
  assert(!row('B')&&!row('ray B C'))
  assert(row('segment A B')&&row('C')&&row('A')&&row('l'))
  row('segment A B').onclick()
  assert.equal(target,4)
  open();action('hiddenOnly').onclick()
  row('A').onclick()
  assert(!invisible.has('A')&&invisible.has('l'))
  assert(!row('A')&&!action('restoreHidden'))
  action('allObjects').onclick()
  assert(row('B'))
  hideObject('A');open();action('hiddenOnly').onclick()
  action('restoreHidden').onclick()
  assert.equal(invisible.size,0)
  assert(model.hidden.has('C'))
  assert.equal(code.value,source)
  undo()
  assert(invisible.has('l')&&invisible.has('A'))
  redo()
  assert.equal(invisible.size,0)
  code.value='unit A B C';changed();open()
  assert(!action('hiddenOnly'))
 }
}
`,ctx)
