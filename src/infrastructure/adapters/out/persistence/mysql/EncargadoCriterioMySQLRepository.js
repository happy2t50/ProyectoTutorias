const EncargadoCriterioRepositoryPort = require('../../../../../domain/ports/out/EncargadoCriterioRepositoryPort');
const EncargadoCriterio = require('../../../../../domain/entities/EncargadoCriterio');
const EncargadoCriterioModel = require('./models/EncargadoCriterio');

class EncargadoCriterioMySQLRepository extends EncargadoCriterioRepositoryPort {
    async guardar(encargado) {
        try {
            const encargadoData = {
                id: encargado.id || this.generateId(),
                nombre: encargado.nombre,
                idUsuario: encargado.idUsuario
            };
            const encargadoGuardado = await EncargadoCriterioModel.create(encargadoData);
            return new EncargadoCriterio(
                encargadoGuardado.id,
                encargadoGuardado.nombre,
                encargadoGuardado.idUsuario
            );
        } catch (error) {
            throw new Error(`Error al guardar encargado de criterio: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const encargadoEncontrado = await EncargadoCriterioModel.findByPk(id);
            if (!encargadoEncontrado) {
                return null;
            }
            return new EncargadoCriterio(
                encargadoEncontrado.id,
                encargadoEncontrado.nombre,
                encargadoEncontrado.idUsuario
            );
        } catch (error) {
            throw new Error(`Error al buscar encargado de criterio por ID: ${error.message}`);
        }
    }

    // Puedes agregar más métodos según lo necesites
}

module.exports = EncargadoCriterioMySQLRepository;
