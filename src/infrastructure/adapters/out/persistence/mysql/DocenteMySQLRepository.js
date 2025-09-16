const DocenteRepositoryPort = require('../../../../../domain/ports/out/DocenteRepositoryPort');
const Docente = require('../../../../../domain/entities/Docente');
const DocenteModel = require('./models/Docente');

class DocenteMySQLRepository extends DocenteRepositoryPort {
    async guardar(docente) {
        try {
            const docenteData = {
                id: docente.id || this.generateId(),
                nombre: docente.nombre,
                materia: docente.materia,
                idUsuario: docente.idUsuario
            };
            const docenteGuardado = await DocenteModel.create(docenteData);
            return new Docente(
                docenteGuardado.id,
                docenteGuardado.nombre,
                docenteGuardado.materia,
                docenteGuardado.idUsuario
            );
        } catch (error) {
            throw new Error(`Error al guardar docente: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const docenteEncontrado = await DocenteModel.findByPk(id);
            if (!docenteEncontrado) {
                return null;
            }
            return new Docente(
                docenteEncontrado.id,
                docenteEncontrado.nombre,
                docenteEncontrado.materia,
                docenteEncontrado.idUsuario
            );
        } catch (error) {
            throw new Error(`Error al buscar docente por ID: ${error.message}`);
        }
    }

    // Puedes agregar más métodos según lo necesites
}

module.exports = DocenteMySQLRepository;
