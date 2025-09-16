const PermisoServicePort = require("../../domain/ports/in/PermisoServicePort");
const Permiso = require("../../domain/entities/Permiso");
const { Op } = require('sequelize'); 

class PermisoService extends PermisoServicePort {
    constructor(permisoRepository, estudianteRepository, tutorRepository) {
        super();
        this.permisoRepository = permisoRepository;
        this.estudianteRepository = estudianteRepository;
        this.tutorRepository = tutorRepository;
    }

    async solicitarPermiso(matriculaEstudiante, nombreEstudiante, fechaPermiso, motivo, descripcion, idTutorResponsable, materiaSolicitada, evidencia, permisoOriginalId = null) {
        try {
            const estudiante = await this.estudianteRepository.buscarPorMatricula(matriculaEstudiante);
            if (!estudiante) {
                return { success: false, message: "Estudiante no encontrado" };
            }

            
            const permiso = Permiso.create(
                matriculaEstudiante,
                nombreEstudiante,
                new Date(fechaPermiso),
                motivo,
                descripcion,
                idTutorResponsable,
                permisoOriginalId,
                materiaSolicitada,
                evidencia
            );
            const permisoGuardado = await this.permisoRepository.guardar(permiso);

            
            if (permisoOriginalId) {
                const permisoOriginal = await this.permisoRepository.buscarPorId(permisoOriginalId);
                if (permisoOriginal && permisoOriginal.estado === 'modificar') {
                    permisoOriginal.estado = 'corregido'; 
                    await this.permisoRepository.actualizar(permisoOriginal);
                }
            }
            
            
            const tutor = await this.tutorRepository.buscarPorId(idTutorResponsable);
            if (tutor) {
                tutor.incrementarPermisosPendientes(); 
                await this.tutorRepository.actualizar(tutor);
            }

            return { success: true, permiso: permisoGuardado };

        } catch (error) {
            console.error("Error en el servicio al solicitar permiso:", error);
            return { success: false, message: error.message };
        }
    }

    async obtenerPermisosPorEstudiante(matriculaEstudiante) {
        try {
            return await this.permisoRepository.buscarPorEstudiante(matriculaEstudiante, { eliminadoPorEstudiante: false });
        } catch (error) {
            throw new Error(`Error al obtener permisos del estudiante: ${error.message}`);
        }
    }

    async limpiarHistorialPermisos(matriculaEstudiante) {
        try {
            const resultado = await this.permisoRepository.actualizarMultiples(
                { 
                    matriculaEstudiante: matriculaEstudiante, 
                    eliminadoPorEstudiante: false,
                    estado: { [Op.ne]: 'pendiente' }
                },
                { 
                    eliminadoPorEstudiante: true, 
                    fechaEliminacion: new Date() 
                }
            );   
            return { success: true, permisosAfectados: resultado.modifiedCount };
        } catch (error) {
            throw new Error(`Error al limpiar historial de permisos: ${error.message}`);
        }
    }

    async obtenerPermisosPendientesPorTutor(idTutor) {
        try {
            return await this.permisoRepository.buscarPendientesPorTutor(idTutor);
        } catch (error) {
            throw new Error(`Error al obtener permisos pendientes: ${error.message}`);
        }
    }

    async obtenerHistorialPermisosPorTutor(idTutor, estado = null) {
        try {
            return await this.permisoRepository.buscarHistorialPorTutor(idTutor, estado);
        } catch (error) {
            throw new Error(`Error al obtener historial de permisos por tutor: ${error.message}`);
        }
    }

    async aprobarPermiso(idPermiso, comentarioTutor) {
        try {
            const permiso = await this.permisoRepository.buscarPorId(idPermiso);
            if (!permiso) {
                return { success: false, message: "Permiso no encontrado" };
            }
            if (permiso.estado !== 'pendiente') {
                return { success: false, message: "Solo se pueden aprobar permisos pendientes." };
            }

            
            const estudiante = await this.estudianteRepository.buscarPorMatricula(permiso.matriculaEstudiante);
            if (!estudiante) {
                return { success: false, message: `Estudiante ${permiso.matriculaEstudiante} no encontrado.` };
            }

            
            if (!estudiante.puedeUsarPermiso()) {
                return { success: false, message: "El estudiante no tiene permisos disponibles para aprobar esta solicitud." };
            }

            
            permiso.aprobar(comentarioTutor); 
            const permisoActualizado = await this.permisoRepository.actualizar(permiso);

            
            estudiante.usarPermiso();
            await this.estudianteRepository.actualizar(estudiante);

            
            const tutor = await this.tutorRepository.buscarPorId(permiso.idTutorResponsable);
            if (tutor) {
                tutor.decrementarPermisosPendientes(); 
                await this.tutorRepository.actualizar(tutor);
            }

            return { success: true, permiso: permisoActualizado };
        } catch (error) {
            console.error("Error en el servicio al aprobar permiso:", error);
            throw new Error(`Error al aprobar permiso: ${error.message}`);
        }
    }

    async rechazarPermiso(idPermiso, comentarioTutor) {
        try {
            const permiso = await this.permisoRepository.buscarPorId(idPermiso);
            if (!permiso) {
                return { success: false, message: "Permiso no encontrado" };
            }

            permiso.rechazar(comentarioTutor);
            const permisoActualizado = await this.permisoRepository.actualizar(permiso);

            
            const tutor = await this.tutorRepository.buscarPorId(permiso.idTutorResponsable);
            if (tutor) {
                tutor.decrementarPermisosPendientes();
                await this.tutorRepository.actualizar(tutor);
            }

            return { success: true, permiso: permisoActualizado };
        } catch (error) {
            throw new Error(`Error al rechazar permiso: ${error.message}`);
        }
    }



async solicitarModificacion(idPermiso, comentarioTutor) {
    try {
        const permiso = await this.permisoRepository.buscarPorId(idPermiso);
        if (!permiso) {
            return { success: false, message: "Permiso no encontrado" };
        }

        
        permiso.solicitarModificacion(comentarioTutor);
        const permisoActualizado = await this.permisoRepository.actualizar(permiso);

        
        const tutor = await this.tutorRepository.buscarPorId(permiso.idTutorResponsable);
        if (tutor) {
            tutor.decrementarPermisosPendientes();
            await this.tutorRepository.actualizar(tutor);
        }

       
        return { success: true, permiso: permisoActualizado };

    } catch (error) {
        console.error(`Error en el servicio al solicitar modificación:`, error);
        throw new Error(`Error al solicitar modificación: ${error.message}`);
    }
}


    async obtenerPermisosPorDocente(idDocente) {
        try {
            return await this.permisoRepository.buscarPorDocente(idDocente);
        } catch (error) {
            throw new Error(`Error al obtener permisos para docente: ${error.message}`);
        }
    }

    async eliminarPermiso(idPermiso) {
        try {
            const resultado = await this.permisoRepository.eliminar(idPermiso);
            return { success: resultado };
        } catch (error) {
            throw new Error(`Error al eliminar permiso: ${error.message}`);
        }
    }
}

module.exports = PermisoService;
