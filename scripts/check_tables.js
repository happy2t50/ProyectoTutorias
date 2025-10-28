const path = require('path');
const modelsPath = path.resolve(__dirname, '../src/infrastructure/adapters/out/persistence/mysql/models');
const m = require(modelsPath);

(async () => {
  try {
    console.log('Using sequelize instance from:', modelsPath);
    // SHOW COLUMNS returns array of objects
    const [docentesCols] = await m.sequelize.query('SHOW COLUMNS FROM `docentes`');
    console.log('\n=== columnas de docentes ===');
    console.log(JSON.stringify(docentesCols, null, 2));

    const [materiasCols] = await m.sequelize.query('SHOW COLUMNS FROM `materias`');
    console.log('\n=== columnas de materias ===');
    console.log(JSON.stringify(materiasCols, null, 2));

    const [dmCols] = await m.sequelize.query('SHOW COLUMNS FROM `docente_materia`');
    console.log('\n=== columnas de docente_materia ===');
    console.log(JSON.stringify(dmCols, null, 2));

    const [sampleDocentes] = await m.sequelize.query('SELECT * FROM `docentes` LIMIT 5');
    console.log('\n=== sample docentes (first 5 rows) ===');
    console.log(JSON.stringify(sampleDocentes, null, 2));

    const [sampleDM] = await m.sequelize.query('SELECT * FROM `docente_materia` LIMIT 5');
    console.log('\n=== sample docente_materia (first 5 rows) ===');
    console.log(JSON.stringify(sampleDM, null, 2));

    const [sampleMaterias] = await m.sequelize.query('SELECT * FROM `materias` LIMIT 5');
    console.log('\n=== sample materias (first 5 rows) ===');
    console.log(JSON.stringify(sampleMaterias, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('ERROR running checks:', err && err.message ? err.message : err);
    if (err && err.stack) console.error(err.stack);
    process.exit(1);
  }
})();
