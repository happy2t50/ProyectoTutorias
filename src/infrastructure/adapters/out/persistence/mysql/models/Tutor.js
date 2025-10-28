const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');
const UserModel = require('./User');


const TutorModel = sequelize.define('Tutor', {
    id: {
        type: DataTypes.STRING(50),
        primaryKey: true,
        allowNull: false
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    puesto: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    carrera: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    estudiantesAsignados: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'estudiantes_asignados'
    },
    permisosPendientes: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'permisos_pendientes'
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
    tableName: 'tutores',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Definir asociaciones
TutorModel.belongsTo(UserModel, { foreignKey: 'idUsuario', as: 'usuario' });



module.exports = TutorModel;

