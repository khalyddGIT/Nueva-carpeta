-- Empresas
INSERT INTO empresas (id, nombre, tipo, ruc, direccion, telefono, activo) VALUES
(1, 'Botica Dasha', 'botica', '20123456789', 'Av. Principal 123', '999888111', TRUE),
(2, 'Tienda Dasha', 'tienda', '20987654321', 'Jr. Comercio 456', '999888222', TRUE);

-- Categorias
INSERT INTO categorias (id, nombre, empresa_id) VALUES
(1, 'Medicamentos', 1),
(2, 'Insumos', 1),
(3, 'Limpieza', 2),
(4, 'Cuidado Personal', 2),
(5, 'Bebidas', 2);

-- Usuarios (password: admin123 / vendedor123)
INSERT INTO usuarios (id, email, password, nombre, rol, empresa_id, activo) VALUES
(1, 'admin@dasha.com',   '$2a$10$6bH0VSjedpJ0RwCaB.JXee/c9/spk63uRg9W4csgei8ILlDh6sp6G', 'Admin Dasha',     'ADMIN',    NULL, TRUE),
(2, 'vendedor@botica.com', '$2a$10$rLgOXoT2WobKhsN/zU85GOd4/JYBTCuY0X9pmgTuoS9gBUCXQuTfW', 'Vendedor Botica', 'VENDEDOR', 1, TRUE),
(3, 'vendedor@tienda.com', '$2a$10$rLgOXoT2WobKhsN/zU85GOd4/JYBTCuY0X9pmgTuoS9gBUCXQuTfW', 'Vendedor Tienda', 'VENDEDOR', 2, TRUE);

-- Productos Botica (empresa_id=1)
INSERT INTO productos (id, codigo, nombre, descripcion, precio, stock, stock_minimo, categoria_id, empresa_id, vencimiento) VALUES
(1, 'MED001', 'Paracetamol 500mg x 30',     'Analgésico y antipirético',          12.50, 150, 20, 1, 1, '2026-12-15'),
(2, 'MED002', 'Ibuprofeno 400mg x 20',      'Antiinflamatorio no esteroideo',     15.00, 120, 20, 1, 1, '2026-11-20'),
(3, 'MED003', 'Amoxicilina 500mg x 24',     'Antibiótico penicilínico',           22.00, 8,   15, 1, 1, '2026-08-10'),
(4, 'MED004', 'Loratadina 10mg x 10',       'Antihistamínico antialérgico',       18.90, 95,  15, 1, 1, '2027-03-01'),
(5, 'MED005', 'Omeprazol 20mg x 28',        'Inhibidor de bomba de protones',     35.00, 60,  10, 1, 1, '2026-09-15'),
(6, 'INS001', 'Jeringa 5ml x 100',          'Jeringas descartables estériles',    45.00, 30,  10, 2, 1, NULL),
(7, 'MED006', 'Dexametasona 4mg x 8',       'Corticosteroide antiinflamatorio',   8.50,  200, 30, 1, 1, '2026-10-20'),
(8, 'MED007', 'Azitromicina 500mg x 3',     'Antibiótico macrólido',              28.00, 45,  10, 1, 1, '2026-07-28');

-- Productos Tienda (empresa_id=2)
INSERT INTO productos (id, codigo, nombre, descripcion, precio, stock, stock_minimo, categoria_id, empresa_id) VALUES
(9,  'LIM001', 'Lejía Cloro 1L',                 'Desinfectante multiusos',            5.50,  3,   10, 3, 2),
(10, 'LIM002', 'Detergente Lavanda 1kg',         'Detergente en polvo aroma lavanda',  12.00, 200, 20, 3, 2),
(11, 'LIM003', 'Desinfectante Aromático 500ml',  'Desinfectante líquido perfumado',    8.90,  150, 15, 3, 2),
(12, 'CP001',  'Shampoo Keratina 400ml',         'Shampoo reparador con keratina',     25.00, 45,  10, 4, 2),
(13, 'CP002',  'Jabón Líquido Avena 500ml',      'Jabón líquido humectante',           18.00, 60,  15, 4, 2),
(14, 'BEB001', 'Agua Cielo 2L',                  'Agua mineral natural',               4.00,  300, 50, 5, 2),
(15, 'BEB002', 'Gatorade Naranja 1L',            'Bebida hidratante',                  7.50,  120, 30, 5, 2);

-- Recetas de ejemplo
INSERT INTO recetas (id, codigo, paciente_nombre, paciente_dni, descripcion, fecha_receta, medico_nombre, empresa_id, activo) VALUES
(1, 'REC-001', 'María García López',  '12345678', 'Amoxicilina 500mg cada 8 horas por 7 días + Paracetamol 500mg cada 12 horas', '2026-05-20', 'Dr. Carlos Mendoza', 1, TRUE),
(2, 'REC-002', 'José Rodríguez Silva', '87654321', 'Azitromicina 500mg 1 vez al día por 3 días + Loratadina 10mg cada 24 horas', '2026-05-18', 'Dra. Ana Torres', 1, TRUE),
(3, 'REC-003', 'Rosa Martínez Vargas', '11223344', 'Omeprazol 20mg en ayunas por 28 días', '2026-05-15', 'Dr. Carlos Mendoza', 1, TRUE);
