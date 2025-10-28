(async () => {
  try {
    const path = require('path');
    const modelsPath = path.join(__dirname, '..', 'src', 'infrastructure', 'adapters', 'out', 'persistence', 'mysql', 'models');
    const models = require(modelsPath);
    const { sequelize, DocenteModel, MateriaModel, DocenteMateriaModel } = models;

    await sequelize.authenticate();
    console.log('✅ Conexión OK');

    const [docentesCount, materiasCount, relsCount] = await Promise.all([
      DocenteModel.count(),
      MateriaModel.count(),
      DocenteMateriaModel.count()
    ]);

    console.log(`Docentes: ${docentesCount}, Materias: ${materiasCount}, Relaciones docente_materia: ${relsCount}`);

    const docentes = await DocenteModel.findAll({ limit: 20, raw: true });
    const materias = await MateriaModel.findAll({ limit: 20, raw: true });
    const rels = await DocenteMateriaModel.findAll({ limit: 50, raw: true });

    console.log('\n--- Ejemplo docentes (hasta 20) ---');
    console.dir(docentes, { depth: 4 });

    console.log('\n--- Ejemplo materias (hasta 20) ---');
    console.dir(materias, { depth: 4 });

    console.log('\n--- Ejemplo relaciones docente_materia (hasta 50) ---');
    console.dir(rels, { depth: 4 });

    // Mostrar un join simple por SQL para corroborar
    const [rows] = await sequelize.query(`SELECT dm.docente_id AS docenteId, dm.materia_id AS materiaId, d.nombre AS docenteNombre, m.nombre AS materiaNombre FROM docente_materia dm LEFT JOIN docentes d ON dm.docente_id = d.id LEFT JOIN materias m ON dm.materia_id = m.id LIMIT 50`);
    console.log('\n--- JOIN directo (docente_materia + docentes + materias) ---');
    console.dir(rows, { depth: 4 });

    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err.message);
    console.error(err);
    process.exit(1);
  }
})();
