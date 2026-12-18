import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const routes = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/scoring.mjs', ['scoring.mjs', 'text/javascript']],
  ['/styles.css', ['styles.css', 'text/css']],
]);
const host = '127.0.0.1';
const port = 4173;

const server = createServer(async (request, response) => {
  const route = routes.get(request.url.split('?', 1)[0]);
  if (!route) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const [file, type] = route;
  try {
    const body = await readFile(new URL(`./public/${file}`, import.meta.url));
    response.writeHead(200, {
      'Content-Type': `${type}; charset=utf-8`,
      'Cache-Control': 'no-store',
    }).end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    console.error(`Could not serve ${file}:`, error);
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Could not load this page.');
  }
});

server.on('error', (error) => {
  console.error(`Could not start Aboutus at http://${host}:${port}:`, error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log(`Aboutus ready at http://${host}:${port}`));
