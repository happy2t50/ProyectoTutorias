const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const MateriaMySQLRepository = require('../../../out/persistence/mysql/MateriaMySQLRepository');
const materiaRepository = new MateriaMySQLRepository();


router.use(authMiddleware);

// GET /api/materias
router.get('/', async (req, res) => {
    try {
        
        const materias = await materiaRepository.buscarTodas();
        res.json(materias);

    } catch (error) {
        
        console.error("Error en GET /api/materias:", error);
        res.status(500).json({ message: 'Error al obtener materias', error: error.message });
    }
});

module.exports = router;
