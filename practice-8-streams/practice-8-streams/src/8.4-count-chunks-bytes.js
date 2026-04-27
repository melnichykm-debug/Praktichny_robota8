const http = require('http');
const { sendJson, methodNotAllowed, notFound } = require('./common');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== '/stats') {
    return notFound(res);
  }

  if (req.method !== 'POST') {
    return methodNotAllowed(res);
  }

  let chunks = 0;
  let bytes = 0;

  req.on('data', (chunk) => {
    chunks += 1;
    bytes += chunk.length;
  });

  req.on('end', () => {
    sendJson(res, 200, { chunks, bytes });
  });

  req.on('error', (error) => {
    sendJson(res, 400, { error: error.message });
  });
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`8.4 Stats stream server running on http://127.0.0.1:${port}`);
});
