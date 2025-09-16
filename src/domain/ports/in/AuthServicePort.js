
class AuthServicePort {
    /**
     * Autentica un usuario
     * @param {string} username - Nombre de usuario
     * @param {string} password - Contraseña
     * @param {string} tipo_usuario - Tipo de usuario
     * @returns {Promise<Object>} Token de autenticación y datos del usuario
     */
    async login(username, password, tipo_usuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Registra un nuevo usuario
     * @param {string} username - Nombre de usuario
     * @param {string} password - Contraseña
     * @param {string} tipo_usuario - Tipo de usuario
     * @param {Object} datosAdicionales - Datos adicionales según el tipo de usuario
     * @returns {Promise<Object>} Usuario creado
     */
    async registrarUsuario(username, password, tipo_usuario, datosAdicionales) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Verifica un token JWT
     * @param {string} token - Token JWT
     * @returns {Promise<Object>} Datos del usuario decodificados
     */
    async verificarToken(token) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene el perfil de un usuario
     * @param {string} idUsuario - ID del usuario
     * @returns {Promise<Object>} Perfil del usuario
     */
    async obtenerPerfil(idUsuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza el perfil de un usuario
     * @param {string} idUsuario - ID del usuario
     * @param {Object} datosActualizacion - Datos a actualizar
     * @returns {Promise<Object>} Perfil actualizado
     */
    async actualizarPerfil(idUsuario, datosActualizacion) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Cambia la contraseña de un usuario
     * @param {string} idUsuario - ID del usuario
     * @param {string} passwordActual - Contraseña actual
     * @param {string} passwordNueva - Nueva contraseña
     * @returns {Promise<boolean>} Resultado del cambio
     */
    async cambiarPassword(idUsuario, passwordActual, passwordNueva) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = AuthServicePort;

