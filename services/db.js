const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'Aseguradora';

let client = null;
let db = null;

async function connectToDb(options) {
  options = options || {};
  if (db) return db;
  client = await MongoClient.connect(mongoUrl, options);
  db = client.db(dbName);
  return db;
}

function getCollection(name) {
  if (!db) throw new Error('Database not connected');
  return db.collection(name);
}

function getClient() {
  return client;
}

module.exports = { connectToDb, getCollection, getClient };
