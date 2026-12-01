require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();
const PORT = parseInt(process.env.PORT || '8080', 10);
const HOST = '0.0.0.0';

function getApiUrl() {
  const raw = (process.env.API_URL || 'http://localhost:3000')
    .trim()
    .replace(/\/+$/, '');
  if (!raw) return 'http://localhost:3000';
  if (/^https?:\/\//i.test(raw)) return raw;
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw);
  return `${isLocal ? 'http' : 'https'}://${raw}`;
}

app.set('trust proxy', 1);

// Configuración dinámica en tiempo de ejecución para Railway (sin reconstruir la imagen)
app.get('/config.js', (req, res) => {
  const apiUrl = getApiUrl();
  res.type('application/javascript');
  res.set('Cache-Control', 'no-store');
  res.send(
    `window.APP_CONFIG = Object.freeze({ API_URL: ${JSON.stringify(apiUrl)} });\n`
  );
});

// Liveness Check para Railway
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'frontend',
    apiUrl: getApiUrl(),
    timestamp: new Date().toISOString(),
  });
});

// Archivos estáticos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Rutas limpias
app.get('/nosotros', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'nosotros.html'));
});

app.get('/galeria', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'galeria.html'));
});

app.get('/contacto', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'contacto.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

const server = app.listen(PORT, HOST, () => {
  console.log(
    `Frontend corriendo en http://${HOST}:${PORT} (API_URL=${getApiUrl()})`
  );
});

function shutdown(signal) {
  console.log(`Recibida señal ${signal}. Cerrando frontend...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
