const { DataTypes } = require("sequelize");
const { sequelize } = require("../../../../../config/database");

const DocenteMateria = sequelize.define("DocenteMateria", {
    docenteId: {
        type: DataTypes.STRING(50),
        primaryKey: true,
        references: {
            model: "docentes",
            key: "id"
        }
    },
    materiaId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: "materias",
            key: "id"
        }
    }
}, {
    tableName: "docente_materia",
    timestamps: false,
    underscored: true
});

module.exports = DocenteMateria;

