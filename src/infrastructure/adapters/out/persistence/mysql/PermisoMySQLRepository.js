const PermisoRepositoryPort = require("../../../../../domain/ports/out/PermisoRepositoryPort");
const Permiso = require("../../../../../domain/entities/Permiso");
const PermisoModel = require("./models/Permiso");
// Models index to fetch related names when enriching permisos for tutors
const models = require('./models');
const { MateriaModel, DocenteModel, ActividadModel } = models;
const { Op } = require("sequelize");

class PermisoMySQLRepository extends PermisoRepositoryPort {
    // Helper: normalize materiaSolicitada to an array of objects
    _normalizeMateriaSolicitada(rawValue) {
        try {
            if (!rawValue && rawValue !== 0) return [];
            // If already an array
            if (Array.isArray(rawValue)) return rawValue;
            // If it's a string, try parse
            if (typeof rawValue === 'string') {
                const trimmed = rawValue.trim();
                if (trimmed === '') return [];
                try {
                    let parsed = JSON.parse(trimmed);
                    // Intento de doble parseo si el JSON es un string de JSON (doble stringify)
                    if (typeof parsed === 'string') {
                        try {
                            parsed = JSON.parse(parsed);
                        } catch (e) {
                            // No es doble stringify, usar el primer parseo
                        }
                    }
                    if (Array.isArray(parsed)) return parsed;
                    // Intento de doble parseo si el JSON es un string de JSON (doble stringify)
                    if (typeof parsed === 'string') {
                        try {
                            parsed = JSON.parse(parsed); // Segundo parseo
                        } catch (e) {
                            // No es doble stringify, usar el primer parseo
                        }
                    }
                    if (Array.isArray(parsed)) return parsed;
                    if (parsed && typeof parsed === 'object') return [parsed];
                    return [];
                } catch (e) {
                    // Not valid JSON; treat as single primitive value
                    return [{ idMateria: rawValue }];
                }
            }
            // If it's an object (single materia), wrap it
            if (rawValue && typeof rawValue === 'object') return [rawValue];
            // For any other primitive, wrap into object
            return [{ idMateria: rawValue }];
        } catch (err) {
            return [];
        }
    }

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

            // Enriquecer materiaSolicitada para cada permiso (parsear JSON y añadir nombres)
            const enriched = await Promise.all(permisos.map(async permisoModel => {
                const permisoPlain = permisoModel.get ? permisoModel.get({ plain: true }) : permisoModel;
                // Normalize materiaSolicitada into an array safely
                const materiasArray = this._normalizeMateriaSolicitada(permisoPlain.materiaSolicitada || permisoPlain.materia_solicitada);

                // Collect ids to fetch names in batch
                const materiaIds = Array.from(new Set(materiasArray.map(m => m.idMateria).filter(Boolean)));
                const docenteIds = Array.from(new Set(materiasArray.map(m => m.idDocente).filter(Boolean)));
                const actividadIds = Array.from(new Set(materiasArray.map(m => m.idActividad).filter(Boolean)));

                const [materias, docentes, actividades] = await Promise.all([
                    materiaIds.length ? MateriaModel.findAll({ where: { id: materiaIds } }) : Promise.resolve([]),
                    docenteIds.length ? DocenteModel.findAll({ where: { id: docenteIds } }) : Promise.resolve([]),
                    actividadIds.length && ActividadModel ? ActividadModel.findAll({ where: { id: actividadIds } }) : Promise.resolve([])
                ]);

                const materiaMap = new Map((materias || []).map(m => [m.id, m.nombre]));
                const docenteMap = new Map((docentes || []).map(d => [d.id, d.nombre]));
                const actividadMap = new Map((actividades || []).map(a => [a.id, a.actividad || a.title || a.nombre_actividad || a.nombreActividad]));

                const materiasEnriquecidas = materiasArray.map(m => ({
                    idMateria: m.idMateria || m.id || null,
                    nombreMateria: m.nombreMateria || materiaMap.get(m.idMateria) || null,
                    idDocente: m.idDocente || m.id_docente || null,
                    nombreDocente: m.nombreDocente || docenteMap.get(m.idDocente) || null,
                    idActividad: m.idActividad || m.id_actividad || null,
                    nombreActividad: m.nombreActividad || actividadMap.get(m.idActividad) || null,
                    // keep any other original fields
                    ...m
                }));

                permisoPlain.materiaSolicitada = materiasEnriquecidas;
                return this.mapToEntity(permisoPlain);
            }));

            return enriched;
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

            // Enriquecer igual que en pendientes
            const enriched = await Promise.all(permisos.map(async permisoModel => {
                const permisoPlain = permisoModel.get ? permisoModel.get({ plain: true }) : permisoModel;
                const materiasArray = this._normalizeMateriaSolicitada(permisoPlain.materiaSolicitada || permisoPlain.materia_solicitada);

                const materiaIds = Array.from(new Set(materiasArray.map(m => m.idMateria).filter(Boolean)));
                const docenteIds = Array.from(new Set(materiasArray.map(m => m.idDocente).filter(Boolean)));
                const actividadIds = Array.from(new Set(materiasArray.map(m => m.idActividad).filter(Boolean)));

                const [materias, docentes, actividades] = await Promise.all([
                    materiaIds.length ? MateriaModel.findAll({ where: { id: materiaIds } }) : Promise.resolve([]),
                    docenteIds.length ? DocenteModel.findAll({ where: { id: docenteIds } }) : Promise.resolve([]),
                    actividadIds.length && ActividadModel ? ActividadModel.findAll({ where: { id: actividadIds } }) : Promise.resolve([])
                ]);

                const materiaMap = new Map((materias || []).map(m => [m.id, m.nombre]));
                const docenteMap = new Map((docentes || []).map(d => [d.id, d.nombre]));
                const actividadMap = new Map((actividades || []).map(a => [a.id, a.actividad || a.title || a.nombre_actividad || a.nombreActividad]));

                const materiasEnriquecidas = materiasArray.map(m => ({
                    idMateria: m.idMateria || m.id || null,
                    nombreMateria: m.nombreMateria || materiaMap.get(m.idMateria) || null,
                    idDocente: m.idDocente || m.id_docente || null,
                    nombreDocente: m.nombreDocente || docenteMap.get(m.idDocente) || null,
                    idActividad: m.idActividad || m.id_actividad || null,
                    nombreActividad: m.nombreActividad || actividadMap.get(m.idActividad) || null,
                    ...m
                }));

                permisoPlain.materiaSolicitada = materiasEnriquecidas;
                return this.mapToEntity(permisoPlain);
            }));

            return enriched;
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
            // Obtener todos los permisos no eliminados y aprobados o pendientes
            const permisos = await PermisoModel.findAll({
                where: { 
                    eliminadoPorEstudiante: false,
                    estado: { [Op.in]: ['aprobado', 'pendiente'] } // Solo mostrar aprobados y pendientes
                },
                order: [["fechaSolicitud", "DESC"]]
            });

            // Filtrar los permisos donde el docente está asignado
            const permisosDelDocente = permisos.filter(permiso => {
                try {
                    const materiasSolicitadas = this._normalizeMateriaSolicitada(permiso.materiaSolicitada || permiso.materia_solicitada);
                    return materiasSolicitadas.some(materia => String(materia.idDocente || materia.id_docente || materia.id) === String(idDocente));
                } catch (error) {
                    console.error(`Error al parsear materiaSolicitada del permiso ${permiso.id}:`, error);
                    return false;
                }
            });

            // Enriquecer el permiso, pero solo con la materia que le corresponde al docente
            const enriched = permisosDelDocente.map(permisoModel => {
                const permisoPlain = permisoModel.get ? permisoModel.get({ plain: true }) : permisoModel;
                const materiasArray = this._normalizeMateriaSolicitada(permisoPlain.materiaSolicitada || permisoPlain.materia_solicitada);

                // Filtrar para obtener solo la materia de este docente
                const materiaDelDocente = materiasArray.filter(materia => String(materia.idDocente || materia.id_docente || materia.id) === String(idDocente));

                // Si se encuentra la materia, adjuntarla al permiso
                if (materiaDelDocente.length > 0) {
                    // Solo adjuntamos la primera materia que le corresponde (asumiendo que solo le interesa la suya)
                    // Si un permiso afecta a varias materias del mismo docente, se devuelve la primera.
                    permisoPlain.materiaDocente = materiaDelDocente[0]; 
                }

                return this.mapToEntity(permisoPlain);
            });

            return enriched;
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


