const nodemailer = require('nodemailer');
const { conectar } = require('./_db');
const { ipHash } = require('./_util');

async function avisarPorCorreo(c) {
  if (!process.env.SMTP_HOST || !process.env.MAIL_TO) return;
  const puerto = Number(process.env.SMTP_PORT) || 465;
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: puerto,
    secure: puerto === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporte.sendMail({
    from: `"Web TM Sistemas" <${process.env.SMTP_USER}>`,
    to: process.env.MAIL_TO,
    replyTo: c.email,
    subject: `Nuevo contacto web: ${c.nombre}`,
    text: `Nombre: ${c.nombre}\nCorreo: ${c.email}\nTeléfono: ${c.telefono || '-'}\nServicio: ${c.servicio || '-'}\n\n${c.mensaje}`
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, mensaje: 'Método no permitido.' });
  }

  const { nombre, email, telefono = '', servicio = '', mensaje, web = '' } = req.body || {};
  if (web) return res.status(200).json({ ok: true }); // campo trampa anti-spam

  const errores = [];
  if (!nombre || String(nombre).trim().length < 2) errores.push('Escribe tu nombre.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) errores.push('Escribe un correo válido.');
  if (!mensaje || String(mensaje).trim().length < 10) errores.push('Cuéntanos tu necesidad en al menos 10 caracteres.');
  if (errores.length) return res.status(400).json({ ok: false, mensaje: errores.join(' ') });

  const c = {
    nombre: String(nombre).trim().slice(0, 100),
    email: String(email).trim().slice(0, 120),
    telefono: String(telefono).slice(0, 30),
    servicio: String(servicio).slice(0, 60),
    mensaje: String(mensaje).trim().slice(0, 2000)
  };

  try {
    const sql = await conectar();
    const huella = ipHash(req);

    // Límite: 5 envíos cada 10 minutos por visitante
    const [{ total }] = await sql`SELECT COUNT(*)::int AS total FROM contactos
      WHERE ip_hash = ${huella} AND fecha > now() - interval '10 minutes'`;
    if (total >= 5) {
      return res.status(429).json({ ok: false, mensaje: 'Demasiados envíos. Intenta de nuevo en unos minutos.' });
    }

    await sql`INSERT INTO contactos (nombre, email, telefono, servicio, mensaje, ip_hash)
      VALUES (${c.nombre}, ${c.email}, ${c.telefono}, ${c.servicio}, ${c.mensaje}, ${huella})`;
  } catch (err) {
    console.error('Error de base de datos:', err.message);
    return res.status(500).json({ ok: false, mensaje: 'No pudimos guardar tu mensaje. Inténtalo de nuevo en unos minutos.' });
  }

  // El correo es un aviso extra: si falla, el mensaje ya quedó guardado.
  try {
    await avisarPorCorreo(c);
  } catch (err) {
    console.error('No se pudo enviar el correo:', err.message);
  }

  return res.status(201).json({ ok: true, mensaje: 'Mensaje enviado. Te responderemos en menos de 24 horas.' });
};
