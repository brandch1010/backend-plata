const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Token no proporcionado' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const usuario = await Usuario.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });
        
        if (!usuario) {
            return res.status(401).json({ message: 'Token inválido' });
        }

        req.user = {
            id: usuario.usuario_id,       
            centro_id: usuario.centro_id, 
            rol: usuario.rol,
            email: usuario.email,
            nombre: usuario.nombre
        };

        console.log('✅ Usuario autenticado:', req.user); 
        next();
    } catch (error) {
        console.error('Error en auth middleware:', error);
        res.status(401).json({ message: 'Token inválido' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({ 
                message: 'No tienes permisos para realizar esta acción' 
            });
        }
        next();
    };
};

module.exports = { auth, authorize };