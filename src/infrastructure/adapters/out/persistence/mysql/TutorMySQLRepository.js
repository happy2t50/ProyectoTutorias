// TutorMySQLRepository.js
const TutorRepositoryPort = require('../../../../../domain/ports/out/TutorRepositoryPort');
const Tutor = require('../../../../../domain/entities/Tutor');
const { TutorModel, EstudianteModel, sequelize } = require('./models');


class TutorMySQLRepository extends TutorRepositoryPort {
    async guardar(tutor) {
        // ... (tu función guardar se mantiene igual)
        try {
            const tutorData = {
                id: tutor.id, // Asumimos que el ID ya viene generado desde el servicio
                nombre: tutor.nombre,
                puesto: tutor.puesto,
                carrera: tutor.carrera,
                idUsuario: tutor.idUsuario
            };
            const tutorGuardado = await TutorModel.create(tutorData);
            return new Tutor(
                tutorGuardado.id,
                tutorGuardado.nombre,
                tutorGuardado.puesto,
                tutorGuardado.carrera,
                tutorGuardado.idUsuario
            );
        } catch (error) {
            throw new Error(`Error al guardar tutor: ${error.message}`);
        }
    }

    async buscarPorId(id) {
        try {
            // --- 3. REEMPLAZA TU FUNCIÓN buscarPorId CON ESTA ---
            const tutorData = await TutorModel.findOne({
                where: { id: id },
                include: [{
                model: EstudianteModel,
                as: 'estudiantes',
                attributes: [] // No necesitamos traer los datos de los estudiantes
                }],
                attributes: {
                    // Incluimos todos los atributos del modelo Tutor
                    include: [
                        // Y añadimos el conteo como un nuevo atributo virtual
                        [
                            sequelize.fn("COUNT", sequelize.col("Estudiantes.matricula")), 
                            "cantidadEstudiantes"
                        ]
                    ]
                },
                group: ['Tutor.id'] // Agrupamos para que el COUNT funcione
            });

            if (!tutorData) {
                return null;
            }

            // tutorData.get() convierte el resultado complejo de Sequelize en un objeto plano
            const tutorSimple = tutorData.get({ plain: true });

            // Creamos la instancia de la entidad de dominio con los datos obtenidos
            const tutorEntity = new Tutor(
                tutorSimple.id,
                tutorSimple.nombre,
                tutorSimple.puesto,
                tutorSimple.carrera,
                tutorSimple.idUsuario
            );

            // Añadimos la propiedad extra que no está en el constructor de Tutor
            tutorEntity.cantidadEstudiantes = tutorSimple.cantidadEstudiantes;

            return tutorEntity;
            // ----------------------------------------------------------

        } catch (error) {
            // Añadimos un log más detallado para facilitar la depuración
            console.error(`Error detallado al buscar tutor por ID (${id}):`, error);
            throw new Error(`Error al buscar tutor por ID: ${error.message}`);
        }
    }

     async actualizar(tutor) {
        // ... (tu función actualizar se mantiene igual)
        try {
            const result = await TutorModel.update(
                {
                    nombre: tutor.nombre,
                    puesto: tutor.puesto,
                    carrera: tutor.carrera
                },
                {
                    where: { id: tutor.id }
                }
            );
            if (result[0] === 0) {
                throw new Error('Tutor no encontrado para actualizar');
            }
            return await this.buscarPorId(tutor.id);
        } catch (error) {
            throw new Error(`Error al actualizar tutor: ${error.message}`);
        }
    }

    async buscarTodos() {
        try {
            const tutores = await TutorModel.findAll({
                include: [{
                    model: EstudianteModel,
                    as: 'estudiantes',
                    attributes: []
                }],
                attributes: {
                    include: [
                        [
                            sequelize.fn("COUNT", sequelize.col("Estudiantes.matricula")), 
                            "cantidadEstudiantes"
                        ]
                    ]
                },
                group: ['Tutor.id']
            });

            return tutores.map(tutorData => {
                const tutorSimple = tutorData.get({ plain: true });
                const tutorEntity = new Tutor(
                    tutorSimple.id,
                    tutorSimple.nombre,
                    tutorSimple.puesto,
                    tutorSimple.carrera,
                    tutorSimple.idUsuario
                );
                tutorEntity.cantidadEstudiantes = tutorSimple.cantidadEstudiantes;
                return tutorEntity;
            });
        } catch (error) {
            throw new Error(`Error al buscar todos los tutores: ${error.message}`);
        }
    }
}

module.exports = TutorMySQLRepository;

