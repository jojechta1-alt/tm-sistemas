const { conectar } = require('../../_db');
const { autorizado } = require('../../_util');

module.exports = async (req, res) => {
  if (!autorizado(req)) return res.status(401).json({ ok: false, mensaje: 'Clave incorrecta.' });
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false });
  }
  try {
    const sql = await conectar();
    const filas = await sql`SELECT id, fecha, nombre, email, telefono, servicio, mensaje, leido
      FROM contactos ORDER BY id DESC`;
    return res.status(200).json(filas);
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ ok: false, mensaje: 'Error al leer los mensajes.' });
  }
};
