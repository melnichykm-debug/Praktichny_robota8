const http = require('http');
const fs = require('fs');
const path = require('path');
const { DATA_DIR, sendJson, safeFileName, methodNotAllowed, notFound } = require('./common');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== '/upload') {
    return notFound(res);
  }

  if (req.method !== 'POST') {
    return methodNotAllowed(res);
  }

  const fileName = safeFileName(url.searchParams.get('fileName')) || 'uploaded.txt';
  const filePath = path.join(DATA_DIR, fileName);
  const writeStream = fs.createWriteStream(filePath);
  let bytes = 0;

  req.on('data', (chunk) => {
    bytes += chunk.length;
  });

  req.on('error', (error) => {
    writeStream.destroy(error);
    sendJson(res, 400, { error: error.message });
  });

  writeStream.on('error', (error) => {
    sendJson(res, 500, { error: error.message });
  });

  writeStream.on('finish', () => {
    sendJson(res, 201, { message: 'File saved', fileName, bytes });
  });

  req.pipe(writeStream);
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`8.2 Upload stream server running on http://127.0.0.1:${port}`);
});
