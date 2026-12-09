# API de inventario de videojuegos

Local: `npm install && npm start`, luego abrir http://localhost:3000/docs

| Verbo | Ruta | Éxito | Errores |
|---|---|---|---|
| GET | /api/juegos | 200 | 500 |
| GET | /api/juegos/{id} | 200 | 400, 404, 500 |
| POST | /api/juegos | 201 | 400, 500 |
| PUT | /api/juegos/{id} | 200 | 400, 404, 500 |
| DELETE | /api/juegos/{id} | 200 | 400, 404, 500 |

Los datos viven en memoria y se reinician con el servidor.
