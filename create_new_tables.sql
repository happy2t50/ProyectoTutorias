-- Tabla para temas y actividades
CREATE TABLE IF NOT EXISTS temas_actividades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_tema VARCHAR(255) NOT NULL,
    nombre_actividad VARCHAR(255) NOT NULL,
    tipo_actividad ENUM('individual', 'grupal') NOT NULL,
    periodo_escolar VARCHAR(100) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_tema_actividad_periodo (nombre_tema, nombre_actividad, periodo_escolar)
);

-- Tabla para periodos escolares
CREATE TABLE IF NOT EXISTS periodos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_periodo VARCHAR(100) NOT NULL UNIQUE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    activo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar algunos datos de ejemplo para temas y actividades
INSERT IGNORE INTO temas_actividades (nombre_tema, nombre_actividad, tipo_actividad, periodo_escolar, descripcion) VALUES
('TEMA 1. Unidad de Igualdad de Género', '1.1 Derechos y obligaciones', 'individual', 'Enero-Abril 2024', 'Actividad sobre derechos y obligaciones en igualdad de género'),
('TEMA 2. Inclusión', '2.1 Diversidad e inclusión', 'grupal', 'Enero-Abril 2024', 'Actividad grupal sobre diversidad e inclusión'),
('TEMA 3. Salud, Cultura y Deporte', '3.1 Hábitos saludables', 'individual', 'Enero-Abril 2024', 'Actividad sobre hábitos de vida saludable'),
('TEMA 4. Tutorías', '4.1 Seguimiento académico', 'individual', 'Enero-Abril 2024', 'Actividad de seguimiento del rendimiento académico');

-- Insertar algunos periodos de ejemplo
INSERT IGNORE INTO periodos (nombre_periodo, fecha_inicio, fecha_fin, activo) VALUES
('Enero-Abril 2024', '2024-01-15', '2024-04-30', true),
('Mayo-Agosto 2024', '2024-05-01', '2024-08-31', false),
('Septiembre-Diciembre 2024', '2024-09-01', '2024-12-20', false);
