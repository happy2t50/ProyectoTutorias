const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const models = require("../../../out/persistence/mysql/models");
const DocenteModel = models.DocenteModel;
const PermisoModel = models.PermisoModel;
const MateriaModel = models.MateriaModel;
const DocenteMateriaModel = models.DocenteMateriaModel;
const { Op } = require('sequelize');

const router = express.Router();
router.use(authMiddleware);

// GET /api/docente/dashboard/:idDocente
router.get("/dashboard/:idDocente", async (req, res) => {
    try {
        const { idDocente } = req.params;

        // 1. Obtener la materia(s) del docente
        const docente = await DocenteModel.findByPk(idDocente, {
            include: [{
                model: MateriaModel,
                as: 'materias',
                // Se especifica explícitamente el modelo de la tabla intermedia
                through: { model: DocenteMateriaModel, attributes: [] }
            }]
        });

        let nombreMateria = "No asignada";
        if (docente && docente.materias && docente.materias.length > 0) {
            // Unir los nombres de las materias
            nombreMateria = docente.materias.map(m => m.nombre).join(', ');
        }
        
        // 2. Obtener estadísticas de permisos
        // Usamos Op.like para buscar el idDocente dentro del JSON de materiasSolicitadas
        const docenteFilter = {
            [Op.like]: `%,"idDocente":"${idDocente}"%`
        };

        const totalPermisos = await PermisoModel.count({
            where: {
                materiaSolicitada: docenteFilter
            }
        });

        const permisosPendientes = await PermisoModel.count({
            where: {
                estado: 'pendiente',
                materiaSolicitada: docenteFilter
            }
        });

        const permisosAprobados = await PermisoModel.count({
            where: {
                estado: 'aprobado',
                materiaSolicitada: docenteFilter
            }
        });

        res.status(200).json({
            success: true,
            data: {
                nombreDocente: docente ? docente.nombre : 'Docente Desconocido',
                materia: nombreMateria,
                estadisticas: {
                    total: totalPermisos,
                    pendientes: permisosPendientes,
                    aprobados: permisosAprobados,
                }
            }
        });

    } catch (error) {
        console.error("Error al obtener datos del dashboard del docente:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
});

module.exports = router;
