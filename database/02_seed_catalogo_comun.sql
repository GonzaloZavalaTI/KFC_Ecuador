/* ============================================================================
ARCHIVO: 02_seed_catalogo_comun.sql
USO:     Ejecutar en los 3 nodos (Sierra/Local, Costa/Azure, Oriente/AWS)
============================================================================ */

-- 1. CATEGORÍAS DEL MENÚ (Barra lateral izquierda del kiosco KFC)
INSERT INTO
    dbo.categoria_menu (
        id_categoria,
        nombre_categoria,
        icono_url,
        orden_pantalla,
        estado_activo
    )
VALUES (
        1,
        N'Combos',
        N'/img/cat-combos.png',
        1,
        1
    ),
    (
        2,
        N'Baldes',
        N'/img/cat-baldes.png',
        2,
        1
    ),
    (
        3,
        N'Sandwiches',
        N'/img/cat-sandwiches.png',
        3,
        1
    ),
    (
        4,
        N'Snacks y Pollo',
        N'/img/cat-snacks.png',
        4,
        1
    ),
    (
        5,
        N'Bebidas',
        N'/img/cat-bebidas.png',
        5,
        1
    ),
    (
        6,
        N'Postres',
        N'/img/cat-postres.png',
        6,
        1
    ),
    (
        7,
        N'Acompañamientos',
        N'/img/cat-acompanam.png',
        7,
        1
    );
GO

-- 2. PRODUCTOS (Precios base en USD sin IVA)
INSERT INTO
    dbo.producto (
        id_producto,
        id_categoria,
        nombre_producto,
        descripcion,
        precio_base,
        imagen_url,
        es_combo,
        es_adicional,
        es_upsell,
        estado_activo
    )
VALUES
    -- Combos (es_combo = 1 -> abre modal de personalización)
    (
        1,
        1,
        N'Combo 2 Presas',
        N'2 presas de pollo, 1 acompañamiento a elección y 1 bebida de 500ml.',
        6.50,
        N'/img/combo-2-presas.png',
        1,
        0,
        0,
        1
    ),
    (
        2,
        1,
        N'Big Box Coronel',
        N'1 Sandwich Coronel, 1 presa de pollo, papas medianas, ensalada y bebida de 500ml.',
        8.50,
        N'/img/big-box-coronel.png',
        1,
        0,
        0,
        1
    ),
    (
        3,
        1,
        N'Combo Twister Clásico',
        N'1 Twister de tiras de pollo Crispy con vegetales, acompañamiento y bebida de 500ml.',
        6.99,
        N'/img/combo-twister.png',
        1,
        0,
        0,
        1
    ),

-- Baldes (es_combo = 1)
(
    4,
    2,
    N'Balde Familiar 8 Presas',
    N'8 presas de pollo a tu elección con 2 acompañamientos familiares.',
    18.99,
    N'/img/balde-8-presas.png',
    1,
    0,
    0,
    1
),
(
    5,
    2,
    N'Balde Super Amigos 12 Presas',
    N'12 presas de pollo, 2 papas familiares y 1 gaseosa de 1.5L.',
    25.50,
    N'/img/balde-12-presas.png',
    1,
    0,
    0,
    1
),

-- Sandwiches Individuales
(
    6,
    3,
    N'Sandwich Coronel Individual',
    N'Filete de pechuga Crispy, lechuga fresca y mayonesa en pan brioche.',
    4.99,
    N'/img/sandwich-coronel.png',
    0,
    0,
    0,
    1
),
(
    7,
    3,
    N'Twister Clásico Individual',
    N'Tortilla de trigo con strips Crispy, tomate, lechuga y salsa ranch.',
    4.50,
    N'/img/twister-clasico.png',
    0,
    0,
    0,
    1
),

-- Snacks y Pollo
(
    8,
    4,
    N'Popcorn Chicken Mediano',
    N'Bocados crujientes de pechuga 100% pollo con receta secreta.',
    3.99,
    N'/img/popcorn-chicken.png',
    0,
    0,
    1,
    1
),
(
    9,
    4,
    N'Alitas Hot Wings x6',
    N'6 alitas picantes y crujientes marinadas al estilo KFC.',
    5.50,
    N'/img/hot-wings.png',
    0,
    0,
    0,
    1
),

-- Bebidas
(
    10,
    5,
    N'Pepsi Personal 500ml',
    N'Bebida gaseosa Pepsi bien fría.',
    1.75,
    N'/img/pepsi-500.png',
    0,
    0,
    0,
    1
),
(
    11,
    5,
    N'Té Helado Lipton 500ml',
    N'Té helado sabor limón.',
    1.90,
    N'/img/lipton-500.png',
    0,
    0,
    0,
    1
),
(
    12,
    5,
    N'Agua Sin Gas 500ml',
    N'Agua purificada embotellada.',
    1.25,
    N'/img/agua-500.png',
    0,
    0,
    0,
    1
),

-- Postres (es_upsell = 1 -> aparece en sugerencias antes de pagar)
(
    13,
    6,
    N'Sundae de Chocolate',
    N'Helado cremoso de vainilla con salsa caliente de chocolate.',
    2.25,
    N'/img/sundae-chocolate.png',
    0,
    0,
    1,
    1
),

-- Acompañamientos y Extras (es_adicional = 1)
(
    14,
    7,
    N'Porción de Papas Medianas',
    N'Papas fritas doradas y crujientes.',
    2.50,
    N'/img/papas-medianas.png',
    0,
    1,
    1,
    1
),
(
    15,
    7,
    N'Porción de Arroz con Menestra',
    N'Arroz blanco caliente acompañado de menestra tradicional ecuatoriana.',
    2.75,
    N'/img/arroz-menestra.png',
    0,
    1,
    0,
    1
),
(
    16,
    7,
    N'Salsa BBQ Extra',
    N'Envase individual de salsa barbacoa ahumada.',
    0.50,
    N'/img/salsa-bbq.png',
    0,
    1,
    1,
    1
);
GO

-- 3. GRUPOS DE OPCIONES (Pasos del modal de personalización)
INSERT INTO
    dbo.grupo_opcion (
        id_grupo_opcion,
        nombre_grupo,
        es_obligatorio,
        max_selecciones
    )
VALUES (
        1,
        N'Elige el tipo de presa',
        1,
        1
    ),
    (
        2,
        N'Elige tu acompañamiento',
        1,
        1
    ),
    (3, N'Elige tu bebida', 1, 1),
    (4, N'Agrega un extra', 0, 2);
GO

-- 4. OPCIONES DISPONIBLES POR GRUPO
INSERT INTO
    dbo.opcion_producto (
        id_opcion,
        id_grupo_opcion,
        nombre_opcion,
        precio_adicional,
        estado_activo
    )
VALUES
    -- Grupo 1: Tipo de presa
    (
        1,
        1,
        N'Receta Original',
        0.00,
        1
    ),
    (
        2,
        1,
        N'Extra Crispy',
        0.00,
        1
    ),
    (
        3,
        1,
        N'Mixto (Original y Crispy)',
        0.00,
        1
    ),

-- Grupo 2: Acompañamiento
(
    4,
    2,
    N'Papas Medianas',
    0.00,
    1
),
(
    5,
    2,
    N'Papas Grandes',
    0.75,
    1
),
(
    6,
    2,
    N'Arroz con Menestra',
    0.50,
    1
),
(
    7,
    2,
    N'Ensalada Coleslaw',
    0.00,
    1
),

-- Grupo 3: Bebida
(8, 3, N'Pepsi 500ml', 0.00, 1),
(9, 3, N'7Up 500ml', 0.00, 1),
(
    10,
    3,
    N'Té Helado Lipton 500ml',
    0.25,
    1
),
(
    11,
    3,
    N'Agua Sin Gas 500ml',
    0.00,
    1
),

-- Grupo 4: Extras opcionales
(
    12,
    4,
    N'Salsa BBQ Extra',
    0.50,
    1
),
(
    13,
    4,
    N'Queso Cheddar Derretido',
    0.75,
    1
),
(
    14,
    4,
    N'Presa Adicional',
    2.25,
    1
);
GO

-- 5. ASIGNACIÓN DE GRUPOS A CADA COMBO / BALDE
INSERT INTO
    dbo.producto_grupo_opcion (
        id_producto,
        id_grupo_opcion,
        orden_paso
    )
VALUES
    -- Combo 2 Presas (Presa, Acompañamiento, Bebida, Extra)
    (1, 1, 1),
    (1, 2, 2),
    (1, 3, 3),
    (1, 4, 4),
    -- Big Box Coronel (Presa, Acompañamiento, Bebida, Extra)
    (2, 1, 1),
    (2, 2, 2),
    (2, 3, 3),
    (2, 4, 4),
    -- Combo Twister (Acompañamiento, Bebida, Extra)
    (3, 2, 1),
    (3, 3, 2),
    (3, 4, 3),
    -- Balde 8 Presas (Presa, Acompañamiento, Extra)
    (4, 1, 1),
    (4, 2, 2),
    (4, 4, 3),
    -- Balde 12 Presas (Presa, Bebida, Extra)
    (5, 1, 1),
    (5, 3, 2),
    (5, 4, 3);
GO

-- 6. FORMAS DE PAGO (Ecuador)
INSERT INTO
    dbo.forma_pago (
        id_forma_pago,
        nombre_metodo,
        descripcion_metodo,
        requiere_caja,
        estado_activo
    )
VALUES (
        1,
        N'Efectivo en Caja',
        N'Genera ticket para cancelar en mostrador',
        1,
        1
    ),
    (
        2,
        N'Tarjeta Crédito / Débito',
        N'Pago directo en datáfono del kiosco (Visa/MC)',
        0,
        1
    ),
    (
        3,
        N'DeUna! / QR Bancario',
        N'Pago inmediato escaneando código QR en pantalla',
        0,
        1
    ),
    (
        4,
        N'PayPhone',
        N'Pago digital con número de celular desde PayPhone',
        0,
        1
    );
GO