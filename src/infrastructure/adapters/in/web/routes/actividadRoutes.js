const express = require('express');
const ActividadService = require('../../../../../application/services/ActividadService');
const ActividadMySQLRepository = require('../../../out/persistence/mysql/ActividadMySQLRepository');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Instanciar dependencias
const actividadRepository = new ActividadMySQLRepository();
const TutorMySQLRepository = require('../../../out/persistence/mysql/TutorMySQLRepository');
const tutorRepository = new TutorMySQLRepository();
const actividadService = new ActividadService(actividadRepository, tutorRepository);

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// POST /api/actividades - Crear nueva actividad tutorial
router.post('/', async (req, res) => {
    try {
                console.log("[RUTA] El req.body completo es:", JSON.stringify(req.body, null, 2));

        const {
            tema,
            actividad,
            fecha,
            objetivo,
            desarrollo,
            observaciones,
            tipoTutoria,
            asuntoIndividual,
            grupoGrupal,
            periodoEscolar,
            idTutor
        } = req.body;
                console.log("[RUTA] El idTutor extraído es:", idTutor);

        if (!tema || !actividad || !fecha || !objetivo || !desarrollo || !idTutor || !tipoTutoria || !periodoEscolar) {
            return res.status(400).json({
                success: false,
                message: 'Los campos tema, actividad, fecha, objetivo, desarrollo, idTutor, tipoTutoria y periodoEscolar son requeridos'
            });
        }

        const resultado = await actividadService.registrarActividad({
            tema,
            actividad,
            fecha,
            objetivo,
            desarrollo,
            observaciones,
            tipoTutoria,
            asuntoIndividual,
            grupoGrupal,
            periodoEscolar,
            idTutor
        });

        if (resultado.success) {
            res.status(201).json({
                success: true,
                message: 'Actividad registrada exitosamente',
                actividad: resultado.actividad
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error('Error al crear actividad:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// GET /api/actividades/tutor/:idTutor - Obtener actividades de un tutor
router.get('/tutor/:idTutor', async (req, res) => {
    try {
        const { idTutor } = req.params;
        const actividades = await actividadService.obtenerActividadesPorTutor(idTutor);

        res.json(actividades);
    } catch (error) {
        console.error('Error al obtener actividades del tutor:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// GET /api/actividades/periodo/:periodo - Obtener actividades por periodo
router.get('/periodo/:periodo', async (req, res) => {
    try {
        const { periodo } = req.params;
        const actividades = await actividadService.obtenerActividadesPorPeriodo(periodo);

        res.json(actividades);
    } catch (error) {
        console.error('Error al obtener actividades por periodo:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// GET /api/actividades/tipo/:tipo - Obtener actividades por tipo
router.get('/tipo/:tipo', async (req, res) => {
    try {
        const { tipo } = req.params;
        const actividades = await actividadService.obtenerActividadesPorTipo(tipo);

        res.json(actividades);
    } catch (error) {
        console.error('Error al obtener actividades por tipo:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// GET /api/actividades/:id - Obtener una actividad específica
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const actividad = await actividadService.obtenerActividadPorId(id);

        if (actividad) {
            res.json(actividad);
        } else {
            res.status(404).json({
                success: false,
                message: 'Actividad no encontrada'
            });
        }
    } catch (error) {
        console.error('Error al obtener actividad:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// PUT /api/actividades/:id - Actualizar una actividad
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const datosActualizacion = req.body;

        const resultado = await actividadService.actualizarActividad(id, datosActualizacion);

        if (resultado.success) {
            res.json({
                success: true,
                message: 'Actividad actualizada exitosamente',
                actividad: resultado.actividad
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error('Error al actualizar actividad:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// DELETE /api/actividades/:id - Eliminar una actividad
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await actividadService.eliminarActividad(id);

        if (resultado.success) {
            res.json({
                success: true,
                message: 'Actividad eliminada exitosamente'
            });
        } else {
            res.status(400).json({
                success: false,
                message: resultado.message
            });
        }
    } catch (error) {
        console.error('Error al eliminar actividad:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// GET /api/actividades/fecha/:fechaInicio/:fechaFin - Obtener actividades por rango de fechas
router.get('/fecha/:fechaInicio/:fechaFin', async (req, res) => {
    try {
        const { fechaInicio, fechaFin } = req.params;
        const actividades = await actividadService.obtenerActividadesPorFecha(fechaInicio, fechaFin);

        res.json(actividades);
    } catch (error) {
        console.error('Error al obtener actividades por fecha:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

module.exports = router;

