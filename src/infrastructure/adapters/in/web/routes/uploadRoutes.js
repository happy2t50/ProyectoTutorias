const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

// Aplicar autenticación para asegurarse de que solo usuarios logueados puedan subir archivos
router.use(authMiddleware);

// Ruta para subir un solo archivo de evidencia
// El 'evidencia' en upload.single('evidencia') debe coincidir con el nombre del campo en el FormData del frontend
router.post('/evidencia', upload.single('evidencia'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No se ha subido ningún archivo.' });
        }

        // Devolvemos la información del archivo guardado, especialmente la ruta
        res.status(201).json({
            success: true,
            message: 'Archivo subido exitosamente.',
            // Construimos la ruta que se guardará en la base de datos
            rutaEvidencia: `/uploads/evidencias/${req.file.filename}`
        });

    } catch (error) {
        console.error('Error en la subida de archivo:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
