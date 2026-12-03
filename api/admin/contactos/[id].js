const { conectar } = require('../../_db');
const { autorizado } = require('../../_util');

module.exports = async (req, res) => {
  if (!autorizado(req)) return res.status(401).json({ ok: false, mensaje: 'Clave incorrecta.' });

  const id = Number.parseInt(req.query.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ ok: false, mensaje: 'Id inválido.' });

  try {
    const sql = await conectar();
    if (req.method === 'PATCH') {
      const leido = Boolean(req.body && req.body.leido);
      await sql`UPDATE contactos SET leido = ${leido} WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      await sql`DELETE FROM contactos WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'PATCH, DELETE');
    return res.status(405).json({ ok: false });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar.' });
  }
};
