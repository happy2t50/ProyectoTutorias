class Docente {
    constructor(id, nombre, materia, idUsuario) {
        this.id = id;
        this.nombre = nombre;
        this.materia = materia;
        this.idUsuario = idUsuario;
    }

    static create(id, nombre, materia, idUsuario) {
        if (!id || !nombre || !materia || !idUsuario) {
            throw new Error('Todos los campos son requeridos para crear un docente');
        }

        return new Docente(id, nombre, materia, idUsuario);
    }

    puedeVerPermiso(permisoMateria) {
        // Un docente puede ver permisos relacionados con su materia
        return this.materia === permisoMateria;
    }
}

module.exports = Docente;

