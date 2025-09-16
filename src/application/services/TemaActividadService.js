const TemaActividadServicePort = require('../../domain/ports/in/TemaActividadServicePort');
const TemaActividad = require('../../domain/entities/TemaActividad');
const Periodo = require('../../domain/entities/Periodo');

class TemaActividadService extends TemaActividadServicePort {
    constructor(temaActividadRepository, periodoRepository) {
        super();
        this.temaActividadRepository = temaActividadRepository;
        this.periodoRepository = periodoRepository;
    }

    async crearTemaActividad(datos) {
        try {
            // Validar datos requeridos
            if (!datos.nombreTema || !datos.nombreActividad || !datos.tipoActividad || !datos.periodoEscolar) {
                return {
                    success: false,
                    message: 'Todos los campos requeridos deben ser proporcionados'
                };
            }

            // Verificar si ya existe la combinación tema-actividad-periodo
            const existente = await this.temaActividadRepository.buscarPorTemaActividadPeriodo(
                datos.nombreTema,
                datos.nombreActividad,
                datos.periodoEscolar
            );

            if (existente) {
                return {
                    success: false,
                    message: 'Ya existe esta combinación de tema, actividad y periodo'
                };
            }

            // Crear nueva entidad
            const temaActividad = new TemaActividad(
                null,
                datos.nombreTema,
                datos.nombreActividad,
                datos.tipoActividad,
                datos.periodoEscolar,
                datos.descripcion
            );

            // Guardar en repositorio
            const temaActividadGuardado = await this.temaActividadRepository.guardar(temaActividad);

            return {
                success: true,
                temaActividad: temaActividadGuardado
            };
        } catch (error) {
            console.error('Error en crearTemaActividad:', error);
            return {
                success: false,
                message: 'Error interno al crear tema y actividad'
            };
        }
    }

    async obtenerTemasPorPeriodo(periodoEscolar) {
        try {
            return await this.temaActividadRepository.buscarPorPeriodo(periodoEscolar);
        } catch (error) {
            console.error('Error en obtenerTemasPorPeriodo:', error);
            throw new Error('Error al obtener temas por periodo');
        }
    }

    async obtenerTemasPorTipo(tipoActividad) {
        try {
            return await this.temaActividadRepository.buscarPorTipo(tipoActividad);
        } catch (error) {
            console.error('Error en obtenerTemasPorTipo:', error);
            throw new Error('Error al obtener temas por tipo');
        }
    }

    async obtenerTodosLosTemas() {
        try {
            return await this.temaActividadRepository.buscarTodos();
        } catch (error) {
            console.error('Error en obtenerTodosLosTemas:', error);
            throw new Error('Error al obtener todos los temas');
        }
    }

    async obtenerTodosLosTemasActividades() {
        return await this.obtenerTodosLosTemas();
    }

    async obtenerTodosLosPeriodos() {
        try {
            return await this.periodoRepository.obtenerTodos();
        } catch (error) {
            console.error('Error en obtenerTodosLosPeriodos:', error);
            throw new Error('Error al obtener todos los periodos');
        }
    }

    async crearPeriodo(datos) {
        try {
            if (!datos.nombrePeriodo || !datos.fechaInicio || !datos.fechaFin) {
                return {
                    success: false,
                    message: 'Los campos nombrePeriodo, fechaInicio y fechaFin son requeridos'
                };
            }

            const nuevoPeriodo = new Periodo(
                null,
                datos.nombrePeriodo,
                datos.fechaInicio,
                datos.fechaFin,
                datos.activo || false
            );

            const periodoGuardado = await this.periodoRepository.crear(nuevoPeriodo);

            return {
                success: true,
                periodo: periodoGuardado
            };
        } catch (error) {
            console.error('Error en crearPeriodo:', error);
            return {
                success: false,
                message: 'Error interno al crear periodo'
            };
        }
    }

    async activarPeriodo(id) {
        try {
            const activado = await this.periodoRepository.activar(id);
            
            if (activado) {
                return {
                    success: true,
                    message: 'Periodo activado exitosamente'
                };
            } else {
                return {
                    success: false,
                    message: 'Periodo no encontrado'
                };
            }
        } catch (error) {
            console.error('Error en activarPeriodo:', error);
            return {
                success: false,
                message: 'Error interno al activar periodo'
            };
        }
    }

    async actualizarTemaActividad(id, datos) {
        try {
            const temaActividadExistente = await this.temaActividadRepository.buscarPorId(id);
            
            if (!temaActividadExistente) {
                return {
                    success: false,
                    message: 'Tema y actividad no encontrados'
                };
            }

            // Actualizar campos
            if (datos.nombreTema) temaActividadExistente.nombreTema = datos.nombreTema;
            if (datos.nombreActividad) temaActividadExistente.nombreActividad = datos.nombreActividad;
            if (datos.tipoActividad) temaActividadExistente.tipoActividad = datos.tipoActividad;
            if (datos.periodoEscolar) temaActividadExistente.periodoEscolar = datos.periodoEscolar;
            if (datos.descripcion !== undefined) temaActividadExistente.descripcion = datos.descripcion;

            const temaActividadActualizado = await this.temaActividadRepository.actualizar(temaActividadExistente);

            return {
                success: true,
                temaActividad: temaActividadActualizado
            };
        } catch (error) {
            console.error('Error en actualizarTemaActividad:', error);
            return {
                success: false,
                message: 'Error interno al actualizar tema y actividad'
            };
        }
    }

    async eliminarTemaActividad(id) {
        try {
            const eliminado = await this.temaActividadRepository.eliminar(id);
            
            if (eliminado) {
                return {
                    success: true,
                    message: 'Tema y actividad eliminados exitosamente'
                };
            } else {
                return {
                    success: false,
                    message: 'Tema y actividad no encontrados'
                };
            }
        } catch (error) {
            console.error('Error en eliminarTemaActividad:', error);
            return {
                success: false,
                message: 'Error interno al eliminar tema y actividad'
            };
        }
    }

    async obtenerActividadesPorTema(nombreTema) {
        try {
            return await this.temaActividadRepository.buscarPorTema(nombreTema);
        } catch (error) {
            console.error('Error en obtenerActividadesPorTema:', error);
            throw new Error('Error al obtener actividades por tema');
        }
    }
}

module.exports = TemaActividadService;

