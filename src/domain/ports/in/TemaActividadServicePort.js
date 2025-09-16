/**
 * Puerto de entrada para el servicio de gestión de temas y actividades
 * Define las operaciones que la aplicación expone para la gestión de la agenda de temas
 */
class TemaActividadServicePort {
    /**
     * Crea un nuevo tema con sus actividades
     * @param {string} nombreTema - Nombre del tema
     * @param {string} nombreActividad - Nombre de la actividad
     * @param {string} tipoActividad - Tipo de actividad (grupal/individual)
     * @param {string} periodoEscolar - Periodo escolar
     * @param {string} descripcion - Descripción del tema/actividad
     * @returns {Promise<Object>} Tema-actividad creado
     */
    async crearTemaActividad(nombreTema, nombreActividad, tipoActividad, periodoEscolar, descripcion) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todos los temas y actividades por periodo escolar
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Array>} Lista de temas y actividades
     */
    async obtenerTemasPorPeriodo(periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todas las actividades de un tema específico
     * @param {string} nombreTema - Nombre del tema
     * @param {string} periodoEscolar - Periodo escolar
     * @returns {Promise<Array>} Lista de actividades del tema
     */
    async obtenerActividadesPorTema(nombreTema, periodoEscolar) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza un tema-actividad existente
     * @param {number} id - ID del tema-actividad
     * @param {Object} datosActualizacion - Datos a actualizar
     * @returns {Promise<Object>} Tema-actividad actualizado
     */
    async actualizarTemaActividad(id, datosActualizacion) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina un tema-actividad
     * @param {number} id - ID del tema-actividad
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminarTemaActividad(id) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Obtiene todos los periodos escolares disponibles
     * @returns {Promise<Array>} Lista de periodos escolares
     */
    async obtenerPeriodosEscolares() {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Crea un nuevo periodo escolar
     * @param {string} nombrePeriodo - Nombre del periodo escolar
     * @param {Date} fechaInicio - Fecha de inicio
     * @param {Date} fechaFin - Fecha de fin
     * @returns {Promise<Object>} Periodo escolar creado
     */
    async crearPeriodoEscolar(nombrePeriodo, fechaInicio, fechaFin) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = TemaActividadServicePort;

