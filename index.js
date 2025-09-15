require('dotenv').config();

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


const dbService = require('./services/db');
const polizasController = require('./controllers/polizasController');
const polizasService = require('./services/polizasService');
const collectionName = process.env.COLLECTION_NAME || 'Aseguradora';

async function start() {
	try {
		await dbService.connectToDb();
		console.log('Conexión a MongoDB establecida');
		app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
	} catch (err) {
		console.error('Error inicializando la aplicación:', err.message || err);
		process.exit(1);
	}
}

start();

async function ensureDb(req, res, next) {
	try {
		await polizasService.count();
		return next();
	} catch (err) {
		return res.status(503).json({ error: 'Base de datos no disponible, inténtalo más tarde' });
	}
}


// Rutas usando controller
app.get('/polizas', ensureDb, polizasController.getAll);
app.get('/polizas/:numeroPoliza', ensureDb, polizasController.getByNumero);
app.post('/polizas', ensureDb, polizasController.create);
app.put('/polizas/:numeroPoliza', ensureDb, polizasController.update);
app.delete('/polizas/:numeroPoliza', ensureDb, polizasController.remove);

