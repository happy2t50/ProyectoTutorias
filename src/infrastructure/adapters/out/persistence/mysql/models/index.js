// models/index.js

const { sequelize } = require('../../../../../config/database');
// models/index.js



// Importar todos los modelos
const UserModel = require('./User');
const TutorModel = require('./Tutor');
const EstudianteModel = require('./Estudiante');
const DocenteModel = require('./Docente');
const EncargadoCriterioModel = require('./EncargadoCriterio');
const TemaActividadModel = require('./TemaActividad');
const PeriodoModel = require('./Periodo');
const PermisoModel = require('./Permiso');
const ActividadModel = require('./Actividad');
const MateriaModel = require('./MateriaModel');
const DocenteMateriaModel = require('./DocenteMateria');

// --- Definir TODAS las asociaciones aquí ---

// Un Usuario puede ser un Tutor
UserModel.hasOne(TutorModel, {
    foreignKey: 'idUsuario',
    as: 'datosTutor' // Alias para cuando buscas desde Usuario
});
TutorModel.belongsTo(UserModel, {
    foreignKey: 'idUsuario',
    as: 'infoUsuario' // Alias para cuando buscas desde Tutor
});

// Un Usuario puede ser un Estudiante
UserModel.hasOne(EstudianteModel, {
    foreignKey: 'idUsuario',
    as: 'datosEstudiante'
});
EstudianteModel.belongsTo(UserModel, {
    foreignKey: 'idUsuario',
    as: 'infoUsuario' // No hay conflicto porque es desde la perspectiva de Estudiante
});

// Un Usuario puede ser un Docente
UserModel.hasOne(DocenteModel, {
    foreignKey: 'idUsuario',
    as: 'datosDocente'
});
DocenteModel.belongsTo(UserModel, {
    foreignKey: 'idUsuario',
    as: 'infoUsuario'
});

// Un Usuario puede ser un Encargado de Criterio
UserModel.hasOne(EncargadoCriterioModel, {
    foreignKey: 'idUsuario',
    as: 'datosEncargadoCriterio'
});
EncargadoCriterioModel.belongsTo(UserModel, {
    foreignKey: 'idUsuario',
    as: 'infoUsuario'
});

// Un Tutor tiene muchos Estudiantes
TutorModel.hasMany(EstudianteModel, {
    foreignKey: 'id_tutor',
    as: 'estudiantes'
});
EstudianteModel.belongsTo(TutorModel, {
    foreignKey: 'id_tutor',
    as: 'tutor'
});

// Relación muchos-a-muchos entre Docente y Materia a través de DocenteMateria
// Permite hacer consultas como: DocenteModel.findAll({ include: [{ model: MateriaModel, as: 'materias' }] })
DocenteModel.belongsToMany(MateriaModel, {
    through: DocenteMateriaModel,
    as: 'materias',
    foreignKey: 'docenteId',
    otherKey: 'materiaId'
});

MateriaModel.belongsToMany(DocenteModel, {
    through: DocenteMateriaModel,
    as: 'docentes',
    foreignKey: 'materiaId',
    otherKey: 'docenteId'
});

// Exportar todo para que el resto de la app lo use
module.exports = {
    sequelize,
    UserModel,
    TutorModel,
    EstudianteModel,
    DocenteModel,
    EncargadoCriterioModel,
    TemaActividadModel,
    PeriodoModel,
    PermisoModel,
    ActividadModel
    , MateriaModel,
    DocenteMateriaModel
};

