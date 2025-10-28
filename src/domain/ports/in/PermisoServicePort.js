/**
 * Puerto de entrada para el servicio de permisos
 * Define las operaciones que la aplicación expone para la gestión de permisos
 */
class PermisoServicePort {
    /**
     * Solicita un nuevo permiso
     * @param {string} matriculaEstudiante - Matrícula del estudiante
     * @param {string} nombreEstudiante - Nombre completo del estudiante
     * @param {Date} fechaPermiso - Fecha para la cual se solicita el permiso
     * @param {string} motivo - Motivo del permiso
     * @param {string} descripcion - Descripción detallada del permiso
     * @param {string} idTutorResponsable - ID del tutor responsable
     * @returns {Promise<Object>} Permiso creado
     */
    async solicitarPermiso(matriculaEstudiante, nombreEstudiante, fechaPermiso, motivo, descripcion, idTutorResponsable) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todos los permisos de un estudiante
     * @param {string} matriculaEstudiante - Matrícula del estudiante
     * @returns {Promise<Array>} Lista de permisos del estudiante
     */
    async obtenerPermisosPorEstudiante(matriculaEstudiante) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todos los permisos pendientes para un tutor
     * @param {string} idTutor - ID del tutor
     * @returns {Promise<Array>} Lista de permisos pendientes
     */
    async obtenerPermisosPendientesPorTutor(idTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene el historial de permisos gestionados por un tutor
     * @param {string} idTutor - ID del tutor
     * @param {string} estado - Estado de los permisos (opcional)
     * @returns {Promise<Array>} Lista de permisos gestionados
     */
    async obtenerHistorialPermisosPorTutor(idTutor, estado = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Aprueba un permiso
     * @param {number} idPermiso - ID del permiso
     * @param {string} comentarioTutor - Comentario del tutor
     * @returns {Promise<Object>} Permiso actualizado
     */
    async aprobarPermiso(idPermiso, comentarioTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Rechaza un permiso
     * @param {number} idPermiso - ID del permiso
     * @param {string} comentarioTutor - Comentario del tutor
     * @returns {Promise<Object>} Permiso actualizado
     */
    async rechazarPermiso(idPermiso, comentarioTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Solicita modificación de un permiso
     * @param {number} idPermiso - ID del permiso
     * @param {string} comentarioTutor - Comentario del tutor
     * @returns {Promise<Object>} Permiso actualizado
     */
    async solicitarModificacionPermiso(idPermiso, comentarioTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene permisos por docente (para visualización)
     * @param {string} idDocente - ID del docente
     * @returns {Promise<Array>} Lista de permisos relacionados con el docente
     */
    async obtenerPermisosPorDocente(idDocente) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = PermisoServicePort;

