const { DataTypes } = require("sequelize");
const { sequelize } = require("../../../../../config/database");

const TemaActividad = sequelize.define("TemaActividad", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombreTema: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "nombre_tema",
    },
    nombreActividad: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "nombre_actividad",
    },
    tipoActividad: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "tipo_actividad",
    },
    periodoEscolar: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "periodo_escolar",
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: "temas_actividades",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = TemaActividad;


