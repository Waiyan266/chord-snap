import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const REPO_BASE = '/chord-snap';

const staticFiles = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/style.css', 'style.css'],
  ['/script.js', 'script.js'],
  ['/manifest.json', 'manifest.json'],
  ['/sw.js', 'sw.js'],
]);

for (const [route, file] of staticFiles) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
  app.get(`${REPO_BASE}${route}`, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

app.use('/icons', express.static(path.join(__dirname, 'icons'), { dotfiles: 'ignore' }));
app.use(`${REPO_BASE}/icons`, express.static(path.join(__dirname, 'icons'), { dotfiles: 'ignore' }));

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`ChordSnap server running at http://${HOST}:${PORT}`);
});
