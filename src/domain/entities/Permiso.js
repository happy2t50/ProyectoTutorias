class Permiso {
    constructor(
        id, 
        matriculaEstudiante, 
        nombreEstudiante, 
        fechaSolicitud, 
        fechaPermiso, 
        motivo, 
        descripcion, 
        estado, 
        comentarioTutor, 
        fechaRespuesta, 
        idTutorResponsable, 
        eliminadoPorEstudiante, 
        fechaEliminacion, 
        permisoOriginalId, 
        materiaSolicitada, 
        evidencia,
        // --- NUEVOS CAMPOS ---
        tipoPermiso,      // 'asistencia' o 'actividad'
        idMateria,        // ID de la materia (puede ser null si se usa materiasSolicitadas como JSON)
        idDocente,        // ID del docente (puede ser null si se usa materiasSolicitadas como JSON)
        idActividad       // ID de la actividad (solo si tipoPermiso es 'actividad')
    ) {
        this.id = id;
        this.matriculaEstudiante = matriculaEstudiante;
        this.nombreEstudiante = nombreEstudiante;
        this.fechaSolicitud = fechaSolicitud;
        this.fechaPermiso = fechaPermiso;
        this.motivo = motivo;
        this.descripcion = descripcion;
        this.estado = estado;
        this.comentarioTutor = comentarioTutor;
        this.fechaRespuesta = fechaRespuesta;
        this.idTutorResponsable = idTutorResponsable;
        this.eliminadoPorEstudiante = eliminadoPorEstudiante;
        this.fechaEliminacion = fechaEliminacion; 
        this.permisoOriginalId = permisoOriginalId;
        this.materiaSolicitada = materiaSolicitada; // Puede ser string JSON o array
        this.evidencia = evidencia;
        
        // --- NUEVOS CAMPOS ---
        this.tipoPermiso = tipoPermiso;
        this.idMateria = idMateria;
        this.idDocente = idDocente;
        this.idActividad = idActividad;
    }

    static create(
        matriculaEstudiante, 
        nombreEstudiante, 
        fechaPermiso, 
        motivo, 
        descripcion, 
        idTutorResponsable, 
        permisoOriginalId, 
        materiaSolicitada, 
        evidencia,
        // --- NUEVOS PARÁMETROS ---
        tipoPermiso,
        idMateria = null,
        idDocente = null,
        idActividad = null
    ) {
        // --- VALIDACIONES BÁSICAS ---
        if (!matriculaEstudiante || !nombreEstudiante || !fechaPermiso || !motivo || !descripcion) {
            throw new Error('Todos los campos básicos son requeridos para crear un permiso');
        }
        
        const validMotivos = ['cita_medica', 'tramite_personal', 'emergencia_familiar', 'evento_academico', 'otro'];
        if (!validMotivos.includes(motivo)) {
            throw new Error('Motivo de permiso inválido');
        }

        // --- VALIDACIONES DE LOS NUEVOS CAMPOS ---
        if (!tipoPermiso || !['asistencia', 'actividad'].includes(tipoPermiso)) {
            throw new Error('Tipo de permiso inválido. Debe ser "asistencia" o "actividad"');
        }

        // Validar que materiaSolicitada tenga contenido (puede ser string JSON o array)
        if (!materiaSolicitada || (typeof materiaSolicitada === 'string' && materiaSolicitada.trim() === '')) {
            throw new Error('Debe especificar al menos una materia solicitada');
        }

        // Si materiaSolicitada es un string JSON, intentar parsearlo para validar
        let materiasSolicitadasArray = [];
        if (typeof materiaSolicitada === 'string') {
            try {
                materiasSolicitadasArray = JSON.parse(materiaSolicitada);
            } catch (error) {
                throw new Error('El formato de materiasSolicitadas no es válido');
            }
        } else if (Array.isArray(materiaSolicitada)) {
            materiasSolicitadasArray = materiaSolicitada;
        }

        // Validar que el array tenga al menos una materia
        if (!Array.isArray(materiasSolicitadasArray) || materiasSolicitadasArray.length === 0) {
            throw new Error('Debe especificar al menos una materia solicitada');
        }

        // Si se usan campos individuales (compatibilidad con versión anterior)
        if (idMateria && !idDocente) {
            throw new Error('Debe especificar el docente asociado al permiso');
        }

        if (idMateria && tipoPermiso === 'actividad' && !idActividad) {
            throw new Error('Debe especificar la actividad a recuperar para permisos de tipo "actividad"');
        }

        const fechaSolicitud = new Date();
        const estado = 'pendiente';

        return new Permiso(
            null,
            matriculaEstudiante,
            nombreEstudiante,
            fechaSolicitud,
            fechaPermiso,
            motivo,
            descripcion,
            estado,
            null,
            null,
            idTutorResponsable,
            false, 
            null,  
            permisoOriginalId,
            materiaSolicitada,
            evidencia,
            // --- NUEVOS CAMPOS ---
            tipoPermiso,
            idMateria,
            idDocente,
            idActividad
        );
    }

    aprobar(comentarioTutor) {
        if (this.estado !== 'pendiente') {
            throw new Error('Solo se pueden aprobar permisos pendientes');
        }
        this.estado = 'aprobado';
        this.comentarioTutor = comentarioTutor;
        this.fechaRespuesta = new Date();
    }

    rechazar(comentarioTutor) {
        if (this.estado !== 'pendiente') {
            throw new Error('Solo se pueden rechazar permisos pendientes');
        }
        this.estado = 'rechazado';
        this.comentarioTutor = comentarioTutor;
        this.fechaRespuesta = new Date();
    }

    solicitarModificacion(comentarioTutor) {
        if (this.estado !== 'pendiente') {
            throw new Error('Solo se puede solicitar modificación a permisos pendientes');
        }
        this.estado = 'modificar';
        this.comentarioTutor = comentarioTutor;
        this.fechaRespuesta = new Date();
    }

    isPendiente() {
        return this.estado === 'pendiente';
    }

    isAprobado() {
        return this.estado === 'aprobado';
    }

    isRechazado() {
        return this.estado === 'rechazado';
    }

    requiereModificacion() {
        return this.estado === 'modificar';
    }

    // --- NUEVOS MÉTODOS ---
    esPermisoDeAsistencia() {
        return this.tipoPermiso === 'asistencia';
    }

    esPermisoDeActividad() {
        return this.tipoPermiso === 'actividad';
    }

    perteneceADocente(idDocente) {
        // Si se usa el campo individual idDocente
        if (this.idDocente) {
            return this.idDocente === idDocente;
        }
        
        // Si se usa materiasSolicitadas como JSON, buscar en el array
        if (typeof this.materiaSolicitada === 'string') {
            try {
                const materias = JSON.parse(this.materiaSolicitada);
                return materias.some(m => m.idDocente === idDocente);
            } catch (error) {
                return false;
            }
        }
        
        return false;
    }

    /**
     * Obtener el array de materias solicitadas
     * @returns {Array} Array de objetos con idMateria, nombreMateria, idDocente, idActividad
     */
    getMateriasSolicitadas() {
        if (typeof this.materiaSolicitada === 'string') {
            try {
                return JSON.parse(this.materiaSolicitada);
            } catch (error) {
                return [];
            }
        }
        return this.materiaSolicitada || [];
    }
}

module.exports = Permiso;
