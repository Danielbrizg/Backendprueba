const polizasService = require('../services/polizasService');

async function getAll(req, res) {
  try {
    const items = await polizasService.listAll();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener pólizas' });
  }
}

async function getByNumero(req, res) {
  try {
    const item = await polizasService.findByNumero(req.params.numeroPoliza);
    if (!item) return res.status(404).json({ error: 'Póliza no encontrada' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: 'Error al buscar la póliza' });
  }
}

async function create(req, res) {
  const nuevaPoliza = req.body;
  if (!nuevaPoliza.numeroPoliza || !nuevaPoliza.TipoSeguro || !nuevaPoliza.Titular || !nuevaPoliza.monto) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }
  try {
    const existe = await polizasService.findByNumero(nuevaPoliza.numeroPoliza);
    if (existe) return res.status(409).json({ error: 'La póliza ya existe' });
    await polizasService.createPoliza(nuevaPoliza);
    res.status(201).json(nuevaPoliza);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear la póliza' });
  }
}

async function update(req, res) {
  // Campos esperados para una póliza
  const required = ['TipoSeguro', 'Titular', 'monto'];
  const body = req.body || {};

  // Si se incluye numeroPoliza en el body, debe coincidir con el parámetro de la ruta
  if (body.numeroPoliza && body.numeroPoliza !== req.params.numeroPoliza) {
    return res.status(400).json({ error: 'El numeroPoliza del body debe coincidir con el parámetro de la ruta' });
  }

  // Verificar campos obligatorios
  const missing = required.filter(f => body[f] === undefined || body[f] === null || body[f] === '');
  if (missing.length > 0) {
    return res.status(400).json({ error: 'Faltan campos obligatorios', missing });
  }

  // Validar monto como número (acepta string numérico)
  if (typeof body.monto === 'string') {
    const parsed = Number(body.monto);
    if (!Number.isFinite(parsed)) {
      return res.status(400).json({ error: 'El campo monto debe ser un número válido' });
    }
    body.monto = parsed;
  } else if (typeof body.monto !== 'number') {
    return res.status(400).json({ error: 'El campo monto debe ser un número' });
  }

  try {
    const updated = await polizasService.updatePoliza(req.params.numeroPoliza, body);
    if (!updated) {
      // Si no existe, crear nueva póliza (upsert behavior)
      const nueva = { ...body, numeroPoliza: req.params.numeroPoliza };
      try {
        await polizasService.createPoliza(nueva);
        return res.status(201).json(nueva);
      } catch (e) {
        // Manejar duplicados u otros errores
        if (e && e.code === 11000) return res.status(409).json({ error: 'La póliza ya existe' });
        return res.status(500).json({ error: 'Error al crear la póliza', detail: e.message });
      }
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar la póliza', detail: err.message });
  }
}

async function remove(req, res) {
  try {
    const deleted = await polizasService.deletePoliza(req.params.numeroPoliza);
    if (!deleted) return res.status(404).json({ error: 'Póliza no encontrada' });
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar la póliza' });
  }
}

module.exports = { getAll, getByNumero, create, update, remove };
