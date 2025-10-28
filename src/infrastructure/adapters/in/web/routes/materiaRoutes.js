const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

// Repositorios
const MateriaMySQLRepository = require('../../../out/persistence/mysql/MateriaMySQLRepository');
const DocenteMySQLRepository = require('../../../out/persistence/mysql/DocenteMySQLRepository');

// Servicios
const DocenteService = require('../../../../../application/services/DocenteService');

// Instanciar dependencias
const materiaRepository = new MateriaMySQLRepository();
const docenteRepository = new DocenteMySQLRepository();
const docenteService = new DocenteService(docenteRepository);

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// GET /api/materias - Obtener todas las materias
router.get('/', async (req, res) => {
    try {
        const materias = await materiaRepository.buscarTodas();
        res.json(materias);
    } catch (error) {
        console.error("Error en GET /api/materias:", error);
        res.status(500).json({ message: 'Error al obtener materias', error: error.message });
    }
});

// GET /api/materias/:idMateria/docentes - Obtener docentes por materia
router.get('/:idMateria/docentes', async (req, res) => {
    try {
        const { idMateria } = req.params;
        const docentes = await docenteService.buscarDocentesPorMateria(idMateria);
        res.json(docentes);
    } catch (error) {
        console.error("Error al obtener docentes por materia:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor", error: error.message });
    }
});

// GET /api/materias/:idMateria/actividades - Obtener actividades por materia
router.get('/:idMateria/actividades', async (req, res) => {
    try {
        const { idMateria } = req.params;
        // Por ahora, devolvemos datos de ejemplo
        // TODO: Integrar con Google Classroom API cuando esté listo
        const actividadesEjemplo = [
            { id: "gc_cw_1", title: "Tarea de Cálculo: Ejercicios 1-5", dueDate: "2025-11-10" },
            { id: "gc_cw_2", title: "Proyecto POO: Sistema de Gestión", dueDate: "2025-11-20" },
            { id: "gc_cw_3", title: "Examen Parcial de Bases de Datos", dueDate: "2025-11-15" },
        ];
        res.json(actividadesEjemplo);
    } catch (error) {
        console.error("Error al obtener actividades por materia:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
});

module.exports = router;
