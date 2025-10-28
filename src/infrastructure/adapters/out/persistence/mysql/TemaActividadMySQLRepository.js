// En: TemaActividadMySQLRepository.js

const TemaActividadRepositoryPort = require('../../../../../domain/ports/out/TemaActividadRepositoryPort');
const TemaActividad = require('../../../../../domain/entities/TemaActividad');

// --- ¡CAMBIO IMPORTANTE! ---
// Importamos el MODELO de Sequelize, no la conexión directa.
const TemaActividadModel = require('./models/TemaActividad'); // <-- Asegúrate de que esta ruta sea correcta

class TemaActividadMySQLRepository extends TemaActividadRepositoryPort {
    
    // --- REFACTORIZADO ---
    async guardar(temaActividad) {
        try {
            const nuevaActividad = await TemaActividadModel.create({
                nombreTema: temaActividad.nombreTema,
                nombreActividad: temaActividad.nombreActividad,
                tipoActividad: temaActividad.tipoActividad,
                periodoEscolar: temaActividad.periodoEscolar,
                descripcion: temaActividad.descripcion
            });
            return this.mapToEntity(nuevaActividad.get({ plain: true }));
        } catch (error) {
            throw new Error(`Error al guardar tema y actividad: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async buscarPorId(id) {
        try {
            const actividad = await TemaActividadModel.findByPk(id);
            return actividad ? this.mapToEntity(actividad.get({ plain: true })) : null;
        } catch (error) {
            throw new Error(`Error al buscar tema y actividad por ID: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async buscarTodos() {
        try {
            const actividades = await TemaActividadModel.findAll({
                order: [['nombreTema', 'ASC'], ['nombreActividad', 'ASC']]
            });
            return actividades.map(row => this.mapToEntity(row.get({ plain: true })));
        } catch (error) {
            throw new Error(`Error al buscar todos los temas y actividades: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async buscarPorPeriodo(periodoEscolar) {
        try {
            const actividades = await TemaActividadModel.findAll({
                where: { periodoEscolar: periodoEscolar },
                order: [['nombreTema', 'ASC'], ['nombreActividad', 'ASC']]
            });
            return actividades.map(row => this.mapToEntity(row.get({ plain: true })));
        } catch (error) {
            throw new Error(`Error al buscar temas por periodo: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async buscarPorTemaActividadPeriodo(nombreTema, nombreActividad, periodoEscolar) {
        try {
            const actividad = await TemaActividadModel.findOne({
                where: {
                    nombreTema: nombreTema,
                    nombreActividad: nombreActividad,
                    periodoEscolar: periodoEscolar
                }
            });
            return actividad ? this.mapToEntity(actividad.get({ plain: true })) : null;
        } catch (error) {
            throw new Error(`Error al buscar tema-actividad-periodo: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async actualizar(temaActividad) {
        try {
            const [filasAfectadas] = await TemaActividadModel.update({
                nombreTema: temaActividad.nombreTema,
                nombreActividad: temaActividad.nombreActividad,
                tipoActividad: temaActividad.tipoActividad,
                periodoEscolar: temaActividad.periodoEscolar,
                descripcion: temaActividad.descripcion
            }, {
                where: { id: temaActividad.id }
            });

            if (filasAfectadas === 0) {
                throw new Error('Tema y actividad no encontrados para actualizar');
            }
            return await this.buscarPorId(temaActividad.id);
        } catch (error) {
            throw new Error(`Error al actualizar tema y actividad: ${error.message}`);
        }
    }

    // --- REFACTORIZADO ---
    async eliminar(id) {
        try {
            const filasEliminadas = await TemaActividadModel.destroy({
                where: { id: id }
            });
            return filasEliminadas > 0;
        } catch (error) {
            throw new Error(`Error al eliminar tema y actividad: ${error.message}`);
        }
    }

    mapToEntity(row) {
        // El mapeo ahora debe manejar los nombres de campo de Sequelize (camelCase)
        return new TemaActividad(
            row.id,
            row.nombreTema,
            row.nombreActividad,
            row.tipoActividad,
            row.periodoEscolar,
            row.descripcion
        );
    }
}

module.exports = TemaActividadMySQLRepository;
