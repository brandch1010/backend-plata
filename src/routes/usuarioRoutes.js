const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const { 
    obtenerUsuarios, 
    obtenerUsuario, 
    crearUsuario, 
    actualizarUsuario,
    eliminarUsuario,
    obtenerUsuariosPorCentro 
} = require('../controllers/usuarioController');

const router = express.Router();

router.use(auth);

// GET /api/usuarios - Admin ve todos, supervisor ve solo su centro
router.get('/', authorize('administrador', 'supervisor'), obtenerUsuarios);

// GET /api/usuarios/centro/:centroId - Obtener usuarios por centro
router.get('/centro/:centroId', authorize('administrador', 'supervisor'), obtenerUsuariosPorCentro);

// GET /api/usuarios/:id - Obtener usuario específico
router.get('/:id', authorize('administrador', 'supervisor'), obtenerUsuario);

// POST /api/usuarios - Solo admin puede crear usuarios
router.post('/', authorize('administrador'), crearUsuario);

// PUT /api/usuarios/:id - Admin puede actualizar cualquier usuario, supervisor solo su centro
router.put('/:id', authorize('administrador', 'supervisor'), actualizarUsuario);

// DELETE /api/usuarios/:id - Solo admin puede eliminar usuarios
router.delete('/:id', authorize('administrador'), eliminarUsuario);

module.exports = router;