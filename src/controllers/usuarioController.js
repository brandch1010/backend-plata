const { Usuario, Centro } = require('../models');
const { body, param, validationResult } = require('express-validator');

const obtenerUsuarios = async (req, res) => {
  try {
    // Solo administradores y supervisores pueden listar usuarios
    if (req.user.rol === 'agente') {
      return res.status(403).json({ message: 'No tienes permisos para listar usuarios' });
    }

    let whereCondition = {};
    if (req.user.rol === 'supervisor') {
      whereCondition.centro_id = req.user.centro_id;
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const usuarios = await Usuario.findAndCountAll({
      where: whereCondition,
      include: [{ model: Centro, attributes: ['nombre_centro'] }],
      attributes: { exclude: ['password'] },
      order: [['nombre', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: usuarios.count,
      usuarios: usuarios.rows
    });
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ message: 'Error obteniendo usuarios', error: error.message });
  }
};

const obtenerUsuariosPorCentro = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { centroId } = req.params;

    // Verificar permisos: supervisor solo puede ver su centro
    if (req.user.rol === 'supervisor' && req.user.centro_id != centroId) {
      return res.status(403).json({ message: 'No tienes permisos para este centro' });
    }

    // Verificar si el centro existe
    const centro = await Centro.findByPk(centroId);
    if (!centro) {
      return res.status(404).json({ message: 'Centro no encontrado' });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const usuarios = await Usuario.findAndCountAll({
      where: { centro_id: centroId },
      attributes: { exclude: ['password'] },
      include: [{ model: Centro, attributes: ['nombre_centro'] }],
      order: [['nombre', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: usuarios.count,
      usuarios: usuarios.rows
    });
  } catch (error) {
    console.error('Error obteniendo usuarios por centro:', error);
    res.status(500).json({ message: 'Error obteniendo usuarios', error: error.message });
  }
};

const obtenerUsuario = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const usuario = await Usuario.findByPk(id, {
      include: [{ model: Centro, attributes: ['nombre_centro'] }],
      attributes: { exclude: ['password'] }
    });

    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Verificar permisos: supervisor solo puede ver usuarios de su centro
    if (req.user.rol === 'supervisor' && usuario.centro_id !== req.user.centro_id) {
      return res.status(403).json({ message: 'No tienes permisos para este usuario' });
    }

    res.json(usuario);
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ message: 'Error obteniendo usuario', error: error.message });
  }
};

const crearUsuario = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { centro_id, nombre, email, password, rol, estado } = req.body;

    // Verificar si el email ya existe
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    if (centro_id) {
      const centro = await Centro.findByPk(centro_id);
      if (!centro) {
        return res.status(400).json({ message: 'El centro especificado no existe' });
      }
    }

    // Crear el usuario
    const usuario = await Usuario.create({
      centro_id,
      nombre,
      email,
      password,
      rol,
      estado: estado || 'activo'
    });

    const usuarioSinPassword = await Usuario.findByPk(usuario.usuario_id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Centro, attributes: ['nombre_centro'] }]
    });

    res.status(201).json(usuarioSinPassword);
  } catch (error) {
    console.error('Error creando usuario:', error);
    res.status(500).json({ message: 'Error creando usuario', error: error.message });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { centro_id, nombre, email, password, rol, estado } = req.body;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Verificar permisos: supervisor solo puede actualizar usuarios de su centro
    if (req.user.rol === 'supervisor' && usuario.centro_id !== req.user.centro_id) {
      return res.status(403).json({ message: 'No tienes permisos para este usuario' });
    }

    // Verificar si el email ya existe (y no pertenece al usuario actual)
    if (email && email !== usuario.email) {
      const usuarioExistente = await Usuario.findOne({ where: { email } });
      if (usuarioExistente) {
        return res.status(400).json({ message: 'El email ya está registrado' });
      }
    }

    if (centro_id && centro_id !== usuario.centro_id) {
      const centro = await Centro.findByPk(centro_id);
      if (!centro) {
        return res.status(400).json({ message: 'El centro especificado no existe' });
      }
    }

    // Actualizar solo los campos proporcionados
    await usuario.update({
      centro_id: centro_id !== undefined ? centro_id : usuario.centro_id,
      nombre: nombre !== undefined ? nombre : usuario.nombre,
      email: email !== undefined ? email : usuario.email,
      password: password !== undefined ? password : usuario.password,
      rol: rol !== undefined ? rol : usuario.rol,
      estado: estado !== undefined ? estado : usuario.estado
    });

    // Obtener usuario actualizado sin password
    const usuarioActualizado = await Usuario.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Centro, attributes: ['nombre_centro'] }]
    });

    res.json(usuarioActualizado);
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ message: 'Error actualizando usuario', error: error.message });
  }
};

const eliminarUsuario = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Verificar permisos: solo administradores pueden eliminar
    if (req.user.rol !== 'administrador') {
      return res.status(403).json({ message: 'Solo administradores pueden eliminar usuarios' });
    }

    await usuario.destroy();
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando usuario:', error);
    res.status(500).json({ message: 'Error eliminando usuario', error: error.message });
  }
};

// Validaciones
const crearUsuarioValidators = [
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('email').notEmpty().withMessage('El email es requerido'),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
  body('rol').isIn(['administrador', 'supervisor', 'agente']).withMessage('Rol inválido'),
  body('centro_id').optional().isInt().withMessage('El centro_id debe ser un número entero'),
  body('estado').optional().isIn(['activo', 'inactivo']).withMessage('Estado inválido')
];

const actualizarUsuarioValidators = [
  body('nombre').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
  body('email').optional().notEmpty().withMessage('El email no puede estar vacío'),
  body('password').optional().notEmpty().withMessage('La contraseña no puede estar vacía'),
  body('rol').optional().isIn(['administrador', 'supervisor', 'agente']).withMessage('Rol inválido'),
  body('centro_id').optional().isInt().withMessage('El centro_id debe ser un número entero'),
  body('estado').optional().isIn(['activo', 'inactivo']).withMessage('Estado inválido')
];

const obtenerUsuariosPorCentroValidators = [
  param('centroId').isInt().withMessage('El centroId debe ser un número entero')
];

const obtenerUsuarioValidators = [
  param('id').isInt().withMessage('El id debe ser un número entero')
];

const eliminarUsuarioValidators = [
  param('id').isInt().withMessage('El id debe ser un número entero')
];

module.exports = {
  obtenerUsuarios,
  obtenerUsuariosPorCentro,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  crearUsuarioValidators,
  actualizarUsuarioValidators,
  obtenerUsuariosPorCentroValidators,
  obtenerUsuarioValidators,
  eliminarUsuarioValidators
};