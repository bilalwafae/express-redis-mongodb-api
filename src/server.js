const express = require('express');
const { connectDb } = require('./db');
const redis = require('./redis');
const { cache } = require('./middleware/cache');
const seedRoutes = require('./routes/seed');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/seed', seedRoutes);
app.use('/products', cache, productRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

async function start() {
  await connectDb();
  // Pas de await : l'API doit démarrer même si Redis est indisponible
  redis.connect().catch((err) => console.error('Redis :', err.message));
  app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Démarrage impossible :', err.message);
  process.exit(1);
});
