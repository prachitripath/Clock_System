const { app, BrowserWindow } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

let server;
let win;

function startServer(callback) {
  // Start a local HTTP server to serve the dist folder.
  // This bypasses the file:// absolute path resolution issues of React Native Web.
  server = http.createServer((req, res) => {
    // Safely resolve the requested file path inside the dist folder
    const decodedUrl = decodeURIComponent(req.url.split('?')[0]);
    const filePath = path.join(
      __dirname,
      'dist',
      decodedUrl === '/' ? 'index.html' : decodedUrl
    );

    // Determine the content-type header
    const ext = path.extname(filePath).toLowerCase();
    let contentType = 'text/html';
    if (ext === '.js') contentType = 'text/javascript';
    else if (ext === '.css') contentType = 'text/css';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
    else if (ext === '.ttf') contentType = 'font/ttf';
    else if (ext === '.ico') contentType = 'image/x-icon';
    else if (ext === '.mp3') contentType = 'audio/mpeg';

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      }
    });
  });

  // Bind to a random available port on localhost (127.0.0.1)
  server.listen(0, '127.0.0.1', () => {
    const port = server.address().port;
    console.log(`Local server running on http://127.0.0.1:${port}`);
    callback(port);
  });
}

function createWindow(port) {
  win = new BrowserWindow({
    width: 1024,
    height: 740,
    minWidth: 400,
    minHeight: 500,
    title: 'Clock Application',
    autoHideMenuBar: true,
    backgroundColor: '#070708', // Matches background theme
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
    },
  });

  // Load the web app via local server port
  win.loadURL(`http://127.0.0.1:${port}`);
}

app.whenReady().then(() => {
  startServer((port) => {
    createWindow(port);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      startServer((port) => {
        createWindow(port);
      });
    }
  });
});

app.on('window-all-closed', () => {
  if (server) {
    server.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
