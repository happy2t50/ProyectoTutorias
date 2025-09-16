const MateriaModel = require("./models/MateriaModel");

class MateriaMySQLRepository {
    async buscarTodas() {
        try {
            // Usamos findAll() para obtener todas las materias de la tabla
            const materias = await MateriaModel.findAll({
                order: [['nombre', 'ASC']] // Ordenarlas alfabéticamente
            });
            return materias;
        } catch (error) {
            // Lanza un error para que la capa superior (la ruta) lo capture
            throw new Error(`Error al buscar todas las materias: ${error.message}`);
        }
    }
}

module.exports = MateriaMySQLRepository;
