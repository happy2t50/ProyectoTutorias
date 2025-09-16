const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

// Asegúrate de que la ruta a sequelize sea la correcta para tu estructura
// Esta ruta parece un poco extraña, podría ser más simple como '../config/database'
const { sequelize } = require("../../out/persistence/mysql/models"); 
const { testConnection, syncDatabase } = require("../../../config/database");

const app = express();

// --- Middlewares de seguridad y utilidad ---
app.use(helmet());
app.use(cors({
    origin: "*", // Para desarrollo. En producción, deberías cambiarlo a la URL de tu frontend.
    credentials: true
}));
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Middleware para logging de requests
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Servir archivos estáticos (útil para las evidencias que subas)
app.use('/uploads', express.static(path.join(__dirname, '../../uploads'))); 

// --- Registro de Rutas ---
console.log("🔍 Registrando rutas..."); 

try {
    console.log("📝 Registrando authRoutes...");
    const authRoutes = require("./routes/authRoutes");
    app.use("/api/auth", authRoutes);
    console.log("✅ authRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en authRoutes:", error.message);
}

try {
    console.log("📝 Registrando permisoRoutes...");
    const permisoRoutes = require("./routes/permisoRoutes");
    app.use("/api/permisos", permisoRoutes);
    console.log("✅ permisoRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en permisoRoutes:", error.message);
}

// <<< AÑADIDO: Rutas que faltaban del Archivo 2 >>>
try {
    console.log("📝 Registrando periodoRoutes...");
    const periodoRoutes = require("./routes/periodoRoutes");
    app.use("/api/periodos", periodoRoutes);
    console.log("✅ periodoRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en periodoRoutes:", error.message);
}

// <<< AÑADIDO: Rutas que faltaban del Archivo 2 >>>
try {
    console.log("📝 Registrando temasActividadesPeriodosRoutes...");
    const temasActividadesPeriodosRoutes = require("./routes/temasActividadesPeriodosRoutes");
    app.use("/api/temas-actividades", temasActividadesPeriodosRoutes);
    console.log("✅ temasActividadesPeriodosRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en temasActividadesPeriodosRoutes:", error.message);
}

// <<< AÑADIDO: Rutas que faltaban del Archivo 2 >>>
try {
    console.log("📝 Registrando estadisticasRoutes...");
    const estadisticasRoutes = require("./routes/estadisticasRoutes");
    app.use("/api/estadisticas", estadisticasRoutes);
    console.log("✅ estadisticasRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en estadisticasRoutes:", error.message);
}
// <<< FIN DE LO AÑADIDO >>>

try {
    console.log("📝 Registrando estudianteRoutes...");
    const estudianteRoutes = require("./routes/estudianteRoutes");
    app.use("/api/estudiantes", estudianteRoutes);
    console.log("✅ estudianteRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en estudianteRoutes:", error.message);
}

try {
    console.log("📝 Registrando reportesRoutes...");
    const reportesRoutes = require("./routes/reportesRoutes");
    app.use("/api/reportes", reportesRoutes);
    console.log("✅ reportesRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en reportesRoutes:", error.message);
}

try {
    console.log("📝 Registrando uploadRoutes...");
    const uploadRoutes = require("./routes/uploadRoutes");
    app.use("/api/upload", uploadRoutes);

    console.log("✅ uploadRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en uploadRoutes:", error.message);
}

try {
    console.log("📝 Registrando materiaRoutes...");
    const materiaRoutes = require("./routes/materiaRoutes");
    app.use("/api/materias", materiaRoutes);
    console.log("✅ materiaRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en materiaRoutes:", error.message);
}

console.log("✅ Todas las rutas registradas correctamente");

// --- Rutas de Información y Salud ---
app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
});

app.get("/", (req, res) => {
    res.json({
        message: "API del Sistema de Gestión de Permisos y Tutorías",
        version: "1.0.0",
        endpoints: {
            auth: "/api/auth",
            permisos: "/api/permisos",
            estudiantes: "/api/estudiantes",
            reportes: "/api/reportes",
            upload: "/api/upload",
            materias: "/api/materias",
            periodos: "/api/periodos", // <<< AÑADIDO
            "temas-actividades": "/api/temas-actividades", // <<< AÑADIDO
            estadisticas: "/api/estadisticas", // <<< AÑADIDO
            health: "/health"
        }
    });
});

// --- Manejo de Errores ---
app.use("*", (req, res) => {
    res.status(404).json({
        success: false,
        message: "Ruta no encontrada",
        path: req.originalUrl
    });
});

app.use((error, req, res, next) => {
    console.error("❌ Error no manejado:", error);
    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Error interno del servidor",
        ...(process.env.NODE_ENV === "development" && { stack: error.stack })
    });
});

// --- Sincronización y Arranque del Servidor ---
sequelize.sync({ force: false }).then(() => {
    console.log('🗄️  Modelos sincronizados con la base de datos');
}).catch(err => {
    console.error('❌ Error al sincronizar modelos:', err);
});

async function startServer(port = 3001) { // <<< CAMBIO: Puerto unificado a 3001
    try {
        await testConnection();
        await syncDatabase();
        console.log("✅ Aplicación inicializada correctamente");

        const server = app.listen(port, "0.0.0.0", () => {
            console.log(`🚀 Servidor ejecutándose en http://localhost:${port}` );
            console.log(`📊 Entorno: ${process.env.NODE_ENV || "development"}`);
        });

        // Manejo de cierre del servidor
        const shutdown = (signal) => {
            console.log(`\n🛑 Recibida señal ${signal}, cerrando servidor...`);
            server.close(() => {
                console.log("✅ Servidor cerrado correctamente");
                process.exit(0);
            });
        };
        process.on("SIGTERM", () => shutdown('SIGTERM'));
        process.on("SIGINT", () => shutdown('SIGINT'));

    } catch (error) {
        console.error("❌ Error fatal al inicializar la aplicación:", error.message);
        process.exit(1);
    }
}

module.exports = { app, startServer };
