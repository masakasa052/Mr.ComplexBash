/* Offline MathML for the TeX subset emitted by SymPy. No macro execution,
   HTML parsing, font requests, or interpretation of the displayed formula. */
const renderMath = (() => {
  const ns = 'http://www.w3.org/1998/Math/MathML'
  const glyphs = new Map()
  for (const [words, letters] of [
    ['alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi omicron pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega',
      'αβγδϵεζηθϑικλμνξοπϖρϱσςτυϕφχψω'],
    ['Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega', 'ΓΔΘΛΞΠΣΥΦΨΩ']
  ]) {
    words.split(' ').forEach((word, i) => glyphs.set('\\' + word, letters[i]))
  }
  const operators = new Map(Object.entries({
    cdot:'⋅', times:'×', div:'÷', pm:'±', mp:'∓', equiv:'≡', approx:'≈',
    ne:'≠', neq:'≠', le:'≤', leq:'≤', ge:'≥', geq:'≥', perp:'⊥', parallel:'∥',
    angle:'∠', measuredangle:'∡', prime:'′', infty:'∞', in:'∈', to:'→', langle:'⟨', rangle:'⟩',
    vert:'|', lvert:'|', rvert:'|', Vert:'‖', ldots:'…', cdots:'⋯',
    '{':'{', '}':'}', '|':'‖', '%':'%', '_':'_'
  }))
  const functions = new Set(('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh ' +
    'log ln exp arg det min max gcd Re Im').split(' '))
  const spaces = new Map(Object.entries({',':'.167em', ':':'.222em', ';':'.278em',
    ' ':'.333em', quad:'1em', qquad:'2em'}))

  function parse(tex) {
    if (!tex || tex.length > 20000) throw Error('formula length')
    const tokens = tex.match(/\\[a-zA-Z]+|\\[\s\S]|\d+(?:\.\d+)?|[^\s]/gu) || []
    let pos = 0, budget = 8000, depth = 0
    const peek = () => tokens[pos]
    function next() {
      if (pos === tokens.length) throw Error('incomplete TeX')
      return tokens[pos++]
    }
    function node(tag, ...content) {
      if (--budget < 0) throw Error('formula size')
      const element = document.createElementNS(ns, tag)
      for (const child of content) {
        if (typeof child === 'string') element.textContent = child
        else element.appendChild(child)
      }
      return element
    }
    function row(end) {
      const group = node('mrow')
      while (pos < tokens.length && peek() !== end) {
        const base = atom()
        let sub, sup
        while (peek() === '_' || peek() === '^' || peek() === "'") {
          const op = next()
          if (op === '_') {
            if (sub) throw Error('duplicate subscript')
            sub = atom()
          } else {
            if (sup) throw Error('duplicate superscript')
            if (op === "'") {
              let primes = '′'
              while (peek() === "'") { next(); primes += '′' }
              sup = node('mo', primes)
            } else sup = atom()
          }
        }
        group.appendChild(sub && sup ? node('msubsup', base, sub, sup)
          : sub ? node('msub', base, sub) : sup ? node('msup', base, sup) : base)
      }
      if (end) next()
      return group
    }
    function fence() {
      const token = next()
      if (token === '.') return node('mrow')
      const glyph = token.startsWith('\\') ? operators.get(token.slice(1)) : token
      if (!glyph || !'()[]{}|‖⟨⟩'.includes(glyph)) throw Error('unknown delimiter')
      const op = node('mo', glyph)
      op.setAttribute('stretchy', 'true')
      op.setAttribute('fence', 'true')
      return op
    }
    function atom() {
      if (++depth > 96) throw Error('formula depth')
      const result = read(next())
      depth--
      return result
    }
    function read(t) {
      if (t === '{') return row('}')
      if (t === '\\left') return node('mrow', fence(), row('\\right'), fence())
      if (t === '\\sqrt') {
        if (peek() !== '[') return node('msqrt', atom())
        next()
        const index = row(']')
        return node('mroot', atom(), index)
      }
      if (['\\frac', '\\dfrac', '\\tfrac'].includes(t)) return node('mfrac', atom(), atom())
      if (['\\bar', '\\overline', '\\hat', '\\widehat', '\\vec'].includes(t)) {
        const accent = t === '\\vec' ? '→' : t.endsWith('hat') ? 'ˆ' : '¯'
        const over = node('mover', atom(), node('mo', accent))
        over.setAttribute('accent', 'true')
        return over
      }
      if (glyphs.has(t)) return node('mi', glyphs.get(t))
      if (/^\d/.test(t)) return node('mn', t)
      if (/^\p{L}$/u.test(t)) return node('mi', t)
      if (/^[+\-*/=(),.:;<>|!±×÷∞∥⊥≠≤≥\[\]]$/.test(t)) return node('mo', t === '-' ? '−' : t)
      if (!t.startsWith('\\')) throw Error('unsupported token')
      const cmd = t.slice(1)
      if (operators.has(cmd)) return node('mo', operators.get(cmd))
      if (functions.has(cmd)) {
        const fn = node('mi', cmd)
        fn.setAttribute('mathvariant', 'normal')
        return fn
      }
      if (spaces.has(cmd)) {
        const space = node('mspace')
        space.setAttribute('width', spaces.get(cmd))
        return space
      }
      if (cmd === 'mathbb' && next() === '{' && next() === 'R' && next() === '}') return node('mi','ℝ')
      if (['mathrm', 'text', 'operatorname'].includes(cmd)) {
        if (next() !== '{') throw Error('missing name')
        let name = ''
        while (peek() !== '}') {
          const c = next()
          if (c === '\\_') { name += '_'; continue }
          if (!/^[\p{L}\d]+$/u.test(c)) throw Error('unsupported name')
          name += c
        }
        next()
        return node('mtext', name)
      }
      throw Error('unsupported command')
    }
    const math = node('math', row())
    math.setAttribute('display', 'inline')
    math.setAttribute('displaystyle', 'true')
    math.setAttribute('aria-label', tex)
    return math
  }

  // Older embedded browsers parse the MathML namespace but lay out every
  // element as ordinary inline text. Use the same validated tree in that case.
  function htmlMath(tree, source) {
    function span(css, ...children) {
      const part = document.createElement('span')
      part.style.cssText = css
      for (const child of children) {
        if (typeof child === 'string') part.textContent = child
        else part.appendChild(child)
      }
      return part
    }
    const row = 'display:inline-flex;align-items:center;flex:none;'
    const stack = row + 'flex-direction:column;'
    function visit(n) {
      const tag = n.localName
      const parts = Array.from(n.children, visit)
      const [a, b, c] = parts
      switch (tag) {
      case 'math':
      case 'mrow':
        return span(row, ...parts)
      case 'mi':
        if (/^[A-Za-z]$/.test(n.textContent) && n.getAttribute('mathvariant')!=='normal'){
          const c=n.textContent
          return span('padding-right:.055em;',c==='h'?'ℎ':String.fromCodePoint(c.charCodeAt(0)+(c<'a'?0x1d434-65:0x1d44e-97)))
        }
        return span(n.getAttribute('mathvariant') === 'normal'
          ? 'margin-right:.08em;' : 'font-style:italic;padding-right:.055em;', n.textContent)
      case 'mo': {
        const op = n.textContent
        if(op==='|'&&n.getAttribute('stretchy'))return span('align-self:stretch;border-left:1px solid;margin:0 .08em;')
        const gap = /^[=≠∥⊥<>≤≥]$/.test(op) ? '.2em' :
          /^[+−×÷⋅±∓]$/.test(op) ? '.12em' : '0'
        return span('margin:0 ' + gap + ';', op)
      }
      case 'mspace':
        return span('width:' + n.getAttribute('width') + ';')
      case 'mfrac':
        return span(stack + 'margin:0 .12em;font-size:.94em;',
          span(row + 'padding:0 .15em .08em;', a),
          span('border-top:1px solid currentColor;width:100%;'),
          span(row + 'padding:.08em .15em 0;', b))
      case 'msup':
      case 'msub':
      case 'msubsup': {
        const sup = tag === 'msubsup' ? c : tag === 'msup' ? b : ''
        const sub = tag === 'msup' ? '' : b
        const slot = row + 'min-height:1.05em;'
        return span(row, a, span(stack + 'font-size:.72em;align-items:flex-start;',
          span(slot, sup), span(slot, sub)))
      }
      case 'msqrt':
      case 'mroot':
        return span(row, span('font-size:.65em;align-self:flex-start;', b || ''),
          span('font:1.14em/1 Arial,"DejaVu Sans",sans-serif;align-self:flex-start;', '√'), span(row + 'border-top:1px solid currentColor;padding-top:.12em;', a))
      case 'mover':
        return b.textContent === '¯' ? span(row + 'border-top:1px solid currentColor;padding-top:.12em;', a)
          : span(stack, span('line-height:.55;', b), a)
      default:
        return span('', n.textContent)
      }
    }
    const formula = span(row + 'font:19px/1.12 "CGMath","Cambria Math","Latin Modern Math","Times New Roman",serif;white-space:nowrap;vertical-align:middle;', visit(tree))
    formula.className = 'cg-math'
    formula.setAttribute('role', 'math')
    formula.setAttribute('aria-label', source)
    return formula
  }

  // Chromium can draw only one glyph for a stretchy overbar. Use the
  // measured width of its base, including scripts, fractions and inner bars.
  function fullBars(math) {
    for (const over of Array.from(math.querySelectorAll?.('mover') || []).reverse()) {
      if (!/^[¯‾̅]$/.test(over.lastElementChild.textContent)) continue
      const group = document.createElementNS(ns,'mrow')
      group.setAttribute('style','border-top: max(1px,.055em) solid currentColor; padding-top:.12em')
      group.setAttribute('data-conjugate','')
      group.appendChild(over.firstElementChild)
      over.replaceWith(group)
    }
    return math
  }

  return function renderMath(tex, layout='formula') {
    const source = String(tex ?? '')
    try {
      // Use the local KaTeX parser and native math layout where supported.
      if (typeof katex !== 'undefined' && CSS.supports('math-style','normal') && source.length<=20000) {
        const host=document.createElement('span')
        katex.render(source,host,{output:'mathml',displayMode:layout==='display',trust:false,maxExpand:200,maxSize:20})
        const math=host.querySelector('math')
        math.setAttribute('aria-label',source)
        // Text fractions and scripts must sit on the surrounding text baseline.
        math.setAttribute('displaystyle',layout==='inline'?'false':'true')
        // MathML Core ignores legacy mathvariant values in Chromium.
        // Use the actual double-struck characters in the bundled font.
        const sets={R:'ℝ',C:'ℂ',Q:'ℚ',N:'ℕ',Z:'ℤ'}
        for(const letter of math.querySelectorAll('mi[mathvariant="double-struck"]')){
          const glyph=sets[letter.textContent]
          if(glyph){
            letter.setAttribute('mathvariant','normal')
            letter.textContent=glyph
          }
        }
        // MathML Core gives the invisible function application operator no
        // spacing in Chromium. Keep products such as V sin α sin β legible.
        if(layout!=='formula')for(const op of math.querySelectorAll('mo')){
          if(op.textContent!=='\u2061')continue
          const fn=op.previousElementSibling, prev=fn?.previousElementSibling
          if(prev&&/^(mi|mn|msup|msub|mfrac|mover)$/.test(prev.localName)){
            const gap=document.createElementNS(ns,'mspace')
            gap.setAttribute('width','0.1667em')
            fn.before(gap)
          }
          if(op.nextElementSibling?.localName!=='mo')op.setAttribute('rspace','0.1667em')
        }
        return fullBars(math)
      }
      const tree = parse(source)
      if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('math-style', 'normal')) {
        return htmlMath(tree, source)
      }
      return fullBars(tree)
    } catch {
      const fallback = document.createElement('code')
      fallback.className = 'tex-source'
      fallback.textContent = source
      return fallback
    }
  }
})()
