/**
 * Puerto de salida para el repositorio de estudiantes
 * Define las operaciones de persistencia para los estudiantes
 */
class EstudianteRepositoryPort {
    /**
     * Guarda un nuevo estudiante
     * @param {Object} estudiante - Estudiante a guardar
     * @returns {Promise<Object>} Estudiante guardado
     */
    async guardar(estudiante) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca un estudiante por matrícula
     * @param {string} matricula - Matrícula del estudiante
     * @returns {Promise<Object|null>} Estudiante encontrado o null
     */
    async buscarPorMatricula(matricula) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca estudiantes asignados a un tutor
     * @param {string} idTutor - ID del tutor
     * @returns {Promise<Array>} Lista de estudiantes asignados
     */
    async buscarPorTutor(idTutor) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Actualiza un estudiante existente
     * @param {Object} estudiante - Estudiante a actualizar
     * @returns {Promise<Object>} Estudiante actualizado
     */
    async actualizar(estudiante) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Elimina un estudiante
     * @param {string} matricula - Matrícula del estudiante
     * @returns {Promise<boolean>} Resultado de la eliminación
     */
    async eliminar(matricula) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca todos los estudiantes
     * @returns {Promise<Array>} Lista de todos los estudiantes
     */
    async buscarTodos() {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca estudiantes por carrera
     * @param {string} carrera - Carrera de los estudiantes
     * @returns {Promise<Array>} Lista de estudiantes de la carrera
     */
    async buscarPorCarrera(carrera) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Busca estudiantes por cuatrimestre
     * @param {string} cuatrimestre - Cuatrimestre de los estudiantes
     * @returns {Promise<Array>} Lista de estudiantes del cuatrimestre
     */
    async buscarPorCuatrimestre(cuatrimestre) {
        throw new Error('Método debe ser implementado');
    }

    /**
     * Cuenta estudiantes asignados a un tutor
     * @param {string} idTutor - ID del tutor
     * @returns {Promise<number>} Cantidad de estudiantes asignados
     */
    async contarPorTutor(idTutor) {
        throw new Error('Método debe ser implementado');
    }
}

module.exports = EstudianteRepositoryPort;

