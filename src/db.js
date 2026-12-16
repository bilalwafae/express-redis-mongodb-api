const { MongoClient } = require('mongodb');

let products;

async function connectDb() {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  products = client.db('shop').collection('products');
  // Empêche les doublons sur l'identifiant dummyjson
  await products.createIndex({ id: 1 }, { unique: true });
}

const getProducts = () => products;

module.exports = { connectDb, getProducts };
