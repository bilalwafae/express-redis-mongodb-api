const express = require('express');
const { getProducts } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const { limit = '10', skip = '0' } = req.query;
  const isInteger = (v) => typeof v === 'string' && /^\d+$/.test(v);

  if (!isInteger(limit) || !isInteger(skip) || Number(limit) < 1) {
    return res.status(400).json({ error: 'limit doit être >= 1 et skip >= 0 (entiers)' });
  }

  const max = Math.min(Number(limit), 100);
  const offset = Number(skip);
  const collection = getProducts();

  const [products, total] = await Promise.all([
    collection.find({}, { projection: { _id: 0 } }).sort({ id: 1 }).skip(offset).limit(max).toArray(),
    collection.countDocuments(),
  ]);

  res.json({ products, total, skip: offset, limit: max });
});

module.exports = router;
