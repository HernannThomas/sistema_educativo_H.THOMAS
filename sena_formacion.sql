CREATE DATABASE IF NOT EXISTS sena_formacion
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sena_formacion;

-- Tabla: programas
CREATE TABLE IF NOT EXISTS programas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nivel VARCHAR(50) NOT NULL,
    duracion INT NOT NULL,
    estado BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: aprendices
CREATE TABLE IF NOT EXISTS aprendices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    documento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: instructores
CREATE TABLE IF NOT EXISTS instructores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    documento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    especialidad VARCHAR(100) NOT NULL,
    estado BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: cursos
CREATE TABLE IF NOT EXISTS cursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    horas INT NOT NULL,
    instructor_id INT NOT NULL,
    estado VARCHAR(50) NOT NULL,
    CONSTRAINT fk_cursos_instructor FOREIGN KEY (instructor_id) REFERENCES instructores(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: matriculas
CREATE TABLE IF NOT EXISTS matriculas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aprendiz_id INT NOT NULL,
    curso_id INT NOT NULL,
    fecha_matricula DATE NOT NULL,
    estado VARCHAR(50) NOT NULL,
    CONSTRAINT fk_matriculas_aprendiz FOREIGN KEY (aprendiz_id) REFERENCES aprendices(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_matriculas_curso FOREIGN KEY (curso_id) REFERENCES cursos(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla: calificaciones
CREATE TABLE IF NOT EXISTS calificaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricula_id INT NOT NULL,
    nota DECIMAL(4, 2) NOT NULL,
    observacion VARCHAR(255),
    fecha DATE NOT NULL,
    CONSTRAINT fk_calificaciones_matricula FOREIGN KEY (matricula_id) REFERENCES matriculas(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserción de datos: programas
INSERT INTO programas (id, nombre, codigo, nivel, duracion, estado) VALUES
(1, 'Análisis y Desarrollo de Software', 'ADSO', 'Tecnólogo', 24, TRUE),
(2, 'Desarrollo de Sistemas de Información', 'DSI', 'Técnico', 15, TRUE);

-- Inserción de datos: aprendices
INSERT INTO aprendices (id, documento, nombres, apellidos, correo, telefono, fecha_nacimiento, ciudad, estado) VALUES
(1, '1001234567', 'Juan David', 'Pérez López', 'juan.perez@example.com', '3001234567', '2003-05-15', 'Neiva', 'Activo'),
(2, '1002345678', 'María Fernanda', 'Gómez Ruiz', 'maria.gomez@example.com', '3109876543', '2002-08-20', 'Pitalito', 'Activo'),
(3, '1003456789', 'Andrés Felipe', 'Rodríguez Díaz', 'andres.rodriguez@example.com', '3204567890', '2004-01-10', 'Neiva', 'Inactivo');

-- Inserción de datos: instructores
INSERT INTO instructores (id, documento, nombres, apellidos, correo, especialidad, estado) VALUES
(1, '12345678', 'Carlos', 'Ramírez', 'carlos.ramirez@example.com', 'Desarrollo de Software', TRUE),
(2, '87654321', 'Laura', 'Martínez', 'laura.martinez@example.com', 'Bases de Datos', TRUE);

-- Inserción de datos: cursos
INSERT INTO cursos (id, nombre, descripcion, horas, instructor_id, estado) VALUES
(1, 'Fundamentos de Java', 'Introducción a la programación orientada a objetos', 60, 1, 'Disponible'),
(2, 'Bases de Datos SQL', 'Diseño y consultas de bases de datos relacionales', 48, 2, 'Disponible'),
(3, 'Desarrollo Web con React', 'Desarrollo de interfaces web modernas', 60, 1, 'Disponible');

-- Inserción de datos: matriculas
INSERT INTO matriculas (id, aprendiz_id, curso_id, fecha_matricula, estado) VALUES
(1, 1, 1, '2026-11-01', 'Matriculado'),
(2, 1, 2, '2026-11-02', 'Matriculado'),
(3, 2, 1, '2026-11-03', 'Matriculado'),
(4, 3, 3, '2026-11-04', 'Retirado');

-- Inserción de datos: calificaciones
INSERT INTO calificaciones (id, matricula_id, nota, observacion, fecha) VALUES
(1, 1, 4.50, 'Excelente desempeño', '2026-11-15'),
(2, 2, 3.80, 'Buen desempeño', '2026-11-16'),
(3, 3, 2.50, 'Requiere refuerzo', '2026-11-17');
