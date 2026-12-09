const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const app = express();
app.use(express.json());

const spec = YAML.load(path.join(__dirname, 'openapi.yaml'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.get('/', (req, res) => res.redirect('/docs'));

// Datos en memoria: se reinician al reiniciar el servidor
let nextId = 3;
const juegos = [
  { id: 1, titulo: 'Hollow Knight', plataforma: 'PC', precio: 299, stock: 10 },
  { id: 2, titulo: 'Celeste', plataforma: 'Switch', precio: 399, stock: 5 }
];

function validar(b = {}) {
  const errores = [];
  for (const campo of ['titulo', 'plataforma']) {
    if (typeof b[campo] !== 'string' || !b[campo].trim()) errores.push(`${campo} es obligatorio (texto)`);
  }
  if (!Number.isFinite(b.precio) || b.precio < 0) errores.push('precio debe ser un número >= 0');
  if (!Number.isInteger(b.stock) || b.stock < 0) errores.push('stock debe ser un entero >= 0');
  return errores;
}

const datos = ({ titulo, plataforma, precio, stock }) =>
  ({ titulo: titulo.trim(), plataforma: plataforma.trim(), precio, stock });

// Valida el id y busca el juego
app.param('id', (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id)) return res.status(400).json({ error: 'id inválido' });
  req.indice = juegos.findIndex(j => j.id === Number(id));
  if (req.indice === -1) return res.status(404).json({ error: 'Juego no encontrado' });
  next();
});

app.get('/api/juegos', (req, res) => res.json(juegos));

app.get('/api/juegos/:id', (req, res) => res.json(juegos[req.indice]));

app.post('/api/juegos', (req, res) => {
  const errores = validar(req.body);
  if (errores.length) return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
  const juego = { id: nextId++, ...datos(req.body) };
  juegos.push(juego);
  res.status(201).location(`/api/juegos/${juego.id}`).json(juego);
});

app.put('/api/juegos/:id', (req, res) => {
  const errores = validar(req.body);
  if (errores.length) return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
  juegos[req.indice] = { id: juegos[req.indice].id, ...datos(req.body) };
  res.json(juegos[req.indice]);
});

app.delete('/api/juegos/:id', (req, res) => {
  const [eliminado] = juegos.splice(req.indice, 1);
  res.json({ mensaje: 'Juego eliminado', juego: eliminado });
});

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formado' });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en puerto ${PORT}`));
