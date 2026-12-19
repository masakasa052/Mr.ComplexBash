// Classic dedicated worker. Load only files staged next to this worker.
// No user input enters a URL, a Python program string, or the boot sequence.
'use strict'
const root = new URL('./runtime/', self.location.href)
async function archive(name) {
  const response = await fetch(new URL(name, root), {mode: 'same-origin', redirect: 'error'})
  if (!response.ok) throw new Error(name)
  return new Uint8Array(await response.arrayBuffer())
}

async function boot() {
  importScripts(new URL('pyodide.js', root).href)
  const [py, packages, engine] = await Promise.all([
    loadPyodide({indexURL: root.href, fullStdLib: false}),
    archive('algebra.zip'),
    archive('complexgeo.zip')
  ])
  if (py.version !== '0.28.3') throw new Error('Pyodide version mismatch')
  py.unpackArchive(packages, 'zip')
  py.unpackArchive(engine, 'zip')
  const compute = py.runPython(`
import json, sys, sympy, mpmath
from ui.worker import compute
if (sympy.__version__, mpmath.__version__) != ("1.14.0", "1.3.0"):
    raise RuntimeError("Algebra package version mismatch")

def response(path, body):
    result = compute(json.loads(body), path=path)
    return json.dumps(result, allow_nan=False)
response
`)
  self.onmessage = ({data: {id, path, body}}) => {
    try {
      const result = JSON.parse(compute(path, body))
      self.postMessage({type: 'result', id, result})
    } catch {
      self.postMessage({type: 'error', id, message: 'Browser calculation failed. Retry or check the input.'})
    }
  }
  const versions = JSON.parse(py.runPython(`
json.dumps(dict(python=sys.version.split()[0], sympy=sympy.__version__, mpmath=mpmath.__version__))
`))
  self.postMessage({type: 'ready', versions: {...versions, pyodide: py.version}})
}

boot().catch(error => {
  console.error('Mr.ComplexBash startup', error)
  self.postMessage({type: 'error', message: 'Pyodide could not start. Check the static files or connection and retry.'})
})
