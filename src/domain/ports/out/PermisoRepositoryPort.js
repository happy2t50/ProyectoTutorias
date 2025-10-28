/**
 * Puerto de salida para el repositorio de permisos
 * Define las operaciones de persistencia para los permisos
 */
class PermisoRepositoryPort {
    /**
     * Guarda un nuevo permiso
     * @param {Object} permiso - Permiso a guardar
     * @returns {Promise<Object>} Permiso guardado con ID asignado
     */
    async guardar(permiso) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un permiso por ID
     * @param {number} id - ID del permiso
     * @returns {Promise<Object|null>} Permiso encontrado o null
     */
    async buscarPorId(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todos los permisos de un estudiante
     * @param {string} matriculaEstudiante - Matrícula del estudiante
     * @returns {Promise<Array>} Lista de permisos del estudiante
     */
    async buscarPorEstudiante(matriculaEstudiante) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca permisos pendientes por tutor
     * @param {string} idTutor - ID del tutor
     * @returns {Promise<Array>} Lista de permisos pendientes
     */
    async buscarPendientesPorTutor(idTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca historial de permisos por tutor
     * @param {string} idTutor - ID del tutor
     * @param {string} estado - Estado de los permisos (opcional)
     * @returns {Promise<Array>} Lista de permisos gestionados
     */
    async buscarHistorialPorTutor(idTutor, estado = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza un permiso existente
     * @param {Object} permiso - Permiso a actualizar
     * @returns {Promise<Object>} Permiso actualizado
     */
    async actualizar(permiso) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina un permiso
     * @param {number} id - ID del permiso
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminar(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca permisos por docente (para visualización)
     * @param {string} idDocente - ID del docente
     * @returns {Promise<Array>} Lista de permisos relacionados
     */
    async buscarPorDocente(idDocente) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Cuenta permisos por estado para un estudiante
     * @param {string} matriculaEstudiante - Matrícula del estudiante
     * @param {string} estado - Estado de los permisos
     * @returns {Promise<number>} Cantidad de permisos
     */
    async contarPorEstudianteYEstado(matriculaEstudiante, estado) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = PermisoRepositoryPort;

