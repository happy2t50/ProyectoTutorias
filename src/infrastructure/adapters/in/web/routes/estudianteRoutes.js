const express = require('express');
const EstudianteMySQLRepository = require('../../../out/persistence/mysql/EstudianteMySQLRepository');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


const estudianteRepository = new EstudianteMySQLRepository();


router.use(authMiddleware);


// GET /api/estudiantes - Obtener todos los estudiantes
router.get('/', async (req, res) => {
    try {
        const estudiantes = await estudianteRepository.buscarTodos();
        res.json(estudiantes);
    } catch (error) {
        console.error('Error al obtener todos los estudiantes:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});


// PUT /api/estudiantes/tutor/:idTutor/renovar-cuatrimestre - ¡NUEVA RUTA!
router.put('/tutor/:idTutor/renovar-cuatrimestre', async (req, res) => {
    try {
        const { idTutor } = req.params;
        const isAuthorized = req.user.tipoUsuario === 'admin' || (req.user.tipoUsuario === 'tutor' && req.user.username === idTutor);
        if (!isAuthorized) {
            return res.status(403).json({ success: false, message: 'Acceso denegado.' });
        }
        const resultado = await estudianteRepository.renovarCuatrimestreParaTutorados(idTutor);
        res.json({ 
            success: true, 
            message: 'Permisos y cuatrimestres renovados exitosamente.',
            estudiantesAfectados: resultado.count 
        });
    } catch (error) {
        console.error('Error en la ruta de renovación de cuatrimestre:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

// GET /api/estudiantes/tutor/:idTutor - Obtener estudiantes de un tutor
router.get('/tutor/:idTutor', async (req, res) => {
    try {
        const { idTutor } = req.params;
        const estudiantes = await estudianteRepository.buscarPorTutor(idTutor);
        res.json(estudiantes);
    } catch (error) {
        console.error('Error al obtener estudiantes del tutor:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// GET /api/estudiantes/carrera/:carrera - Obtener estudiantes por carrera
router.get('/carrera/:carrera', async (req, res) => {
    try {
        const { carrera } = req.params;
        const estudiantes = await estudianteRepository.buscarPorCarrera(carrera);
        res.json(estudiantes);
    } catch (error) {
        console.error('Error al obtener estudiantes por carrera:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});


// PUT /api/estudiantes/:matricula/permisos - Actualizar contador de permisos
router.put('/:matricula/permisos', async (req, res) => {
    try {
        const { matricula } = req.params;
        const { permisosUsados, permisosRestantes } = req.body;
        if (permisosUsados === undefined || permisosRestantes === undefined) {
            return res.status(400).json({ success: false, message: 'permisosUsados y permisosRestantes son requeridos' });
        }
        const actualizado = await estudianteRepository.actualizarContadorPermisos(matricula, permisosUsados, permisosRestantes);
        if (actualizado) {
            res.json({ success: true, message: 'Contador de permisos actualizado exitosamente' });
        } else {
            res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
        }
    } catch (error) {
        console.error('Error al actualizar contador de permisos:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// GET /api/estudiantes/:matricula - Obtener un estudiante específico
router.get('/:matricula', async (req, res) => {
    try {
        const { matricula } = req.params;
        const estudiante = await estudianteRepository.buscarPorMatricula(matricula);
        if (estudiante) {
            res.json(estudiante);
        } else {
            res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
        }
    } catch (error) {
        console.error('Error al obtener estudiante:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// PUT /api/estudiantes/:matricula - Actualizar un estudiante
router.put('/:matricula', async (req, res) => {
    try {
        const { matricula } = req.params;
        const datosActualizacion = req.body;
        const estudianteExistente = await estudianteRepository.buscarPorMatricula(matricula);
        if (!estudianteExistente) {
            return res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
        }
        Object.assign(estudianteExistente, datosActualizacion);
        const estudianteActualizado = await estudianteRepository.actualizar(estudianteExistente);
        res.json({
            success: true,
            message: 'Estudiante actualizado exitosamente',
            estudiante: estudianteActualizado
        });
    } catch (error) {
        console.error('Error al actualizar estudiante:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

module.exports = router;