const express = require("express");
const PDFDocument = require("pdfkit");
const authMiddleware = require("../middleware/authMiddleware");
const { sequelize } = require("../../../../config/database");

const PermisoMySQLRepository = require("../../../out/persistence/mysql/PermisoMySQLRepository");
const EstudianteMySQLRepository = require("../../../out/persistence/mysql/EstudianteMySQLRepository");
const ActividadMySQLRepository = require("../../../out/persistence/mysql/ActividadMySQLRepository");
const TutorMySQLRepository = require("../../../out/persistence/mysql/TutorMySQLRepository");

const router = express.Router();


const permisoRepository = new PermisoMySQLRepository();
const estudianteRepository = new EstudianteMySQLRepository();
const actividadRepository = new ActividadMySQLRepository();
const tutorRepository = new TutorMySQLRepository();

function drawTable(doc, table, startY) {
  let y = startY;
  const rowHeight = 100;
  const colWidths = [80, 100, 160, 100, 120];
  const startX = doc.page.margins.left;
  const tableBottom = y + (table.length * rowHeight);

  
  doc.font('Helvetica').fontSize(10);
  for (let i = 0; i < table.length + 1; i++) {
    const currentY = y + (i * rowHeight);
    doc.moveTo(startX, currentY)
      .lineTo(startX + colWidths.reduce((a, b) => a + b, 0), currentY)
      .stroke();
  }

  // Dibuja las líneas verticales para cada columna
  let currentX = startX;
  for (let i = 0; i < colWidths.length + 1; i++) {
    doc.moveTo(currentX, startY)
      .lineTo(currentX, tableBottom)
      .stroke();
    if (i < colWidths.length) {
      currentX += colWidths[i];
    }
  }

  // Escribe el texto de las celdas
  let cellY = startY;
  table.forEach((row, i) => {
    const isHeader = i === 0;
    doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
    let cellX = startX;
    row.forEach((cell, j) => {
      doc.text(cell, cellX + 5, cellY + 8, {
        width: colWidths[j] - 10,
        align: 'left'
      });
      cellX += colWidths[j];
    });
    cellY += rowHeight;
  });
}

router.use(authMiddleware);

/**
 * @route GET /api/reportes/tutor/:idTutor/pdf
 * @description Genera un reporte PDF completo para un tutor.
 */
router.get("/tutor/:idTutor/pdf", async (req, res) => {
  try {
    const { idTutor } = req.params;
    const isAuthorizedTutor = req.user.tipoUsuario === "tutor" && req.user.username === idTutor;
    const isAdmin = req.user.tipoUsuario === "admin";
    if (!isAuthorizedTutor && !isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const tutor = await tutorRepository.buscarPorId(idTutor);
    const nombreTutor = tutor ? tutor.nombre : idTutor;

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Reporte_Tutor_${nombreTutor}_${Date.now()}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    doc.fontSize(24).text("Reporte de Gestión de Tutorías", { align: "center" });
    doc.fontSize(14).text(`Tutor: ${nombreTutor}`, { align: "center" });
    doc.moveDown(2);

    // Estudiantes Asignados
    doc.fontSize(16).text("Estudiantes Asignados", { underline: true });
    doc.moveDown(0.5);
    const estudiantes = await estudianteRepository.buscarPorTutor(idTutor);
    if (estudiantes && estudiantes.length > 0) {
      estudiantes.forEach((est, index) => {
        doc.font('Helvetica-Bold').fontSize(12).text(`${index + 1}. ${est.nombre} ${est.apellidos}`);
        doc.font('Helvetica').fontSize(10).text(`   Matrícula: ${est.matricula}`);
        doc.text(`   Carrera: ${est.carrera}, Cuatrimestre: ${est.cuatrimestre}`);
        doc.text(`   Permisos: ${est.permisosUsados} usados de ${est.permisosTotal}`);
        doc.moveDown(0.5);
      });
    } else {
      doc.fontSize(12).text("No hay estudiantes asignados a este tutor.");
    }
    doc.moveDown();

    // Permisos Gestionados
    doc.fontSize(16).text("Permisos Gestionados", { underline: true });
    doc.moveDown(0.5);
    const permisos = await permisoRepository.buscarHistorialPorTutor(idTutor);
    if (permisos && permisos.length > 0) {
        // (La lógica para dibujar la tabla de permisos podría ir aquí si se desea)
        permisos.forEach((perm) => {
            doc.font('Helvetica-Bold').fontSize(12).text(`Estudiante: ${perm.nombreEstudiante} (${perm.matriculaEstudiante})`);
            doc.font('Helvetica').fontSize(10).text(`   Fecha Permiso: ${new Date(perm.fechaPermiso).toLocaleDateString()}, Motivo: ${perm.motivo}, Estado: ${perm.estado}`);
            if (perm.comentarioTutor) doc.text(`   Comentario: ${perm.comentarioTutor}`);
            doc.moveDown(0.5);
        });
    } else {
      doc.fontSize(12).text("No hay permisos gestionados por este tutor.");
    }
    doc.moveDown();

    // Actividades Tutoriales
    doc.fontSize(16).text("Actividades Tutoriales", { underline: true });
    doc.moveDown(0.5);
    const actividades = await actividadRepository.buscarPorTutor(idTutor);
    if (actividades && actividades.length > 0) {
        actividades.forEach((act) => {
            doc.font('Helvetica-Bold').fontSize(12).text(`Tema: ${act.tema}`);
            doc.font('Helvetica').fontSize(10).text(`   Actividad: ${act.actividad}`);
            doc.text(`   Fecha: ${new Date(act.fecha).toLocaleDateString()}, Tipo: ${act.tipoTutoria}`);
            doc.moveDown(0.5);
        });
    } else {
      doc.fontSize(12).text("No hay actividades tutoriales registradas para este tutor.");
    }
    doc.moveDown();

    doc.end();
  } catch (error) {
    console.error("Error al generar reporte PDF:", error);
    if (!res.headersSent) {
        res.status(500).json({ message: "Error interno del servidor al generar el reporte." });
    }
  }
});

/**
 * @route GET /api/reportes/tutor/:idTutor/asistencia
 * @description Genera una lista de asistencia en PDF para los estudiantes de un tutor.
 */
router.get("/tutor/:idTutor/asistencia", async (req, res) => {
  try {
    const { idTutor } = req.params;
    const { grupo, plan } = req.query;

    const isAuthorizedTutor = req.user.tipoUsuario === "tutor" && req.user.username === idTutor;
    const isAdmin = req.user.tipoUsuario === "admin";
    if (!isAuthorizedTutor && !isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const tutor = await tutorRepository.buscarPorId(idTutor);
    const nombreTutor = tutor ? tutor.nombre : idTutor;

    let estudiantes;
    if (grupo) {
      estudiantes = await estudianteRepository.buscarPorTutorYGrupo(idTutor, grupo, plan);
    } else {
      estudiantes = await estudianteRepository.buscarPorTutor(idTutor);
    }

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Lista_Asistencia_${nombreTutor}`;
    if (grupo) filename += `_Grupo_${grupo}`;
    if (plan) filename += `_Plan_${plan}`;
    filename += '.pdf';
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    doc.fontSize(20).text("Lista de Asistencia", { align: "center" });
    doc.fontSize(14).text(`Tutor: ${nombreTutor}`, { align: "center" });
    if (grupo) {
      let subtitulo = `Grupo: ${grupo}`;
      if (plan) subtitulo += ` - Plan: ${plan}`;
      doc.fontSize(12).text(subtitulo, { align: "center" });
    }
    doc.moveDown(2);

    if (estudiantes && estudiantes.length > 0) {
      const tableData = [
        ["#", "Matrícula", "Nombre Completo", "Carrera", "Firma"],
        ...estudiantes.map((est, index) => [
          (index + 1).toString(),
          est.matricula,
          `${est.nombre} ${est.apellidos}`,
          est.carrera,
          ""
        ])
      ];
      // Llama a la nueva función para dibujar la tabla
      drawTable(doc, tableData, doc.y);
    } else {
      doc.fontSize(12).text("No se encontraron estudiantes que coincidan con los filtros seleccionados.", { align: "center" });
    }

    doc.end();

  } catch (error) {
    console.error("Error al generar lista de asistencia PDF:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error interno del servidor al generar la lista de asistencia." });
    }
  }
});

/**
 * @route GET /api/reportes/permisos/pdf
 * @description Genera un reporte PDF de todos los permisos del periodo actual.
 */
router.get("/permisos/pdf", async (req, res) => {
  try {
    const isAdmin = req.user.tipoUsuario === "admin" || req.user.tipoUsuario === "encargado_criterio";
    if (!isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Reporte_Permisos_${Date.now()}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    // Encabezado del reporte
    doc.fontSize(24).text("Reporte de Permisos", { align: "center" });
    doc.fontSize(14).text("Exportar todos los permisos del periodo actual", { align: "center" });
    doc.moveDown(2);

    // Obtener todos los permisos
    const permisos = await permisoRepository.buscarTodos();
    
    if (permisos && permisos.length > 0) {
      // Estadísticas generales
      const totalPermisos = permisos.length;
      const permisosAprobados = permisos.filter(p => p.estado === 'aprobado').length;
      const permisosPendientes = permisos.filter(p => p.estado === 'pendiente').length;
      const permisosRechazados = permisos.filter(p => p.estado === 'rechazado').length;

      doc.fontSize(16).text("Resumen Estadístico", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Total de permisos: ${totalPermisos}`);
      doc.text(`Permisos aprobados: ${permisosAprobados} (${((permisosAprobados/totalPermisos)*100).toFixed(1)}%)`);
      doc.text(`Permisos pendientes: ${permisosPendientes} (${((permisosPendientes/totalPermisos)*100).toFixed(1)}%)`);
      doc.text(`Permisos rechazados: ${permisosRechazados} (${((permisosRechazados/totalPermisos)*100).toFixed(1)}%)`);
      doc.moveDown(2);

      // Tabla de permisos
      doc.fontSize(16).text("Detalle de Permisos", { underline: true });
      doc.moveDown(0.5);

      const tableData = [
        ["Estudiante", "Matrícula", "Fecha", "Motivo", "Estado"],
        ...permisos.map(permiso => [
          permiso.nombreEstudiante || "N/A",
          permiso.matriculaEstudiante || "N/A",
          new Date(permiso.fechaPermiso).toLocaleDateString(),
          permiso.motivo || "N/A",
          permiso.estado || "N/A"
        ])
      ];

      drawTable(doc, tableData, doc.y);
    } else {
      doc.fontSize(12).text("No se encontraron permisos en el sistema.", { align: "center" });
    }

    doc.end();
  } catch (error) {
    console.error("Error al generar reporte de permisos:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error interno del servidor al generar el reporte." });
    }
  }
});

/**
 * @route GET /api/reportes/actividades/pdf
 * @description Genera un reporte PDF de todas las actividades tutoriales registradas.
 */
router.get("/actividades/pdf", async (req, res) => {
  try {
    const isAdmin = req.user.tipoUsuario === "admin" || req.user.tipoUsuario === "encargado_criterio";
    if (!isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Reporte_Actividades_${Date.now()}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    // Encabezado del reporte
    doc.fontSize(24).text("Reporte de Actividades Tutoriales", { align: "center" });
    doc.fontSize(14).text("Exportar actividades tutoriales registradas", { align: "center" });
    doc.moveDown(2);

    // Obtener todas las actividades
    const actividades = await actividadRepository.buscarTodos();
    
    // Obtener también los temas y actividades configurados
    const [temasActividades] = await sequelize.query(`
      SELECT * FROM temas_actividades 
      ORDER BY nombre_tema, nombre_actividad
    `);
    
    if (actividades && actividades.length > 0) {
      // Estadísticas generales
      const totalActividades = actividades.length;
      const actividadesIndividuales = actividades.filter(a => a.tipoTutoria === 'individual').length;
      const actividadesGrupales = actividades.filter(a => a.tipoTutoria === 'grupal').length;

      doc.fontSize(16).text("Resumen Estadístico", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Total de actividades realizadas: ${totalActividades}`);
      doc.text(`Actividades individuales: ${actividadesIndividuales} (${((actividadesIndividuales/totalActividades)*100).toFixed(1)}%)`);
      doc.text(`Actividades grupales: ${actividadesGrupales} (${((actividadesGrupales/totalActividades)*100).toFixed(1)}%)`);
      doc.text(`Total de temas/actividades configurados: ${temasActividades ? temasActividades.length : 0}`);
      doc.moveDown(2);

      // Tabla de actividades realizadas
      doc.fontSize(16).text("Actividades Tutoriales Realizadas", { underline: true });
      doc.moveDown(0.5);

      const tableData = [
        ["Tutor", "Tema", "Actividad", "Fecha", "Tipo"],
        ...actividades.map(actividad => [
          actividad.nombreTutor || "N/A",
          actividad.tema || "N/A",
          actividad.actividad || "N/A",
          new Date(actividad.fecha).toLocaleDateString(),
          actividad.tipoTutoria || "N/A"
        ])
      ];

      drawTable(doc, tableData, doc.y);
      doc.moveDown(2);
    } else {
      doc.fontSize(12).text("No se encontraron actividades realizadas en el sistema.", { align: "center" });
      doc.moveDown(2);
    }

    // Sección de temas y actividades configurados
    if (temasActividades && temasActividades.length > 0) {
      doc.fontSize(16).text("Temas y Actividades Configurados", { underline: true });
      doc.moveDown(0.5);

      const temasTableData = [
        ["Tema", "Actividad", "Tipo", "Periodo", "Descripción"],
        ...temasActividades.map(tema => [
          tema.nombre_tema || "N/A",
          tema.nombre_actividad || "N/A",
          tema.tipo_actividad || "N/A",
          tema.periodo_escolar || "N/A",
          (tema.descripcion || "N/A").substring(0, 30) + (tema.descripcion && tema.descripcion.length > 30 ? "..." : "")
        ])
      ];

      drawTable(doc, temasTableData, doc.y);
    } else {
      doc.fontSize(12).text("No se encontraron temas y actividades configurados.", { align: "center" });
    }

    doc.end();
  } catch (error) {
    console.error("Error al generar reporte de actividades:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error interno del servidor al generar el reporte." });
    }
  }
});

/**
 * @route GET /api/reportes/usuarios/pdf
 * @description Genera un reporte PDF de la lista de usuarios del sistema.
 */
router.get("/usuarios/pdf", async (req, res) => {
  try {
    const isAdmin = req.user.tipoUsuario === "admin" || req.user.tipoUsuario === "encargado_criterio";
    if (!isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Reporte_Usuarios_${Date.now()}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    // Encabezado del reporte
    doc.fontSize(24).text("Reporte de Usuarios del Sistema", { align: "center" });
    doc.fontSize(14).text("Exportar lista completa de usuarios registrados", { align: "center" });
    doc.moveDown(2);

    // Obtener todos los tipos de usuarios
    const estudiantes = await estudianteRepository.buscarTodos();
    const tutores = await tutorRepository.buscarTodos();
    
    // Obtener usuarios directamente de la base de datos
    const { sequelize } = require('../../../../config/database');
    const [usuarios] = await sequelize.query(`
      SELECT id, username, tipo_usuario, created_at 
      FROM usuarios 
      ORDER BY tipo_usuario, username
    `);

    // Estadísticas generales
    doc.fontSize(16).text("Resumen Estadístico", { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12);
    doc.text(`Total de usuarios registrados: ${usuarios ? usuarios.length : 0}`);
    doc.text(`Total de estudiantes: ${estudiantes ? estudiantes.length : 0}`);
    doc.text(`Total de tutores: ${tutores ? tutores.length : 0}`);
    
    // Contar por tipo de usuario
    const usuariosPorTipo = usuarios.reduce((acc, usuario) => {
      acc[usuario.tipo_usuario] = (acc[usuario.tipo_usuario] || 0) + 1;
      return acc;
    }, {});
    
    Object.entries(usuariosPorTipo).forEach(([tipo, cantidad]) => {
      doc.text(`${tipo}: ${cantidad}`);
    });
    
    doc.moveDown(2);

    // Sección de Todos los Usuarios
    if (usuarios && usuarios.length > 0) {
      doc.fontSize(16).text("Usuarios Registrados", { underline: true });
      doc.moveDown(0.5);

      const usuariosTableData = [
        ["ID", "Usuario", "Tipo", "Fecha Registro"],
        ...usuarios.map(usuario => [
          usuario.id || "N/A",
          usuario.username || "N/A",
          usuario.tipo_usuario || "N/A",
          new Date(usuario.created_at).toLocaleDateString() || "N/A"
        ])
      ];

      drawTable(doc, usuariosTableData, doc.y);
      doc.moveDown(2);
    }

    // Sección de Estudiantes
    if (estudiantes && estudiantes.length > 0) {
      doc.fontSize(16).text("Detalle de Estudiantes", { underline: true });
      doc.moveDown(0.5);

      const estudiantesTableData = [
        ["Matrícula", "Nombre", "Carrera", "Cuatrimestre"],
        ...estudiantes.map(estudiante => [
          estudiante.matricula || "N/A",
          `${estudiante.nombre} ${estudiante.apellidos}` || "N/A",
          estudiante.carrera || "N/A",
          estudiante.cuatrimestre?.toString() || "N/A"
        ])
      ];

      drawTable(doc, estudiantesTableData, doc.y);
      doc.moveDown(2);
    }

    // Sección de Tutores
    if (tutores && tutores.length > 0) {
      doc.fontSize(16).text("Detalle de Tutores", { underline: true });
      doc.moveDown(0.5);

      const tutoresTableData = [
        ["ID", "Nombre", "Puesto", "Carrera"],
        ...tutores.map(tutor => [
          tutor.id || "N/A",
          tutor.nombre || "N/A",
          tutor.puesto || "N/A",
          tutor.carrera || "N/A"
        ])
      ];

      drawTable(doc, tutoresTableData, doc.y);
    }

    doc.end();
  } catch (error) {
    console.error("Error al generar reporte de usuarios:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error interno del servidor al generar el reporte." });
    }
  }
});

/**
 * @route GET /api/reportes/estadisticas/pdf
 * @description Genera un reporte PDF con estadísticas generales del sistema.
 */
router.get("/estadisticas/pdf", async (req, res) => {
  try {
    const isAdmin = req.user.tipoUsuario === "admin" || req.user.tipoUsuario === "encargado_criterio";
    if (!isAdmin) {
      return res.status(403).json({ message: "Acceso denegado." });
    }

    const doc = new PDFDocument({ margin: 50 });
    let filename = `Estadisticas_Generales_${Date.now()}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader("Content-disposition", `attachment; filename*=UTF-8''${filename}`);
    res.setHeader("Content-type", "application/pdf");
    doc.pipe(res);

    // Encabezado del reporte
    doc.fontSize(24).text("Reporte Consolidado del Sistema", { align: "center" });
    doc.fontSize(14).text("Reporte completo con todas las estadísticas y datos del sistema", { align: "center" });
    doc.moveDown(2);

    // Obtener todos los datos
    const estudiantes = await estudianteRepository.buscarTodos();
    const tutores = await tutorRepository.buscarTodos();
    const permisos = await permisoRepository.buscarTodos();
    const actividades = await actividadRepository.buscarTodos();
    
    // Obtener usuarios directamente de la base de datos
    const [usuariosDB] = await sequelize.query(`
      SELECT id, username, tipo_usuario, created_at 
      FROM usuarios 
      ORDER BY tipo_usuario, username
    `);

    // Calcular estadísticas
    const totalEstudiantes = estudiantes ? estudiantes.length : 0;
    const totalTutores = tutores ? tutores.length : 0;
    const totalPermisos = permisos ? permisos.length : 0;
    const totalActividades = actividades ? actividades.length : 0;
    const totalUsuarios = usuariosDB ? usuariosDB.length : 0;

    const permisosAprobados = permisos ? permisos.filter(p => p.estado === 'aprobado').length : 0;
    const permisosPendientes = permisos ? permisos.filter(p => p.estado === 'pendiente').length : 0;
    const permisosRechazados = permisos ? permisos.filter(p => p.estado === 'rechazado').length : 0;

    const actividadesIndividuales = actividades ? actividades.filter(a => a.tipoTutoria === 'individual').length : 0;
    const actividadesGrupales = actividades ? actividades.filter(a => a.tipoTutoria === 'grupal').length : 0;

    // ========== SECCIÓN 1: ESTADÍSTICAS GENERALES ==========
    doc.fontSize(20).text("1. ESTADÍSTICAS GENERALES", { underline: true });
    doc.moveDown(0.5);

    doc.fontSize(14);
    doc.text(`Total de Usuarios Registrados: ${totalUsuarios}`);
    doc.text(`Total de Estudiantes: ${totalEstudiantes}`);
    doc.text(`Total de Tutores: ${totalTutores}`);
    doc.text(`Total de Permisos: ${totalPermisos}`);
    doc.text(`Total de Actividades: ${totalActividades}`);
    doc.moveDown(2);

    // ========== SECCIÓN 2: REPORTE DE PERMISOS ==========
    doc.fontSize(20).text("2. REPORTE DE PERMISOS", { underline: true });
    doc.moveDown(0.5);

    if (permisos && permisos.length > 0) {
      doc.fontSize(14);
      doc.text(`Permisos Aprobados: ${permisosAprobados} (${((permisosAprobados/totalPermisos)*100).toFixed(1)}%)`);
      doc.text(`Permisos Pendientes: ${permisosPendientes} (${((permisosPendientes/totalPermisos)*100).toFixed(1)}%)`);
      doc.text(`Permisos Rechazados: ${permisosRechazados} (${((permisosRechazados/totalPermisos)*100).toFixed(1)}%)`);
      doc.moveDown(1);

      // Tabla de permisos recientes (últimos 10)
      doc.fontSize(16).text("Permisos Recientes", { underline: true });
      doc.moveDown(0.5);
      
      const permisosRecientes = permisos.slice(0, 10);
      const permisosTableData = [
        ["Estudiante", "Fecha", "Motivo", "Estado"],
        ...permisosRecientes.map(permiso => [
          permiso.nombreEstudiante || "N/A",
          new Date(permiso.fechaSolicitud).toLocaleDateString(),
          permiso.motivo || "N/A",
          permiso.estado || "N/A"
        ])
      ];

      drawTable(doc, permisosTableData, doc.y);
      doc.moveDown(2);
    } else {
      doc.fontSize(12).text("No se encontraron permisos en el sistema.");
      doc.moveDown(2);
    }

    // ========== SECCIÓN 3: REPORTE DE ACTIVIDADES ==========
    doc.fontSize(20).text("3. REPORTE DE ACTIVIDADES", { underline: true });
    doc.moveDown(0.5);

    if (actividades && actividades.length > 0) {
      doc.fontSize(14);
      doc.text(`Actividades Individuales: ${actividadesIndividuales} (${((actividadesIndividuales/totalActividades)*100).toFixed(1)}%)`);
      doc.text(`Actividades Grupales: ${actividadesGrupales} (${((actividadesGrupales/totalActividades)*100).toFixed(1)}%)`);
      doc.moveDown(1);

      // Tabla de actividades recientes (últimas 10)
      doc.fontSize(16).text("Actividades Recientes", { underline: true });
      doc.moveDown(0.5);
      
      const actividadesRecientes = actividades.slice(0, 10);
      const actividadesTableData = [
        ["Tema", "Actividad", "Fecha", "Tipo"],
        ...actividadesRecientes.map(actividad => [
          actividad.tema || "N/A",
          actividad.actividad || "N/A",
          new Date(actividad.fecha).toLocaleDateString(),
          actividad.tipoTutoria || "N/A"
        ])
      ];

      drawTable(doc, actividadesTableData, doc.y);
      doc.moveDown(2);
    } else {
      doc.fontSize(12).text("No se encontraron actividades en el sistema.");
      doc.moveDown(2);
    }

    // ========== SECCIÓN 4: REPORTE DE USUARIOS ==========
    doc.fontSize(20).text("4. REPORTE DE USUARIOS", { underline: true });
    doc.moveDown(0.5);

    if (usuariosDB && usuariosDB.length > 0) {
      // Contar por tipo de usuario
      const usuariosPorTipo = usuariosDB.reduce((acc, usuario) => {
        acc[usuario.tipo_usuario] = (acc[usuario.tipo_usuario] || 0) + 1;
        return acc;
      }, {});
      
      doc.fontSize(14);
      doc.text("Distribución por tipo de usuario:");
      Object.entries(usuariosPorTipo).forEach(([tipo, cantidad]) => {
        doc.text(`${tipo}: ${cantidad} (${((cantidad/totalUsuarios)*100).toFixed(1)}%)`);
      });
      doc.moveDown(1);

      // Tabla de usuarios recientes (últimos 15)
      doc.fontSize(16).text("Usuarios Registrados Recientemente", { underline: true });
      doc.moveDown(0.5);
      
      const usuariosRecientes = usuariosDB.slice(0, 15);
      const usuariosTableData = [
        ["Usuario", "Tipo", "Fecha Registro"],
        ...usuariosRecientes.map(usuario => [
          usuario.username || "N/A",
          usuario.tipo_usuario || "N/A",
          new Date(usuario.created_at).toLocaleDateString() || "N/A"
        ])
      ];

      drawTable(doc, usuariosTableData, doc.y);
      doc.moveDown(2);
    }

    // ========== PIE DE PÁGINA ==========
    doc.fontSize(10);
    doc.text(`Reporte consolidado generado el: ${new Date().toLocaleString()}`, { align: "center" });
    doc.text(`Usuario: ${req.user.username}`, { align: "center" });

    doc.end();
  } catch (error) {
    console.error("Error al generar reporte consolidado:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error interno del servidor al generar el reporte." });
    }
  }
});

module.exports = router;
