const { isReadable } = require('./readable')

/** The path asked for, which can come with a host. None when it is no URL. */
const pathOf = (url) =>
  isReadable(url) ? new URL(url, 'http://localhost').pathname : null

/**
 * Close a socket request for any path but the live one.
 *
 * The sockets package leaves other paths alone, for another listener to take.
 * This server has no other, and Node never closes such a connection by itself.
 */
const closeOthers = (server, path) =>
  server.on('upgrade', (req, socket) => {
    if (pathOf(req.url) !== path) socket.destroy()
  })

module.exports = { closeOthers }
