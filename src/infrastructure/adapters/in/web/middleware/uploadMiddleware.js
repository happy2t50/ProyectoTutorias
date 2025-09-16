const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Directorio donde se guardarán las evidencias
// Corregir la ruta para que apunte correctamente a la carpeta uploads/evidencias
const uploadDir = path.join(__dirname, '../../../uploads/evidencias'); // <--- CAMBIO AQUÍ: Añadido un nivel más

// Asegurarse de que el directorio de subida exista
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de almacenamiento de Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Crear un nombre de archivo único para evitar colisiones
        // Formato: evidencia-[timestamp]-[nombre_original]
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, `evidencia-${uniqueSuffix}${extension}`);
    }
});

// Filtro de archivos para aceptar solo ciertos tipos (ej. imágenes y PDF)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
        return cb(null, true);
    }
    cb(new Error('Error: Tipo de archivo no soportado. Solo se permiten imágenes (jpeg, png) y PDF.'));
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de 5MB por archivo
    fileFilter: fileFilter
});

module.exports = upload;

