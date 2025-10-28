class DocenteService {
    constructor(docenteRepository) {
        this.docenteRepository = docenteRepository;
    }

    async buscarDocentesPorMateria(idMateria) {
        try {
            if (!idMateria) {
                throw new Error("El ID de la materia es requerido");
            }
            const docentes = await this.docenteRepository.buscarDocentesPorMateria(idMateria);
            return docentes;
        } catch (error) {
            throw new Error(`Error en DocenteService al buscar docentes por materia: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            if (!id) {
                throw new Error("El ID del docente es requerido");
            }
            const docente = await this.docenteRepository.buscarPorId(id);
            return docente;
        } catch (error) {
            throw new Error(`Error en DocenteService al buscar docente por ID: ${error.message}`);
        }
    }

    async buscarTodos() {
        try {
            const docentes = await this.docenteRepository.buscarTodos();
            return docentes;
        } catch (error) {
            throw new Error(`Error en DocenteService al buscar todos los docentes: ${error.message}`);
        }
    }

    async guardar(docente) {
        try {
            if (!docente) {
                throw new Error("Los datos del docente son requeridos");
            }
            const docenteGuardado = await this.docenteRepository.guardar(docente);
            return docenteGuardado;
        } catch (error) {
            throw new Error(`Error en DocenteService al guardar docente: ${error.message}`);
        }
    }
}

module.exports = DocenteService;
