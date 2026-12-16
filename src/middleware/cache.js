const redis = require('../redis');

const TTL = 60; // secondes

async function cache(req, res, next) {
  const start = process.hrtime.bigint();
  const key = `cache:${req.originalUrl}`;
  const duration = () => `${(Number(process.hrtime.bigint() - start) / 1e6).toFixed(2)} ms`;
  const sendJson = res.json.bind(res);

  try {
    const cached = await redis.get(key);
    if (cached) {
      return sendJson({ ...JSON.parse(cached), cache: 'HIT', duration: duration() });
    }
  } catch (err) {
    console.error('Lecture du cache impossible :', err.message);
  }

  // Cache absent : on intercepte la réponse pour l'enregistrer
  res.json = (body) => {
    if (res.statusCode === 200) {
      redis
        .setEx(key, TTL, JSON.stringify(body))
        .catch((err) => console.error('Écriture du cache impossible :', err.message));
    }
    return sendJson({ ...body, cache: 'MISS', duration: duration() });
  };
  next();
}

async function clearProductsCache() {
  try {
    for await (const keys of redis.scanIterator({ MATCH: 'cache:/products*' })) {
      if (keys.length) await redis.del(keys);
    }
  } catch (err) {
    console.error('Vidage du cache impossible :', err.message);
  }
}

module.exports = { cache, clearProductsCache };
