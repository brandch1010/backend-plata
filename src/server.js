require('dotenv').config();

require('events').EventEmitter.defaultMaxListeners = 15;
const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await testConnection();
    console.log('✅ Conexión a BD establecida');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`🌍 Entorno: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

process.on('SIGINT', () => {
    console.log('\n🛑 Apagando servidor...');
    process.exit(0);
});


startServer();