const test = require('node:test')
const assert = require('node:assert')
const { randomBytes } = require('crypto')
const http = require('http')
const net = require('net')
const { attachSockets } = require('@druxt-contrib/sockets/server')
const { isReadable } = require('./readable')
const { closeOthers } = require('./upgrades')

/** A server with the site's live socket on it, and how to ask it things. */
const start = async (options) => {
  const server = http.createServer((req, res) => res.end('page'))
  closeOthers(server, '/_live')
  const sockets = attachSockets(server, { path: '/_live', ...options })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()

  /** The first line of the answer to an upgrade, or nothing when it is closed. */
  const upgrade = (path, headers = []) =>
    new Promise((resolve) => {
      const socket = net.connect(port, '127.0.0.1')
      let line = ''
      socket.on('error', () => {})
      socket.on('data', (data) => {
        line = String(data).split('\r\n')[0]
        socket.destroy()
      })
      socket.on('close', () => resolve(line))
      socket.setTimeout(300, () => {
        line = 'still open'
        socket.destroy()
      })
      socket.write(
        [
          `GET ${path} HTTP/1.1`,
          'Host: localhost',
          'Connection: Upgrade',
          'Upgrade: websocket',
          'Sec-WebSocket-Version: 13',
          ...headers,
          '\r\n',
        ].join('\r\n')
      )
    })
  const page = () =>
    new Promise((resolve, reject) => {
      http
        .get({ port, host: '127.0.0.1', agent: false }, (res) => {
          res.resume()
          resolve(res.statusCode)
        })
        .on('error', reject)
    })
  const stop = () => {
    sockets.close()
    return new Promise((resolve) => server.close(resolve))
  }
  return { page, stop, upgrade }
}
const KEY = `Sec-WebSocket-Key: ${randomBytes(16).toString('base64')}`

test('an address that is no URL is told from one that is', () => {
  for (const url of ['/', '/en', '/en?page=1', '//example.com/en', '/%'])
    assert.equal(isReadable(url), true, url)
  for (const url of ['//', '//?a', 'http://', '//['])
    assert.equal(isReadable(url), false, url)
})

test('a socket request with an address that is no URL does not stop the server', async () => {
  const { page, stop, upgrade } = await start()
  assert.equal(await upgrade('//', [KEY]), '')
  assert.equal(await page(), 200)
  await stop()
})

test('a socket request for any other path is closed', async () => {
  const { stop, upgrade } = await start()
  assert.equal(await upgrade('/elsewhere', [KEY]), '')
  await stop()
})

test('a refused socket gives its place back', async () => {
  const { stop, upgrade } = await start({ maxPerAddress: 1 })
  assert.match(await upgrade('/_live'), / 400 /)
  assert.match(await upgrade('/_live', [KEY]), / 101 /)
  await stop()
})
