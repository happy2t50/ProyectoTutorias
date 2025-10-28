const { startServer } = require('./src/infrastructure/adapters/in/web/app');

// Configurar puerto desde variable de entorno o usar 3001 por defecto
const PORT = process.env.PORT || 3001;

// Iniciar el servidor
startServer(PORT).catch(error => {
    console.error('❌ Error fatal al iniciar el servidor:', error);
    process.exit(1);
});

