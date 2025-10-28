class EncargadoCriterio {
    constructor(id, nombre, idUsuario) {
        this.id = id;
        this.nombre = nombre;
        this.idUsuario = idUsuario;
    }

    static create(id, nombre, idUsuario) {
        if (!id || !nombre || !idUsuario) {
            throw new Error('Todos los campos son requeridos para crear un encargado de criterio');
        }

        return new EncargadoCriterio(id, nombre, idUsuario);
    }

    puedeGestionarAgenda() {
        return true; // Los encargados de criterio pueden gestionar la agenda
    }
}

module.exports = EncargadoCriterio;

