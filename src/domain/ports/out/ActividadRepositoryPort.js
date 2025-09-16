/**
 * Puerto de salida para el repositorio de actividades tutoriales
 * Define las operaciones de persistencia para las actividades
 */
class ActividadRepositoryPort {
    /**
     * Guarda una nueva actividad
     * @param {Object} actividad - Actividad a guardar
     * @returns {Promise<Object>} Actividad guardada con ID asignado
     */
    async guardar(actividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca una actividad por ID
     * @param {number} id - ID de la actividad
     * @returns {Promise<Object|null>} Actividad encontrada o null
     */
    async buscarPorId(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todas las actividades de un tutor
     * @param {string} idTutor - ID del tutor
     * @param {string} tema - Filtro por tema (opcional)
     * @returns {Promise<Array>} Lista de actividades del tutor
     */
    async buscarPorTutor(idTutor, tema = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca actividades por tipo de tutoría
     * @param {string} idTutor - ID del tutor
     * @param {string} tipoTutoria - Tipo de tutoría (individual/grupal)
     * @returns {Promise<Array>} Lista de actividades del tipo especificado
     */
    async buscarPorTipoTutoria(idTutor, tipoTutoria) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca actividades por periodo escolar
     * @param {string} periodoEscolar - Periodo escolar
     * @param {string} idTutor - ID del tutor (opcional)
     * @returns {Promise<Array>} Lista de actividades del periodo
     */
    async buscarPorPeriodo(periodoEscolar, idTutor = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza una actividad existente
     * @param {Object} actividad - Actividad a actualizar
     * @returns {Promise<Object>} Actividad actualizada
     */
    async actualizar(actividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina una actividad
     * @param {number} id - ID de la actividad
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminar(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca actividades por fecha
     * @param {Date} fechaInicio - Fecha de inicio del rango
     * @param {Date} fechaFin - Fecha de fin del rango
     * @param {string} idTutor - ID del tutor (opcional)
     * @returns {Promise<Array>} Lista de actividades en el rango de fechas
     */
    async buscarPorRangoFechas(fechaInicio, fechaFin, idTutor = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Cuenta actividades por tutor y periodo
     * @param {string} idTutor - ID del tutor
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<number>} Cantidad de actividades
     */
    async contarPorTutorYPeriodo(idTutor, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = ActividadRepositoryPort;

