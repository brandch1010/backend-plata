const express = require('express');
const { 
  crearVenta, 
  obtenerVentas, 
  actualizarEstadoVenta,
  obtenerMetricasVentas,
  obtenerVentasPendientes

} = require('../controllers/ventaController');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Agente puede crear ventas
router.post('/', auth, authorize('agente'), crearVenta);

// Todos los roles autenticados pueden ver ventas (con filtros)
router.get('/', auth, obtenerVentas);

// Solo supervisor y admin pueden actualizar estado y seguimiento
router.put('/:id/estado', auth, authorize('supervisor', 'administrador'), actualizarEstadoVenta);

router.get('/metricas', auth, obtenerMetricasVentas);
router.get('/pendientes', auth, authorize('supervisor', 'administrador'), obtenerVentasPendientes);

module.exports = router;