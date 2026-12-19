'use strict'

const projectURL49=''
function profileTitle49(){
 return english?"Mr.’s Secret Profile":'Mr.の秘密のプロフィール帳'
}
function helpMenu49(){
 const en=english
 if(menu.dataset.help==='yes'){hideMenu();return}
 hideMenu()
 menu.dataset.help='yes'
 showMenu($('help'),[
  [en?'Getting started':'初めての方へ',openGuide28,'','start'],
  [helpTitle('manual'),()=>openHelpPage('manual'),'','manual'],
  [en?'Command list':'命令一覧',openCommands49,'F1','commands'],
  [en?'Generative AI manual (Japanese)':'生成AI向けマニュアル',()=>window.open(aiDocumentURL(),'_blank','noopener,noreferrer'),'↗','ai'],
  [en?'Keyboard shortcuts':'キーボードショートカット',()=>helpInfo49('shortcuts'),'','shortcuts'],
  [en?'Report a bug':'バグを報告する',()=>feedback49('bug'),'','bug'],
  [en?'Suggest a feature':'機能を提案する',()=>feedback49('feature'),'','feature'],
  ...(projectURL49?[['GitHub',()=>window.open(projectURL49,'_blank','noopener,noreferrer'),en?'Private ↗':'非公開 ↗','github']]:[]),
  [profileTitle49(),()=>helpInfo49('profile'),'','profile'],
  [en?'Development credits':'開発情報',()=>helpInfo49('about'),'','about']
 ])
 menu.setAttribute('role','menu')
 menu.setAttribute('aria-labelledby','help')
 $('help').setAttribute('aria-expanded','true')
 for(const b of menu.children){b.setAttribute('role','menuitem');b.tabIndex=-1}
 // Use native button focus for keyboard navigation.
 menu.firstElementChild.focus({preventScroll:true})
}
function helpKey49(e){
 if(menu.dataset.help!=='yes')return false
 const items=Array.from(menu.children),n=items.length,i=items.indexOf(document.activeElement)
 const next={ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1}[e.key]
 if(next!==undefined){e.preventDefault();items[next].focus()}
 else if(e.key==='Tab'||e.key==='Escape'){
  if(e.key==='Escape')e.preventDefault()
  hideMenu()
  $('help').focus()
 }
 // Enter and Space activate the focused native button.
 return true
}
function helpInfo49(kind){
 const t=(ja,en)=>english?en:ja
 const info=$('info'),dialog=$('dialog')
 const label=kind==='profile'?profileTitle49():
  kind==='shortcuts'?t('キーボードショートカット','Keyboard shortcuts'):t('開発情報','Development credits')
 const title=el('strong',label)
 title.id='helpTitle49'
 info.replaceChildren(title)
 if(kind==='profile'){
  info.append(mascotProfile(t))
 }else if(kind==='shortcuts'){
  const keys=el('dl',null,'shortcuts49')
  for(const [key,ja,en] of [
   ['F1','コード欄から命令一覧を開く','Open the command list from the editor'],
   ['F2','選択した点、またはカーソル位置の点の名前を変更する','Rename the selected point or the point at the cursor'],
   ['Ctrl+Space','入力候補を開く','Show suggestions'],
   ['↑ / ↓','候補を選ぶ','Select a suggestion'],
   ['Tab','候補を挿入。新規作図の空欄では入力例を挿入','Insert a suggestion or the sample in a blank drawing'],
   ['Esc','候補やメニューを閉じる','Close suggestions or menus'],
   ['Ctrl+Enter','証明・計算を実行する','Run proofs and calculations'],
   ['Ctrl+Z','元に戻す','Undo'],
   ['Ctrl+Shift+Z','やり直す','Redo'],
   ['Ctrl+O','ファイルを開く','Open a file'],
   ['Ctrl+S','作図と表示設定を保存する','Save code and diagram settings']
  ])keys.append(el('dt',key),el('dd',t(ja,en)))
  info.append(keys,el('p',t('Mac では Ctrl の代わりに ⌘ も使えます。','On Mac, you can also use ⌘ instead of Ctrl.')))
 }else{
  const credits=el('dl',null,'shortcuts49')
  const developer=el('dd'),profile=el('a','GitHub')
  profile.href='https://github.com/masakasa052'
  profile.target='_blank'
  profile.rel='noopener noreferrer'
  developer.append('masakasa052',t('（',' ('),profile,t('）',')'))
  developer.append(el('div',t('元IMO代表。幾何が一番苦手だった。','I competed in the IMO. Geometry was my weakest subject.')))
  credits.append(el('dt',t('開発者','Developer')),developer)
  for(const [label,value] of [
   [t('開発支援','Development assistance'),'OpenAI Codex'],
   [t('数式処理','Symbolic computation'),'SymPy'],
   [t('数式表示','Math rendering'),'KaTeX'],
   [t('ライセンス','License'),'MIT']
  ])credits.append(el('dt',label),el('dd',value))
  info.append(credits)
 }
 dialog.setAttribute('aria-labelledby',title.id)
 dialog.addEventListener('close',()=>dialog.removeAttribute('aria-labelledby'),{once:true})
 dialog.showModal()
}

// Set a public HTTPS form URL here when one is available. Never append user input.
const feedbackForm49=''
function feedback49(kind){
 const bug=kind==='bug',t=(ja,en)=>english?en:ja
 const dialog=$('dialog'),box=el('div',null,'feedback49')
 box.dataset.localized=''
 const title=el('strong',bug?t('バグを報告する','Report a bug'):t('機能を提案する','Suggest a feature'))
 title.id='feedbackTitle49'
 const copy=button(bug?t('報告文をコピー','Copy report'):t('提案文をコピー','Copy suggestion'),copyText)
 copy.id='feedbackCopy49'
 const status=el('div',null,'feedbackStatus49')
 status.setAttribute('role','status')
 const manual=el('textarea')
 manual.id='feedbackManual49';manual.hidden=manual.readOnly=true
 manual.setAttribute('aria-label',t('コピー用の全文','Full text to copy'))
 manual.rows=4
 box.append(title,el('div',t('ここに入力した内容は自動送信されません。コピーして開発者にお送りください。',
    'Nothing is sent automatically. Copy the text and share it with the developer.'),'feedbackHint49'))
 function field(id,label,rows,placeholder){
  const input=el(rows?'textarea':'select'),caption=el('label',label)
  input.id='feedback'+id+'49'
  caption.htmlFor=input.id
  if(rows){input.rows=rows;input.placeholder=placeholder}
  box.append(caption,input)
  return input
 }
 let type,expected,source
 if(bug){
  type=field('Kind',t('種類','Category'))
  for(const label of [t('操作・表示の不具合','Controls or display'),t('証明・計算結果の誤り','Proof or calculation error'),
    t('問題・解説の誤り','Problem or solution error'),t('その他','Other')])type.append(el('option',label))
 }
 const text=field('Text',bug?t('起きたこと','What happened'):t('ほしい機能と用途','Feature and use case'),bug?3:5,
   bug?t('どのような操作で、何が起きましたか？ 例題の場合は問題名もお書きください。','What did you do, and what happened? If you used an example, include its name.'):
     t('どんなときに、何ができると便利ですか？','Describe what you would like to do and when.'))
 text.required=true
 if(bug){
  expected=field('Expected',t('期待した結果（任意）','Expected result (optional)'),2,'')
  source=field('Code',t('作図コード（任意）','Code (optional)'),2,t('必要な行だけを貼り付けてください。','Paste the relevant lines here.'))
  source.spellcheck=false
  const load=button(t('現在のコードを取り込む','Include current code'),()=>{
   source.value=code.value
   source.focus()
   source.dispatchEvent(new Event('input',{bubbles:true}))
  })
  load.id='feedbackImport49'
  source.before(load)
  const update=()=>{load.disabled=!!source.value||!code.value.trim()}
  source.oninput=update;update()
 }
 box.oninput=()=>{text.setCustomValidity('');status.textContent='';manual.hidden=true;manual.value=''}
 const actions=el('div',null,'feedbackActions49')
 actions.append(copy)
 if(/^https:\/\//i.test(feedbackForm49)){
  const link=el('a',t('送信フォームを開く','Open feedback form'))
  link.href=feedbackForm49;link.target='_blank';link.rel='noopener noreferrer'
  actions.append(link)
 }
 box.append(actions,status,manual)
 async function copyText(){
  if(!text.value.trim()){
   text.setCustomValidity(t('内容を入力してからコピーしてください。','Enter a description before copying.'))
   text.reportValidity();return
  }
  const sections=bug?['Mr.ComplexBash · '+type.value,text.value.trim()]:
    [t('Mr.ComplexBash への機能提案','Mr.ComplexBash feature suggestion'),text.value.trim()]
  if(expected?.value.trim())sections.push(t('期待した結果','Expected result')+'\n'+expected.value.trim())
  if(source?.value.trim())sections.push(t('作図コード','Code')+'\n'+source.value)
  manual.hidden=true;manual.value=sections.join('\n\n')
  try{
   await navigator.clipboard.writeText(manual.value)
   if(manual.value&&box.isConnected&&dialog.open){
    status.textContent=t('コピーしました。','Copied.')
    status.scrollIntoView({block:'nearest'})
   }
  }catch{
   if(!manual.value||!box.isConnected||!dialog.open)return
   status.textContent=t('下の文章を選択してコピーしてください。','Select and copy the text below.')
   manual.hidden=false;manual.focus();manual.select()
  }
 }
 $('info').replaceChildren(box)
 const previous=dialog.getAttribute('aria-labelledby')
 dialog.setAttribute('aria-labelledby',title.id)
 dialog.addEventListener('close',()=>{
  if(previous===null)dialog.removeAttribute('aria-labelledby')
  else dialog.setAttribute('aria-labelledby',previous)
  box.remove()
 },{once:true})
 dialog.showModal()
 text.focus({preventScroll:true})
}
function mascotProfile(t){
 const card=el('div',null,'mascotProfile')
 const face=$('geoMark').cloneNode(true)
 face.removeAttribute('id')
 const table=el('table')
 table.setAttribute('aria-label',t('プロフィール帳','Profile'))
 function row(label,value){
  const tr=el('tr'),key=el('th',label),cell=el('td')
  key.scope='row'
  cell.append(value)
  tr.append(key,cell)
  table.append(tr)
 }
 row(t('名前','Name'),'Mr. ComplexBash')
 row(t('年齢','Age'),t('17歳','17'))
 row(t('出身地','From'),t('複素平面','The complex plane'))
 row(t('身長','Height'),'1')
 row(t('体重','Weight'),'1')
 row(t('誕生日','Birthday'),t('12月19日','December 19'))
 row(t('特技','Talent'),t('誰もやりたがらない計算を黙々とこなすこと','Quietly doing the calculations nobody else will do'))
 row(t('ライバル','Rival'),'Mr. Barycentric bash')
 row(t('好きな食べ物','Favorite food'),t('チョコレートケーキ','Chocolate cake'))
 const dream=el('div',null,'mascotDream'),lines=el('div')
 const ja=el('div'),en=el('div')
 ja.lang='ja';en.lang='en'
 ja.append('あの子に ',renderMath('i','inline'),' を伝えるんだ⋯')
 en.append("I'm gonna tell her ",renderMath('i','inline'),' love you⋯')
 lines.append(ja,en)
 const portrait=el('span'),girl=el('img')
 girl.alt=t('あの子','The girl he likes')
 girl.src=mascotPortrait
 portrait.append(girl)
 dream.append(lines,portrait)
 row(t('夢','Dream'),dream)
 card.append(face,table)
 return card
}

function aiDocumentURL(){
 return english?'ai.html#en':'ai.html'
}
function openGuide28(){
 const t=(ja,en)=>english?en:ja
 const {list,input}=referencePanel49('start',t('初めての方へ','Getting started'),'')
 function topic(id,title,...parts){
  const section=el('details')
  section.dataset.topic=id
  section.dataset.localized=''
  section.append(el('summary',title),...parts.map(p=>typeof p==='string'?el('p',p):p))
  return section
 }
 function launch(label,action){
  const item=button(label,()=>{$('reference').close();action()})
  item.className='startAction'
  return item
 }
 const mobile=matchMedia('(max-width: 719px)').matches
 const methods=el('ol')
 methods.append(
  el('li',mobile?t('コードを書く（「コード」タブ）','Write code in the Code tab.'):
                  t('コードを書く（画面左）','Write code on the left.')),
  el('li',mobile?t('作図する（画面上部）','Draw in the upper part of the screen.'):
                  t('作図する（画面右）','Draw on the right.')))
 const actions=el('div',null,'welcomeActions')
 actions.append(launch(simsonLabel25(),trySimson25),launch($('draw25').textContent,drawOwn25))
 const ai=el('a',t('生成AI向けマニュアル ↗','Generative AI manual (Japanese) ↗'),'startAction')
 ai.id='aiGuide'
 ai.href=aiDocumentURL()
 ai.target='_blank'
 ai.rel='noopener noreferrer'
 const welcome=topic('start',t('Mr.ComplexBashへようこそ！','Welcome to Mr.ComplexBash!'),
   t('Mr.ComplexBash は、複素数を使って直感的な操作で平面幾何の定理を証明するアプリです。',
     'Mr.ComplexBash gives you an intuitive way to prove theorems in plane geometry using complex numbers.'),
   t('入力方法は2つあります。両方を組み合わせて使えます。',
     'There are two ways to enter a construction. You can use either one or combine them.'),
   methods,
   t('まずは図を描き、作図ツールで表しにくい条件だけをコードで補うのがおすすめです。',
     'I recommend drawing the figure first, then using code to add any conditions that are hard to express with the drawing tools.'),
   t('「目標を設定」で示したいことを選び、「証明する」を押すと、Mr.が各点の複素座標を求めて証明を試みます。式を計算するには、calculate に続けて式を書き、「計算する」を押してください。',
     'Use “Set goal” to choose what to prove. Click “Prove” and Mr. will compute each point’s complex coordinates and try to prove your claim. To evaluate an expression, type calculate followed by the expression and click “Calculate”.'),
   t('例題には、国際数学オリンピックの出題候補集（IMO Shortlist）から幾何の問題を選びました。2018～2023年の48題のうち37題は、ごく簡単な考察を基にMr.の計算を使って解くことができました。',
     'I chose geometry problems from the International Mathematical Olympiad shortlists as examples. With just a few simple observations and Mr.’s calculations, I was able to solve 37 of the 48 geometry problems from 2018 to 2023.'),
   t('残る11題のうち5題は、組合せ論や多変数の不等式も絡む問題です。これをMr.に解かせるのは無茶でしょう．ほかの6題の中には、もう少し人の手を借りれば解けるものもあるので、例題に加えました。',
     'Five of the remaining 11 problems also involve combinatorics or inequalities in several variables. Asking Mr. to solve those would be a bit much. I’ve included some of the other six because Mr. can solve them with a little more human help.')+
   (sourceOnly25('19G1')?t('問題文は例題の「公式問題集」から確認できます。',' Open the official PDF from an example to read the problem.'):
    t('解説はAI-madeで質が低いものもありますが、ご容赦ください。',' The explanations were written by AI, so please bear with me if some of them fall short.')),
   t('手計算では気が遠くなるような式も、まずはそのまま試してみてください。時間がかかるときは、座標の取り方や作図を変えると式が短くなることがあります。Mr.も人間と同じで、長い多項式の計算は大変なのです。',
     'Even if an expression looks daunting to work out by hand, try entering it as it stands. If it takes too long, a different choice of coordinates or construction may simplify the expression. Mr. finds polynomial arithmetic just as taxing as we do when the polynomials get long.'),
   t('生成AIに作図コードを書いてもらうときは、問題文と一緒に次のマニュアルを渡してください。座標の取り方に希望があれば、それも伝えておきましょう。',
     'If you ask an AI assistant to write the construction code, give it the problem statement and the manual below. If you have a coordinate system in mind, describe it too.'),
   ai,
   actions)
 input.hidden=true
 input.oninput=input.onkeydown=null
 welcome.open=true
 list.replaceChildren(welcome,launch(t('命令一覧を開く','Open command list'),openCommands49))
 list.scrollTop=0
 showReference49()
 welcome.querySelector('summary').focus({preventScroll:true})
}

// Only the command list is curated here. Parsing, diagram tools and saved projects
// keep the original vocabulary. Old spellings are search keys, never inserted.
const helpGroups49={
 points:['点と変数','Points and variables'],
 lines:['直線と交点','Lines and intersections'],
 circles:['円と接線','Circles and tangents'],
 triangles:['三角形と二等分線','Triangles and bisectors'],
 moves:['変換','Transformations'],
 measures:['長さと比','Lengths and ratios'],
 expressions:['式と仮定','Expressions and assumptions'],
 proofs:['証明','Proofs'],
 drawing:['図の表示と注記','Display and annotations']
}
const basicNotes49={
 'triangle A B C':['三角形を作る','Construct a triangle',
  '単位円上に異なる3点 A、B、C を置き、三角形 ABC を作る。頂点の順序は指定しない。',
  'Place three distinct points A, B and C on the unit circle and join them to form triangle ABC. Either orientation is allowed.'],
 'unit A B C':['点を単位円上に置く','Points on the unit circle',
  '単位円上に異なる3点 A、B、C を置き、三角形を描く。別の行に unit D と書くと、同じ円周上に4点目の D を追加できる。',
  'Draw a triangle with three distinct vertices A, B and C on the unit circle. Add unit D on another line to place a fourth distinct point on the same circle.'],
 'unit A B C D':['同じ円周上の4点','Four points on a circle',
  '単位円上に異なる4点を置く。点名を並べる順序は円周上の順序を表さない。5点以上でも同じように書ける。',
  'Place four distinct points on the unit circle. The order of the names does not fix their order on the circle. Add more names for five or more points.'],
 'order A B C D':['円周上の順序','Circular order',
  '基準円上の自由点を反時計回りにたどる順に3点以上書く。指定した点は互いに異なるものとする。',
  'List at least three free points on the unit circle in counterclockwise order. They must be distinct.'],
 'unit (ABC)':['基準円を指定する','Choose the unit circle',
  'A、B、C を通る円を単位円に指定する。3点は基準円上の互いに異なる自由点とする。w = circle A B C と定義してあれば unit w とも書ける。',
  'Use the circle through A, B and C as the unit circle. Choose three distinct free points on the reference circle. If you named the circle w with w = circle A B C, you can write unit w.'],
 'point P':['平面上の自由点','Free point',
  '平面上に自由に動かせる点 P を置く。ほかの点と重なってもよい。座標を指定するには P = point 1 などと書く。',
  'Place P anywhere in the plane. It may coincide with another point. To specify its coordinate, write an expression such as P = point 1.'],
 'D = point (A+B)/2':['複素数で点を指定する','Point from an expression',
  '式の値を点 D の複素座標とする。この例では D は線分 AB の中点。平行四辺形 OACB の頂点 C なら C = point A + B - O と書ける。',
  'Set the complex coordinate of D to the value of the expression. Here D is the midpoint of AB. To complete a parallelogram OACB, write C = point A + B - O.'],
 'P on (ABC)':['円周上の点','Point on a circle',
  'A、B、C を通る円周上に点 P を置く。円に w と名前を付けている場合は P on w と書ける。',
  'Place P on the circle through A, B and C. If you named the circle w, write P on w.'],
 'P on l':['直線上の点','Point on a line',
  '直線 l 上に点 P を置く。P on AB と書くと、P は線分 AB の延長上も動ける。',
  'Place P on line l. With P on AB, P can move anywhere on the line, even beyond A or B.'],
 'var z':['複素変数','Complex variable',
  '複素変数 z を定義する。図に点を置くには、続けて P = point z と書く。',
  'Declare a complex variable z. To plot it as a point, add P = point z on the next line.'],
 'var_real t':['実変数','Real variable',
  '実変数 t を定義する。0 や負の値も取れる。A と B が異なるとき、P = point A+t*(B-A) と書くと、t に応じて P が直線 AB 上を動く。',
  'Declare a real variable t. It can be zero or negative. For distinct A and B, P = point A+t*(B-A) lets P move along line AB as t varies.'],
 'var_unit u':['絶対値が 1 の複素変数','Unit complex variable',
  '絶対値が 1 の複素変数 u を定義する。u の共役は 1/u に等しい。var_unit u v と書いた場合、u と v は同じ値を取ってもよい。',
  'Declare a complex variable u of modulus 1. Its conjugate is 1/u. If you write var_unit u v, the two variables may have the same value.'],
 'angle alpha':['回転角の宣言','Rotation parameter',
  '回転角を表す変数 alpha を定義する。X = rotate P A alpha と書くと、点 P を A のまわりに alpha だけ回転させた点 X ができる。',
  'Declare an angle variable named alpha. Then X = rotate P A alpha rotates P about A by that angle to give X.'],
 'draw AB BC':['図に表示する','Show objects',
  '線分 AB と BC を表示する。定義済みの点・直線・円も空白で区切って並べられる。表示の変更は証明の仮定に影響しない。',
  'Show segments AB and BC. You can also list named points, lines and circles separated by spaces. This does not affect the proof.'],
 'hide AB':['図から隠す','Hide objects',
  'draw AB で描いた線分 AB を隠す。定義した直線 l を隠すには hide l と書く。隠した直線は後の作図や証明でも使える。',
  'Hide the segment drawn with draw AB. Use hide l for a named line l. The line remains available in later steps.'],
 'draw segment A B':['線分を描く','Draw a segment','点 A と点 B を線分で結ぶ。1行に線分を一つ指定する。','Join A and B by a segment. Specify one segment per line.'],
 'draw ray A B':['半直線を描く','Draw a ray','点 A を始点とし、点 B を通る半直線を描く。点名を逆にすると始点と向きが変わる。','Draw a ray starting at A and passing through B. Reversing the names changes both the starting point and direction.'],
 'hide segment A B':['線分を隠す','Hide a segment','描いたときと同じ順に端点を指定する。別の命令で描いた三角形の辺などは残ることがある。','Give both endpoints in the original order. A side drawn by another command may remain visible.'],
 'hide ray A B':['半直線を隠す','Hide a ray','A を始点とし、B を通る半直線を隠す。始点を先に書く。','Hide the ray drawn from A through B. Give its starting point first.'],
 'M = midpoint A B  # @aux':['補助作図','Auxiliary construction',
  '解答のために加えた作図には、行末に # @aux を付ける。例えば X = meet AB CD  # @aux では、直線 AB と CD がちょうど1点で交わるかも調べる。',
  'Add # @aux at the end of a construction you introduce in your solution. For example, X = meet AB CD  # @aux checks that lines AB and CD meet at exactly one point.'],
 'P on AB  # @problem':['問題文で与えられた作図','Given construction',
  '問題文に「P は直線 AB 上の点」とあるときの書き方。自分で加えた補助点には # @aux を使う。',
  'Use # @problem if the problem states that P lies on line AB. For a point added in your solution, use # @aux.']
}
// Descriptions follow the argument names and order in geometry.js. Each
// branch describes the selected example, including the order of its outputs.
const constructionNotes49={
 similarity_ratio:[
  'A、B、C がそれぞれ X、Y、Z に対応する相似かどうかを調べ、相似比 r を求める。A と B が異なれば r = XY / AB。A、B、C がすべて重なると比は定まらない。',
  'Check for similarity with A, B and C mapping to X, Y and Z, respectively. The scale factor r is XY / AB if A and B are distinct. It is undefined if A, B and C all coincide.'],
 strict_similarity_ratio:[
  '三角形 ABC と XYZ がこの順に対応して相似であることを確かめ、r = XY / AB とする。どちらの三角形も面積が 0 であってはならない。',
  'Check that triangles ABC and XYZ are similar in the given order and set r = XY / AB. Each triple must be noncollinear.'],
 distance:[
  '2点 A、B の距離を d とする。A と B が一致すれば d = 0。',
  'Let d be the distance between A and B. If A and B coincide, d = 0.'],
 distance_ratio:[
  '線分 AB の長さを線分 CD の長さで割り、その値を q とする。C と D は異なる点を指定する。',
  'Set q to the length of AB divided by the length of CD. C and D must be distinct.'],
 similarity:[
  'A を中心に点 P を −2/3 倍し、さらに A のまわりに alpha だけ回転させる。倍率は 0 以外の整数か分数。角は angle alpha で先に定義するか、30° の整数倍を数値で指定する。',
  'Scale P by −2/3 about A, then rotate the result about A by alpha. The scale factor must be a nonzero integer or fraction. First declare the angle with angle alpha, or use a multiple of 30°.'],
 divide:[
  '線分 AB を 2 対 3 に内分する点 X を作る。A と B には異なる点を、比には2つの正の整数を指定する。',
  'Place X on segment AB with AX and XB in the ratio 2 to 3. Use distinct endpoints and two positive integers for the ratio.'],
 external_divide:[
  '線分 AB を 2 対 3 に外分する点 X を作る。この例では X は A 側の延長上にある。A と B には異なる点を、比には異なる2つの正の整数を指定する。',
  'Place X on the extension of AB beyond A so that AX and XB are in the ratio 2 to 3. Use distinct endpoints and two unequal positive integers for the ratio.'],
 perp_bisector:[
  '線分 AB の中点を通り、直線 AB に垂直な直線を引く。A と B は異なる点を指定する。',
  'Draw the perpendicular bisector of segment AB. A and B must be distinct.'],
 centroid:[
  '三角形 ABC の重心を作る。X の座標は3点の座標の平均で、3点が一直線上にあっても定まる。',
  'Construct the centroid of triangle ABC. The coordinate of X is the average of the three coordinates, even for collinear points.'],
 point_reflect:[
  '点 A を点 B に関して対称に移した点を X とする。B は線分 AX の中点になる。',
  'Reflect A through B to obtain X. The midpoint of AX is B.'],
 translate:[
  '点 A をベクトル BC だけ平行移動する。X の座標は A + C − B。',
  'Translate A by the vector from B to C. The coordinate of X is A + C − B.'],
 dilate:[
  '中心 A と倍率を指定し、ベクトル AP を −2/3 倍したものを AX とする。負の倍率では向きが反転する。倍率は 0 以外の整数か分数。',
  'Scale P about A so that the vector from A to X is −2/3 times the vector from A to P. A negative scale reverses the direction. Use a nonzero integer or fraction.'],
 compass:[
  '点 A を中心に、線分 BC の長さを半径とする円を描く。B と C は異なる点を指定する。',
  'Draw a circle with center A and radius BC. B and C must be distinct.'],
 invert:[
  '円 w の中心を O、半径を r とする。P が O と異なるとき、半直線 OP 上に OP × OX = r² を満たす点 X を取る。',
  'Let O and r be the center and radius of circle w. For P distinct from O, take X on ray OP such that OP × OX = r².'],
 internal_bisector:[
  '頂点 B で ∠ABC を二等分する直線を引く。A、B、C は一直線上にない3点を指定する。',
  'Draw the internal bisector of angle ABC at B. A, B and C must be noncollinear.'],
 external_bisector:[
  '三角形 ABC の頂点 B で外角を二等分する直線を引く。∠ABC の内角の二等分線と直交する。A、B、C は一直線上にない3点を指定する。',
  'Draw the external angle bisector at B of triangle ABC. It is perpendicular to the internal bisector. A, B and C must be noncollinear.'],
 excenter:[
  '三角形 ABC の頂点 A に対応する傍心を作る。傍接円は辺 BC と、辺 AB、AC の延長に接する。頂点 A を最初に書く。',
  'Construct the excenter opposite A in triangle ABC. Its excircle touches BC and the extensions of AB and AC. Write A first.'],
 arc_midpoint:[
  '基準円上の相異なる自由点 A、B、C を指定する。2つの弧 AB のうち、C を含まない弧の中点を作る。',
  'Use three distinct free points A, B and C on the unit circle. Take the midpoint of the arc AB that does not contain C.'],
 line:[
  '異なる2点 A、B を通る直線を引く。交点を選ぶ際は、A から B へ進む向きを正とする。',
  'Draw the line through distinct points A and B. When choosing intersections, forward means from A toward B.'],
 perp:[
  '点 P を通り、直線 AB に垂直な直線を引く。AB の代わりに定義済みの直線名も使える。',
  'Draw the line through P perpendicular to AB. You can use a previously named line in place of AB.'],
 parallel:[
  '点 P を通り、直線 AB と平行な直線を引く。P が直線 AB 上にあれば、同じ直線になる。',
  'Draw the line through P parallel to AB. If P lies on AB, the result is AB itself.'],
 meet:[
  '直線 l と m の交点を作る。2直線が平行な場合や一致する場合には、交点が1つに定まらない。',
  'Intersect lines l and m. They must meet at a single point, so they cannot be parallel or coincident.'],
 midpoint:[
  '線分 AB の中点 X を作る。X の座標は (A + B) / 2。A と B が一致しても定まる。',
  'Construct the midpoint X of AB. Its coordinate (A + B) / 2 is defined even when A and B coincide.'],
 foot:[
  '点 P から直線 AB に下ろした垂線の足を作る。垂線の足は線分 AB の延長上にあってもよい。',
  'Project P perpendicularly onto line AB. The foot may lie beyond either endpoint of segment AB.'],
 reflect:[
  '点 P を直線 AB に関して対称に移した点を X とする。P が直線上にあれば X = P。',
  'Reflect P across line AB to obtain X. If P lies on the line, X = P.'],
 circle:[
  '一直線上にない3点 A、B、C を通る円を描く。以後、この円は w または (ABC) と書ける。',
  'Draw the circle through three noncollinear points A, B and C. Refer to it as w or (ABC).'],
 centered:[
  '点 A を中心とし、点 B を通る円を描く。半径は AB の長さなので、A と B は異なる点を指定する。',
  'Draw the circle with center A passing through B. Its radius is AB, so A and B must be distinct.'],
 diameter:[
  '線分 AB を直径とする円を描く。中心は AB の中点。A と B は異なる点を指定する。',
  'Draw the circle with diameter AB. Its center is the midpoint of AB. A and B must be distinct.'],
 center:[
  '定義済みの円 w の中心を X とする。3点を通る円なら w の代わりに (ABC) とも書ける。',
  'Take X to be the center of circle w. To use the circle through A, B and C, write (ABC) in place of w.'],
 tangent:[
  '円 w 上の点 P で接線を引く。接線は P を通り、P と円の中心を結ぶ直線に垂直になる。',
  'Draw the tangent to circle w at P. The point P must lie on the circle. The tangent is perpendicular to the radius at P.'],
 radical_axis:[
  '円 w と v に対する方べきが等しい点の集合を直線 l とする。中心が異なれば、2円が交わらなくても作れる。点 P を半径 0 の円とみなすには l = radical_axis P w または l = radical_axis w P と書く。直線 l 上の点 X の円 w に対する方べきは XP² に等しい。P は w の中心と異なる点を選ぶ。',
  'Construct the line of points of equal power with respect to circles w and v. The centers must differ, but the circles need not intersect. In l = radical_axis P w or l = radical_axis w P, point P counts as a circle of radius zero. For each point X on l, the power of X with respect to w equals XP². P must differ from the center of w.'],
 second:line=>line.includes(' l w ')?[
  '直線 l と円 w の交点の一方 P を指定し、もう一方を X とする。接する場合は使えない。',
  'Given one intersection P of line l and circle w, take X to be the other. The line must cross the circle at two distinct points.']:[
  '円 w と v の交点の一方 P を指定し、もう一方を Y とする。2円は異なる2点で交わる必要がある。',
  'Given one intersection P of circles w and v, take Y to be the other. The circles must intersect at two distinct points.'],
 circumcenter:[
  '三角形 ABC の外心を作る。3点 A、B、C が一直線上にあるとき、外接円は定まらない。',
  'Construct the center of the circle through A, B and C. The three points must be noncollinear.'],
 orthocenter:[
  '三角形 ABC の各頂点から対辺を含む直線に下ろした3本の垂線の交点を作る。A、B、C は一直線上にない3点を指定する。',
  'Find the intersection of the three altitudes of triangle ABC. The vertices must be noncollinear.'],
 inc:[
  '三角形 ABC の内心を作る。3つの内角の二等分線が交わる点で、各辺を含む直線までの距離が等しい。',
  'Find the intersection of the three internal angle bisectors of triangle ABC. This point is equidistant from the three sides.'],
 rotate:line=>line.endsWith('-alpha')?[
  'angle alpha で回転角を先に定義する。点 P を A の周りに角 −alpha だけ回転する。正の角を反時計回りに測る。',
  'Declare the rotation angle with angle alpha first. Rotate P about A through −alpha. Positive angles are counterclockwise.']:[
  '点 P を A の周りに反時計回りに 60° 回転する。角度は 30° の整数倍で、時計回りの回転には負の値を使う。',
  'Rotate P counterclockwise about A by 60°. Use multiples of 30° and negative values for clockwise turns.'],
 intersections:line=>{
  if(line.includes(' l w ')){
   const [a,b]=line.endsWith('forward')?['X','Y']:['Y','X']
   return [
    `直線 l の向きに沿って進むと、円 w と最初に交わる点が ${a}（backward）、次に交わる点が ${b}（forward）。`,
    `Follow line l in its given direction. The first intersection with circle w is ${a} (backward) and the second is ${b} (forward).`]
  }
  const [a,b]=line.endsWith('left')?['Y','X']:['X','Y']
  return [
   `円 w と v の2つの交点を求める。w の中心から v の中心を見て、左の交点が ${a}、右が ${b}。円の順を逆にすると左右が入れ替わる。`,
   `Find both intersections of circles w and v. Look from the center of w toward the center of v. The left intersection is ${a} and the right one is ${b}. Reversing the order of the circles swaps left and right.`]
 },
 intersection:line=>{
  if(line.includes(' l w ')){
   const first=line.endsWith('backward')
   return [
    `直線 l と円 w の2つの交点のうち、l の向きに沿って進んだときに${first?'先':'後'}に通る点を X とする。`,
    `Follow line l in its given direction. Of the two intersections with circle w, choose the ${first?'first':'second'} as X.`]
  }
  const left=line.endsWith('left')
  return [
   `円 w と v の2つの交点のうち、w の中心から v の中心を見て${left?'左':'右'}にある交点を X とする。`,
   `Look from the center of w toward the center of v. Of the two intersections, take X to be the one on the ${left?'left':'right'}.`]
 },
 unique_intersection:line=>line.includes(' l w')?[
  '直線 l と円 w が接するとき、その接点を X とする。交点が2つあるときは使えない。',
  'If line l is tangent to circle w, take X to be the point of tangency. This command requires a single intersection.']:[
  '円 w と v が内接または外接するとき、その接点を X とする。2円が一致するときは使えない。',
  'When circles w and v touch internally or externally, take their point of tangency as X. The circles must be distinct.'],
 chord_midpoint:line=>line.includes(' l w')?[
  '直線 l と円 w の2つの交点を結ぶ弦の中点を作る。接する場合は使えない。',
  'Construct the midpoint of the chord joining the two intersections of line l and circle w. The points must be distinct.']:[
  '円 w と v の共通弦の中点を作る。2円は異なる2点で交わる必要がある。',
  'Construct the midpoint of the common chord of circles w and v. The two circles must have two distinct intersections.'],
 contacts:line=>{
  const [a,b]=line.endsWith('left')?['Y','X']:['X','Y']
  return [
   `円 w の外にある点 P から引いた2本の接線の接点を作る。w の中心から P に向かって左の接点が ${a}、右が ${b}。`,
   `Draw both tangents from P outside circle w. Looking from the center of w toward P, label the left point of tangency ${a} and the right one ${b}.`]
 },
 contact:line=>{
  const left=line.endsWith('left')
  return [
   `円 w の外にある点 P から接線を2本引く。w の中心から P に向かって${left?'左':'右'}にある接点を X とする。`,
   `Consider the two tangents from P outside circle w. Look from the center of w toward P and choose the point of tangency on the ${left?'left':'right'} as X.`]
 },
 unique_contact:[
  'P が円 w 上にあり、P を通る接線が1本だけのときに使う。接点 X は P に一致する。',
  'Use this when P lies on circle w and there is only one tangent through P. Its point of tangency X is P itself.'],
 tangent_from:line=>{
  const left=line.endsWith('left')
  return [
   `円 w の外にある点 P から接線を引く。w の中心から P に向かって${left?'左':'右'}に接点がある方を選ぶ。`,
   `Draw a tangent from P outside circle w. Looking from the center of w toward P, choose the tangent whose point of contact is on the ${left?'left':'right'}.`]
 },
 polar:[
  '円 w の中心以外の点 P に対し、極線を作る。P が円の外にあれば2接点を結ぶ直線、円周上にあれば P での接線になる。',
  'Construct the polar of P with respect to circle w. P cannot be the center. For an exterior point it joins the two points of tangency. On the circle it is the tangent at P.'],
 pole:[
  '円 w に関する極線が直線 l になる点 X を作る。l が w の中心を通るときは使えない。',
  'Construct the point X whose polar with respect to circle w is line l. The line must not pass through the center of w.'],
 common_tangent:line=>{
  const outside=line.includes(' external '),left=line.endsWith('left')
  if(line.endsWith('unique'))return outside?[
   '円 w と v が内接するとき、接点での外共通接線を引く。2円の中心はこの直線の同じ側にある。',
   'For internally tangent circles w and v, draw their unique external common tangent. Both centers lie on the same side of the line.']:[
   '円 w と v が外接するとき、接点での内共通接線を引く。2円の中心はこの直線の反対側にある。',
   'For externally tangent circles w and v, draw their unique internal common tangent. The centers lie on opposite sides of the line.']
  return [
   `${outside?'外':'内'}共通接線が2本あるときに使う。2円の中心は接線の${outside?'同じ側':'反対側'}にある。w の中心から v の中心に向かって、w との接点が${left?'左':'右'}にある方を選ぶ。`,
   `Choose between two ${outside?'external':'internal'} common tangents, with the centers on ${outside?'the same side':'opposite sides'}. Looking from the center of w toward the center of v, select the tangent that touches w on the ${left?'left':'right'}.`]
 }
}
constructionNotes49.incenter=constructionNotes49.inc
// Match the displayed examples, since the same verb can take different objects.
const proofNotes49={
 'prove equal P Q':[
  '複素座標を比べて、点 P と点 Q が一致するか調べる。',
  'Compare the complex coordinates of P and Q to check whether they coincide.'],
 'prove equal d e':[
  '長さ d と e が等しいか調べる。2つの比を指定すれば、その値を比較できる。',
  'Compare two previously defined lengths d and e. You can also compare two ratios.'],
 'prove equal q 2/3':[
  '長さの比または相似比 q が 2/3 に等しいか調べる。q の後には 0 以上の有理数を書ける。',
  'Check whether the distance ratio or scale factor q equals 2/3. The number after q can be any nonnegative rational.'],
 'prove abs2(A-B) = abs2(C-D)':[
  '線分 AB と CD の長さの二乗を比べる。長さは負にならないので、二乗が等しければ AB = CD が成り立つ。',
  'Compare the squared lengths of AB and CD. Since lengths are nonnegative, equal squares imply AB = CD.'],
 'prove equal_product X A X C X B X D':[
  '長さの積 XA × XC と XB × XD が等しいか調べる。4本の線分を両端の点名で指定する。',
  'Check whether XA × XC = XB × XD. Give each of the four segments as a pair of endpoints.'],
 'prove equal_area A B C D W X Y Z':[
  '四角形 ABCD と WXYZ の面積を比べる。辺が交差しないように、それぞれの頂点を周に沿って順に書く。',
  'Compare the areas of quadrilaterals ABCD and WXYZ. List the vertices around each boundary so that the sides do not cross.'],
 'prove parallel l m':[
  '直線 l と m が平行か調べる。2直線が一致する場合も含む。',
  'Check whether lines l and m are parallel. Coincident lines also satisfy this test.'],
 'prove perpendicular l m':[
  '直線 l と m が垂直か調べる。方向ベクトルの内積が 0 なら垂直になる。',
  'Check whether lines l and m are perpendicular. Their direction vectors must have a dot product of zero.'],
 'prove concurrent l m n':[
  '直線 l、m、n のすべてに共通する点があるか調べる。3直線が一致する場合も含む。',
  'Check whether lines l, m and n have a common point. This includes the case where all three coincide.'],
 'prove cyclic A B C D':[
  '点 A、B、C、D をすべて通る円があるか調べる。4点が互いに異なることは要求しない。',
  'Check whether a circle passes through A, B, C and D. The four points need not be distinct.'],
 'prove on_line P l':[
  '点 P が直線 l 上にあるか調べる。直線を AB と指定した場合、線分 AB の延長上も含む。',
  'Check whether P lies on line l. If you specify the line as AB, points beyond A or B count too.'],
 'prove on_circle P w':[
  '円 w の中心から P までの距離と半径を比べ、P が円周上にあるか調べる。',
  'Check whether P lies on circle w by comparing its distance from the center with the radius.'],
 'prove tangent l w':[
  '直線 l が円 w に接するか調べる。直線を先に書き、円の中心から直線までの距離と半径を比べる。',
  'Check whether line l is tangent to circle w. Give the line first. The distance from the center to the line must equal the radius.'],
 'prove tangent w v':[
  '円 w と円 v が内接または外接するか調べる。中心が一致する場合は除く。',
  'Check whether circles w and v are internally or externally tangent. Their centers must be distinct.'],
 'prove equilateral A B C':[
  'AB = BC = CA が成り立つか調べる。3点がすべて重なる場合も含む。',
  'Check whether AB = BC = CA. This includes the case where all three points coincide.'],
 'prove strict equilateral A B C':[
  'AB = BC = CA が成り立ち、辺の長さが 0 でないことも確かめる。',
  'Check whether AB = BC = CA and the common side length is nonzero.'],
 'prove rectangle A B C D':[
  '対角線 AC と BD の中点が一致し、ベクトル AB と BC の内積が 0 か調べる。長さ 0 の辺も許す。',
  'Check that AC and BD have the same midpoint and that vectors AB and BC have zero dot product. A side may have length zero.'],
 'prove strict rectangle A B C D':[
  'A、B、C、D をこの順に頂点とする長方形か調べる。辺 AB と BC の長さがどちらも 0 でないことも確かめる。',
  'Check that A, B, C and D form a rectangle in this order and that both AB and BC have nonzero length.'],
 'prove collinear A B C':[
  '3点 A、B、C が一直線上にあるか調べる。点が重なる場合も含む。',
  'Check whether A, B and C lie on one line. Some or all of the points may coincide.'],
 'prove conj(A) = 1/A':[
  'A の複素共役と逆数が等しいか調べる。A ≠ 0 のとき、この等式は A の絶対値が 1 であることと同値。',
  'Compare the complex conjugate of A with its reciprocal. For nonzero A, equality holds exactly when A has modulus 1.'],
 'calculate conj(A)':[
  'A の複素共役を計算する。点 A の場合は、実軸に関して A と対称な点の座標が得られる。',
  'Calculate the complex conjugate of A. For a point A this gives the coordinate of its reflection across the real axis.'],
 'calculate abs2(A-B)':[
  'A−B の絶対値の二乗を計算する。点 A、B の場合は線分 AB の長さの二乗に等しい。',
  'Calculate the squared modulus of A−B. For points A and B this is the squared length of AB.'],
 'calculate re((A-B)/(C-B))':[
  '商 (A−B)/(C−B) の実部を計算する。B と C は異なる必要がある。',
  'Calculate the real part of the quotient (A−B)/(C−B). B and C must be distinct.'],
 'assume P = Q':[
  '以後の計算と証明で P = Q と仮定する。図の点は動かない。仮定を使えるのは calculate、prove f = g、prove real(f) のみ。',
  'Assume P = Q in subsequent calculations and proofs. The diagram stays unchanged. Only calculate, prove f = g and prove real(f) support assumptions.'],
 'let u = M - B':[
  'B から M へのベクトルを表す複素数を u とおく。以後は M − B を u と書ける。虚数単位の i は名前に使えない。',
  'Let u represent the vector from B to M. You can now write u in place of M − B. The name i is reserved for the imaginary unit in let expressions.'],
 'let v = C - B':[
  'B から C へのベクトルを表す複素数を v とおく。図に点は増えない。',
  'Let v represent the vector from B to C. This does not add a point to the diagram.'],
 'prove u*conj(v) - conj(u)*v = 0':[
  'u と v がどちらも 0 でなければ、対応するベクトルが平行か調べる。どちらかが 0 なら等式は常に成り立つ。',
  'For nonzero u and v, test whether the corresponding vectors are parallel. If either is zero, the equation holds automatically.'],
 'prove real(u/v)':[
  '分母 v が 0 でないとき、商 u/v が実数かどうかを調べる。虚部が 0 なら実数である。',
  'Check whether the quotient u/v is real by testing whether its imaginary part vanishes. The denominator v must be nonzero.'],
 'prove u != 0':[
  '複素数 u が 0 でないことを示す。!= の右辺には 0 だけを書ける。',
  'Check that the complex number u is nonzero. Only 0 is allowed on the right of !=.'],
 'prove abs2(P-Q) > 0':[
  '点 P と Q の距離の二乗が正であること、すなわち P と Q が異なることを示す。> の右辺は 0 に限る。',
  'Check that the squared distance between P and Q is positive, so the points are distinct. Only 0 is allowed on the right of >.'],
 'prove re(u) = im(v)':[
  '複素数 u の実部と v の虚部が等しいか調べる。虚部は虚数単位 i の係数を表す。',
  'Compare the real part of u with the imaginary part of v. The imaginary part is the real coefficient of i.'],
 'calculate area_signed(ABC)':[
  '三角形 ABC の符号付き面積を計算する。A、B、C が反時計回りなら正、時計回りなら負、一直線上なら 0 になる。',
  'Calculate the signed area of ABC. It is positive for counterclockwise order, negative for clockwise order and zero for collinear points.'],
 'calculate area(ABC)':[
  '三角形 ABC の面積を計算する。符号付き面積の絶対値で、3点が一直線上にある場合は 0 になる。',
  'Calculate the area of triangle ABC. This is the absolute value of its signed area and is zero for collinear points.'],
 'calculate conj(i)':[
  '通常、小文字の i は虚数単位を表し、共役は −i になる。先に点や変数を i と名付けた場合は、その値の共役を求める。',
  'Lowercase i denotes the imaginary unit, whose conjugate is −i. If you have already named a point or variable i, this command returns the conjugate of its value.'],
 'prove angle(ABC) = angle(CBA)':[
  '∠ABC と ∠CBA の大きさを 0° から 180° の範囲で比べる。B は A、C のどちらとも異なる必要がある。',
  'Compare ∠ABC and ∠CBA, each measured from 0° to 180°. B must be distinct from both A and C.'],
 'prove angle_directed(BAC) = angle_directed(BDC) mod 180':[
  '反時計回りを正として、AB から AC への有向角と DB から DC への有向角を比べる。mod 180 では差が 180° の整数倍なら等しいとみなす。末尾には mod 180 か mod 360 が必要。',
  'Compare the directed angles from AB to AC and from DB to DC, taking counterclockwise as positive. With mod 180, they are equal if they differ by a multiple of 180°. End the equation with mod 180 or mod 360.'],
 'prove arg((C-B)/(A-B)) = arg((B-C)/(B-A))':[
  '2つの商の偏角を比べる。分子と分母はいずれも 0 であってはならない。mod を省くと、差が 360° の整数倍なら等しいとみなす。',
  'Compare the arguments of the two quotients. All numerators and denominators must be nonzero. If you omit mod, the arguments are equal if they differ by a multiple of 360°.'],
 'prove area(AMC) = area(BMC)':[
  '三角形 AMC と BMC の面積が等しいか調べる。頂点を並べる向きはどちらでもよい。',
  'Compare the areas of triangles AMC and BMC. Either triangle may be listed clockwise or counterclockwise.']
}
function proofNote49(line){
 const [,strict,kind]=line.match(/^prove (strict )?(similar(?:_direct|_opposite)?) A B C X Y Z$/)||[]
 if(!kind)return proofNotes49[line]
 const [ja,en]={
  similar:['向きを問わず相似か','similarity in either orientation'],
  similar_direct:['向きを保つ相似か','orientation-preserving similarity'],
  similar_opposite:['向きを反転する相似か','orientation-reversing similarity']
 }[kind]
 return [
  'A、B、C をそれぞれ X、Y、Z に対応させ、'+ja+'調べる。'+(strict?'両方の三角形の面積が 0 でないことも確かめる。':'3点が一直線上にある場合や相似比 0 も許す。'),
  'Test for '+en+' with A, B and C corresponding to X, Y and Z, respectively. '+(strict?'Both triangles must have nonzero area.':'Collinear triples and a scale factor of zero are allowed.')
 ]
}

function referencePanel49(view,title,placeholder,hint=''){
 const dialog=$('reference'),input=$('refSearch'),list=$('refItems'),category=$('refCategory')
 dialog.dataset.view=view
 $('refTitle').textContent=title
 $('refHelp').textContent=hint
 $('refHelp').hidden=!hint
 category.hidden=view!=='commands'
 category.onchange=null
 input.hidden=false
 input.value=''
 input.placeholder=placeholder
 input.setAttribute('aria-label',placeholder)
 return {dialog,input,list,category}
}
function showReference49(){
 const dialog=$('reference')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('refSearch').focus({preventScroll:true})
}

const referenceReplacements49=new Map([
 ['unit A B','unit A B C'],
 ['cyclic A B C D','unit A B C D'],
 ['X = incenter A B C','X = inc A B C'],
 ['prove rect A B C D','prove rectangle A B C D'],
 ['prove equal_length A B C D','prove abs2(A-B) = abs2(C-D)'],
 ['prove equal_area A B C X Y Z','prove area(AMC) = area(BMC)']
])
function commandGroup49(op){
 if(['line','perp','parallel','meet','midpoint','foot','divide','external_divide','second','intersection','intersections','unique_intersection','chord_midpoint'].includes(op))return 'lines'
 if(['inc','centroid','circumcenter','orthocenter','excenter','internal_bisector','external_bisector','perp_bisector','arc_midpoint'].includes(op))return 'triangles'
 if(['similarity','point_reflect','reflect','rotate','dilate','invert','translate'].includes(op))return 'moves'
 if(['distance','distance_ratio',...similarRatios].includes(op))return 'measures'
 return 'circles'
}
function commandRows49(){
 const lang=isEnglish()?1:0
 const rows=new Map()
 for(const old of [...snippets,'M = midpoint A B  # @aux','P on AB  # @problem']){
  const line=referenceReplacements49.get(old)||generated29(old).replace(/\bdangle\(/g,'angle_directed(')
  if(rows.has(line)){rows.get(line).search+=' '+old;continue}
  let group,label,note
  const basic=basicNotes49[line]
  if(basic){
   group=/^(draw|hide) |# @/.test(line)?'drawing':'points'
   label=basic[lang];note=basic[2+lang]
  }else if(/^(prove|calculate|assume|let) /.test(line)){
   const [head,verb]=line.replace('prove strict ','prove ').split(' ')
   group=head==='prove'?'proofs':'expressions'
   const labels={let:['式に名前を付ける','Name an expression'],assume:['等式を仮定する','Assume an equality'],calculate:['式を計算する','Evaluate an expression']}
   label=labels[head]?.[lang]||goalNames[internal29(verb)]||['式を証明する','Prove a statement'][lang]
   if(line.startsWith('prove strict '))label+=(verb.startsWith('similar')?['（面積 0 を除く）',' (nonzero area)']:['（長さ 0 の辺を除く）',' (nonzero sides)'])[lang]
   note=proofNote49(line)?.[lang]
  }else{
   const op=internal29(line.split(' = ')[1].split(' ')[0])
   group=commandGroup49(op)
   label=op==='chord_midpoint'&&line.endsWith(' l w')?['弦の中点','Chord midpoint'][lang]:toolNames[op]
   const spec=constructionNotes49[op]
   note=(typeof spec==='function'?spec(line):spec)?.[lang]
  }
  rows.set(line,{group,label,line,note,search:[line,label,note,old].join(' ')})
 }
 return [...rows.values()]
}

function openCommands49(){
 const en=english
 const {dialog,list,input,category}=referencePanel49('commands',en?'Command list':'命令一覧',
  en?'Search commands':'命令名や説明を検索',
  en?'Select an example to insert it.':'例を選ぶと、コード欄に挿入されます。')
 if(model.rowsGoal)$('refHelp').textContent=en?'Insert proofs and calculations':'証明・計算の入力先'
 const destination=goalPlacement($('refHelp'))
 category.setAttribute('aria-label',en?'Category':'分類')
 category.replaceChildren(new Option(en?'All categories':'すべての分類',''))
 const groups=Object.entries(helpGroups49).map(([key,pair])=>[key,pair[en?1:0]])
 for(const [key,name] of groups)category.add(new Option(name,key))
 const entries=commandRows49()
 function render(){
  const terms=input.value.toLowerCase().trim().split(/\s+/)
  const items=document.createDocumentFragment()
  for(const [key,name] of groups){
   if(category.value&&category.value!==key)continue
   const rows=entries.filter(row=>row.group===key&&commandTerms29(row.search+' '+name,terms))
   if(!rows.length)continue
   if(!category.value)items.append(el('h3',name))
   for(const {label,line,note} of rows){
    const item=button('',()=>{
     dialog.close()
     if(studyPage||!$('intro25').hidden||widePanel)studyView()
     document.body.classList.remove('hideLeft')
     selectPane25('left')
     insertExample(line,destination)
    })
    item.dataset.command=line
    item.append(el('span',label),el('code',line),el('small',note))
    items.append(item)
   }
  }
  if(!items.childElementCount)items.append(el('p',en?'No matches. Try another term or category.':'該当する命令がありません。検索語や分類を変えてください。'))
  list.replaceChildren(items)
  list.scrollTop=0
 }
 input.oninput=category.onchange=render
 input.onkeydown=e=>{
  if(e.isComposing||!['ArrowDown','Enter'].includes(e.key))return
  e.preventDefault()
  const first=list.querySelector('button')
  if(e.key==='Enter')first?.click()
  else first?.focus()
 }
 render()
 showReference49()
}

// Original WebP embedded for offline builds. The portrait viewport trims the margins.
const mascotPortrait='data:image/webp;base64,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'
