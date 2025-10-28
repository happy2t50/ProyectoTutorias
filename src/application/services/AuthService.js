const AuthServicePort = require('../../domain/ports/in/AuthServicePort');
const User = require('../../domain/entities/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserMySQLRepository = require('../../infrastructure/adapters/out/persistence/mysql/UserMySQLRepository');
const EstudianteMySQLRepository = require('../../infrastructure/adapters/out/persistence/mysql/EstudianteMySQLRepository');
const TutorMySQLRepository = require('../../infrastructure/adapters/out/persistence/mysql/TutorMySQLRepository');
const DocenteMySQLRepository = require('../../infrastructure/adapters/out/persistence/mysql/DocenteMySQLRepository');
const EncargadoCriterioMySQLRepository = require('../../infrastructure/adapters/out/persistence/mysql/EncargadoCriterioMySQLRepository');

const userRepository = new UserMySQLRepository();
const estudianteRepository = new EstudianteMySQLRepository();
const tutorRepository = new TutorMySQLRepository();
const docenteRepository = new DocenteMySQLRepository();
const encargadoCriterioRepository = new EncargadoCriterioMySQLRepository();

class AuthService extends AuthServicePort {
    constructor(userRepository, estudianteRepository, tutorRepository, docenteRepository, encargadoCriterioRepository) {
        super();
        this.userRepository = userRepository;
        this.estudianteRepository = estudianteRepository;
        this.tutorRepository = tutorRepository;
        this.docenteRepository = docenteRepository;
        this.encargadoCriterioRepository = encargadoCriterioRepository;
    }

    async login(username, password, tipoUsuario) {
        try {
            // Buscar usuario por username y tipo
            const usuario = await this.userRepository.buscarPorUsernameYTipo(username, tipoUsuario);
            if (!usuario) {
                throw new Error('Credenciales inválidas');
            }

            // Verificar contraseña
            const passwordValida = await bcrypt.compare(password, usuario.password);
            if (!passwordValida) {
                throw new Error('Credenciales inválidas');
            }

            // Obtener datos adicionales según el tipo de usuario
            let datosAdicionales = {};
            switch (tipoUsuario) {
                case 'estudiante':
                    datosAdicionales = await this.estudianteRepository.buscarPorMatricula(username);
                    break;
                case 'tutor':
                    datosAdicionales = await this.tutorRepository.buscarPorId(username);
                    break;
                case 'docente':
                    datosAdicionales = await this.docenteRepository.buscarPorId(username);
                    break;
                case 'encargado_criterio':
                    datosAdicionales = await this.encargadoCriterioRepository.buscarPorId(username);
                    break;
            }
            const payload = {
                id: usuario.id,
                username: usuario.username,
                tipoUsuario: usuario.tipoUsuario,
                ...datosAdicionales
            };
            // Generar token JWT
            const token = jwt.sign(
                payload,
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );
            console.log('[AuthService] Payload del token creado:', payload);

            return {
                token,
                usuario: {
                    id: usuario.id,
                    username: usuario.username,
                    tipoUsuario: usuario.tipoUsuario,
                    ...datosAdicionales
                }
            };
        } catch (error) {
            throw new Error(`Error en login: ${error.message}`);
        }
    }

    async registrarUsuario(username, password, tipoUsuario, datosAdicionales) {
        try {
            // Verificar si el username ya existe
            const usuarioExistente = await this.userRepository.buscarPorUsername(username);
            if (usuarioExistente) {
                throw new Error('El username ya está en uso');
            }

            // Encriptar contraseña
            const passwordEncriptada = await bcrypt.hash(password, 10);

            // Crear usuario
            const usuario = User.create(username, passwordEncriptada, tipoUsuario);
            const usuarioGuardado = await this.userRepository.guardar(usuario);

            // Crear registro específico según el tipo de usuario
            switch (tipoUsuario) {
                case 'estudiante':
                    const Estudiante = require('../../domain/entities/Estudiante');
                    const estudiante = Estudiante.create(
                        datosAdicionales.matricula || username,
                        datosAdicionales.nombre,
                        datosAdicionales.apellidos,
                        datosAdicionales.carrera,
                        datosAdicionales.cuatrimestre,
                        datosAdicionales.idTutor,
                        usuarioGuardado.id
                    );
                    await this.estudianteRepository.guardar(estudiante);
                    break;

                case 'tutor':
                    const Tutor = require('../../domain/entities/Tutor');
                    const tutor = Tutor.create(
                        datosAdicionales.id || username,
                        datosAdicionales.nombre,
                        datosAdicionales.puesto,
                        datosAdicionales.carrera,
                        usuarioGuardado.id
                    );
                    await this.tutorRepository.guardar(tutor);
                    break;

                case 'docente':
                    const Docente = require('../../domain/entities/Docente');
                    const docente = Docente.create(
                        datosAdicionales.id || username,
                        datosAdicionales.nombre,
                        datosAdicionales.materia,
                        usuarioGuardado.id
                    );
                    await this.docenteRepository.guardar(docente);
                    break;

                case 'encargado_criterio':
                    const EncargadoCriterio = require('../../domain/entities/EncargadoCriterio');
                    const encargado = EncargadoCriterio.create(
                        datosAdicionales.id || username,
                        datosAdicionales.nombre,
                        usuarioGuardado.id
                    );
                    await this.encargadoCriterioRepository.guardar(encargado);
                    break;
            }

            return usuarioGuardado;
        } catch (error) {
            throw new Error(`Error al registrar usuario: ${error.message}`);
        }
    }

    async verificarToken(token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const usuario = await this.userRepository.buscarPorId(decoded.id);
            
            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            return {
                id: usuario.id,
                username: usuario.username,
                tipoUsuario: usuario.tipoUsuario
            };
        } catch (error) {
            throw new Error(`Token inválido: ${error.message}`);
        }
    }

    async obtenerPerfil(idUsuario) {
        try {
            const usuario = await this.userRepository.buscarPorId(idUsuario);
            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            // Obtener datos adicionales según el tipo de usuario
            let datosAdicionales = {};
            switch (usuario.tipoUsuario) {
                case 'estudiante':
                    datosAdicionales = await this.estudianteRepository.buscarPorMatricula(usuario.username);
                    break;
                case 'tutor':
                    datosAdicionales = await this.tutorRepository.buscarPorId(usuario.username);
                    break;
                case 'docente':
                    datosAdicionales = await this.docenteRepository.buscarPorId(usuario.username);
                    break;
                case 'encargado_criterio':
                    datosAdicionales = await this.encargadoCriterioRepository.buscarPorId(usuario.username);
                    break;
            }

            return {
                id: usuario.id,
                username: usuario.username,
                tipoUsuario: usuario.tipoUsuario,
                ...datosAdicionales
            };
        } catch (error) {
            throw new Error(`Error al obtener perfil: ${error.message}`);
        }
    }

    async actualizarPerfil(idUsuario, datosActualizacion) {
        try {
            const usuario = await this.userRepository.buscarPorId(idUsuario);
            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            // Actualizar datos específicos según el tipo de usuario
            switch (usuario.tipoUsuario) {
                case 'estudiante':
                    const estudiante = await this.estudianteRepository.buscarPorMatricula(usuario.username);
                    if (estudiante) {
                        Object.assign(estudiante, datosActualizacion);
                        await this.estudianteRepository.actualizar(estudiante);
                    }
                    break;
                case 'tutor':
                    const tutor = await this.tutorRepository.buscarPorId(usuario.username);
                    if (tutor) {
                        Object.assign(tutor, datosActualizacion);
                        await this.tutorRepository.actualizar(tutor);
                    }
                    break;
                // Agregar casos para docente y encargado_criterio si es necesario
            }

            return await this.obtenerPerfil(idUsuario);
        } catch (error) {
            throw new Error(`Error al actualizar perfil: ${error.message}`);
        }
    }

    async cambiarPassword(idUsuario, passwordActual, passwordNueva) {
        try {
            const usuario = await this.userRepository.buscarPorId(idUsuario);
            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            // Verificar contraseña actual
            const passwordValida = await bcrypt.compare(passwordActual, usuario.password);
            if (!passwordValida) {
                throw new Error('Contraseña actual incorrecta');
            }

            // Encriptar nueva contraseña
            const passwordEncriptada = await bcrypt.hash(passwordNueva, 10);
            usuario.password = passwordEncriptada;

            await this.userRepository.actualizar(usuario);
            return true;
        } catch (error) {
            throw new Error(`Error al cambiar contraseña: ${error.message}`);
        }
    }
}

module.exports = AuthService;
