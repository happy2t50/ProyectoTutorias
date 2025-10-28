const ActividadRepositoryPort = require('../../../../../domain/ports/out/ActividadRepositoryPort');
const Actividad = require('../../../../../domain/entities/Actividad');
const { sequelize } = require('../../../../config/database');

class ActividadMySQLRepository extends ActividadRepositoryPort {
    async guardar(actividad) {
        try {
            const query = `
                INSERT INTO actividades_tutoriales 
                (tema, actividad, fecha, objetivo, desarrollo, observaciones, id_tutor, 
                 tipo_tutoria, asunto_individual, grupo_grupal, periodo_escolar, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [
                    actividad.tema,
                    actividad.actividad,
                    actividad.fecha,
                    actividad.objetivo,
                    actividad.desarrollo,
                    actividad.observaciones,
                    actividad.idTutor,
                    actividad.tipoTutoria,
                    actividad.asuntoIndividual,
                    actividad.grupoGrupal,
                    actividad.periodoEscolar
                ]
            });

            return await this.buscarPorId(result);
        } catch (error) {
            throw new Error(`Error al guardar actividad: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales WHERE id = ?
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [id]
            });

            if (results.length === 0) {
                return null;
            }

            return this.mapToEntity(results[0]);
        } catch (error) {
            throw new Error(`Error al buscar actividad por ID: ${error.message}`);
        }
    }

    async buscarPorTutor(idTutor) {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales 
                WHERE id_tutor = ?
                ORDER BY fecha DESC
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [idTutor]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar actividades por tutor: ${error.message}`);
        }
    }

    async buscarPorPeriodo(periodoEscolar) {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales 
                WHERE periodo_escolar = ?
                ORDER BY fecha DESC
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [periodoEscolar]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar actividades por periodo: ${error.message}`);
        }
    }

    async buscarPorTipo(tipoTutoria) {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales 
                WHERE tipo_tutoria = ?
                ORDER BY fecha DESC
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [tipoTutoria]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar actividades por tipo: ${error.message}`);
        }
    }

    async buscarPorFecha(fechaInicio, fechaFin) {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales 
                WHERE fecha BETWEEN ? AND ?
                ORDER BY fecha DESC
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [fechaInicio, fechaFin]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar actividades por fecha: ${error.message}`);
        }
    }

    async actualizar(actividad) {
        try {
            const query = `
                UPDATE actividades_tutoriales 
                SET tema = ?, actividad = ?, fecha = ?, objetivo = ?, desarrollo = ?, 
                    observaciones = ?, tipo_tutoria = ?, asunto_individual = ?, 
                    grupo_grupal = ?, periodo_escolar = ?, updated_at = NOW()
                WHERE id = ?
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [
                    actividad.tema,
                    actividad.actividad,
                    actividad.fecha,
                    actividad.objetivo,
                    actividad.desarrollo,
                    actividad.observaciones,
                    actividad.tipoTutoria,
                    actividad.asuntoIndividual,
                    actividad.grupoGrupal,
                    actividad.periodoEscolar,
                    actividad.id
                ]
            });

            if (result.affectedRows === 0) {
                throw new Error('Actividad no encontrada para actualizar');
            }

            return await this.buscarPorId(actividad.id);
        } catch (error) {
            throw new Error(`Error al actualizar actividad: ${error.message}`);
        }
    }

    async eliminar(id) {
        try {
            const query = `
                DELETE FROM actividades_tutoriales WHERE id = ?
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [id]
            });

            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error al eliminar actividad: ${error.message}`);
        }
    }

    async contarTodos() {
        try {
            const query = `
                SELECT COUNT(*) as total FROM actividades_tutoriales
            `;
            
            const [results] = await sequelize.query(query);
            return results[0].total;
        } catch (error) {
            throw new Error(`Error al contar todas las actividades: ${error.message}`);
        }
    }

    mapToEntity(row) {
        return new Actividad(
            row.id,
            row.tema,
            row.actividad,
            row.fecha,
            row.objetivo,
            row.desarrollo,
            row.observaciones,
            row.id_tutor,
            row.tipo_tutoria,
            row.asunto_individual,
            row.grupo_grupal,
            row.periodo_escolar
        );
    }
    async buscarTodos() {
        try {
            const query = `
                SELECT * FROM actividades_tutoriales 
                ORDER BY fecha DESC
            `;
            
            const [results] = await sequelize.query(query);
            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar todas las actividades: ${error.message}`);
        }
    }
}

module.exports = ActividadMySQLRepository;

