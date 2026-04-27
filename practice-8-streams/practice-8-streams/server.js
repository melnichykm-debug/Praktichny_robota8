const http = require('http');
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');
const {
  DATA_DIR,
  sendJson,
  safeFileName,
  methodNotAllowed,
  notFound
} = require('./src/common');

class UppercaseTransform extends Transform {
  _transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  }
}

function streamFile(url, res, safeMode = false) {
  const fileName = safeFileName(url.searchParams.get('fileName'));
  if (!fileName) {
    return sendJson(res, 400, { error: 'fileName is required' });
  }

  const filePath = path.join(DATA_DIR, fileName);
  const stream = fs.createReadStream(filePath);

  if (safeMode) {
    stream.once('open', () => {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      stream.pipe(res);
    });

    stream.once('error', (error) => {
      const statusCode = error.code === 'ENOENT' ? 404 : 500;
      sendJson(res, statusCode, {
        error: error.code === 'ENOENT' ? 'File not found' : 'Stream error',
        code: error.code
      });
    });

    return;
  }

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
}

function uploadFile(req, url, res) {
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
}

function uppercase(req, res) {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  req.pipe(new UppercaseTransform()).pipe(res);
}

function stats(req, res) {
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
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/file') {
    if (req.method !== 'GET') return methodNotAllowed(res);
    return streamFile(url, res);
  }

  if (url.pathname === '/upload') {
    if (req.method !== 'POST') return methodNotAllowed(res);
    return uploadFile(req, url, res);
  }

  if (url.pathname === '/uppercase') {
    if (req.method !== 'POST') return methodNotAllowed(res);
    return uppercase(req, res);
  }

  if (url.pathname === '/stats') {
    if (req.method !== 'POST') return methodNotAllowed(res);
    return stats(req, res);
  }

  if (url.pathname === '/safe-file') {
    if (req.method !== 'GET') return methodNotAllowed(res);
    return streamFile(url, res, true);
  }

  return notFound(res);
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`Practice 8 server running on http://127.0.0.1:${port}`);
  console.log('GET  /file?fileName=file.txt');
  console.log('POST /upload?fileName=uploaded.txt');
  console.log('POST /uppercase');
  console.log('POST /stats');
  console.log('GET  /safe-file?fileName=file.txt');
});
