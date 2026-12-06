const { createApp } = require('./app');

/**
 * Start the HTTP server with either the pure API app or a composed host app.
 * @param {object} [options]
 * @param {number} [options.port]
 * @param {string} [options.host]
 * @param {import('express').Express} [options.app]
 * @param {Function} [options.onReady]
 * @returns {import('http').Server}
 */
function startServer({ port, host, app: customApp, onReady } = {}) {
  const resolvedPort = port !== undefined ? port : (parseInt(process.env.PORT, 10) || 3030);
  const resolvedHost = host || process.env.HOST || '0.0.0.0';
  const app = customApp || createApp();

  const server = app.listen(resolvedPort, resolvedHost, () => {
    const actualPort = server.address().port;
    const displayHost = resolvedHost === '0.0.0.0' ? 'localhost' : resolvedHost;
    console.log(`🚀 Podmanager server running at http://${displayHost}:${actualPort}`);
    if (typeof onReady === 'function') {
      onReady({ port: actualPort, host: resolvedHost, url: `http://${displayHost}:${actualPort}`, server });
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Error: Port ${resolvedPort} is already in use.`);
      console.error(`   To use a different port, pass --port ${resolvedPort + 1} or set PORT=${resolvedPort + 1}\n`);
      process.exit(1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });

  const handleSignal = (signal) => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    server.close(() => {
      console.log('Server stopped.');
      process.exit(0);
    });
    // Force-close open keep-alive/SSE streams so shutdown does not hang
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
  };

  process.on('SIGINT', () => handleSignal('SIGINT'));
  process.on('SIGTERM', () => handleSignal('SIGTERM'));

  return server;
}

if (require.main === module) {
  module.exports = startServer();
} else {
  module.exports = { startServer };
}
