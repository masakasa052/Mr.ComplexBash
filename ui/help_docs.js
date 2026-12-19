'use strict'

// The local server and static builder embed the same allowlisted Markdown.
// A page is rendered only when opened. Treat all document contents as text.
const helpPages={
 manual:['CODE_MANUAL','コードマニュアル','Code manual'],
 examples:['CODE_EXAMPLES','コード例集','Code examples'],
 results:['LIMITATIONS','証明結果の読み方','Reading proof results'],
 faq:['FAQ','よくある質問','FAQ']
}
function helpTitle(key){return helpPages[key][english?2:1]}

function helpExample(text){
 const block=el('div',null,'program28'),source=el('code',text)
 const copy=button(english?'Copy example':'例をコピー',async()=>{
  try{
   await navigator.clipboard.writeText(text)
   copy.textContent=english?'Copied':'コピー済み'
  }catch{
   window.getSelection().selectAllChildren(source)
   copy.textContent=english?'Copy the selection':'選択部分をコピー'
  }
 })
 copy.setAttribute('aria-live','polite')
 block.append(source,copy)
 return block
}

function helpLink(label,href,key){
 const [file,anchor]=href.split('#')
 const page=!file?key:Object.keys(helpPages).find(k=>helpPages[k][0]===file.replace(/(?:_EN)?\.md$/,''))
 if(page)return button(label,()=>openHelpPage(page,anchor))
 if(file==='../CONTRIBUTING.md')return button(label,()=>{$('reference').close();feedback49('bug')})
 if(file==='../DEVELOPMENT.md'&&projectURL49){
  const link=el('a',label+' ↗')
  link.href=projectURL49+'/blob/main/DEVELOPMENT.md'+(english?'#english':'')
  link.target='_blank';link.rel='noopener noreferrer'
  return link
 }
 return document.createTextNode(label)
}

// Only the inline syntax used by these four guides is supported. No raw HTML.
function helpInline(node,text,key){
 const tokens=/`([^`]+)`|\*\*([^*]+)\*\*|\$([^$]+)\$|\[([^\]]+)\]\(([^)]+)\)/g
 let pos=0
 for(const match of text.matchAll(tokens)){
  const [raw,code,bold,math,link,href]=match
  node.append(text.slice(pos,match.index))
  node.append(code?el('code',code):bold?helpInline(el('strong'),bold,key):math?renderMath(math,'inline'):helpLink(link,href,key))
  pos=match.index+raw.length
 }
 node.append(text.slice(pos))
 return node
}

function helpSections(text,key,figure){
 const lead=el('div',null,'helpLead'),sections=[],anchors=new Map()
 let parent=lead,anchor='',table=null,program=null
 for(const raw of text.split('\n')){
  const line=raw.trim()
  if(line.startsWith('```')){
   if(program){parent.append(helpExample(program.join('\n')));program=null}
   else program=[]
   continue
  }
  if(program){program.push(raw);continue}
  // Repository navigation has no destination in the offline reader.
  if(line==='[README に戻る](../README.md)'||line==='[Back to README](../README_EN.md)')continue
  if(!line.startsWith('|'))table=null
  if(!line||line.startsWith('# '))continue
  const tag=line.match(/^<a id="([\w-]+)"><\/a>$/)
  if(tag){anchor=tag[1];continue}
  if(line.startsWith('## ')){
   parent=el('details')
   parent.dataset.topic=key+'-'+sections.length
   parent.append(helpInline(el('summary'),line.slice(3),key))
   sections.push(parent)
  }else if(line.startsWith('### ')){
   parent.append(helpInline(el('h4'),line.slice(4),key))
  }else if(line.startsWith('|')){
   if(/^\|[\s:|-]+\|$/.test(line))continue
   const first=!table
   if(first){table=el('table');parent.append(table)}
   const row=table.insertRow()
   for(const field of line.slice(1,-1).split('|')){
    const cell=helpInline(el(first?'th':'td'),field.trim(),key)
    if(first)cell.scope='col'
    row.append(cell)
   }
  }else if(line.startsWith('![')&&line.endsWith('](branch-order.svg)')){
   const img=el('img')
   img.alt=line.slice(2,line.indexOf(']('))
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figure)
   parent.append(img)
  }else{
   parent.append(helpInline(el('p'),line,key))
  }
  if(anchor){
   anchors.set(anchor,{section:parent,heading:parent.lastElementChild})
   anchor=''
  }
 }
 return {lead,sections,anchors}
}

function openHelpPage(key,anchor){
 const source=$('helpDocuments')
 if(!source){
  notice(english?'Start the app with the local server or use the browser build to open the guides.':'マニュアルはローカルサーバー版または配布用ブラウザ版で開けます。')
  return
 }
 const docs=JSON.parse(source.textContent)
 const text=docs[helpPages[key][0]+(english?'_EN':'')]
 const {lead,sections,anchors}=helpSections(text,key,docs['branch-order.svg'])
 const {list,input}=referencePanel49('docs',helpTitle(key),
  english?'Search this page':'このページを検索')
 const tabs=el('nav',null,'helpTabs')
 tabs.setAttribute('aria-label',english?'Help pages':'ヘルプのページ')
 for(const k of Object.keys(helpPages)){
  const tab=button(helpTitle(k),()=>openHelpPage(k))
  if(key===k)tab.setAttribute('aria-current','page')
  tabs.append(tab)
 }
 $('refHelp').replaceChildren(tabs)
 $('refHelp').hidden=false
 const empty=el('p',english?'No matching sections. Try a shorter term.':'該当する項目がありません。短い語句で検索してみてください。')
 const target=anchors.get(anchor)
 list.replaceChildren(lead,...sections,empty)
 for(const section of [lead,...sections])section.dataset.localized=''
 function filter(){
  const query=input.value.trim().toLowerCase()
  const terms=query.split(/\s+/)
  let matches=0
  lead.hidden=!lead.childElementCount||!commandTerms29(lead.textContent,terms)
  for(const section of sections){
   const hit=commandTerms29(section.textContent,terms)
   section.hidden=!hit
   if(!hit)continue
   // A matching subsection title keeps the whole table. For a command
   // search, show just the matching rows, preserving their column headers.
   const tables=[...section.querySelectorAll('table')]
   const rows=tables.flatMap(table=>Array.from(table.rows).slice(1))
   const found=new Set(rows.filter(row=>commandTerms29(row.textContent,terms)))
   const trim=query&&found.size&&!commandTerms29(section.firstElementChild.textContent,terms)
   for(const row of rows)row.hidden=!!trim&&!found.has(row)
   for(const table of tables){
    table.hidden=!!trim&&!table.querySelector('tr:not([hidden]) td')
    const heading=table.previousElementSibling
    if(heading?.tagName==='H4')heading.hidden=table.hidden
   }
   section.open=query?true:target?target.section===section:matches===0
   matches++
  }
  empty.hidden=!!matches||!lead.hidden
  list.scrollTop=0
 }
 input.oninput=filter
 input.onkeydown=e=>{
  if(!e.isComposing&&['ArrowDown','Enter'].includes(e.key)){
   e.preventDefault()
   list.querySelector('details:not([hidden]) summary')?.focus()
  }
 }
 filter()
 showReference49()
 if(target){
  target.heading.tabIndex=-1
  target.heading.focus({preventScroll:true})
  target.heading.scrollIntoView({block:'start'})
 }
}
