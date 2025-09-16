class Tutor {
    constructor(id, nombre, puesto, carrera, estudiantesAsignados, permisosPendientes, idUsuario) {
        this.id = id;
        this.nombre = nombre;
        this.puesto = puesto;
        this.carrera = carrera;
        this.estudiantesAsignados = estudiantesAsignados;
        this.permisosPendientes = permisosPendientes;
        this.idUsuario = idUsuario;
    }

    static create(id, nombre, puesto, carrera, idUsuario) {
        if (!id || !nombre || !puesto || !carrera || !idUsuario) {
            throw new Error('Todos los campos son requeridos para crear un tutor');
        }

        return new Tutor(
            id,
            nombre,
            puesto,
            carrera,
            0, // estudiantesAsignados inicialmente 0
            0, // permisosPendientes inicialmente 0
            idUsuario
        );
    }

    asignarEstudiante() {
        this.estudiantesAsignados++;
    }

    desasignarEstudiante() {
        if (this.estudiantesAsignados > 0) {
            this.estudiantesAsignados--;
        }
    }

    incrementarPermisosPendientes() {
        this.permisosPendientes++;
    }

    decrementarPermisosPendientes() {
        if (this.permisosPendientes > 0) {
            this.permisosPendientes--;
        }
    }

    getEstadisticas() {
        return {
            estudiantesAsignados: this.estudiantesAsignados,
            permisosPendientes: this.permisosPendientes
        };
    }
}

module.exports = Tutor;

