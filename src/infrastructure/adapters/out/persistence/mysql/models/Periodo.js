const { DataTypes } = require("sequelize");
const { sequelize } = require("../../../../../config/database");

const Periodo = sequelize.define("Periodo", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombrePeriodo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: "nombre_periodo",
    },
    fechaInicio: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: "fecha_inicio",
    },
    fechaFin: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: "fecha_fin",
    },
    activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    tableName: "periodos",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = Periodo;


