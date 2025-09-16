class TemaActividad {
    constructor(id, nombreTema, nombreActividad, tipoActividad, periodoEscolar, descripcion) {
        this.id = id;
        this.nombreTema = nombreTema;
        this.nombreActividad = nombreActividad;
        this.tipoActividad = tipoActividad; // 'grupal', 'individual'
        this.periodoEscolar = periodoEscolar;
        this.descripcion = descripcion;
    }

    static create(nombreTema, nombreActividad, tipoActividad, periodoEscolar, descripcion) {
        if (!nombreTema || !nombreActividad || !tipoActividad || !periodoEscolar) {
            throw new Error('Todos los campos requeridos deben estar presentes');
        }

        const validTipos = ['grupal', 'individual'];
        if (!validTipos.includes(tipoActividad)) {
            throw new Error('Tipo de actividad inválido');
        }

        return new TemaActividad(
            null,
            nombreTema,
            nombreActividad,
            tipoActividad,
            periodoEscolar,
            descripcion
        );
    }

    isGrupal() {
        return this.tipoActividad === 'grupal';
    }

    isIndividual() {
        return this.tipoActividad === 'individual';
    }

    actualizarDescripcion(nuevaDescripcion) {
        this.descripcion = nuevaDescripcion;
    }
}

module.exports = TemaActividad;

