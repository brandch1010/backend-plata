const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_DATABASE,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_SERVER,
    port: process.env.DB_PORT,
    dialect: 'mssql',
    dialectOptions: {
      options: {
        encrypt: false, // Cambiar a true en producción
        trustServerCertificate: true, // Cambiar a false en producción con certificado válido
        useUTC: true, 
        dateStrings: true, 
        typeCast: true 
      }
    },
    timezone: '+00:00',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a SQL Server establecida con Sequelize');
  } catch (error) {
    console.error('Error de conexión a la BD:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };