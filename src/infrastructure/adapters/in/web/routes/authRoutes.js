const express = require('express');
const AuthService = require('../../../../../application/services/AuthService');
const UserMySQLRepository = require('../../../out/persistence/mysql/UserMySQLRepository');
const EstudianteMySQLRepository = require('../../../out/persistence/mysql/EstudianteMySQLRepository');
const TutorMySQLRepository = require('../../../out/persistence/mysql/TutorMySQLRepository');
const DocenteMySQLRepository = require('../../../out/persistence/mysql/DocenteMySQLRepository');
const EncargadoCriterioMySQLRepository = require('../../../out/persistence/mysql/EncargadoCriterioMySQLRepository');

const router = express.Router();

// Instanciar dependencias
const userRepository = new UserMySQLRepository();
const estudianteRepository = new EstudianteMySQLRepository();
const tutorRepository = new TutorMySQLRepository();
const docenteRepository = new DocenteMySQLRepository();
const encargadoCriterioRepository = new EncargadoCriterioMySQLRepository();

const authService = new AuthService(
  userRepository,
  estudianteRepository,
  tutorRepository,
  docenteRepository,
  encargadoCriterioRepository
);

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password, tipo_usuario } = req.body;

        if (!username || !password || !tipo_usuario) {
            return res.status(400).json({
                success: false,
                message: 'Username, password y tipo de usuario son requeridos'
            });
        }

        const resultado = await authService.login(username, password, tipo_usuario);

        res.json({
            success: true,
            message: 'Login exitoso',
            token: resultado.token,
            usuario: resultado.usuario
        });

    } catch (error) {
        console.error('Error en login:', error.message);

        if (error.message.includes('Credenciales inválidas')) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { username, password, tipo_usuario, datosAdicionales } = req.body;

        if (!username || !password || !tipo_usuario) {
            return res.status(400).json({
                success: false,
                message: 'Username, password y tipo de usuario son requeridos'
            });
        }

        const usuario = await authService.registrarUsuario(username, password, tipo_usuario, datosAdicionales || {});

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            usuario
        });

    } catch (error) {
        console.error('Error en registro:', error.message);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// GET /api/auth/verify
router.get('/verify', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token no proporcionado'
            });
        }

        const usuario = await authService.verificarToken(token);

        res.json({
            success: true,
            usuario
        });

    } catch (error) {
        console.error('Error en verificación:', error.message);
        res.status(401).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
