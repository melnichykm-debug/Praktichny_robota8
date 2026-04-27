const http = require('http');
const fs = require('fs');
const path = require('path');
const { DATA_DIR, sendJson, safeFileName, methodNotAllowed, notFound } = require('./common');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method !== 'GET') {
    return methodNotAllowed(res);
  }

  if (url.pathname !== '/file') {
    return notFound(res);
  }

  const fileName = safeFileName(url.searchParams.get('fileName'));
  if (!fileName) {
    return sendJson(res, 400, { error: 'fileName is required' });
  }

  const filePath = path.join(DATA_DIR, fileName);
  const stream = fs.createReadStream(filePath);

  stream.on('error', (error) => {
    if (!res.headersSent) {
      const statusCode = error.code === 'ENOENT' ? 404 : 500;
      sendJson(res, statusCode, { error: error.code === 'ENOENT' ? 'File not found' : error.message });
    } else {
      res.destroy(error);
    }
  });

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  stream.pipe(res);
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`8.1 Stream file server running on http://127.0.0.1:${port}`);
});
