const bcrypt = require('bcryptjs');

async function generarHash() {
    const hash = await bcrypt.hash('admin123', 12);
    console.log('🔐 Hash para "admin123":', hash);
    console.log('\n📋 SQL para insertar usuario:');
    console.log(`
INSERT INTO Usuario (centro_id, nombre, username, password, rol, estado, fecha_creacion)
VALUES (
    NULL, 
    'Admin Global', 
    'admin', 
    '${hash}', 
    'administrador', 
    'activo',
    GETDATE()
)
    `);
}

generarHash();