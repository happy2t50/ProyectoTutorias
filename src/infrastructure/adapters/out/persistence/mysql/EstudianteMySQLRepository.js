const EstudianteRepositoryPort = require('../../../../../domain/ports/out/EstudianteRepositoryPort');
const Estudiante = require('../../../../../domain/entities/Estudiante');
const { sequelize } = require('../../../../config/database');
const { EstudianteModel } = require('./models'); 
class EstudianteMySQLRepository extends EstudianteRepositoryPort {
    async guardar(estudiante) {
        try {
            const query = `
                INSERT INTO estudiantes 
                (matricula, nombre, apellidos, carrera, cuatrimestre, id_tutor, 
                permisos_restantes, permisos_usados, permisos_total, id_usuario)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            await sequelize.query(query, {
                replacements: [
                    estudiante.matricula,
                    estudiante.nombre,
                    estudiante.apellidos,
                    estudiante.carrera,
                    estudiante.cuatrimestre,
                    estudiante.idTutor,
                    estudiante.permisosRestantes,
                    estudiante.permisosUsados,
                    estudiante.permisosTotal,
                    estudiante.idUsuario
                ]
            });

            return await this.buscarPorMatricula(estudiante.matricula);
        } catch (error) {
            throw new Error(`Error al guardar estudiante: ${error.message}`);
        }
    }

    async buscarPorMatricula(matricula) {
        try {
            const query = `
                SELECT e.*, u.username, u.tipo_usuario 
                FROM estudiantes e
                LEFT JOIN usuarios u ON e.id_usuario = u.id
                WHERE e.matricula = ?
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [matricula]
            });

            if (results.length === 0) {
                return null;
            }

            return this.mapToEntity(results[0]);
        } catch (error) {
            throw new Error(`Error al buscar estudiante por matrícula: ${error.message}`);
        }
    }

    async buscarPorTutor(idTutor) {
        try {
            const query = `
                SELECT e.*, u.username, u.tipo_usuario 
                FROM estudiantes e
                LEFT JOIN usuarios u ON e.id_usuario = u.id
                WHERE e.id_tutor = ?
                ORDER BY e.nombre, e.apellidos
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [idTutor]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar estudiantes por tutor: ${error.message}`);
        }
    }
    async buscarPorTutorYGrupo(idTutor, grupo, plan = null) {
        try {
            const whereClause = {
                idTutor: idTutor,
                // ¡IMPORTANTE! Revisa que 'cuatrimestre' sea el campo correcto para el grupo
                cuatrimestre: grupo 
            };

            if (plan) {
                // ¡IMPORTANTE! Revisa que 'carrera' sea el campo correcto para el plan
                whereClause.carrera = plan;
            }

            const estudiantes = await EstudianteModel.findAll({
                where: whereClause,
                order: [['apellidos', 'ASC'], ['nombre', 'ASC']]
            });

            // Devuelve los datos en formato de objeto plano, no como instancias de Sequelize
            return estudiantes.map(e => e.get({ plain: true }));

        } catch (error) {
            console.error(`Error al buscar estudiantes por tutor, grupo y plan:`, error);
            throw error; // Vuelve a lanzar el error para que la ruta lo maneje
        }
    }
    async buscarPorCarrera(carrera) {
        try {
            const query = `
                SELECT e.*, u.username, u.tipo_usuario 
                FROM estudiantes e
                LEFT JOIN usuarios u ON e.id_usuario = u.id
                WHERE e.carrera = ?
                ORDER BY e.nombre, e.apellidos
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [carrera]
            });

            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar estudiantes por carrera: ${error.message}`);
        }
    }

    async buscarTodos() {
        try {
            const query = `
                SELECT e.*, u.username, u.tipo_usuario 
                FROM estudiantes e
                LEFT JOIN usuarios u ON e.id_usuario = u.id
                ORDER BY e.nombre, e.apellidos
            `;
            
            const [results] = await sequelize.query(query);
            return results.map(row => this.mapToEntity(row));
        } catch (error) {
            throw new Error(`Error al buscar todos los estudiantes: ${error.message}`);
        }
    }

    async actualizar(estudiante) {
        try {
            const query = `
                UPDATE estudiantes 
                SET nombre = ?, apellidos = ?, carrera = ?, cuatrimestre = ?, 
                    id_tutor = ?, permisos_restantes = ?, permisos_usados = ?, 
                    permisos_total = ?, updated_at = NOW()
                WHERE matricula = ?
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [
                    estudiante.nombre,
                    estudiante.apellidos,
                    estudiante.carrera,
                    estudiante.cuatrimestre,
                    estudiante.idTutor,
                    estudiante.permisosRestantes,
                    estudiante.permisosUsados,
                    estudiante.permisosTotal,
                    estudiante.matricula
                ]
            });

            if (result.affectedRows === 0) {
                throw new Error('Estudiante no encontrado para actualizar');
            }

            return await this.buscarPorMatricula(estudiante.matricula);
        } catch (error) {
            throw new Error(`Error al actualizar estudiante: ${error.message}`);
        }
    }

    async eliminar(matricula) {
        try {
            const query = `
                DELETE FROM estudiantes WHERE matricula = ?
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [matricula]
            });

            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error al eliminar estudiante: ${error.message}`);
        }
    }

    async actualizarContadorPermisos(matricula, permisosUsados, permisosRestantes) {
        try {
            const query = `
                UPDATE estudiantes 
                SET permisos_usados = ?, permisos_restantes = ?, updated_at = NOW()
                WHERE matricula = ?
            `;
            
            const [result] = await sequelize.query(query, {
                replacements: [permisosUsados, permisosRestantes, matricula]
            });

            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error al actualizar contador de permisos: ${error.message}`);
        }
    }

    async contarTodos() {
        try {
            const query = `
                SELECT COUNT(*) as total FROM estudiantes
            `;
            
            const [results] = await sequelize.query(query);
            return results[0].total;
        } catch (error) {
            throw new Error(`Error al contar todos los estudiantes: ${error.message}`);
        }
    }

    async buscarPorIdUsuario(idUsuario) {
        try {
            const query = `
                SELECT e.*, u.username, u.tipo_usuario 
                FROM estudiantes e
                LEFT JOIN usuarios u ON e.id_usuario = u.id
                WHERE e.id_usuario = ?
            `;
            
            const [results] = await sequelize.query(query, {
                replacements: [idUsuario]
            });

            if (results.length === 0) {
                return null;
            }

            return this.mapToEntity(results[0]);
        } catch (error) {
            throw new Error(`Error al buscar estudiante por ID de usuario: ${error.message}`);
        }
    }

    mapToEntity(row) {
        return new Estudiante(
            row.matricula,
            row.nombre,
            row.apellidos,
            row.carrera,
            row.cuatrimestre,
            row.id_tutor,
            row.permisos_restantes,
            row.permisos_usados,
            row.permisos_total,
            row.id_usuario
        );
    }
async renovarCuatrimestreParaTutorados(idTutor) {
    try {
        
        const estudiantes = await EstudianteModel.findAll({ where: { id_tutor: idTutor } });

        if (estudiantes.length === 0) {
            return { count: 0 }; 
        }

        
        for (const estudiante of estudiantes) {
            
            const numeroCuatrimestre = parseInt(estudiante.cuatrimestre.match(/\d+/)[0]);
            
            if (!isNaN(numeroCuatrimestre)) {
                const nuevoNumero = numeroCuatrimestre + 1;
                
                let nuevoCuatrimestreStr;
                
                switch (nuevoNumero) {
                    case 1: nuevoCuatrimestreStr = '1ro'; break;
                    case 2: nuevoCuatrimestreStr = '2do'; break;
                    case 3: nuevoCuatrimestreStr = '3ro'; break;
                    default: nuevoCuatrimestreStr = `${nuevoNumero}to`;
                }
                estudiante.cuatrimestre = nuevoCuatrimestreStr;
            }

            
            estudiante.permisosUsados = 0;
            estudiante.permisosRestantes = estudiante.permisosTotal; // O un valor fijo como 8

            
            await estudiante.save();
        }

        return { count: estudiantes.length };

    } catch (error) {
        console.error(`Error al renovar cuatrimestre para tutorados de ${idTutor}:`, error);
        throw error; 
    }
}

    async buscarTodos() {
        try {
            const estudiantes = await EstudianteModel.findAll();
            return estudiantes.map(estudiante => this.mapToEntity(estudiante));
        } catch (error) {
            throw new Error(`Error al buscar todos los estudiantes: ${error.message}`);
        }
    }
}

module.exports = EstudianteMySQLRepository;

