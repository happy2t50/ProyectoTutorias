const express = require('express');
const TemaActividadService = require('../../../../../application/services/TemaActividadService');
const TemaActividadMySQLRepository = require('../../../out/persistence/mysql/TemaActividadMySQLRepository');
const PeriodoMySQLRepository = require('../../../out/persistence/mysql/PeriodoMySQLRepository');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Instanciar dependencias
const temaActividadRepository = new TemaActividadMySQLRepository();
const periodoRepository = new PeriodoMySQLRepository();
const temaActividadService = new TemaActividadService(temaActividadRepository, periodoRepository);

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// Rutas para Temas y Actividades

// GET /api/temas-actividades - Obtener todos los temas y actividades
router.get('/', async (req, res) => {
    try {
        const temasActividades = await temaActividadService.obtenerTodosLosTemasActividades();
        res.json(temasActividades);
    } catch (error) {
        console.error('Error al obtener temas y actividades:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// POST /api/temas-actividades - Crear nuevo tema y actividad
router.post('/', async (req, res) => {
    try {
        const { nombreTema, nombreActividad, tipoActividad, periodoEscolar, descripcion } = req.body;
        if (!nombreTema || !nombreActividad || !tipoActividad || !periodoEscolar) {
            return res.status(400).json({ success: false, message: 'Los campos nombreTema, nombreActividad, tipoActividad y periodoEscolar son requeridos' });
        }
        const resultado = await temaActividadService.crearTemaActividad({ nombreTema, nombreActividad, tipoActividad, periodoEscolar, descripcion });
        if (resultado.success) {
            res.status(201).json({ success: true, message: 'Tema y actividad creados exitosamente', temaActividad: resultado.temaActividad });
        } else {
            res.status(400).json({ success: false, message: resultado.message });
        }
    } catch (error) {
        console.error('Error al crear tema y actividad:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// DELETE /api/temas-actividades/:id - Eliminar tema y actividad
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await temaActividadService.eliminarTemaActividad(id);
        if (resultado.success) {
            res.json({ success: true, message: 'Tema y actividad eliminados exitosamente' });
        } else {
            res.status(404).json({ success: false, message: resultado.message });
        }
    } catch (error) {
        console.error('Error al eliminar tema y actividad:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});


module.exports = router;


