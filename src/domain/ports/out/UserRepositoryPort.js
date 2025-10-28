/**
 * Puerto de salida para el repositorio de usuarios
 * Define las operaciones de persistencia para los usuarios
 */
class UserRepositoryPort {
    /**
     * Guarda un nuevo usuario
     * @param {Object} usuario - Usuario a guardar
     * @returns {Promise<Object>} Usuario guardado con ID asignado
     */
    async guardar(usuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un usuario por ID
     * @param {string} id - ID del usuario
     * @returns {Promise<Object|null>} Usuario encontrado o null
     */
    async buscarPorId(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un usuario por username
     * @param {string} username - Username del usuario
     * @returns {Promise<Object|null>} Usuario encontrado o null
     */
    async buscarPorUsername(username) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un usuario por username y tipo
     * @param {string} username - Username del usuario
     * @param {string} tipo_usuario - Tipo de usuario
     * @returns {Promise<Object|null>} Usuario encontrado o null
     */
    async buscarPorUsernameYTipo(username, tipo_usuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza un usuario existente
     * @param {Object} usuario - Usuario a actualizar
     * @returns {Promise<Object>} Usuario actualizado
     */
    async actualizar(usuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina un usuario
     * @param {string} id - ID del usuario
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminar(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todos los usuarios por tipo
     * @param {string} tipo_usuario - Tipo de usuario
     * @returns {Promise<Array>} Lista de usuarios del tipo especificado
     */
    async buscarPorTipo(tipo_usuario) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Verifica si existe un username
     * @param {string} username - Username a verificar
     * @returns {Promise<boolean>} True si existe, false si no
     */
    async existeUsername(username) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = UserRepositoryPort;

