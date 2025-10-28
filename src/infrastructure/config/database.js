const { Sequelize } = require('sequelize');
require('dotenv').config();

// Configuración de la conexión a MySQL
const sequelize = new Sequelize(
    process.env.DB_NAME || 'sistema_gestion_permisos',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || 'password',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        timezone: '-06:00', // Ajustar según la zona horaria
        define: {
            timestamps: true,
            underscored: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        }
    }
);

// Función para probar la conexión
async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a MySQL establecida correctamente');
        return true;
    } catch (error) {
        console.error('❌ Error al conectar con MySQL:', error.message);
        return false;
    }
}

// Función para sincronizar modelos (solo en desarrollo)
async function syncDatabase() {
    try {
        if (process.env.NODE_ENV === 'development') {
            await sequelize.sync(); // Sincronizar modelos sin alterar la estructura de forma agresiva
            console.log('✅ Modelos sincronizados con la base de datos');
        }
    } catch (error) {
        console.error('❌ Error al sincronizar modelos:', error.message);
    }
}

module.exports = {
  sequelize,
  testConnection,
  syncDatabase
};

