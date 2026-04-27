const http = require('http');
const { Transform } = require('stream');
const { methodNotAllowed, notFound } = require('./common');

class UppercaseTransform extends Transform {
  _transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== '/uppercase') {
    return notFound(res);
  }

  if (req.method !== 'POST') {
    return methodNotAllowed(res);
  }

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  req.pipe(new UppercaseTransform()).pipe(res);
});

const port = Number(process.argv[2]) || 3000;
server.listen(port, () => {
  console.log(`8.3 Uppercase transform server running on http://127.0.0.1:${port}`);
});
