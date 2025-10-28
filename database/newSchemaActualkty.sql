create database sistema_gestion_permisos;

use sistema_gestion_permisos;

CREATE USER 'javieryfernando'@'localhost' IDENTIFIED BY 'estancia2';

GRANT ALL PRIVILEGES ON sistema_gestion_permisos.* TO 'javieryfernando'@'localhost';

flush privileges;

ALTER TABLE permisos
ADD COLUMN fecha_eliminacion DATE NULL;


ALTER TABLE permisos
ADD COLUMN permiso_original_id INT NULL;

ALTER TABLE permisos
ADD COLUMN eliminado_por_estudiante BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE usuarios (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('estudiante', 'tutor', 'docente', 'encargado_criterio') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de estudiantes
CREATE TABLE estudiantes (
    matricula VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    carrera VARCHAR(100) NOT NULL,
    cuatrimestre VARCHAR(10) NOT NULL,
    id_tutor VARCHAR(50)  NULL,
    permisos_restantes INT DEFAULT 8,
    permisos_usados INT DEFAULT 0,
    permisos_total INT DEFAULT 8,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
FOREIGN KEY (id_tutor) REFERENCES tutores(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE

);
 


-- Tabla de tutores
CREATE TABLE tutores (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    puesto VARCHAR(100) NOT NULL,
    carrera VARCHAR(100) NOT NULL,
    estudiantes_asignados INT DEFAULT 0,
    permisos_pendientes INT DEFAULT 0,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 1. Crear la tabla docentes
CREATE TABLE docentes (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    materia VARCHAR(100) NOT NULL,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT docentes_ibfk_1 FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 2. Insertar datos (solo una vez)
INSERT INTO docentes (id, nombre, materia, id_usuario, created_at, updated_at) VALUES
('docente001', 'Roberto Sánchez', 'Programación Avanzada', 'user_003', NOW(), NOW());

-- 3. Ver la estructura de la tabla
	 

-- Tabla de encargados de criterio
CREATE TABLE encargados_criterio (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de permisos
CREATE TABLE permisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricula_estudiante VARCHAR(20) NOT NULL,
    nombre_estudiante VARCHAR(200) NOT NULL,
    fecha_solicitud DATE NOT NULL,
    fecha_permiso DATE NOT NULL,
    motivo ENUM('cita_medica', 'tramite_personal', 'emergencia_familiar', 'evento_academico', 'otro') NOT NULL,
    descripcion TEXT NOT NULL,
    estado ENUM('pendiente', 'aprobado', 'rechazado', 'modificar') DEFAULT 'pendiente',
    comentario_tutor TEXT,
    fecha_respuesta DATE,
    id_tutor_responsable VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (matricula_estudiante) REFERENCES estudiantes(matricula) ON DELETE CASCADE,
    FOREIGN KEY (id_tutor_responsable) REFERENCES tutores(id) ON DELETE CASCADE
);

-- Tabla de periodos escolares
CREATE TABLE IF NOT EXISTS periodos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_periodo VARCHAR(100) NOT NULL UNIQUE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    activo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de temas y actividades (agenda)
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
-- Tabla de actividades tutoriales
CREATE TABLE actividades_tutoriales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tema VARCHAR(200) NOT NULL,
    actividad VARCHAR(200) NOT NULL,
    fecha DATE NOT NULL,
    objetivo TEXT NOT NULL,
    desarrollo TEXT NOT NULL,
    observaciones TEXT,
    id_tutor VARCHAR(50) NOT NULL,
    tipo_tutoria ENUM('individual', 'grupal') NOT NULL,
    asunto_individual VARCHAR(200),
    grupo_grupal VARCHAR(100),
    periodo_escolar VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_tutor) REFERENCES tutores(id) ON DELETE CASCADE
);

-- Tabla de evidencias
CREATE TABLE evidencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_actividad INT NOT NULL,
    tipo_evidencia ENUM('imagen', 'pdf', 'documento') NOT NULL,
    url_archivo VARCHAR(500) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_actividad) REFERENCES actividades_tutoriales(id) ON DELETE CASCADE
);

CREATE TABLE listas_asistencia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_actividad INT NOT NULL,
    fecha DATE NOT NULL,
    url_archivo_escaneado VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_actividad) REFERENCES actividades_tutoriales(id) ON DELETE CASCADE
);

-- Tabla de reporte de rezago
CREATE TABLE reporte_rezago (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricula_estudiante VARCHAR(20) NOT NULL,
    detalles_rezago TEXT NOT NULL,
    fecha_registro DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (matricula_estudiante) REFERENCES estudiantes(matricula) ON DELETE CASCADE
);

INSERT INTO estudiantes (matricula, nombre, apellidos, carrera, cuatrimestre, id_tutor, permisos_restantes, permisos_usados, permisos_total, id_usuario, created_at, updated_at) VALUES
('2023010001', 'Juan', 'Pérez García', 'Ingeniería en Software', '5to', 'tutor001', 6, 2, 8, 'user_001', NOW(), NOW()),
('2023010002', 'Ana', 'López Martínez', 'Ingeniería en Software', '3ro', 'tutor001', 8, 0, 8, 'user_005', NOW(), NOW());

INSERT INTO tutores (id, nombre, puesto, carrera, estudiantes_asignados, permisos_pendientes, id_usuario, created_at, updated_at) VALUES
('tutor001', 'María González', 'Profesora Titular', 'Ingeniería en Software', 2, 1, 'user_002', NOW(), NOW()),
('tutor002', 'Carlos Rodríguez', 'Profesor Asociado', 'Ingeniería Industrial', 1, 0, 'user_006', NOW(), NOW());

INSERT INTO usuarios (id, username, password, tipo_usuario, created_at, updated_at) VALUES
('user_001', '2023010001', 'tutor123', 'estudiante', NOW(), NOW()),
('user_002', 'tutor001', 'tutor123', 'tutor', NOW(), NOW()),
('user_003', 'docente001', 'docente123', 'docente', NOW(), NOW()),
('user_004', 'criterio001', 'criterio123', 'encargado_criterio', NOW(), NOW()),
('user_005', '2023010002', 'estudiante123', 'estudiante', NOW(), NOW()),
('user_006', 'tutor002', 'tutor123', 'tutor', NOW(), NOW());

UPDATE usuarios SET password = '$2b$10$z4hM/ZUI6YMzyt3bOd2Fb.A/uCkzMW9MrbBPwqXVh3/0wThi/caIK' WHERE username = '2023010001';

UPDATE usuarios SET password = '$2b$10$zXurS9cnmYQr9RZYAfhOAuP6Fl4emLYGCTHIE.cxFYhysY6/a5U/m' WHERE username = 'tutor001';

UPDATE usuarios SET password = '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm' WHERE username = 'docente001';

UPDATE usuarios SET password = '$2b$10$S3xzUiI4MjDf3QDzK6nz9eGaqasXi7VtAqDkfxUDDhf.OLjqnc9AC' WHERE username = 'criterio001';

UPDATE usuarios SET password = '$2b$10$z4hM/ZUI6YMzyt3bOd2Fb.A/uCkzMW9MrbBPwqXVh3/0wThi/caIK' WHERE username = '2023010002';

UPDATE usuarios SET password = '$2b$10$zXurS9cnmYQr9RZYAfhOAuP6Fl4emLYGCTHIE.cxFYhysY6/a5U/m' WHERE username = 'tutor002';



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


-- Índices para mejorar el rendimiento
CREATE INDEX idx_permisos_estudiante ON permisos(matricula_estudiante);
CREATE INDEX idx_permisos_tutor ON permisos(id_tutor_responsable);
CREATE INDEX idx_permisos_estado ON permisos(estado);
CREATE INDEX idx_permisos_fecha ON permisos(fecha_permiso);

CREATE INDEX idx_actividades_tutor ON actividades_tutoriales(id_tutor);
CREATE INDEX idx_actividades_periodo ON actividades_tutoriales(periodo_escolar);
CREATE INDEX idx_actividades_tipo ON actividades_tutoriales(tipo_tutoria);
CREATE INDEX idx_actividades_fecha ON actividades_tutoriales(fecha);

CREATE INDEX idx_estudiantes_tutor ON estudiantes(id_tutor);
CREATE INDEX idx_estudiantes_carrera ON estudiantes(carrera);

CREATE INDEX idx_temas_periodo ON temas_actividades(periodo_escolar);
CREATE INDEX idx_temas_tipo ON temas_actividades(tipo_actividad);



CREATE TABLE materias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO materias (nombre) VALUES 
('Cálculo Diferencial'),
('Programación Orientada a Objetos'),
('Bases de Datos'),
('Redes de Computadoras'),
('Pruebas del Software'),
('Ingles Vl'),
('Arquitectura De Computadoras');

ALTER TABLE permisos ADD COLUMN materia_solicitada JSON;

ALTER TABLE permisos ADD COLUMN ruta_evidencia VARCHAR(255) NULL;

ALTER TABLE permisos MODIFY COLUMN estado ENUM('pendiente', 'aprobado', 'rechazado', 'modificar', 'corregido') NOT NULL;
# nuevos datos 


SELECT * FROM materias ORDER BY id;
INSERT INTO materias (nombre, created_at, updated_at) VALUES
('Arquitectura De Computadoras', NOW(), NOW()),
('Bases de Datos', NOW(), NOW()),
('Cálculo Diferencial', NOW(), NOW()),
('Ingles VI', NOW(), NOW()),
('Programación Orientada a Objetos', NOW(), NOW()),
('Programación Avanzada', NOW(), NOW()),
('Pruebas del Software', NOW(), NOW()),
('Redes de Computadoras', NOW(), NOW())
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

SELECT id, nombre FROM materias ORDER BY nombre;

ALTER TABLE docentes MODIFY COLUMN materia INT NOT NULL;

DROP TABLE IF EXISTS docentes;
CREATE TABLE docentes (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    materia INT NOT NULL,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_docente_materia FOREIGN KEY (materia) REFERENCES materias(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente001', 'Prof. Roberto Sánchez', 1, 'user_003'),
('docente002', 'Prof. Laura Martínez', 1, 'user_004');

-- Docentes para Bases de Datos
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente003', 'Prof. Carlos Rodríguez', 2, 'user_005'),
('docente004', 'Prof. Ana García', 2, 'user_006');

-- Docentes para Cálculo Diferencial
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente005', 'Prof. Miguel Hernández', 3, 'user_007'),
('docente006', 'Prof. Patricia López', 3, 'user_008');

-- Docentes para Ingles VI
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente007', 'Prof. Jennifer Smith', 4, 'user_009'),
('docente008', 'Prof. Michael Johnson', 4, 'user_010');

-- Docentes para Programación Orientada a Objetos
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente009', 'Prof. Fernando Ramírez', 5, 'user_011'),
('docente010', 'Prof. Sofía Torres', 5, 'user_012');

-- Docentes para Programación Avanzada
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente011', 'Prof. Diego Morales', 6, 'user_013'),
('docente012', 'Prof. Valentina Ruiz', 6, 'user_014');

-- Docentes para Pruebas del Software
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente013', 'Prof. Andrés Castro', 7, 'user_015'),
('docente014', 'Prof. Camila Vargas', 7, 'user_016');

-- Docentes para Redes de Computadoras
INSERT INTO docentes (id, nombre, materia, id_usuario) VALUES
('docente015', 'Prof. Ricardo Mendoza', 8, 'user_017'),
('docente016', 'Prof. Daniela Flores', 8, 'user_018');

SELECT d.id, d.nombre AS nombre_docente, m.nombre AS nombre_materia, d.id_usuario
FROM docentes d
INNER JOIN materias m ON d.materia = m.id
ORDER BY m.nombre, d.nombre;
ALTER TABLE permisos MODIFY COLUMN materia_solicitada TEXT;
#new Date

CREATE TABLE IF NOT EXISTS docente_materia (
    docente_id VARCHAR(50) COLLATE utf8mb4_unicode_ci NOT NULL, -- Tipo y COLLATE corregidos
    materia_id INT NOT NULL,
    PRIMARY KEY (docente_id, materia_id),
    FOREIGN KEY (docente_id) REFERENCES docentes(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

#Inserta nuevos docentes para pruebas 
-- Crear usuarios para cada docente
INSERT INTO usuarios (id, username, password, tipo_usuario, created_at, updated_at) VALUES
('user_019', 'docente0019', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_020', 'docente002', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_021', 'docente003', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_022', 'docente004', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_007', 'docente005', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_008', 'docente006', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_009', 'docente007', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_010', 'docente008', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_011', 'docente009', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_012', 'docente010', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_013', 'docente011', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_014', 'docente012', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_015', 'docente013', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_016', 'docente014', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_017', 'docente015', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW()),
('user_018', 'docente016', '$2b$10$p77PsBsCdJDrhVMZHMMtBOiskraltEdQi11/D/oIDgFl81IFfolWm', 'docente', NOW(), NOW());



DESCRIBE docentes;
ALTER TABLE docentes MODIFY COLUMN id_usuario VARCHAR(50) COLLATE utf8mb4_0900_ai_ci NOT NULL;

SHOW INDEX FROM materias;


