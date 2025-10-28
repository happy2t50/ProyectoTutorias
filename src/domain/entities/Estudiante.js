class Estudiante {
    constructor(matricula, nombre, apellidos, carrera, cuatrimestre, idTutor, permisosRestantes, permisosUsados, permisosTotal, idUsuario) {
        this.matricula = matricula;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.carrera = carrera;
        this.cuatrimestre = cuatrimestre;
        this.idTutor = idTutor;
        this.permisosRestantes = permisosRestantes;
        this.permisosUsados = permisosUsados;
        this.permisosTotal = permisosTotal;
        this.idUsuario = idUsuario;
    }

    static create(matricula, nombre, apellidos, carrera, cuatrimestre, idTutor, idUsuario, permisosTotal = 8) {
        if (!matricula || !nombre || !apellidos || !carrera || !cuatrimestre || !idTutor || !idUsuario) {
            throw new Error('Todos los campos son requeridos para crear un estudiante');
        }

        return new Estudiante(
            matricula,
            nombre,
            apellidos,
            carrera,
            cuatrimestre,
            idTutor,
            permisosTotal, // permisosRestantes inicialmente igual al total
            0, // permisosUsados inicialmente 0
            permisosTotal,
            idUsuario
        );
    }

    getNombreCompleto() {
        return `${this.nombre} ${this.apellidos}`;
    }

    puedeUsarPermiso() {
        return this.permisosRestantes > 0;
    }

    usarPermiso() {
        if (!this.puedeUsarPermiso()) {
            throw new Error('No hay permisos disponibles');
        }
        this.permisosUsados++;
        this.permisosRestantes--;
    }

    liberarPermiso() {
        if (this.permisosUsados <= 0) {
            throw new Error('No hay permisos usados para liberar');
        }
        this.permisosUsados--;
        this.permisosRestantes++;
    }

    reiniciarPermisos() {
        this.permisosUsados = 0;
        this.permisosRestantes = this.permisosTotal;
    }

    getProgresoPermisos() {
        return {
            usados: this.permisosUsados,
            restantes: this.permisosRestantes,
            total: this.permisosTotal,
            porcentaje: (this.permisosUsados / this.permisosTotal) * 100
        };
    }
}

module.exports = Estudiante;

