const crypto = require('crypto');

// Compara la clave del header x-admin-token con ADMIN_TOKEN
function autorizado(req) {
  const esperado = process.env.ADMIN_TOKEN || '';
  const recibido = String(req.headers['x-admin-token'] || '');
  if (!esperado) return false;
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Huella de la IP (no guardamos la IP real)
function ipHash(req) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconocida';
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 32);
}

module.exports = { autorizado, ipHash };
