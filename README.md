# TM Sistemas: sitio web (Vercel + Postgres)

Sitio estático (`public/`) + funciones serverless (`api/`) + base de datos Postgres (Neon).

## 1. Subir a GitHub
```bash
git init
git add .
git commit -m "Sitio web TM Sistemas"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/tm-sistemas.git
git push -u origin main
```
Antes de `git add .` revisa que NO se suban `.env` ni `node_modules` (el `.gitignore` ya los excluye).

## 2. Desplegar en Vercel
1. En https://vercel.com: **Add New > Project** e importa el repositorio. No cambies nada en "Build settings" (Framework: Other).
2. Antes o después del primer deploy: **Storage > Create Database > Neon (Postgres)** y conéctala a este proyecto. Vercel agrega `DATABASE_URL` automáticamente. La tabla se crea sola.
3. En **Settings > Environment Variables** agrega:
   - `ADMIN_TOKEN`: clave larga para el panel.
   - (Opcional, para recibir correo) `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_TO`.
4. **Deployments > Redeploy** para que tome las variables.

## 3. Usar
- Sitio: `https://TU-PROYECTO.vercel.app`
- Panel: `https://TU-PROYECTO.vercel.app/admin.html` (ingresas con `ADMIN_TOKEN`)

## Probar en tu PC (opcional)
```bash
npm install
npm i -g vercel
vercel link
vercel env pull .env.local
vercel dev
```

## Personalizar
- Correo, teléfono y dirección: sección `#contacto` de `public/index.html`.
- Colores: variables al inicio de `public/css/styles.css`.
