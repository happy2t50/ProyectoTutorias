const express = require("express");
const PermisoService = require("../../../../../application/services/PermisoService");
const PermisoMySQLRepository = require("../../../out/persistence/mysql/PermisoMySQLRepository");
const EstudianteMySQLRepository = require("../../../out/persistence/mysql/EstudianteMySQLRepository");
const TutorMySQLRepository = require("../../../out/persistence/mysql/TutorMySQLRepository");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Instanciar dependencias
const permisoRepository = new PermisoMySQLRepository();
const estudianteRepository = new EstudianteMySQLRepository();
const tutorRepository = new TutorMySQLRepository();
const permisoService = new PermisoService(permisoRepository, estudianteRepository, tutorRepository);

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// POST /api/permisos - Crear nuevo permiso (ACTUALIZADO PARA MÚLTIPLES MATERIAS)
router.post("/", async (req, res) => {
    try {
        console.log("[permisoRoutes] Body recibido para crear permiso:", JSON.stringify(req.body, null, 2));

        const {
            matriculaEstudiante,
            nombreEstudiante,
            fechaPermiso,
            motivo,
            descripcion,
            idTutorResponsable,
            permisoOriginalId,
            evidencia,
            tipoPermiso,
            materiasSolicitadas // Array de objetos: [{ idMateria, nombreMateria, idDocente, idActividad }]
        } = req.body;

        // Validaciones básicas
        if (!matriculaEstudiante || !nombreEstudiante || !fechaPermiso || !motivo || !descripcion || !idTutorResponsable || !tipoPermiso) {
            return res.status(400).json({
                success: false,
                message: "Todos los campos requeridos (matriculaEstudiante, nombreEstudiante, fechaPermiso, motivo, descripcion, idTutorResponsable, tipoPermiso) son obligatorios."
            });
        }

        // Validar que materiasSolicitadas sea un array y tenga al menos una materia
        if (!Array.isArray(materiasSolicitadas) || materiasSolicitadas.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Debes seleccionar al menos una materia."
            });
        }

        // Validar que cada materia tenga idMateria e idDocente
        for (const materia of materiasSolicitadas) {
            if (!materia.idMateria || !materia.idDocente) {
                return res.status(400).json({
                    success: false,
                    message: `La materia "${materia.nombreMateria || 'sin nombre'}" debe tener un docente seleccionado.`
                });
            }

            // Si es por actividad, validar que tenga idActividad
            if (tipoPermiso === 'actividad' && !materia.idActividad) {
                return res.status(400).json({
                    success: false,
                    message: `Para permisos de tipo 'actividad', la materia "${materia.nombreMateria || 'sin nombre'}" debe tener una actividad seleccionada.`
                });
            }
        }

        // Llamar al servicio para crear el permiso
        const resultado = await permisoService.solicitarPermisoConMultiplesMaterias(
            matriculaEstudiante,
            nombreEstudiante,
            fechaPermiso,
            motivo,
            descripcion,
            idTutorResponsable,
            evidencia,
            tipoPermiso,
            materiasSolicitadas,
            permisoOriginalId
        );

        if (resultado.success) {
            res.status(201).json({
                success: true,
                message: "Permiso solicitado exitosamente",
                permiso: resultado.permiso
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al crear permiso:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor",
            error: error.message
        });
    }
});

// GET /api/permisos/estudiante/:matricula - Obtener permisos de un estudiante (filtrando eliminados lógicamente)
router.get("/estudiante/:matricula", async (req, res) => {
    try {
        const { matricula } = req.params;
        // Asegurarse de que el usuario autenticado sea el mismo estudiante o un tutor/admin
        if (req.user.matricula !== matricula && req.user.tipo_usuario !== "tutor" && req.user.tipo_usuario !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Acceso denegado. No tienes permisos para ver esta información."
            });
        }
        const permisos = await permisoService.obtenerPermisosPorEstudiante(matricula);

        res.json(permisos);
    } catch (error) {
        console.error("Error al obtener permisos del estudiante:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// PUT /api/permisos/estudiante/:matricula/limpiar-historial - Limpiar historial de permisos de un estudiante (eliminación lógica)
router.put("/estudiante/:matricula/limpiar-historial", async (req, res) => {
    try {
        const { matricula } = req.params;
        // Asegurarse de que el usuario autenticado sea el mismo estudiante
        if (req.user.matricula !== matricula && req.user.tipo_usuario !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Acceso denegado. No tienes permisos para limpiar este historial."
            });
        }

        const resultado = await permisoService.limpiarHistorialPermisos(matricula);

        if (resultado.success) {
            res.status(200).json({
                success: true,
                message: "Historial de permisos limpiado exitosamente.",
                permisosAfectados: resultado.permisosAfectados
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al limpiar historial de permisos:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor al limpiar el historial."
        });
    }
});

// GET /api/permisos/tutor/:idTutor/pendientes - Obtener permisos pendientes de un tutor
router.get("/tutor/:idTutor/pendientes", async (req, res) => {
    try {
        const { idTutor } = req.params;
        const permisos = await permisoService.obtenerPermisosPendientesPorTutor(idTutor);

        res.json(permisos);
    } catch (error) {
        console.error("Error al obtener permisos pendientes:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// GET /api/permisos/tutor/:idTutor/historial - Obtener historial de permisos de un tutor
router.get("/tutor/:idTutor/historial", async (req, res) => {
    try {
        const { idTutor } = req.params;
        const { estado } = req.query;
        const permisos = await permisoService.obtenerHistorialPermisosPorTutor(idTutor, estado);

        res.json(permisos);
    } catch (error) {
        console.error("Error al obtener historial de permisos:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// GET /api/permisos/docente/:idDocente - Obtener permisos visibles para un docente
router.get("/docente/:idDocente", async (req, res) => {
    try {
        const { idDocente } = req.params;
        const permisos = await permisoService.obtenerPermisosPorDocente(idDocente);

        res.json(permisos);
    } catch (error) {
        console.error("Error al obtener permisos para docente:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// PUT /api/permisos/:id/aprobar - Aprobar un permiso
router.put("/:id/aprobar", async (req, res) => {
    try {
        const { id } = req.params;
        const { comentarioTutor } = req.body;

        const resultado = await permisoService.aprobarPermiso(id, comentarioTutor);

        if (resultado.success) {
            res.json({
                success: true,
                message: "Permiso aprobado exitosamente",
                permiso: resultado.permiso
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al aprobar permiso:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// PUT /api/permisos/:id/rechazar - Rechazar un permiso
router.put("/:id/rechazar", async (req, res) => {
    try {
        const { id } = req.params;
        const { comentarioTutor } = req.body;

        const resultado = await permisoService.rechazarPermiso(id, comentarioTutor);

        if (resultado.success) {
            res.json({
                success: true,
                message: "Permiso rechazado exitosamente",
                permiso: resultado.permiso
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al rechazar permiso:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// PUT /api/permisos/:id/modificar - Solicitar modificación de un permiso
router.put("/:id/modificar", async (req, res) => {
    try {
        const { id } = req.params;
        const { comentarioTutor } = req.body;

        const resultado = await permisoService.solicitarModificacion(id, comentarioTutor);

        if (resultado.success) {
            res.json({
                success: true,
                message: "Solicitud de modificación enviada exitosamente",
                permiso: resultado.permiso
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al solicitar modificación:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// GET /api/permisos/:id - Obtener un permiso específico
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const permiso = await permisoService.obtenerPermisoPorId(id);

        if (permiso) {
            res.json(permiso);
        } else {
            res.status(404).json({
                success: false,
                message: "Permiso no encontrado"
            });
        }
    } catch (error) {
        console.error("Error al obtener permiso:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

// DELETE /api/permisos/:id - Eliminar un permiso (considerar eliminación lógica en su lugar)
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await permisoService.eliminarPermiso(id);

        if (resultado.success) {
            res.json({
                success: true,
                message: "Permiso eliminado exitosamente"
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error("Error al eliminar permiso:", error);
        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
});

module.exports = router;
