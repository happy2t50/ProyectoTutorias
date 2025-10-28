const path = require('path');
const modelsPath = path.resolve(__dirname, '../src/infrastructure/adapters/out/persistence/mysql/models');
const m = require(modelsPath);

(async () => {
  try {
    console.log('Seeding docente_materia (will INSERT IGNORE)');
    const mappings = [
      ['docente001', 1],
      ['docente002', 2],
      ['docente003', 3],
      ['docente004', 4],
      ['docente005', 5]
    ];

    for (const [docenteId, materiaId] of mappings) {
      const sql = `INSERT IGNORE INTO docente_materia (docente_id, materia_id) VALUES (:docenteId, :materiaId)`;
      await m.sequelize.query(sql, { replacements: { docenteId, materiaId } });
      console.log(`Inserted mapping: ${docenteId} -> ${materiaId}`);
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('ERROR seeding:', err && err.message ? err.message : err);
    if (err && err.stack) console.error(err.stack);
    process.exit(1);
  }
})();
