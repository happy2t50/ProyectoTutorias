

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');



const Docente = sequelize.define('Docente', {
    id: {
        type: DataTypes.STRING,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    materia: {
        type: DataTypes.STRING,
        allowNull: false
    },
    idUsuario: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'id_usuario' // Mapea el campo camelCase al snake_case de la BD
    }
}, {
    tableName: 'docentes',
    timestamps: false,
    underscored: true // Convierte automáticamente camelCase a snake_case
});

module.exports = Docente;

