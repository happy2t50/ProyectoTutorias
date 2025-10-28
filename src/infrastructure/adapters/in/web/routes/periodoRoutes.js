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

// GET /api/periodos - Obtener todos los periodos
router.get('/', async (req, res) => {
    try {
        const periodos = await temaActividadService.obtenerTodosLosPeriodos();
        res.json(periodos);
    } catch (error) {
        console.error('Error al obtener periodos:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// POST /api/periodos - Crear nuevo periodo
router.post('/', async (req, res) => {
    try {
        const { nombrePeriodo, fechaInicio, fechaFin, activo } = req.body;
        if (!nombrePeriodo || !fechaInicio || !fechaFin) {
            return res.status(400).json({ success: false, message: 'Los campos nombrePeriodo, fechaInicio y fechaFin son requeridos' });
        }
        const resultado = await temaActividadService.crearPeriodo({ nombrePeriodo, fechaInicio, fechaFin, activo });
        if (resultado.success) {
            res.status(201).json({ success: true, message: 'Periodo creado exitosamente', periodo: resultado.periodo });
        } else {
            res.status(400).json({ success: false, message: resultado.message });
        }
    } catch (error) {
        console.error('Error al crear periodo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// PUT /api/periodos/:id/activar - Activar un periodo
router.put('/:id/activar', async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await temaActividadService.activarPeriodo(id);
        if (resultado.success) {
            res.json({ success: true, message: 'Periodo activado exitosamente' });
        } else {
            res.status(404).json({ success: false, message: resultado.message });
        }
    } catch (error) {
        console.error('Error al activar periodo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

module.exports = router;

