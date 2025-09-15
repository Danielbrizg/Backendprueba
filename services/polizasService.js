const db = require('./db');

const collectionName = process.env.COLLECTION_NAME || 'Aseguradora';

async function listAll() {
  const coll = db.getCollection(collectionName);
  return coll.find().toArray();
}

async function findByNumero(numeroPoliza) {
  const coll = db.getCollection(collectionName);
  return coll.findOne({ numeroPoliza });
}

async function createPoliza(poliza) {
  const coll = db.getCollection(collectionName);
  return coll.insertOne(poliza);
}

async function updatePoliza(numeroPoliza, changes) {
  const coll = db.getCollection(collectionName);
  const result = await coll.findOneAndUpdate(
    { numeroPoliza },
    { $set: changes },
    { returnDocument: 'after' }
  );
  if (!result) return null;
  return result.value || null;
}

async function deletePoliza(numeroPoliza) {
  const coll = db.getCollection(collectionName);
  // Encontrar documento antes de borrarlo para poder devolverlo
  const existing = await coll.findOne({ numeroPoliza });
  if (!existing) return null;
  const del = await coll.deleteOne({ numeroPoliza });
  if (del.deletedCount && del.deletedCount > 0) {
    return existing;
  }
  return null;
}

async function count() {
  const coll = db.getCollection(collectionName);
  return coll.countDocuments();
}

module.exports = { listAll, findByNumero, createPoliza, updatePoliza, deletePoliza, count };
