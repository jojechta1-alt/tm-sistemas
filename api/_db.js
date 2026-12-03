// Conexión a Postgres (Neon). Los archivos con "_" no se publican como rutas en Vercel.
const { neon } = require('@neondatabase/serverless');

let tablaLista = false;

async function conectar() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('Falta la variable DATABASE_URL');
  const sql = neon(url);
  if (!tablaLista) {
    await sql`CREATE TABLE IF NOT EXISTS contactos (
      id SERIAL PRIMARY KEY,
      fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
      nombre TEXT NOT NULL,
      email TEXT NOT NULL,
      telefono TEXT,
      servicio TEXT,
      mensaje TEXT NOT NULL,
      leido BOOLEAN NOT NULL DEFAULT false,
      ip_hash TEXT
    )`;
    tablaLista = true;
  }
  return sql;
}

module.exports = { conectar };
