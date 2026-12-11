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

`npm run build` toma `VITE_API_URL` de `.env.production`, que apunta al backend de producción. `dist/` es estático: se sirve con Nginx o cualquier hosting estático, y necesita HTTPS para que el navegador permita usar la ubicación.

## Datos compartidos con la app móvil

`src/sintomas/criterios.ts` y `src/postas/establecimientos.ts` son copias de la app móvil (`src/sintomas/criterios.js` y `src/postas/establecimientos.js`). Si cambian los pesos, los textos o los establecimientos, actualiza también la app móvil y el backend.

La sesión se guarda en `sessionStorage`: se mantiene al recargar la página y se borra al cerrar la pestaña.
