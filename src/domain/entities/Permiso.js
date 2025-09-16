class Permiso {
    constructor(id, matriculaEstudiante, nombreEstudiante, fechaSolicitud, fechaPermiso, motivo, descripcion, estado, comentarioTutor, fechaRespuesta, idTutorResponsable, eliminadoPorEstudiante, fechaEliminacion, permisoOriginalId, materiaSolicitada, evidencia) {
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
        this.materiaSolicitada = materiaSolicitada;
        this.evidencia = evidencia;
    }

    static create(matriculaEstudiante, nombreEstudiante, fechaPermiso, motivo, descripcion, idTutorResponsable, permisoOriginalId, materiaSolicitada, evidencia) {
        if (!matriculaEstudiante || !nombreEstudiante || !fechaPermiso || !motivo || !descripcion) {
            throw new Error('Todos los campos son requeridos para crear un permiso');
        }
        
        const validMotivos = ['cita_medica', 'tramite_personal', 'emergencia_familiar', 'evento_academico', 'otro'];
        if (!validMotivos.includes(motivo)) {
            throw new Error('Motivo de permiso inválido');
        }
        if (!Array.isArray(materiaSolicitada) || materiaSolicitada.length === 0) {
            throw new Error('Debe especificar al menos una materia solicitada');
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
            evidencia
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
}

module.exports = Permiso;

