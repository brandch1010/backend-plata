const { Venta, Usuario, Centro } = require('../models');

const crearVenta = async (req, res) => {
  try {
    if (!req.user || !req.user.id || !req.user.centro_id) {
      return res.status(401).json({ 
        message: 'Usuario no autenticado correctamente' 
      });
    }

    const ventaData = {
      ...req.body,
      agente_id: req.user.id,
      centro_id: req.user.centro_id,
      estado_admin: 'pendiente'
    };
    
    const venta = await Venta.create(ventaData);
    
    const ventaConRelaciones = await Venta.findByPk(venta.venta_id, {
      include: [
        { 
          model: Usuario, 
          attributes: ['nombre', 'email'] 
        },
        { 
          model: Centro, 
          attributes: ['nombre_centro'] 
        }
      ]
    });

    res.status(201).json(ventaConRelaciones);
  } catch (error) {
    console.error('Error creando venta:', error);
    res.status(500).json({ 
      message: 'Error creando venta',
      error: error.errors?.[0]?.message || error.message 
    });
  }
};

const obtenerVentas = async (req, res) => {
  try {
    let whereCondition = {};
    
    // Agente solo ve sus ventas
    if (req.user.rol === 'agente') {
      whereCondition.agente_id = req.user.id;
    }
    // Supervisor ve ventas de su centro
    else if (req.user.rol === 'supervisor') {
      whereCondition.centro_id = req.user.centro_id;
    }

    const ventas = await Venta.findAll({
      where: whereCondition,
      include: [
        { 
          model: Usuario,
          attributes: ['nombre', 'email'] 
        },
        { 
          model: Centro, 
          attributes: ['nombre_centro'] 
        }
      ],
      order: [['fecha_creacion', 'DESC']]
    });

    res.json(ventas);
  } catch (error) {
    console.error('Error obteniendo ventas:', error);
    res.status(500).json({ message: 'Error obteniendo ventas' });
  }
};

const actualizarEstadoVenta = async (req, res) => {
  try {
    const { id } = req.params;
    const venta = await Venta.findByPk(id);
    
    if (!venta) {
      return res.status(404).json({ message: 'Venta no encontrada' });
    }

    if (req.user.rol === 'supervisor' && venta.centro_id !== req.user.centro_id) {
      return res.status(403).json({ message: 'No tienes permisos para esta venta' });
    }

    const { 
      estado_admin, 
      fecha_venta, 
      horario_venta, 
      usuario_crm, 
      fecha_entrega, 
      tipo_entrega, 
      comentarios 
    } = req.body;
    
    await venta.update({
      estado_admin,
      fecha_venta,
      horario_venta,
      usuario_crm,
      fecha_entrega,
      tipo_entrega,
      comentarios: comentarios || venta.comentarios
    });

    const ventaActualizada = await Venta.findByPk(id, {
      include: [
        { 
          model: Usuario,
          attributes: ['nombre', 'email'] 
        },
        { 
          model: Centro, 
          attributes: ['nombre_centro'] 
        }
      ]
    });

    res.json(ventaActualizada);
  } catch (error) {
    console.error('Error actualizando venta:', error);
    res.status(500).json({ message: 'Error actualizando venta' });
  }
};


const obtenerMetricasVentas = async (req, res) => {
  try {
    const total = await Venta.count();
    const pendientes = await Venta.count({ where: { estado_admin: 'pendiente' } });
    const exitosas = await Venta.count({ where: { estado_admin: 'venta_exitosa' } });
    const rechazadas = await Venta.count({ where: { estado_admin: 'rechazada' } });
    
    res.json({ total, pendientes, exitosas, rechazadas });
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo métricas' });
  }
};

const obtenerVentasPendientes = async (req, res) => {
  try {
    const ventas = await Venta.findAll({
      where: { estado_admin: 'pendiente' },
      include: [
        { model: Usuario, attributes: ['nombre', 'email'] },
        { model: Centro, attributes: ['nombre_centro'] }
      ],
      order: [['fecha_creacion', 'DESC']]
    });
    res.json(ventas);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo ventas pendientes' });
  }
};

module.exports = { 
  crearVenta, 
  obtenerVentas, 
  obtenerMetricasVentas,
  obtenerVentasPendientes,
  actualizarEstadoVenta  
};