const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');

const UserModel = sequelize.define('Usuario', {
    id: {
        type: DataTypes.STRING(50),
        primaryKey: true,
        allowNull: false
    },
    username: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    tipoUsuario: {
        type: DataTypes.ENUM('estudiante', 'tutor', 'docente', 'encargado_criterio'),
        allowNull: false,
        field: 'tipo_usuario'
    }
}, {
    tableName: 'usuarios',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = UserModel;

