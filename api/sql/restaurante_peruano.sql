-- ============================================================
--  Restaurante Peruano - Base de datos MySQL / MariaDB
--  Importar desde phpMyAdmin (pestaña Importar) o por consola:
--    mysql -u root < api/sql/restaurante_peruano.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS restaurante_peruano
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE restaurante_peruano;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reservas;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS mesas;
DROP TABLE IF EXISTS platos;
DROP TABLE IF EXISTS horarios;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------- PLATOS / CARTA -------------------------
CREATE TABLE platos (
  id            INT(11) NOT NULL AUTO_INCREMENT,
  nombre        VARCHAR(120) NOT NULL,
  descripcion   TEXT NOT NULL,
  precio        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  categoria     VARCHAR(60) NOT NULL,
  img           VARCHAR(500) NOT NULL DEFAULT '',
  popular       TINYINT(1) NOT NULL DEFAULT 0,
  estado        TINYINT(1) NOT NULL DEFAULT 1,
  fechaRegistro DATE NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_platos_nombre (nombre),
  KEY idx_platos_categoria (categoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------- MESAS -------------------------
CREATE TABLE mesas (
  id        INT(11) NOT NULL AUTO_INCREMENT,
  nombre    VARCHAR(30) NOT NULL,
  capacidad INT(11) NOT NULL DEFAULT 2,
  tipo      VARCHAR(20) NOT NULL DEFAULT 'cuadrada',
  zona      VARCHAR(40) NOT NULL DEFAULT 'Interior',
  estado    VARCHAR(20) NOT NULL DEFAULT 'disponible',
  PRIMARY KEY (id),
  UNIQUE KEY uq_mesas_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------- CLIENTES -------------------------
CREATE TABLE clientes (
  id            INT(11) NOT NULL AUTO_INCREMENT,
  dni           VARCHAR(8) NOT NULL,
  nombres       VARCHAR(200) NOT NULL,
  telefono      VARCHAR(20) NOT NULL,
  correo        VARCHAR(120) NOT NULL,
  fechaRegistro DATE NOT NULL,
  estado        TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clientes_dni (dni),
  UNIQUE KEY uq_clientes_telefono (telefono),
  UNIQUE KEY uq_clientes_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------- RESERVAS -------------------------
CREATE TABLE reservas (
  id             INT(11) NOT NULL AUTO_INCREMENT,
  idReserva      VARCHAR(20) NOT NULL,
  nombre         VARCHAR(150) NOT NULL,
  telefono       VARCHAR(20) NOT NULL,
  fecha          VARCHAR(30) NOT NULL,
  hora           VARCHAR(10) NOT NULL,
  mesa           VARCHAR(30) NOT NULL,
  zona           VARCHAR(40) NOT NULL DEFAULT 'Interior',
  personas       INT(11) NOT NULL DEFAULT 1,
  estado         VARCHAR(20) NOT NULL DEFAULT 'Confirmada',
  adelanto       DECIMAL(10,2) NOT NULL DEFAULT 100.00,
  tarjeta        VARCHAR(4) NOT NULL DEFAULT '',
  titularTarjeta VARCHAR(150) NOT NULL DEFAULT '',
  fechaCreacion  VARCHAR(30) NOT NULL DEFAULT '',
  notas          VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (id),
  UNIQUE KEY uq_reservas_codigo (idReserva),
  KEY idx_reservas_turno (mesa, fecha, hora)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------- HORARIOS -------------------------
CREATE TABLE horarios (
  id                TINYINT(4) NOT NULL DEFAULT 1,
  diasLaborables    TEXT NOT NULL,
  almuerzoInicio    VARCHAR(5) NOT NULL DEFAULT '12:00',
  almuerzoFin       VARCHAR(5) NOT NULL DEFAULT '15:00',
  cenaInicio        VARCHAR(5) NOT NULL DEFAULT '19:00',
  cenaFin           VARCHAR(5) NOT NULL DEFAULT '23:00',
  duracionTurno     VARCHAR(30) NOT NULL DEFAULT '2 horas',
  toleranciaMinutos INT(11) NOT NULL DEFAULT 15,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------- USUARIOS -------------------------
CREATE TABLE usuarios (
  id       INT(11) NOT NULL AUTO_INCREMENT,
  email    VARCHAR(120) NOT NULL,
  password VARCHAR(255) NOT NULL,
  nombre   VARCHAR(120) NOT NULL DEFAULT 'Administrador',
  rol      VARCHAR(20) NOT NULL DEFAULT 'admin',
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================================
--  DATOS INICIALES
-- ============================================================
INSERT INTO platos (id, nombre, descripcion, precio, categoria, img, popular, estado, fechaRegistro) VALUES
(1, 'Ceviche clásico', 'Pesca fresca del día en leche de tigre, camote glaseado, choclo desgranado y canchita serrana crocante.', 38.00, 'Entradas', 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(2, 'Causa limeña de pollo', 'Suave masa de papa amarilla prensada con ají amarillo y limón, rellena de pechuga deshilachada y palta fuerte.', 26.00, 'Entradas', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(3, 'Papa a la huancaína', 'Rodajas de papa nativa bañadas en cremosa salsa tradicional de ají amarillo y queso fresco, con aceituna y huevo duro.', 24.00, 'Entradas', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(4, 'Anticuchos tradicionales', 'Brochetas de corazón de res seleccionadas, marinadas en aderezo de ají panca y especias a la parrilla, con papa dorada y choclo.', 32.00, 'Entradas', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(5, 'Tequeños crocantes con guacamole', 'Masa fina y crocante rellena de abundante queso andino fundido, acompañada de cremoso guacamole criollo.', 22.00, 'Entradas', 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(6, 'Pulpo al olivo', 'Finas láminas de pulpo tierno cocido a la perfección, bañado en salsa cremosa de aceitunas negras de botija y aceite de oliva.', 39.00, 'Entradas', 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(7, 'Tiradito al ají amarillo', 'Cortes finos de corvina fresca marinados en suave emulsión de ají amarillo, limón sutil y crocante maíz chulpi.', 36.00, 'Entradas', 'https://images.unsplash.com/photo-1539136788836-5699e78bfc75?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(8, 'Lomo saltado criollo', 'Jugosos dados de lomo fino salteados al wok a fuego vivo con cebolla morada, tomate, ají amarillo, papas fritas y arroz blanco con choclo.', 44.00, 'Fondos', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(9, 'Ají de gallina especial', 'Hebras tiernas de pechuga en salsa aterciopelada de ají amarillo y pecanas, servido con arroz blanco, papas amarillas y huevo.', 34.00, 'Fondos', 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(10, 'Arroz con mariscos', 'Arroz meloso criollo preparado en fondo concentrado marino, mariscos selectos del litoral, pimientos y salsa criolla.', 42.00, 'Fondos', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(11, 'Seco de res norteño', 'Corte selecto de res macerado en chicha de jora y culantro, cocido a fuego lento, servido con frijoles canarios y arroz blanco.', 40.00, 'Fondos', 'https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(12, 'Arroz chaufa especial al wok', 'Arroz salteado estilo chifa con trozos de lomo, pollo crocante, langostinos, cebollita china, pimientos y aceite de ajonjolí.', 36.00, 'Fondos', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(13, 'Tallarines verdes con apanado', 'Fideos al dente bañados en cremosa salsa pesto limeña a base de albahaca fresca y espinaca, acompañados de milanesa crocante.', 38.00, 'Fondos', 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(14, 'Tacu tacu con lomo al jugo', 'Generosa porción dorada de arroz y frijoles tostados al fuego, cubierta de un jugoso lomo fino flambeado en pisco Quebranta.', 45.00, 'Fondos', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(15, 'Pescado a lo macho', 'Filete de pesca blanca sellado a la plancha, bañado en contundente salsa picante de mariscos y ají panca, con guarnición de arroz.', 46.00, 'Fondos', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(16, 'Suspiro a la limeña', 'Clásico postre tradicional a base de suave manjar blanco de yemas, coronado con merengue al oporto y canela molida.', 18.00, 'Postres', 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(17, 'Tarta de lúcuma y chocolate', 'Mousse esponjoso de lúcuma andina sobre base de galleta crocante y cubierta con ganache de chocolate peruano 70% cacao.', 22.00, 'Postres', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(18, 'Combinado: Mazamorra y Arroz con leche', 'El clásico dúo limeño: mazamorra de maíz morado con frutos secos junto a cremoso arroz con leche perfumado con canela y clavo.', 16.00, 'Postres', 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(19, 'Torta tres leches clásica', 'Bizcochuelo esponjoso impregnado en almíbar de tres leches, decorado con chantilly casero y toques de frutas frescas.', 19.00, 'Postres', 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(20, 'Crema volteada artesanal', 'Postre horneado a baño maría con textura sedosa, bañado en caramelo dorado oscuro con ligero perfume de ralladura de naranja.', 17.00, 'Postres', 'https://images.unsplash.com/photo-1528975604071-b4dc52a2d18c?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(21, 'Chicha morada artesanal (Jarra 1L)', 'Receta de la casa hervida con maíz morado, piña golden, manzana, membrillo, canela, clavo de olor y zumo de limón fresco.', 18.00, 'Bebidas', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(22, 'Pisco Sour tradicional', 'Cóctel emblemático con pisco Quebranta selecto, zumo fresco de limón sutil, jarabe de goma, clara de huevo y gotas de amargo de angostura.', 26.00, 'Bebidas', 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80', 1, 1, CURDATE()),
(23, 'Maracuyá Sour', 'Versión frutal elaborada con pulpa pura de maracuyá madura, pisco acholado artesanal y toque refrescante de limón.', 26.00, 'Bebidas', 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(24, 'Limonada de hierbaluisa y menta', 'Refrescante jarra o vaso largo preparado con infusión fría de hierbaluisa natural, hojas de menta maceradas y hielo.', 14.00, 'Bebidas', 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE()),
(25, 'Chilcano clásico de pisco', 'Bebida larga con pisco Quebranta, gotas de zumo de limón, amargo de angostura y ginger ale bien frío con hielo en cubos.', 24.00, 'Bebidas', 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80', 0, 1, CURDATE());

INSERT INTO mesas (id, nombre, capacidad, tipo, zona, estado) VALUES
(1, 'M1', 2, 'redonda', 'Interior', 'disponible'),
(2, 'M2', 2, 'redonda', 'Interior', 'disponible'),
(3, 'M3', 4, 'redonda', 'Interior', 'disponible'),
(4, 'M4', 4, 'redonda', 'Interior', 'disponible'),
(5, 'M5', 2, 'redonda', 'Terraza', 'disponible'),
(6, 'M6', 4, 'cuadrada', 'Terraza', 'disponible'),
(7, 'M7', 6, 'rectangular', 'Interior', 'disponible'),
(8, 'M8', 4, 'cuadrada', 'Interior', 'disponible'),
(9, 'M9', 8, 'rectangular', 'VIP', 'disponible'),
(10, 'M10 Especial', 12, 'especial', 'Salón Imperial', 'disponible');

INSERT INTO clientes (dni, nombres, telefono, correo, fechaRegistro, estado) VALUES
('41322161', 'ARMANDO LOPEZ ALIAGA', '989898989', 'aliaga@gmail.com', CURDATE(), 1),
('41542378', 'SUSANA VILLARAN PEREZ', '987654389', 'susanita@gmail.com', CURDATE(), 1),
('12309878', 'MARIA PARADO', '987123456', 'maria@gmail.com', CURDATE(), 1);

INSERT INTO reservas (idReserva, nombre, telefono, fecha, hora, mesa, zona, personas, estado, adelanto, tarjeta, titularTarjeta, fechaCreacion, notas) VALUES
('RES-8542', 'Carlos Mendoza', '987654321', 'Lun 24 Nov', '13:00', 'M1', 'Interior', 2, 'Confirmada', 100.00, '4242', 'CARLOS MENDOZA', '23/11/2026', 'Celebración de aniversario cerca de ventana.'),
('RES-9120', 'Valeria Castro', '992113344', 'Lun 24 Nov', '20:00', 'M9', 'VIP', 8, 'Confirmada', 100.00, '1234', 'VALERIA CASTRO', '23/11/2026', 'Cena familiar.');

INSERT INTO horarios (id, diasLaborables, almuerzoInicio, almuerzoFin, cenaInicio, cenaFin, duracionTurno, toleranciaMinutos) VALUES
(1, '[{"dia":"Lunes","activo":true},{"dia":"Martes","activo":true},{"dia":"Miércoles","activo":true},{"dia":"Jueves","activo":true},{"dia":"Viernes","activo":true},{"dia":"Sábado","activo":true},{"dia":"Domingo","activo":true}]', '12:00', '15:00', '19:00', '23:00', '2 horas', 15);

INSERT INTO usuarios (id, email, password, nombre, rol) VALUES
(1, 'admin@restreact.com', '123456', 'Administrador General', 'admin');

-- ============================================================
--  Vista y Procedimiento Almacenado (homólogo a Listareservas
--  de idatrestaurant2025 en Version-3-CRUD)
-- ============================================================
CREATE OR REPLACE VIEW vista_reservas AS
SELECT r.idReserva,
       r.nombre,
       r.telefono,
       r.fecha,
       r.hora,
       r.mesa,
       m.zona,
       m.capacidad,
       r.personas,
       r.estado,
       r.adelanto,
       r.notas
FROM reservas r
LEFT JOIN mesas m ON m.nombre = r.mesa;

DROP PROCEDURE IF EXISTS Listareservas;
DELIMITER $$
CREATE PROCEDURE Listareservas()
BEGIN
  SELECT r.idReserva,
         r.nombre,
         r.telefono,
         r.fecha,
         r.hora,
         r.mesa,
         COALESCE(m.zona, r.zona) AS zona,
         r.personas,
         r.estado,
         r.adelanto,
         r.notas
  FROM reservas r
  LEFT JOIN mesas m ON m.nombre = r.mesa
  ORDER BY r.id DESC;
END$$
DELIMITER ;
