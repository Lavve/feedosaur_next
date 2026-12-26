// Runs the app and the worker in one container. If one of them stops, so does
// the other, and Docker starts the container again.

import { spawn } from 'node:child_process'

const run = file =>
  spawn(process.execPath, [file], {
    stdio: 'inherit',
    // Docker sets HOSTNAME to the id of the container, and the app would only
    // answer there
    env: { ...process.env, HOSTNAME: '0.0.0.0' },
  })

const children = [run('server.js'), run('worker.cjs')]
let isStopping = false

const stop = () => {
  isStopping = true
  for (const child of children) {
    child.kill('SIGTERM')
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, stop)
}

for (const child of children) {
  child.on('exit', code => {
    if (!isStopping) {
      process.exitCode = code || 1
      stop()
    }
  })
}
