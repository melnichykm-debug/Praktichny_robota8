const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendText(res, statusCode, text) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text)
  });
  res.end(text);
}

function safeFileName(fileName) {
  if (!fileName || fileName.includes('..') || path.isAbsolute(fileName)) {
    return null;
  }
  return path.basename(fileName);
}

function methodNotAllowed(res) {
  sendJson(res, 405, { error: 'Method not allowed' });
}

function notFound(res) {
  sendJson(res, 404, { error: 'Not found' });
}

module.exports = {
  DATA_DIR,
  sendJson,
  sendText,
  safeFileName,
  methodNotAllowed,
  notFound
};
