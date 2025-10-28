const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');

const EncargadoCriterio = sequelize.define('EncargadoCriterio', {
    id: {
        type: DataTypes.STRING,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    idUsuario: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'encargados_criterio',
    timestamps: false
});

module.exports = EncargadoCriterio;
