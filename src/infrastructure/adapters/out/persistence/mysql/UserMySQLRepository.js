const UserRepositoryPort = require('../../../../../domain/ports/out/UserRepositoryPort');
const User = require('../../../../../domain/entities/User');
const UserModel = require('./models/User');

class UserMySQLRepository extends UserRepositoryPort {
    async guardar(usuario) {
        try {
            const usuarioData = {
                id: usuario.id || this.generateId(),
                username: usuario.username,
                password: usuario.password,
                tipoUsuario: usuario.tipoUsuario
            };

            const usuarioGuardado = await UserModel.create(usuarioData);
            
            return new User(
                usuarioGuardado.id,
                usuarioGuardado.username,
                usuarioGuardado.password,
                usuarioGuardado.tipoUsuario
            );
        } catch (error) {
            throw new Error(`Error al guardar usuario: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const usuarioEncontrado = await UserModel.findByPk(id);
            
            if (!usuarioEncontrado) {
                return null;
            }

            return new User(
                usuarioEncontrado.id,
                usuarioEncontrado.username,
                usuarioEncontrado.password,
                usuarioEncontrado.tipoUsuario
            );
        } catch (error) {
            throw new Error(`Error al buscar usuario por ID: ${error.message}`);
        }
    }

    async buscarPorUsername(username) {
        try {
            const usuarioEncontrado = await UserModel.findOne({
                where: { username }
            });
            
            if (!usuarioEncontrado) {
                return null;
            }

            return new User(
                usuarioEncontrado.id,
                usuarioEncontrado.username,
                usuarioEncontrado.password,
                usuarioEncontrado.tipoUsuario
            );
        } catch (error) {
            throw new Error(`Error al buscar usuario por username: ${error.message}`);
        }
    }

    async buscarPorUsernameYTipo(username, tipoUsuario) {
        try {
            const usuarioEncontrado = await UserModel.findOne({
                where: { 
                    username,
                    tipoUsuario
                }
            });
            
            if (!usuarioEncontrado) {
                return null;
            }

            return new User(
                usuarioEncontrado.id,
                usuarioEncontrado.username,
                usuarioEncontrado.password,
                usuarioEncontrado.tipoUsuario
            );
        } catch (error) {
            throw new Error(`Error al buscar usuario por username y tipo: ${error.message}`);
        }
    }

    async actualizar(usuario) {
        try {
            const [filasActualizadas] = await UserModel.update({
                username: usuario.username,
                password: usuario.password,
                tipoUsuario: usuario.tipoUsuario
            }, {
                where: { id: usuario.id }
            });

            if (filasActualizadas === 0) {
                throw new Error('Usuario no encontrado para actualizar');
            }

            return usuario;
        } catch (error) {
            throw new Error(`Error al actualizar usuario: ${error.message}`);
        }
    }

    async eliminar(id) {
        try {
            const filasEliminadas = await UserModel.destroy({
                where: { id }
            });

            return filasEliminadas > 0;
        } catch (error) {
            throw new Error(`Error al eliminar usuario: ${error.message}`);
        }
    }

    async buscarPorTipo(tipoUsuario) {
        try {
            const usuarios = await UserModel.findAll({
                where: { tipoUsuario }
            });

            return usuarios.map(usuario => new User(
                usuario.id,
                usuario.username,
                usuario.password,
                usuario.tipoUsuario
            ));
        } catch (error) {
            throw new Error(`Error al buscar usuarios por tipo: ${error.message}`);
        }
    }

    async existeUsername(username) {
        try {
            const usuario = await UserModel.findOne({
                where: { username }
            });

            return usuario !== null;
        } catch (error) {
            throw new Error(`Error al verificar existencia de username: ${error.message}`);
        }
    }

    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

module.exports = UserMySQLRepository;

