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

Sin configurar nada, la web usa el backend local `http://localhost:3010/api/v1`. Para usar otro backend, crea un `.env` con:

```
VITE_API_URL=https://appdengue-backend.munisjl.gob.pe/api/v1
```

## Producción

```bash
npm run build    # genera dist/
```

La web se publica en Vercel (`alerta-dengue-sjl.vercel.app`) desde la rama `main`.

`npm run build` toma `VITE_API_URL` de `.env.production`, que apunta directo al backend de producción.

Dentro de la red de la municipalidad el backend resuelve a una IP interna y Chrome bloquea que un sitio público la llame ("Local Network Access"): hay que permitir "Acceso a la red local" en la configuración del sitio. `vercel.json` ya reenvía `/api/*` al backend para evitarlo, pero el firewall todavía rechaza las conexiones de Vercel; cuando las permita, basta con poner `VITE_API_URL=/api/v1`.

Si se publica en otro hosting, hay que replicar ese reenvío (por ejemplo con un `location /api/` en Nginx). La web necesita HTTPS para que el navegador permita usar la ubicación.

## Panel municipal

Las cuentas con rol `admin` ven dos pestañas más:

- **Dashboard**: totales, pendientes, atendidos, reportes por día y mapa de todos los reportes.
- **Incidencias**: lista y mapa de los reportes de los vecinos, con filtros y búsqueda, para marcarlos como atendidos o pendientes.

Usan `GET /admin/reports` y `PATCH /admin/reports/:id/status`, que el backend solo permite a administradores.

## Datos compartidos con la app móvil

`src/sintomas/criterios.ts` y `src/postas/establecimientos.ts` son copias de la app móvil (`src/sintomas/criterios.js` y `src/postas/establecimientos.js`). Si cambian los pesos, los textos o los establecimientos, actualiza también la app móvil y el backend.

La sesión se guarda en `sessionStorage`: se mantiene al recargar la página y se borra al cerrar la pestaña.
