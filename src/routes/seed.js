const express = require('express');
const { getProducts } = require('../db');
const { clearProductsCache } = require('../middleware/cache');

const router = express.Router();

router.get('/products', async (req, res) => {
  // limit=0 renvoie tous les produits
  const response = await fetch('https://dummyjson.com/products?limit=0');
  if (!response.ok) {
    return res.status(502).json({ error: 'dummyjson.com est indisponible' });
  }
  const { products } = await response.json();

  // $setOnInsert : on insère seulement si le produit n'existe pas
  const result = await getProducts().bulkWrite(
    products.map((p) => ({
      updateOne: { filter: { id: p.id }, update: { $setOnInsert: p }, upsert: true },
    }))
  );

  const inserted = result.upsertedCount;
  if (inserted > 0) await clearProductsCache();

  res.json({ received: products.length, inserted, existing: products.length - inserted });
});

module.exports = router;
