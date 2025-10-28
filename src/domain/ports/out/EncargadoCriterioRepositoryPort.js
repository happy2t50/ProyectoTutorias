class EncargadoCriterioRepositoryPort {
    async guardar(encargado) {
        throw new Error('Método guardar() no implementado');
    }

    async buscarPorId(id) {
        throw new Error('Método buscarPorId() no implementado');
    }

    // Puedes agregar más métodos abstractos si lo necesitas
}

module.exports = EncargadoCriterioRepositoryPort;
