-- Esquema de la base de datos para el Sistema de Gestión de Permisos y Tutorías

create database sistema_gestion_permisos;

use sistema_gestion_permisos;

CREATE USER 'javieryfernando'@'localhost' IDENTIFIED BY 'estancia2';

GRANT ALL PRIVILEGES ON sistema_gestion_permisos.* TO 'javieryfernando'@'localhost';

flush privileges;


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
    id_tutor VARCHAR(50) NOT NULL,
    permisos_restantes INT DEFAULT 8,
    permisos_usados INT DEFAULT 0,
    permisos_total INT DEFAULT 8,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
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

-- Tabla de docentes
CREATE TABLE docentes (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    materia VARCHAR(100) NOT NULL,
    id_usuario VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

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
CREATE TABLE periodos_escolares (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_periodo VARCHAR(100) NOT NULL UNIQUE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    activo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de temas y actividades (agenda)
CREATE TABLE temas_actividades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_tema VARCHAR(200) NOT NULL,
    nombre_actividad VARCHAR(200) NOT NULL,
    tipo_actividad ENUM('grupal', 'individual') NOT NULL,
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

-- Conéctate a tu base de datos y ejecuta esto:
USE sistema_gestion_permisos;

-- 1. Añade la columna para el borrado lógico por parte del estudiante
    ALTER TABLE permisos
    ADD COLUMN eliminado_por_estudiante BOOLEAN NOT NULL DEFAULT FALSE;

    -- 2. Añade la columna para la fecha de eliminación
    ALTER TABLE permisos
    ADD COLUMN fecha_eliminacion DATE NULL;

    -- 3. Añade la columna para referenciar a un permiso original (si es una modificación)
    ALTER TABLE permisos
    ADD COLUMN permiso_original_id INT NULL;

    ALTER TABLE permisos MODIFY COLUMN estado ENUM('pendiente', 'aprobado', 'rechazado', 'modificar', 'corregido') NOT NULL;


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

-- Conéctate a tu base de datos y ejecuta esto:
USE sistema_gestion_permisos;

-- 1. Añade la columna para el borrado lógico por parte del estudiante
    ALTER TABLE permisos
    ADD COLUMN eliminado_por_estudiante BOOLEAN NOT NULL DEFAULT FALSE;

    -- 2. Añade la columna para la fecha de eliminación
    ALTER TABLE permisos
    ADD COLUMN fecha_eliminacion DATE NULL;

    -- 3. Añade la columna para referenciar a un permiso original (si es una modificación)
    ALTER TABLE permisos
    ADD COLUMN permiso_original_id INT NULL;

    ALTER TABLE permisos MODIFY COLUMN estado ENUM('pendiente', 'aprobado', 'rechazado', 'modificar', 'corregido') NOT NULL;

