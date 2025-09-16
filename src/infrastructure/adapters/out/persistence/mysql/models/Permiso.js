const { DataTypes } = require("sequelize");
const { sequelize } = require("../../../../../config/database");
const EstudianteModel = require("./Estudiante");
const TutorModel = require("./Tutor");

const PermisoModel = sequelize.define("Permiso", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    matriculaEstudiante: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "matricula_estudiante",
        references: {
            model: EstudianteModel,
            key: "matricula"
        }
    },
    nombreEstudiante: {
        type: DataTypes.STRING(200),
        allowNull: false,
        field: "nombre_estudiante"
    },
    fechaSolicitud: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: "fecha_solicitud"
    },
    fechaPermiso: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: "fecha_permiso"
    },
    motivo: {
        type: DataTypes.ENUM("cita_medica", "tramite_personal", "emergencia_familiar", "evento_academico", "otro"),
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    estado: {
        type: DataTypes.ENUM("pendiente", "aprobado", "rechazado", "modificar"),
        allowNull: false,
        defaultValue: "pendiente"
    },
    comentarioTutor: {
        type: DataTypes.TEXT,
        field: "comentario_tutor"
    },
    fechaRespuesta: {
        type: DataTypes.DATEONLY,
        field: "fecha_respuesta"
    },
    idTutorResponsable: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: "id_tutor_responsable",
        references: {
            model: TutorModel,
            key: "id"
        }
    },
    // Nuevos campos para la funcionalidad de limpiar historial y retomar permiso
    eliminadoPorEstudiante: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: "eliminado_por_estudiante"
    },
    fechaEliminacion: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "fecha_eliminacion"
    },
    permisoOriginalId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: "permiso_original_id",
        // Esto crea una auto-referencia, útil si quieres vincular la corrección al original
        // references: {
        //     model: PermisoModel, 
        //     key: 'id'
        // }
    }, 
    materiaSolicitada: {
        type: DataTypes.JSON, // <-- ASEGÚRATE DE QUE ESTÉ COMO JSON
        allowNull: true,       // <-- PERMITE NULOS POR SI ACASO
        field: 'materia_solicitada'
    },
    evidencia: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'ruta_evidencia'
    }

}, {
    tableName: "permisos",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
});

// Definir asociaciones
PermisoModel.belongsTo(EstudianteModel, { foreignKey: "matriculaEstudiante", as: "estudiante" });
PermisoModel.belongsTo(TutorModel, { foreignKey: "idTutorResponsable", as: "tutor" });

module.exports = PermisoModel;


