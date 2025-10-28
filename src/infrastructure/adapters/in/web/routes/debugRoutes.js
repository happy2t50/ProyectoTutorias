const express = require('express');
const router = express.Router();

// Repositorios (usar mismos repositorios que las rutas oficiales)
const DocenteMySQLRepository = require('../../../out/persistence/mysql/DocenteMySQLRepository');
const docenteRepository = new DocenteMySQLRepository();

// Ruta temporal pública para pruebas: no requiere autenticación
router.get('/materias/:idMateria/docentes', async (req, res) => {
  try {
    const { idMateria } = req.params;
    if (!idMateria) return res.status(400).json({ success: false, message: 'idMateria requerido' });
    const docentes = await docenteRepository.buscarDocentesPorMateria(idMateria);
    res.json(docentes);
  } catch (error) {
    console.error('[debugRoutes] Error al obtener docentes por materia:', error.message);
    res.status(500).json({ success: false, message: 'Error interno', error: error.message });
  }
});

module.exports = router;
