const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const { sequelize, testConnection, syncDatabase } = require("../../../config/database");
const models = require("../../out/persistence/mysql/models");

const app = express();

app.use(helmet());
app.use(cors({
    origin: "*",
    credentials: true
}));
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

app.use("/uploads", express.static(path.join(__dirname, "../../uploads"))); 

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

try {
    console.log("📝 Registrando periodoRoutes...");
    const periodoRoutes = require("./routes/periodoRoutes");
    app.use("/api/periodos", periodoRoutes);
    console.log("✅ periodoRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en periodoRoutes:", error.message);
}

try {
    console.log("📝 Registrando temasActividadesPeriodosRoutes...");
    const temasActividadesPeriodosRoutes = require("./routes/temasActividadesPeriodosRoutes");
    app.use("/api/temas-actividades", temasActividadesPeriodosRoutes);
    console.log("✅ temasActividadesPeriodosRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en temasActividadesPeriodosRoutes:", error.message);
}

try {
    console.log("📝 Registrando estadisticasRoutes...");
    const estadisticasRoutes = require("./routes/estadisticasRoutes");
    app.use("/api/estadisticas", estadisticasRoutes);
    console.log("✅ estadisticasRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en estadisticasRoutes:", error.message);
}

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
    console.log("✅ Ruta /api/materias registrada correctamente.");
} catch (error) {
    console.error("❌ Error en materiaRoutes:", error.message);
}

// Ruta de dashboard de docente
try {
    console.log("📝 Registrando docenteDashboardRoutes...");
    const docenteDashboardRoutes = require("./routes/docenteDashboardRoutes");
    app.use("/api/docente", docenteDashboardRoutes);
    console.log("✅ docenteDashboardRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en docenteDashboardRoutes:", error.message);
}

// Ruta de depuración temporal (no requiere auth) -> eliminar/ocultar en producción
try {
    console.log("📝 Registrando debugRoutes (temporal)...");
    const debugRoutes = require("./routes/debugRoutes");
    app.use("/debug", debugRoutes);
    console.log("✅ debugRoutes registrado correctamente (temporal)");
} catch (error) {
    console.error("❌ Error en debugRoutes:", error.message);
}

try {
    console.log("📝 Registrando actividadRoutes...");
    const actividadRoutes = require("./routes/actividadRoutes");
    app.use("/api/actividades", actividadRoutes);
    console.log("✅ actividadRoutes registrado correctamente");
} catch (error) {
    console.error("❌ Error en actividadRoutes:", error.message);
}

console.log("✅ Todas las rutas registradas correctamente");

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
            actividades: "/api/actividades",
            periodos: "/api/periodos",
            "temas-actividades": "/api/temas-actividades",
            estadisticas: "/api/estadisticas",
            health: "/health"
        }
    });
});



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

sequelize.sync({ force: false }).then(() => {
    console.log("🗄️  Modelos sincronizados con la base de datos");
}).catch(err => {
    console.error("❌ Error al sincronizar modelos:", err);
});

async function startServer(port = 3001) {
    try {
        await testConnection();
        await syncDatabase();
        console.log("✅ Aplicación inicializada correctamente");

        const server = app.listen(port, "0.0.0.0", () => {
            console.log(`🚀 Servidor ejecutándose en http://localhost:${port}`);
            console.log(`📊 Entorno: ${process.env.NODE_ENV || "development"}`);
        });

        const shutdown = (signal) => {
            console.log(`\n🛑 Recibida señal ${signal}, cerrando servidor...`);
            server.close(() => {
                console.log("✅ Servidor cerrado correctamente");
                process.exit(0);
            });
        };
        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));

    } catch (error) {
        console.error("❌ Error fatal al inicializar la aplicación:", error.message);
        process.exit(1);
    }
}

module.exports = { app, startServer };

