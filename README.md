# Alerta Dengue SJL — Web

Versión web de la app móvil Alerta Dengue SJL (Municipalidad de San Juan de Lurigancho). Tiene las mismas funciones y usa el mismo backend:

- **Síntomas:** autoevaluación con el mismo cálculo que la app. Se hace en el navegador y no se envía nada.
- **Postas:** establecimientos de salud de SJL en un mapa, con filtros (todos, hospitales, vacunación), los más cercanos a tu ubicación y el enlace «Cómo llegar».
- **Reportes:** iniciar sesión o registrarse, marcar puntos para fumigación en el mapa (con clic o con tu ubicación), ver y eliminar tus reportes.

Stack: Vite + React + TypeScript + Tailwind CSS 4. El mapa es Leaflet con OpenStreetMap (react-leaflet), y la dirección de un punto se obtiene con Nominatim (OpenStreetMap).

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5180
```

Sin configurar nada, la web usa el backend local `http://localhost:3011/api/v1`. Para usar otro backend, crea un `.env` con:

```
VITE_API_URL=https://appdengue-backend.munisjl.gob.pe/api/v1
```

## Producción

La web se publica en el servidor de la municipalidad, detrás del mismo Nginx que el backend:

- `npm run build` toma `VITE_API_URL=/api/v1` de `.env.production`: la web llama a su propio dominio.
- Nginx sirve `dist/` y reenvía `/api/` al backend (`127.0.0.1:3001`). Así no hay CORS y Chrome no bloquea nada dentro de la red de la municipalidad.
- La configuración está en [`deploy/nginx.conf`](deploy/nginx.conf). Necesita HTTPS para que el navegador permita usar la ubicación.

### Primer despliegue

1. DNS: el subdominio (por ejemplo `alertadengue.munisjl.gob.pe`) apuntando a la IP pública en el DNS de RCP y a `10.10.40.20` en el DNS interno, igual que el backend.
2. En el servidor:

   ```bash
   export PATH=~/node24/node_modules/node-linux-x64/bin:$PATH
   git clone https://github.com/JoseMY19/Web-dengue.git ~/Web-dengue && cd ~/Web-dengue
   npm ci && npm run build
   sudo mkdir -p /var/www/alerta-dengue-web && sudo cp -r dist/. /var/www/alerta-dengue-web/
   sudo cp deploy/nginx.conf /etc/nginx/sites-available/alerta-dengue-web
   sudo ln -s /etc/nginx/sites-available/alerta-dengue-web /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```

### Actualizar

```bash
cd ~/Web-dengue && git pull
export PATH=~/node24/node_modules/node-linux-x64/bin:$PATH
npm ci && npm run build
sudo rsync -a --delete dist/ /var/www/alerta-dengue-web/
```

No hace falta reiniciar Nginx: son archivos estáticos.

## Panel municipal

Las cuentas con rol `admin` ven dos pestañas más:

- **Dashboard**: totales, pendientes, atendidos, reportes por día y mapa de todos los reportes.
- **Incidencias**: lista y mapa de los reportes de los vecinos, con filtros y búsqueda, para marcarlos como atendidos o pendientes.

Usan `GET /admin/reports` y `PATCH /admin/reports/:id/status`, que el backend solo permite a administradores.

## Datos compartidos con la app móvil

`src/sintomas/criterios.ts` y `src/postas/establecimientos.ts` son copias de la app móvil (`src/sintomas/criterios.js` y `src/postas/establecimientos.js`). Si cambian los pesos, los textos o los establecimientos, actualiza también la app móvil y el backend.

La sesión se guarda en `sessionStorage`: se mantiene al recargar la página y se borra al cerrar la pestaña.
