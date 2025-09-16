/**
 * Puerto de salida para el repositorio de temas y actividades
 * Define las operaciones de persistencia para la gestión de la agenda
 */
class TemaActividadRepositoryPort {
    /**
     * Guarda un nuevo tema-actividad
     * @param {Object} temaActividad - Tema-actividad a guardar
     * @returns {Promise<Object>} Tema-actividad guardado con ID asignado
     */
    async guardar(temaActividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un tema-actividad por ID
     * @param {number} id - ID del tema-actividad
     * @returns {Promise<Object|null>} Tema-actividad encontrado o null
     */
    async buscarPorId(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todos los temas y actividades por periodo escolar
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Array>} Lista de temas y actividades
     */
    async buscarPorPeriodo(periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca actividades de un tema específico
     * @param {string} nombreTema - Nombre del tema
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Array>} Lista de actividades del tema
     */
    async buscarActividadesPorTema(nombreTema, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca temas y actividades por tipo
     * @param {string} tipoActividad - Tipo de actividad (grupal/individual)
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Array>} Lista de temas y actividades del tipo
     */
    async buscarPorTipo(tipoActividad, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza un tema-actividad existente
     * @param {Object} temaActividad - Tema-actividad a actualizar
     * @returns {Promise<Object>} Tema-actividad actualizado
     */
    async actualizar(temaActividad) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina un tema-actividad
     * @param {number} id - ID del tema-actividad
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminar(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todos los temas únicos
     * @param {string} periodoEscolar - Periodo escolar (opcional)
     * @returns {Promise<Array>} Lista de nombres de temas únicos
     */
    async buscarTemasUnicos(periodoEscolar = null) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Verifica si existe un tema-actividad
     * @param {string} nombreTema - Nombre del tema
     * @param {string} nombreActividad - Nombre de la actividad
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<boolean>} True si existe, false si no
     */
    async existe(nombreTema, nombreActividad, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = TemaActividadRepositoryPort;

