const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');
const UserModel = require('./User');


const EstudianteModel = sequelize.define('Estudiante', {
    matricula: {
        type: DataTypes.STRING(20),
        primaryKey: true,
        allowNull: false
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    apellidos: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    carrera: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    cuatrimestre: {
        type: DataTypes.STRING(10),
        allowNull: false
    },
    idTutor: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'id_tutor'
    },
    permisosRestantes: {
        type: DataTypes.INTEGER,
        defaultValue: 8,
        field: 'permisos_restantes'
    },
    permisosUsados: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'permisos_usados'
    },
    permisosTotal: {
        type: DataTypes.INTEGER,
        defaultValue: 8,
        field: 'permisos_total'
    },
    idUsuario: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'id_usuario',
        references: {
            model: UserModel,
            key: 'id'
        }
    }
}, {
    tableName: 'estudiantes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Definir asociaciones
EstudianteModel.belongsTo(UserModel, { foreignKey: 'idUsuario', as: 'usuario' });



module.exports = EstudianteModel;

