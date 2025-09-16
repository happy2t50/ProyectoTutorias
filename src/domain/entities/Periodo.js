class Periodo {
    constructor(id, nombrePeriodo, fechaInicio, fechaFin, activo = false) {
        this.id = id;
        this.nombrePeriodo = nombrePeriodo;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.activo = activo;
    }
}

module.exports = Periodo;

