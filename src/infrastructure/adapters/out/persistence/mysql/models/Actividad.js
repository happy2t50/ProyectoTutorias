const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../../../config/database');
const TutorModel = require('./Tutor');

const ActividadModel = sequelize.define('Actividad', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tema: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    actividad: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    objetivo: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    desarrollo: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    observaciones: {
        type: DataTypes.TEXT
    },
    idTutor: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'id_tutor',
        references: {
            model: TutorModel,
            key: 'id'
        }
    },
    tipoTutoria: {
        type: DataTypes.ENUM('individual', 'grupal'),
        allowNull: false,
        field: 'tipo_tutoria'
    },
    asuntoIndividual: {
        type: DataTypes.STRING(200),
        field: 'asunto_individual'
    },
    grupoGrupal: {
        type: DataTypes.STRING(100),
        field: 'grupo_grupal'
    },
    periodoEscolar: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'periodo_escolar'
    }
}, {
    tableName: 'actividades_tutoriales',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Definir asociaciones
ActividadModel.belongsTo(TutorModel, { foreignKey: 'idTutor', as: 'tutor' });

module.exports = ActividadModel;

