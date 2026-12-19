// Static pages only. All jobs run in one dedicated worker per tab.
(() => {
  'use strict'
  const base = new URL('.', document.currentScript.src)
  const queue = []
  let worker, versions, active, timer, serial = 0

  function reset() {
    clearTimeout(timer)
    worker?.terminate()
    worker = versions = null
  }

  function finish(error, result) {
    const job = active
    active = null
    job.signal?.removeEventListener('abort', job.abort)
    if (error) job.reject(error)
    else job.resolve(result)
    pump()
  }

  function fail(message) {
    reset()
    if (active) finish(new Error(message))
  }

  function dispatch() {
    if (active.path === null) return finish(null, versions)
    const {id, path, body} = active
    try {
      worker.postMessage({id, path, body})
    } catch (error) {
      fail(error.message)
    }
  }

  function pump() {
    if (active || !queue.length) return
    active = queue.shift()
    if (versions) return dispatch()
    try {
      const instance = new Worker(new URL('worker24.js', base))
      worker = instance
      // Bound only startup. Never apply an implicit time limit to a proof.
      timer = setTimeout(() => {
        if (worker === instance) fail('Pyodide startup timed out. Check the static files and retry.')
      }, 120000)
      instance.onerror = instance.onmessageerror = () => {
        if (worker === instance) fail('Browser worker unavailable. Check the static files and retry.')
      }
      instance.onmessage = ({data}) => {
        if (worker !== instance) return
        if (data.type === 'ready' && !versions) {
          clearTimeout(timer)
          versions = Object.freeze(data.versions)
          dispatch()
        } else if (data.type === 'error' && (data.id == null || data.id === active?.id)) {
          fail(data.message)
        } else if (active && data.type === 'result' && data.id === active.id) {
          finish(null, data.result)
        }
      }
    } catch (error) {
      fail(error.message)
    }
  }

  function enqueue(path, body, signal) {
    return new Promise((resolve, reject) => {
      const job = {id: ++serial, path, body, signal, resolve, reject}
      job.abort = () => {
        const error = new DOMException('Calculation cancelled', 'AbortError')
        if (job === active) {
          // A synchronous Python computation cannot handle a cancel message.
          reset()
          finish(error)
        } else {
          const index = queue.indexOf(job)
          if (index >= 0) queue.splice(index, 1)
          reject(error)
        }
      }
      if (signal?.aborted) return job.abort()
      signal?.addEventListener('abort', job.abort, {once: true})
      queue.push(job)
      pump()
    })
  }

  async function run(path, payload, {signal} = {}) {
    if (path !== '/prove' && path !== '/coordinates') throw new TypeError('Unknown calculation path')
    if (signal?.aborted) throw new DOMException('Calculation cancelled', 'AbortError')
    if (payload && Object.hasOwn(payload, 'construction_mode') &&
        !['legacy', 'problem', 'strict'].includes(payload.construction_mode)) {
      return {status: '入力エラー', line: 1, message: 'construction_mode は legacy、problem、strict のいずれかを指定する'}
    }
    return enqueue(path, JSON.stringify(payload), signal)
  }

  window.ComplexGeo24 = Object.freeze({
    run,
    prepare: ({signal} = {}) => enqueue(null, null, signal)
  })
})()
