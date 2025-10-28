const DocenteRepositoryPort = require('../../../../../domain/ports/out/DocenteRepositoryPort');
const Docente = require('../../../../../domain/entities/Docente');
const { QueryTypes } = require('sequelize');
// Import models from the models index so associations are properly registered on the same instances
const { DocenteModel, MateriaModel, DocenteMateriaModel, sequelize } = require('./models');

class DocenteMySQLRepository extends DocenteRepositoryPort {
    async guardar(docente) {
        try {
            const docenteData = {
                id: docente.id || this.generateId(),
                nombre: docente.nombre,
                idUsuario: docente.idUsuario
            };
            const docenteGuardado = await DocenteModel.create(docenteData);
            return new Docente(
                docenteGuardado.id,
                docenteGuardado.nombre,
                null,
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
                null,
                docenteEncontrado.idUsuario || docenteEncontrado.id_usuario
            );
        } catch (error) {
            throw new Error(`Error al buscar docente por ID: ${error.message}`);
        }
    }

    // Buscar docentes por materia
    async buscarDocentesPorMateria(idMateria) {
        try {
            // Primero intentar un JOIN directo con la tabla intermedia (coincide con el esquema actual)
            if (sequelize) {
                try {
                    const query = `
                        SELECT d.id, d.nombre, d.id_usuario as idUsuario
                        FROM docentes d
                        JOIN docente_materia dm ON dm.docente_id = d.id
                        WHERE dm.materia_id = ?
                    `;
                    const rows = await sequelize.query(query, { replacements: [idMateria], type: QueryTypes.SELECT });
                    console.debug('[DocenteMySQLRepository] raw join rows count:', rows ? rows.length : 0);
                    console.debug('[DocenteMySQLRepository] raw join sample:', rows && rows.length ? rows.slice(0,5) : rows);
                    if (rows && rows.length > 0) {
                        return rows.map(r => new Docente(r.id, r.nombre, null, r.idUsuario));
                    }
                } catch (rawErr) {
                    console.warn('[DocenteMySQLRepository] raw join failed:', rawErr.message);
                }
            }

            // Si el JOIN no devolvió nada, intentar usar la asociación many-to-many como fallback
            const docentesEncontrados = await DocenteModel.findAll({
                include: [{
                    model: MateriaModel,
                    as: 'materias',
                    through: { attributes: [] }, // No necesitamos atributos de la tabla intermedia
                    where: { id: idMateria }
                }]
            });
            console.debug('[DocenteMySQLRepository] association include count:', Array.isArray(docentesEncontrados) ? docentesEncontrados.length : 0);
            try {
                console.debug('[DocenteMySQLRepository] association include raw:', docentesEncontrados.map(d => (d && typeof d.toJSON === 'function') ? d.toJSON() : d));
            } catch (e) {
                console.debug('[DocenteMySQLRepository] association include raw (toJSON failed):', docentesEncontrados);
            }

            return (docentesEncontrados || []).map(d => new Docente(
                d.id,
                d.nombre,
                null,
                d.idUsuario || d.id_usuario
            ));
        } catch (error) {
            throw new Error(`Error al buscar docentes por materia: ${error.message}`);
        }
    }

    // Buscar todos los docentes
    async buscarTodos() {
        try {
            const docentesEncontrados = await DocenteModel.findAll();
            return docentesEncontrados.map(d => new Docente(
                d.id,
                d.nombre,
                null,
                d.idUsuario || d.id_usuario
            ));
        } catch (error) {
            throw new Error(`Error al buscar todos los docentes: ${error.message}`);
        }
    }
}

module.exports = DocenteMySQLRepository;
