# Academia Triunfadores — Frontend Web

Interfaz web independiente de **Academia Triunfadores**, separada del backend para desplegarse como un segundo servicio en **Railway**.

Se conecta al backend REST API mediante la variable de entorno `API_URL`, inyectada dinámicamente en `/config.js` sin necesidad de reconstruir el contenedor.

---

## 🛠️ Estructura

```
proyectofinal-frontend/
├── server.js            # Servidor ligero Express (estáticos, rutas limpias, /health y /config.js)
├── railway.json         # Configuración de despliegue y healthcheck para Railway
├── Dockerfile           # Contenedor Node 22 Alpine optimizado
├── .dockerignore
├── .env.example
├── package.json
└── public/
    ├── index.html       # Inicio con slider y galería
    ├── nosotros.html    # Página Nosotros
    ├── galeria.html     # Galería con lightbox
    ├── contacto.html    # Formulario conectado a POST /api/contactos
    ├── login.html       # Inicio de sesión conectado a POST /api/auth/login
    ├── admin.html       # Panel Admin con CRUD completo de Contactos y Usuarios
    ├── css/style.css
    ├── js/main.js
    └── images/
```

---

## 💻 Ejecución Local

1. Asegúrate de tener el backend (`proyectofinal`) corriendo en `http://localhost:3000`.
2. Instala dependencias e inicia el frontend:
   ```bash
   npm install
   npm start
   ```
3. Abre `http://localhost:8080` en tu navegador:
   - Inicio: `http://localhost:8080`
   - Contacto: `http://localhost:8080/contacto`
   - Login: `http://localhost:8080/login`
   - Panel CRUD Admin: `http://localhost:8080/admin`

---

## 🚂 Despliegue en Railway (Segundo Servicio)

1. Crea un repositorio en GitHub para esta carpeta (`proyectofinal-frontend`) y sube el código:
   ```bash
   git add .
   git commit -m "feat: initial standalone frontend for Railway"
   git remote add origin <URL-de-tu-nuevo-repo-frontend>
   git push -u origin main
   ```
2. En tu mismo proyecto de Railway (donde ya tienes **MySQL** y el **Backend**), haz clic en **+ Create → GitHub Repo** y selecciona este repositorio.
3. En la pestaña **Variables** del servicio Frontend agrega:
   - `API_URL` = `https://<dominio-publico-de-tu-backend>.up.railway.app`
4. En **Settings → Networking → Public Networking**, haz clic en **Generate Domain**.
5. *(Opcional recomendado)* Copia el dominio público generado del Frontend y colócalo en la variable `CORS_ORIGIN` del servicio Backend.

---

## 🐶 Probar la API con Bruno (`bruno/`)

Este repositorio incluye la colección de Bruno lista para abrir en la carpeta [`bruno/`](./bruno):

1. En **Bruno**, haz clic en **Open Collection** y selecciona la carpeta `bruno/` de este repositorio.
2. Selecciona el entorno **Local** o **Railway** (arriba a la derecha) y ajusta `API_URL` con el dominio de tu backend *(o coloca `FRONTEND_URL` y ejecuta **01-Health → Frontend Config** para sincronizar `API_URL` automáticamente desde `/config.js`)*.
3. Ejecuta las carpetas en orden (`01-Health`, `02-Auth`, `03-Contactos-CRUD`, `04-Usuarios-CRUD`): `Login Admin`, `Crear Contacto` y `Crear Usuario` guardan automáticamente `token`, `contactoId` y `usuarioId` para los siguientes requests.
