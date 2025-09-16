const PermisoRepositoryPort = require("../../../../../domain/ports/out/PermisoRepositoryPort");
const Permiso = require("../../../../../domain/entities/Permiso");
const PermisoModel = require("./models/Permiso");
const { Op } = require("sequelize");

class PermisoMySQLRepository extends PermisoRepositoryPort {
    async guardar(permiso) {
        try {
            const permisoData = {
                id: permiso.id,
                matriculaEstudiante: permiso.matriculaEstudiante,
                nombreEstudiante: permiso.nombreEstudiante,
                fechaSolicitud: permiso.fechaSolicitud,
                fechaPermiso: permiso.fechaPermiso,
                motivo: permiso.motivo,
                descripcion: permiso.descripcion,
                estado: permiso.estado,
                comentarioTutor: permiso.comentarioTutor,
                fechaRespuesta: permiso.fechaRespuesta,
                idTutorResponsable: permiso.idTutorResponsable,
                eliminadoPorEstudiante: permiso.eliminadoPorEstudiante || false, // Nuevo campo
                fechaEliminacion: permiso.fechaEliminacion || null, 
                permisoOriginalId: permiso.permisoOriginalId || null,
                materiaSolicitada: permiso.materiaSolicitada,
                evidencia: permiso.evidencia // <--- CAMBIO CLAVE AQUÍ: Añadir el campo evidencia
            };

            const permisoGuardado = await PermisoModel.create(permisoData);
            
            return this.mapToEntity(permisoGuardado);
        } catch (error) {
            throw new Error(`Error al guardar permiso: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            const permisoEncontrado = await PermisoModel.findByPk(id);
            
            if (!permisoEncontrado) {
                return null;
            }

            return this.mapToEntity(permisoEncontrado);
        } catch (error) {
            throw new Error(`Error al buscar permiso por ID: ${error.message}`);
        }
    }

    async buscarPorEstudiante(matriculaEstudiante, filtros = {}) {
        try {
            const whereClause = { matriculaEstudiante };
            
            // Aplicar filtros adicionales, incluyendo eliminadoPorEstudiante
            if (filtros.eliminadoPorEstudiante !== undefined) {
                whereClause.eliminadoPorEstudiante = filtros.eliminadoPorEstudiante;
            }

            const permisos = await PermisoModel.findAll({
                where: whereClause,
                order: [["fechaSolicitud", "DESC"]]
            });

            return permisos.map(permiso => this.mapToEntity(permiso));
        } catch (error) {
            throw new Error(`Error al buscar permisos por estudiante: ${error.message}`);
        }
    }

    async buscarPendientesPorTutor(idTutor) {
        try {
            const permisos = await PermisoModel.findAll({
                where: { 
                    idTutorResponsable: idTutor,
                    estado: "pendiente",
                    eliminadoPorEstudiante: false // Asegurar que no estén eliminados lógicamente
                },
                order: [["fechaSolicitud", "ASC"]]
            });

            return permisos.map(permiso => this.mapToEntity(permiso));
        } catch (error) {
            throw new Error(`Error al buscar permisos pendientes por tutor: ${error.message}`);
        }
    }

    async buscarHistorialPorTutor(idTutor, estado = null) {
        try {
            const whereClause = { idTutorResponsable: idTutor, eliminadoPorEstudiante: false }; // Filtrar eliminados
            
            if (estado) {
                whereClause.estado = estado;
            } else {
                whereClause.estado = { [Op.ne]: "pendiente" };
            }

            const permisos = await PermisoModel.findAll({
                where: whereClause,
                order: [["fechaRespuesta", "DESC"]]
            });

            return permisos.map(permiso => this.mapToEntity(permiso));
        } catch (error) {
            throw new Error(`Error al buscar historial de permisos por tutor: ${error.message}`);
        }
    }

    async actualizar(permiso) {
        try {
            const [filasActualizadas] = await PermisoModel.update({
                matriculaEstudiante: permiso.matriculaEstudiante,
                nombreEstudiante: permiso.nombreEstudiante,
                fechaSolicitud: permiso.fechaSolicitud,
                fechaPermiso: permiso.fechaPermiso,
                motivo: permiso.motivo,
                descripcion: permiso.descripcion,
                estado: permiso.estado,
                comentarioTutor: permiso.comentarioTutor,
                fechaRespuesta: permiso.fechaRespuesta,
                idTutorResponsable: permiso.idTutorResponsable,
                eliminadoPorEstudiante: permiso.eliminadoPorEstudiante,
                fechaEliminacion: permiso.fechaEliminacion,
                permisoOriginalId: permiso.permisoOriginalId,
                materiaSolicitada: permiso.materiaSolicitada,
                evidencia: permiso.evidencia // <--- CAMBIO CLAVE AQUÍ: Añadir el campo evidencia
            }, {
                where: { id: permiso.id }
            });

            if (filasActualizadas === 0) {
                throw new Error("Permiso no encontrado para actualizar");
            }

            return permiso;
        } catch (error) {
            throw new Error(`Error al actualizar permiso: ${error.message}`);
        }
    }

    async actualizarMultiples(condicion, datosAActualizar) {
        try {
            const [filasActualizadas] = await PermisoModel.update(datosAActualizar, {
                where: condicion
            });
            return { modifiedCount: filasActualizadas };
        } catch (error) {
            throw new Error(`Error al actualizar múltiples permisos: ${error.message}`);
        }
    }

    async eliminar(id) {
        try {
            const filasEliminadas = await PermisoModel.destroy({
                where: { id }
            });

            return filasEliminadas > 0;
        } catch (error) {
            throw new Error(`Error al eliminar permiso: ${error.message}`);
        }
    }

    async buscarPorDocente(idDocente) {
        try {
            const permisos = await PermisoModel.findAll({
                where: { eliminadoPorEstudiante: false }, // Asegurar que no estén eliminados lógicamente
                order: [["fechaSolicitud", "DESC"]]
            });

            return permisos.map(permiso => this.mapToEntity(permiso));
        } catch (error) {
            throw new Error(`Error al buscar permisos por docente: ${error.message}`);
        }
    }

    async contarPorEstudianteYEstado(matriculaEstudiante, estado) {
        try {
            const count = await PermisoModel.count({
                where: { 
                    matriculaEstudiante,
                    estado,
                    eliminadoPorEstudiante: false // Asegurar que no estén eliminados lógicamente
                }
            });

            return count;
        } catch (error) {
            throw new Error(`Error al contar permisos por estudiante y estado: ${error.message}`);
        }
    }

    async buscarTodos() {
        try {
            // Usamos el método findAll() de Sequelize para obtener todos los permisos
            const permisos = await PermisoModel.findAll({
                order: [['fechaSolicitud', 'DESC']] // Opcional: ordenar por fecha
            });
            
            // Mapeamos cada resultado a nuestra entidad de dominio
            return permisos.map(p => this.mapToEntity(p.get({ plain: true })));
        } catch (error) {
            throw new Error(`Error al buscar todos los permisos: ${error.message}`);
        }
    }

    mapToEntity(permisoModel) {
        return new Permiso(
            permisoModel.id,
            permisoModel.matriculaEstudiante,
            permisoModel.nombreEstudiante,
            permisoModel.fechaSolicitud,
            permisoModel.fechaPermiso,
            permisoModel.motivo,
            permisoModel.descripcion,
            permisoModel.estado,
            permisoModel.comentarioTutor,
            permisoModel.fechaRespuesta,
            permisoModel.idTutorResponsable,
            permisoModel.eliminadoPorEstudiante, 
            permisoModel.fechaEliminacion, 
            permisoModel.permisoOriginalId,
            permisoModel.materiaSolicitada,
            permisoModel.evidencia
        );
    }
}

module.exports = PermisoMySQLRepository;


