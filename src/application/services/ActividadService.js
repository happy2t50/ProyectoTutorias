const ActividadServicePort = require('../../domain/ports/in/ActividadServicePort');
const Actividad = require('../../domain/entities/Actividad');

class ActividadService extends ActividadServicePort {
    constructor(actividadRepository, tutorRepository) {
        super();
        this.actividadRepository = actividadRepository;
        this.tutorRepository = tutorRepository;
    }

    async registrarActividad(datosActividad) {
        try {
            const { idTutor } = datosActividad;

            // 1. Verificar que el tutor exista
            const tutor = await this.tutorRepository.buscarPorId(idTutor);
            if (!tutor) {
                return { success: false, message: `Tutor con ID ${idTutor} no encontrado.` };
            }

            // 2. Crear la entidad de la actividad pasándole el objeto completo
            const nuevaActividad = Actividad.create({
                ...datosActividad,
                fecha: new Date(datosActividad.fecha) // Asegurarse de que la fecha es un objeto Date
            });

            // 3. Guardar en el repositorio
            const actividadGuardada = await this.actividadRepository.guardar(nuevaActividad);

            // 4. Devolver una respuesta estandarizada
            return { success: true, actividad: actividadGuardada };

        } catch (error) {
            console.error(`Error en el servicio al registrar actividad:`, error);
            // Propagamos el error para que la ruta lo maneje como un 500
            throw new Error(`Error al registrar actividad: ${error.message}`);
        }
    }

    async obtenerActividadesPorTutor(idTutor, tema = null) {
        try {
            return await this.actividadRepository.buscarPorTutor(idTutor, tema);
        } catch (error) {
            throw new Error(`Error al obtener actividades del tutor: ${error.message}`);
        }
    }

    async obtenerActividadPorId(idActividad) {
        try {
            const actividad = await this.actividadRepository.buscarPorId(idActividad);
            if (!actividad) {
                throw new Error('Actividad no encontrada');
            }
            return actividad;
        } catch (error) {
            throw new Error(`Error al obtener actividad: ${error.message}`);
        }
    }

    async actualizarActividad(idActividad, datosActualizacion) {
        try {
            const actividad = await this.actividadRepository.buscarPorId(idActividad);
            if (!actividad) {
                throw new Error('Actividad no encontrada');
            }

            // Actualizar los campos permitidos
            if (datosActualizacion.objetivo) actividad.objetivo = datosActualizacion.objetivo;
            if (datosActualizacion.desarrollo) actividad.desarrollo = datosActualizacion.desarrollo;
            if (datosActualizacion.observaciones) actividad.actualizarObservaciones(datosActualizacion.observaciones);
            if (datosActualizacion.fecha) actividad.fecha = new Date(datosActualizacion.fecha);

            const actividadActualizada = await this.actividadRepository.actualizar(actividad);
            return { success: true, actividad: actividadActualizada };
        } catch (error) {
            throw new Error(`Error al actualizar actividad: ${error.message}`);
        }
    }

    async eliminarActividad(idActividad) {
        try {
            const actividad = await this.actividadRepository.buscarPorId(idActividad);
            if (!actividad) {
                return { success: false, message: 'Actividad no encontrada' };
            }
            const resultado = await this.actividadRepository.eliminar(idActividad);
            return { success: resultado };
        } catch (error) {
            throw new Error(`Error al eliminar actividad: ${error.message}`);
        }
    }

    



    async obtenerHistorialTutorias(idTutor, tipoTutoria = null) {
        try {
            if (tipoTutoria) {
                return await this.actividadRepository.buscarPorTipoTutoria(idTutor, tipoTutoria);
            } else {
                return await this.actividadRepository.buscarPorTutor(idTutor);
            }
        } catch (error) {
            throw new Error(`Error al obtener historial de tutorías: ${error.message}`);
        }
    }

    async obtenerActividadesPorPeriodo(periodoEscolar, idTutor = null) {
        try {
            return await this.actividadRepository.buscarPorPeriodo(periodoEscolar, idTutor);
        } catch (error) {
            throw new Error(`Error al obtener actividades por periodo: ${error.message}`);
        }
    }

    async obtenerActividadesPorRangoFechas(fechaInicio, fechaFin, idTutor = null) {
        try {
            return await this.actividadRepository.buscarPorRangoFechas(
                new Date(fechaInicio),
                new Date(fechaFin),
                idTutor
            );
        } catch (error) {
            throw new Error(`Error al obtener actividades por rango de fechas: ${error.message}`);
        }
    }

    async obtenerEstadisticasActividades(idTutor, periodoEscolar) {
        try {
            const totalActividades = await this.actividadRepository.contarPorTutorYPeriodo(idTutor, periodoEscolar);
            const actividadesIndividuales = await this.actividadRepository.buscarPorTipoTutoria(idTutor, 'individual');
            const actividadesGrupales = await this.actividadRepository.buscarPorTipoTutoria(idTutor, 'grupal');

            return {
                total: totalActividades,
                individuales: actividadesIndividuales.length,
                grupales: actividadesGrupales.length
            };
        } catch (error) {
            throw new Error(`Error al obtener estadísticas de actividades: ${error.message}`);
        }
    }
}

module.exports = ActividadService;

