const { createClient } = require('redis');

const redis = createClient({
  url: process.env.REDIS_URL,
  // Si Redis est coupé, les commandes échouent tout de suite au lieu d'attendre
  disableOfflineQueue: true,
});

redis.on('error', (err) => console.error('Redis :', err.message));

module.exports = redis;
