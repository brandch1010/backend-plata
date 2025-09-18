const { Centro } = require('../models');

const obtenerCentros = async (req, res) => {
    try {
        const centros = await Centro.findAll({
            order: [['nombre_centro', 'ASC']]
        });
        res.json(centros);
    } catch (error) {
        console.error('Error obteniendo centros:', error);
        res.status(500).json({ message: 'Error obteniendo centros' });
    }
};

const obtenerCentro = async (req, res) => {
    try {
        const { id } = req.params;
        const centro = await Centro.findByPk(id);
        
        if (!centro) {
            return res.status(404).json({ message: 'Centro no encontrado' });
        }
        
        res.json(centro);
    } catch (error) {
        console.error('Error obteniendo centro:', error);
        res.status(500).json({ message: 'Error obteniendo centro' });
    }
};

const crearCentro = async (req, res) => {
    try {
        const centro = await Centro.create(req.body);
        res.status(201).json(centro);
    } catch (error) {
        console.error('Error creando centro:', error);
        res.status(500).json({ message: 'Error creando centro' });
    }
};

const actualizarCentro = async (req, res) => {
    try {
        const { id } = req.params;
        const centro = await Centro.findByPk(id);
        
        if (!centro) {
            return res.status(404).json({ message: 'Centro no encontrado' });
        }
        
        await centro.update(req.body);
        res.json(centro);
    } catch (error) {
        console.error('Error actualizando centro:', error);
        res.status(500).json({ message: 'Error actualizando centro' });
    }
};

const eliminarCentro = async (req, res) => {
    try {
        const { id } = req.params;
        const centro = await Centro.findByPk(id);
        
        if (!centro) {
            return res.status(404).json({ message: 'Centro no encontrado' });
        }
        
        await centro.destroy();
        res.json({ message: 'Centro eliminado correctamente' });
    } catch (error) {
        console.error('Error eliminando centro:', error);
        res.status(500).json({ message: 'Error eliminando centro' });
    }
};

module.exports = {
    obtenerCentros,
    obtenerCentro,
    crearCentro,
    actualizarCentro,
    eliminarCentro
};