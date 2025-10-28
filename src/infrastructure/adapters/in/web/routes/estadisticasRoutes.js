// En: estadisticasRoutes.js

const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

// --- ¡AQUÍ ESTÁN LAS CORRECCIONES! ---
// Importamos los archivos con sus nombres reales (sin "Model" al final)
const EstudianteModel = require("../../../out/persistence/mysql/models/Estudiante");
const TutorModel = require("../../../out/persistence/mysql/models/Tutor");
const DocenteModel = require("../../../out/persistence/mysql/models/Docente");
const PermisoModel = require("../../../out/persistence/mysql/models/Permiso");
const ActividadModel = require("../../../out/persistence/mysql/models/Actividad");

const router = express.Router();
router.use(authMiddleware);

// --- RUTA PARA EL DASHBOARD DE GESTIÓN DE USUARIOS ---
// GET /api/estadisticas/usuarios
router.get("/usuarios", async (req, res) => {
    try {
        const totalEstudiantes = await EstudianteModel.count();
        const totalTutores = await TutorModel.count();
        const totalDocentes = await DocenteModel.count();

        res.status(200).json({
            success: true,
            data: {
                estudiantes: totalEstudiantes,
                tutores: totalTutores,
                docentes: totalDocentes,
            }
        });

    } catch (error) {
        console.error("Error al obtener estadísticas de usuarios:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
});

// --- RUTA PARA LAS ESTADÍSTICAS GENERALES ---
// GET /api/estadisticas/general
router.get("/general", async (req, res) => {
    try {
        const permisosAprobados = await PermisoModel.count({ where: { estado: 'aprobado' } });
        const permisosPendientes = await PermisoModel.count({ where: { estado: 'pendiente' } });
        const permisosRechazados = await PermisoModel.count({ where: { estado: 'rechazado' } });
        const totalPermisos = permisosAprobados + permisosPendientes + permisosRechazados;

        const totalActividades = await ActividadModel.count();
        const totalEstudiantes = await EstudianteModel.count();
        const totalTutores = await TutorModel.count();
        const totalDocentes = await DocenteModel.count();

        res.status(200).json({
            success: true,
            data: {
                totalPermisos,
                permisosAprobados,
                permisosPendientes,
                permisosRechazados,
                totalActividades,
                totalEstudiantes,
                totalTutores,
                totalDocentes,
            }
        });
    } catch (error) {
        console.error("Error al obtener estadísticas generales:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
});

module.exports = router;
