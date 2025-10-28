const PeriodoModel = require('./models/Periodo'); // <-- ¡RUTA IMPORTANTE! Asegúrate de que sea correcta.
const Periodo = require('../../../../../domain/entities/Periodo');
const { Op } = require('sequelize'); // Necesario para consultas más complejas

class PeriodoMySQLRepository {
    async obtenerTodos() {
        try {
            const periodos = await PeriodoModel.findAll({
                order: [['fechaInicio', 'DESC']]
            });
            return periodos.map(p => this.mapToEntity(p.get({ plain: true })));
        } catch (error) {
            throw new Error(`Error al obtener todos los periodos: ${error.message}`);
        }
    }

    async crear(periodo) {
        try {
            const nuevoPeriodo = await PeriodoModel.create({
                nombrePeriodo: periodo.nombrePeriodo,
                fechaInicio: periodo.fechaInicio,
                fechaFin: periodo.fechaFin,
                activo: periodo.activo || false
            });
            return this.mapToEntity(nuevoPeriodo.get({ plain: true }));
        } catch (error) {
            if (error.name === 'SequelizeUniqueConstraintError') {
                throw new Error(`Error al crear periodo: El nombre del periodo '${periodo.nombrePeriodo}' ya existe.`);
            }
            throw new Error(`Error al crear periodo: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const periodo = await PeriodoModel.findByPk(id);
            if (!periodo) {
                return null;
            }
            return this.mapToEntity(periodo.get({ plain: true }));
        } catch (error) {
            throw new Error(`Error al buscar periodo por ID: ${error.message}`);
        }
    }

    async activar(id) {
        try {
            // Sequelize no tiene una forma directa de hacer esto en una sola transacción
            // sin usar transacciones explícitas, así que lo haremos en dos pasos.
            
            // 1. Desactivar todos los demás periodos
            await PeriodoModel.update({ activo: false }, {
                where: {
                    id: { [Op.ne]: id } // [Op.ne] significa "not equal" (no es igual a)
                }
            });

            // 2. Activar el periodo específico
            const [filasAfectadas] = await PeriodoModel.update({ activo: true }, {
                where: { id: id }
            });

            return filasAfectadas > 0;
        } catch (error) {
            throw new Error(`Error al activar periodo: ${error.message}`);
        }
    }

    mapToEntity(row) {
        // Esta función ahora puede recibir datos de Sequelize (camelCase) o de SQL crudo (snake_case)
        return new Periodo(
            row.id,
            row.nombrePeriodo || row.nombre_periodo,
            row.fechaInicio || row.fecha_inicio,
            row.fechaFin || row.fecha_fin,
            row.activo
        );
    }
}

module.exports = PeriodoMySQLRepository;
