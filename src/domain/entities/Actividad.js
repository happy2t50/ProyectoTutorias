class Actividad {
    constructor(id, tema, actividad, fecha, objetivo, desarrollo, observaciones, idTutor, tipoTutoria, asuntoIndividual, grupoGrupal, periodoEscolar) {
        this.id = id;
        this.tema = tema;
        this.actividad = actividad;
        this.fecha = fecha;
        this.objetivo = objetivo;
        this.desarrollo = desarrollo;
        this.observaciones = observaciones;
        this.idTutor = idTutor;
        this.tipoTutoria = tipoTutoria;
        this.asuntoIndividual = asuntoIndividual;
        this.grupoGrupal = grupoGrupal;
        this.periodoEscolar = periodoEscolar;
    }

    /**
     * Método estático para crear una instancia de Actividad de forma segura.
     * Acepta un único objeto con todos los datos.
     * @param {object} datosActividad - Objeto con los datos de la actividad.
     * @returns {Actividad} Una nueva instancia de la clase Actividad.
     */
    static create(datosActividad) {
        const {
            id,
            tema,
            actividad,
            fecha,
            objetivo,
            desarrollo,
            observaciones,
            idTutor,
            tipoTutoria,
            asuntoIndividual,
            grupoGrupal,
            periodoEscolar
        } = datosActividad;

        // Validación de campos requeridos
        if (!tema || !actividad || !fecha || !objetivo || !desarrollo || !idTutor || !tipoTutoria || !periodoEscolar) {
            throw new Error('Todos los campos requeridos (tema, actividad, fecha, objetivo, desarrollo, idTutor, tipoTutoria, periodoEscolar) deben estar presentes.');
        }

        // Validación del tipo de tutoría
        const validTipos = ['individual', 'grupal'];
        if (!validTipos.includes(tipoTutoria)) {
            throw new Error('Tipo de tutoría inválido. Debe ser "individual" o "grupal".');
        }

        // Validaciones condicionales
        if (tipoTutoria === 'individual' && !asuntoIndividual) {
            throw new Error('El asunto es requerido para tutorías individuales.');
        }

        if (tipoTutoria === 'grupal' && !grupoGrupal) {
            throw new Error('El grupo es requerido para tutorías grupales.');
        }

        // Retorna una nueva instancia usando el constructor
        return new Actividad(
            id || null, // El ID puede ser nulo si es una nueva actividad
            tema,
            actividad,
            fecha, // La conversión a objeto Date se hace en el servicio
            objetivo,
            desarrollo,
            observaciones,
            idTutor,
            tipoTutoria,
            asuntoIndividual,
            grupoGrupal,
            periodoEscolar
        );
    }

    isIndividual() {
        return this.tipoTutoria === 'individual';
    }

    isGrupal() {
        return this.tipoTutoria === 'grupal';
    }

    actualizarObservaciones(nuevasObservaciones) {
        this.observaciones = nuevasObservaciones;
    }
}

module.exports = Actividad;
