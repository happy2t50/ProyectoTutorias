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

    /**
     * NUEVO MÉTODO: Solicitar un permiso con múltiples materias
     * Este método maneja el array de materiasSolicitadas
     */
    async solicitarPermisoConMultiplesMaterias(
        matriculaEstudiante,
        nombreEstudiante,
        fechaPermiso,
        motivo,
        descripcion,
        idTutorResponsable,
        evidencia,
        tipoPermiso,
        materiasSolicitadas, // Array: [{ idMateria, nombreMateria, idDocente, idActividad }]
        permisoOriginalId = null
    ) {
        try {
            // Validar que el estudiante existe
            const estudiante = await this.estudianteRepository.buscarPorMatricula(matriculaEstudiante);
            if (!estudiante) {
                return { success: false, message: "Estudiante no encontrado" };
            }

            // Convertir materiasSolicitadas a JSON string para almacenar en la base de datos
            const materiasSolicitadasJSON = JSON.stringify(materiasSolicitadas);

            // Crear el permiso
            // NOTA: El modelo Permiso debe ser actualizado para aceptar materiasSolicitadas
            const permiso = Permiso.create(
                matriculaEstudiante,
                nombreEstudiante,
                new Date(fechaPermiso),
                motivo,
                descripcion,
                idTutorResponsable,
                permisoOriginalId,
                materiasSolicitadasJSON, // Guardar como JSON en el campo materiaSolicitada
                evidencia,
                tipoPermiso,
                null, // idMateria (ya no se usa individualmente)
                null, // idDocente (ya no se usa individualmente)
                null  // idActividad (ya no se usa individualmente)
            );
            
            const permisoGuardado = await this.permisoRepository.guardar(permiso);

            // Si es una corrección de un permiso anterior
            if (permisoOriginalId) {
                const permisoOriginal = await this.permisoRepository.buscarPorId(permisoOriginalId);
                if (permisoOriginal && permisoOriginal.estado === 'modificar') {
                    permisoOriginal.estado = 'corregido'; 
                    await this.permisoRepository.actualizar(permisoOriginal);
                }
            }
            
            // Actualizar contador del tutor
            const tutor = await this.tutorRepository.buscarPorId(idTutorResponsable);
            if (tutor) {
                tutor.incrementarPermisosPendientes(); 
                await this.tutorRepository.actualizar(tutor);
            }

            return { success: true, permiso: permisoGuardado };

        } catch (error) {
            console.error("Error en el servicio al solicitar permiso con múltiples materias:", error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Método original para solicitar un permiso (MANTENER POR COMPATIBILIDAD)
     */
    async solicitarPermiso(
        matriculaEstudiante, 
        nombreEstudiante, 
        fechaPermiso, 
        motivo, 
        descripcion, 
        idTutorResponsable, 
        materiaSolicitada, 
        evidencia, 
        permisoOriginalId = null,
        tipoPermiso,
        idMateria,
        idDocente,
        idActividad = null
    ) {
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
                evidencia,
                tipoPermiso,
                idMateria,
                idDocente,
                idActividad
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

    async obtenerPermisoPorId(idPermiso) {
        try {
            return await this.permisoRepository.buscarPorId(idPermiso);
        } catch (error) {
            throw new Error(`Error al obtener permiso por ID: ${error.message}`);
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

    /**
     * Método modificado para obtener permisos por docente
     * Ahora busca en el campo materiasSolicitadas (JSON) si contiene el idDocente
     */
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
