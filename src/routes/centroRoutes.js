const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const { 
    obtenerCentros, 
    obtenerCentro, 
    crearCentro, 
    actualizarCentro,
    eliminarCentro 
} = require('../controllers/centroController');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/centros - Solo admin puede ver todos los centros
router.get('/', authorize('administrador'), obtenerCentros);

// GET /api/centros/:id - Solo admin puede ver centro específico
router.get('/:id', authorize('administrador'), obtenerCentro);

// POST /api/centros - Solo admin puede crear centros
router.post('/', authorize('administrador'), crearCentro);

// PUT /api/centros/:id - Solo admin puede actualizar centros
router.put('/:id', authorize('administrador'), actualizarCentro);

// DELETE /api/centros/:id - Solo admin puede eliminar centros
router.delete('/:id', authorize('administrador'), eliminarCentro);

module.exports = router;