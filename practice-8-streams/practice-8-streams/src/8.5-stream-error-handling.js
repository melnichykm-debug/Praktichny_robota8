const http = require('http');
const fs = require('fs');
const path = require('path');
const { DATA_DIR, sendJson, safeFileName, methodNotAllowed, notFound } = require('./common');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== '/safe-file') {
    return notFound(res);
  }

  if (req.method !== 'GET') {
    return methodNotAllowed(res);
  }

  const fileName = safeFileName(url.searchParams.get('fileName'));
  if (!fileName) {
    return sendJson(res, 400, { error: 'fileName is required' });
  }

  const filePath = path.join(DATA_DIR, fileName);
  const readStream = fs.createReadStream(filePath);

  readStream.once('open', () => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    readStream.pipe(res);
  });

  readStream.once('error', (error) => {
    const statusCode = error.code === 'ENOENT' ? 404 : 500;
    sendJson(res, statusCode, {
      error: error.code === 'ENOENT' ? 'File not found' : 'Stream error',
      code: error.code
    });
  });
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`8.5 Safe stream server running on http://127.0.0.1:${port}`);
});
