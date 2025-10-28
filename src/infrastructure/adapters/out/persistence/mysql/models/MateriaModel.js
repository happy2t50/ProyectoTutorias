const { DataTypes } = require("sequelize");
const { sequelize } = require("../../../../../config/database");

const MateriaModel = sequelize.define("Materia", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
}, {
    tableName: "materias",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
});

module.exports = MateriaModel;

