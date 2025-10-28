/**
 * Puerto de entrada para el servicio de actividades tutoriales
 * Define las operaciones que la aplicación expone para la gestión de actividades
 */
class ActividadServicePort {
    /**
     * Registra una nueva actividad tutorial
     * @param {string} tema - Tema de la actividad
     * @param {string} actividad - Actividad específica
     * @param {Date} fecha - Fecha de la actividad
     * @param {string} objetivo - Objetivo de la actividad
     * @param {string} desarrollo - Desarrollo de la actividad
     * @param {string} observaciones - Observaciones
     * @param {string} idTutor - ID del tutor
     * @param {string} tipoTutoria - Tipo de tutoría (individual/grupal)
     * @param {string} asuntoIndividual - Asunto para tutoría individual
     * @param {string} grupoGrupal - Grupo para tutoría grupal
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Object>} Actividad creada
     */
    async registrarActividad(tema, actividad, fecha, objetivo, desarrollo, observaciones, idTutor, tipoTutoria, asuntoIndividual, grupoGrupal, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todas las actividades de un tutor
     * @param {string} idTutor - ID del tutor
     * @param {string} tema - Filtro por tema (opcional)
     * @returns {Promise<Array>} Lista de actividades del tutor
     */
    async obtenerActividadesPorTutor(idTutor, tema = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene una actividad por ID
     * @param {number} idActividad - ID de la actividad
     * @returns {Promise<Object>} Actividad encontrada
     */
    async obtenerActividadPorId(idActividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza una actividad existente
     * @param {number} idActividad - ID de la actividad
     * @param {Object} datosActualizacion - Datos a actualizar
     * @returns {Promise<Object>} Actividad actualizada
     */
    async actualizarActividad(idActividad, datosActualizacion) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina una actividad
     * @param {number} idActividad - ID de la actividad
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminarActividad(idActividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene el historial de tutorías (individuales y grupales)
     * @param {string} idTutor - ID del tutor
     * @param {string} tipoTutoria - Tipo de tutoría (opcional)
     * @returns {Promise<Array>} Historial de tutorías
     */
    async obtenerHistorialTutorias(idTutor, tipoTutoria = null) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = ActividadServicePort;

