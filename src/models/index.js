const { sequelize } = require('../config/database');
const { Sequelize } = require('sequelize');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const Centro = sequelize.define('Centro', {
  centro_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre_centro: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  direccion: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'activo',
    validate: {
      isIn: [['activo', 'inactivo']]
    }
  }
}, {
  tableName: 'Centro',
  timestamps: false
});

const Usuario = sequelize.define('Usuario', {
  usuario_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  centro_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Centro',
      key: 'centro_id'
    }
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100), 
    allowNull: false,
    unique: true,
    validate: {
      // isEmail: true 
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  rol: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['administrador', 'supervisor', 'agente']]
    }
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('GETDATE()')
  },
  estado: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'activo',
    validate: {
      isIn: [['activo', 'inactivo']]
    }
  }
}, {
  tableName: 'Usuario',
  timestamps: false,
  hooks: {
    beforeCreate: async (usuario) => {
      if (usuario.password) {
        usuario.password = await bcrypt.hash(usuario.password, 12);
      }
    },
    beforeUpdate: async (usuario) => {
      if (usuario.changed('password')) {
        usuario.password = await bcrypt.hash(usuario.password, 12);
      }
    }
  }
});

Usuario.prototype.validarPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

const Venta = sequelize.define('Venta', {
  venta_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  agente_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Usuario',
      key: 'usuario_id'
    }
  },
  centro_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Centro',
      key: 'centro_id'
    }
  },
  // DATOS DEL CLIENTE (Formulario Agente)
  nombre_cliente: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  apellido_cliente: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  telefono_cliente: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  documento_identidad: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  fecha_nacimiento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  rfc: {
    type: DataTypes.STRING(13),
    allowNull: true
  },
  ocupacion: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  ingresos_mensuales: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  limite_credito_solicitado: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true
  },
  // ESTADO DE LA VENTA
  estado_agente: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'pendiente',
    validate: {
      isIn: [['aprobada', 'rechazada', 'pendiente']]
    }
  },
  estado_admin: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'pendiente',
    validate: {
      isIn: [['venta_exitosa', 'pendiente', 'rechazada']]
    }
  },
  // (Formulario Admin)
  fecha_venta: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  horario_venta: {
    type: DataTypes.TIME,
    allowNull: true
  },
  usuario_crm: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  fecha_entrega: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  tipo_entrega: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('GETDATE()')
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  comentarios: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  tableName: 'Venta',
  timestamps: false,
  hooks: {
    beforeUpdate: (venta) => {
      venta.fecha_actualizacion = Sequelize.literal('GETDATE()')
    }
  }
});

Centro.hasMany(Usuario, { foreignKey: 'centro_id' });
Usuario.belongsTo(Centro, { foreignKey: 'centro_id' });

Centro.hasMany(Venta, { foreignKey: 'centro_id' });
Venta.belongsTo(Centro, { foreignKey: 'centro_id' });

Usuario.hasMany(Venta, { foreignKey: 'agente_id' });
Venta.belongsTo(Usuario, { foreignKey: 'agente_id' });

module.exports = {
  sequelize,
  Centro,
  Usuario,
  Venta
};