/* ============================================================================
PROYECTO: KIOSCOS DISTRIBUIDOS KFC ECUADOR (SIERRA / COSTA / ORIENTE)
ARCHIVO:  database/05_reset_catalogo_real_kfc.sql
USO:      Ejecutar idéntico en KFC_Sierra, KFC_Costa y KFC_Oriente.
Limpia facturas de prueba y catálogo anterior, y carga las 13
categorías y 71 productos reales actuales de kfc.com.ec.
Mantiene intactos: kiosko, empleado, cliente y forma_pago.
============================================================================ */

-- 1. LIMPIEZA EN ORDEN INVERSO A LAS FKs (Sin borrar kiosko/empleado/cliente/forma_pago)
DELETE FROM dbo.detalle_factura;

DELETE FROM dbo.cabecera_factura;

DELETE FROM dbo.producto_grupo_opcion;

DELETE FROM dbo.opcion_producto;

DELETE FROM dbo.grupo_opcion;

DELETE FROM dbo.producto;

DELETE FROM dbo.categoria_menu;
GO

-- Reiniciar contadores IDENTITY de facturas
DBCC CHECKIDENT ( 'dbo.detalle_factura', RESEED, 0 );

DBCC CHECKIDENT ( 'dbo.cabecera_factura', RESEED, 0 );
GO

/* ----------------------------------------------------------------------------
2. CATEGORÍAS OFICIALES ACTUALES DE KFC.COM.EC (13 Categorías)
---------------------------------------------------------------------------- */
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
        N'Menú Doom',
        N'/img/cat-menu-doom.png',
        1,
        1
    ),
    (
        2,
        N'Alitas Todos los Días',
        N'/img/cat-alitas-todos-los-dias.png',
        2,
        1
    ),
    (
        3,
        N'Festines y Presas Solas',
        N'/img/cat-festines.png',
        3,
        1
    ),
    (
        4,
        N'Para Compartir 2 o 3 Personas',
        N'/img/cat-para-compartir.png',
        4,
        1
    ),
    (
        5,
        N'Boxes',
        N'/img/cat-boxes.png',
        5,
        1
    ),
    (
        6,
        N'Combos',
        N'/img/cat-combos.png',
        6,
        1
    ),
    (
        7,
        N'Hamburguesas y Twisters',
        N'/img/cat-hamburguesas-twisters.png',
        7,
        1
    ),
    (
        8,
        N'Alitas, Popcorn y Strips',
        N'/img/cat-snacks.png',
        8,
        1
    ),
    (
        9,
        N'Wow Boxes',
        N'/img/cat-wow-boxes.png',
        9,
        1
    ),
    (
        10,
        N'Chicky Lunch',
        N'/img/cat-chicky-lunch.png',
        10,
        1
    ),
    (
        11,
        N'Postres y Helados',
        N'/img/cat-postres.png',
        11,
        1
    ),
    (
        12,
        N'Complementos y Bebidas',
        N'/img/cat-complementos-bebidas.png',
        12,
        1
    ),
    (
        13,
        N'Ponte Pilas',
        N'/img/cat-ponte-pilas.png',
        13,
        1
    );
GO

/* ----------------------------------------------------------------------------
3. GRUPOS DE PERSONALIZACIÓN (8 Grupos)
---------------------------------------------------------------------------- */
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
    (
        3,
        N'Elige tu bebida personal',
        1,
        1
    ),
    (4, N'Agrega un extra', 0, 2),
    (5, N'Elige tu salsa', 1, 1),
    (
        6,
        N'Elige tu bebida familiar (1L/1.5L)',
        1,
        1
    ),
    (
        7,
        N'Elige tu bebida infantil',
        1,
        1
    ),
    (
        8,
        N'Elige tu helado del Box',
        1,
        1
    );
GO

/* ----------------------------------------------------------------------------
4. OPCIONES POR GRUPO (Precios adicionales SIN IVA)
---------------------------------------------------------------------------- */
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
    N'Papas Fritas Regulares',
    0.00,
    1
),
(
    5,
    2,
    N'Papas Fritas Grandes',
    0.65,
    1
),
(
    6,
    2,
    N'Ensalada de Col',
    0.00,
    1
),
(
    7,
    2,
    N'Arroz con Menestra',
    0.43,
    1
),
(
    8,
    2,
    N'Puré de Papa con Salsa',
    0.00,
    1
),
(
    9,
    2,
    N'Maduros Fritos',
    0.43,
    1
),

-- Grupo 3: Bebida personal
(
    10,
    3,
    N'Pepsi 500ml',
    0.00,
    1
),
(11, 3, N'7Up 500ml', 0.00, 1),
(
    12,
    3,
    N'Manzana 500ml',
    0.00,
    1
),
(
    13,
    3,
    N'Agua Sin Gas 500ml',
    0.00,
    1
),

-- Grupo 4: Extras opcionales
(
    14,
    4,
    N'Salsa Verde Doom Extra',
    0.65,
    1
),
(
    15,
    4,
    N'Salsa BBQ Doom Extra',
    0.65,
    1
),
(
    16,
    4,
    N'Salsa de Queso Cheddar',
    0.65,
    1
),
(
    17,
    4,
    N'2 Alitas Picantes Extra',
    0.68,
    1
),
(
    18,
    4,
    N'Presa Adicional',
    1.96,
    1
),
(
    19,
    4,
    N'Avalancha Brownie Extra',
    2.43,
    1
),

-- Grupo 5: Salsa incluida
(
    20,
    5,
    N'Salsa Verde Doom',
    0.00,
    1
),
(
    21,
    5,
    N'Salsa BBQ Doom',
    0.00,
    1
),
(
    22,
    5,
    N'Salsa BBQ Clásica',
    0.00,
    1
),
(
    23,
    5,
    N'Salsa de Queso Cheddar',
    0.00,
    1
),
(
    24,
    5,
    N'Salsa Mostaza y Miel',
    0.00,
    1
),

-- Grupo 6: Bebida familiar
(
    25,
    6,
    N'Pepsi 1 Litro',
    0.00,
    1
),
(
    26,
    6,
    N'7Up 1 Litro',
    0.00,
    1
),
(
    27,
    6,
    N'Manzana 1 Litro',
    0.00,
    1
),
(
    28,
    6,
    N'Pepsi 1.5 Litros',
    0.43,
    1
),

-- Grupo 7: Bebida infantil Chicky Lunch
(
    29,
    7,
    N'Jugo Trü Naranja',
    0.00,
    1
),
(
    30,
    7,
    N'Jugo Trü Manzana',
    0.00,
    1
),
(
    31,
    7,
    N'Agua Sin Gas 500ml',
    0.00,
    1
),

-- Grupo 8: Helado del Box
(
    32,
    8,
    N'Helado Jr. de Mora (4 oz)',
    0.00,
    1
),
(
    33,
    8,
    N'Sundae de Mora',
    0.43,
    1
),
(
    34,
    8,
    N'Avalancha Brownie',
    0.87,
    1
);
GO

/* ----------------------------------------------------------------------------
5. PRODUCTOS REALES KFC ECUADOR (71 Productos - Precios USD SIN IVA)
---------------------------------------------------------------------------- */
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
    /* === CAT 1: MENÚ DOOM (Avengers: Doomsday) === */
    (
        1,
        1,
        N'Salsa BBQ Doom',
        N'Salsa BBQ ahumada edición especial Avengers: Doomsday.',
        0.65,
        N'/img/doom-salsa-bbq.png',
        0,
        1,
        1,
        1
    ),
    (
        2,
        1,
        N'Salsa Verde Doom',
        N'Salsa verde cremosa edición especial Avengers: Doomsday.',
        0.65,
        N'/img/doom-salsa-verde.png',
        0,
        1,
        1,
        1
    ),
    (
        3,
        1,
        N'Hamburguesa Doom',
        N'Pan negro con ajonjolí, filete crujiente KFC, queso cheddar, pepinillos, lechuga, salsa BBQ y verde Doom.',
        5.21,
        N'/img/doom-hamburguesa.png',
        0,
        0,
        0,
        1
    ),
    (
        4,
        1,
        N'Combo Hamburguesa Doom',
        N'1 Hamburguesa Doom, 1 papa frita regular y 1 bebida personal.',
        6.51,
        N'/img/doom-combo-hamburguesa.png',
        1,
        0,
        0,
        1
    ),
    (
        5,
        1,
        N'Combo Strips Doom',
        N'4 Crispy Strips, 1 salsa verde Doom, 1 papa frita regular y 1 bebida personal.',
        6.51,
        N'/img/doom-combo-strips.png',
        1,
        0,
        0,
        1
    ),
    (
        6,
        1,
        N'Big Box Doom',
        N'1 Hamburguesa Doom, 2 alitas picantes, papas, salsa verde Doom, helado Jr. de mora y bebida personal.',
        8.25,
        N'/img/doom-big-box.png',
        1,
        0,
        0,
        1
    ),
    (
        7,
        1,
        N'Festín Doom',
        N'Balde coleccionable Doom con 8 presas KFC, 6 alitas, Pop Corn grande, papas, 2 salsas Doom y bebida 1L.',
        21.73,
        N'/img/doom-festin.png',
        1,
        0,
        0,
        1
    ),

/* === CAT 2: ALITAS TODOS LOS DÍAS ($0.39 c/u PVP) === */
(
    8,
    2,
    N'6 Alitas Picantes ($0.39 c/u)',
    N'Caja de 6 alitas picantes Hot Wings crujientes a precio especial todos los días.',
    2.03,
    N'/img/alitas-6.png',
    0,
    0,
    0,
    1
),
(
    9,
    2,
    N'12 Alitas Picantes ($0.39 c/u)',
    N'Caja de 12 alitas picantes Hot Wings marinadas al estilo KFC.',
    4.07,
    N'/img/alitas-12.png',
    0,
    0,
    0,
    1
),
(
    10,
    2,
    N'18 Alitas Picantes ($0.39 c/u)',
    N'Caja de 18 alitas picantes Hot Wings ideales para compartir.',
    6.10,
    N'/img/alitas-18.png',
    0,
    0,
    0,
    1
),

/* === CAT 3: FESTINES Y PRESAS SOLAS === */
(
    11,
    3,
    N'7 Presas Solas KFC',
    N'Balde de 7 presas de pollo KFC (Original, Extra Crispy o Mixto).',
    11.43,
    N'/img/presas-solas-7.png',
    1,
    0,
    0,
    1
),
(
    12,
    3,
    N'9 Presas Solas KFC',
    N'Balde de 9 presas de pollo KFC (Original, Extra Crispy o Mixto).',
    13.90,
    N'/img/presas-solas-9.png',
    1,
    0,
    0,
    1
),
(
    13,
    3,
    N'12 Presas Solas KFC',
    N'Balde de 12 presas de pollo KFC (Original, Extra Crispy o Mixto).',
    17.38,
    N'/img/presas-solas-12.png',
    1,
    0,
    0,
    1
),
(
    14,
    3,
    N'15 Presas Solas KFC',
    N'Balde de 15 presas de pollo KFC (Original, Extra Crispy o Mixto).',
    18.25,
    N'/img/presas-solas-15.png',
    1,
    0,
    0,
    1
),
(
    15,
    3,
    N'Festín Sin Igual (9 Presas)',
    N'9 presas de pollo KFC, 1 papa frita grande y 1 gaseosa familiar de 1L.',
    15.50,
    N'/img/festin-sin-igual.png',
    1,
    0,
    0,
    1
),
(
    16,
    3,
    N'Festín Familiar 1 (8 Presas)',
    N'8 presas de pollo KFC, 1 papa frita grande, 1 ensalada de col grande y 1 gaseosa 1L.',
    16.51,
    N'/img/festin-familiar-1.png',
    1,
    0,
    0,
    1
),
(
    17,
    3,
    N'Festín Familiar 2 (10 Presas)',
    N'10 presas de pollo KFC, 1 papa frita grande, 1 ensalada de col grande y 1 gaseosa 1L.',
    18.77,
    N'/img/festin-familiar-2.png',
    1,
    0,
    0,
    1
),
(
    18,
    3,
    N'Festín Strips',
    N'8 presas de pollo KFC, 6 Crispy Strips, 1 papa frita grande, 1 salsa y 1 gaseosa 1L.',
    19.12,
    N'/img/festin-strips.png',
    1,
    0,
    0,
    1
),
(
    19,
    3,
    N'Festín XL',
    N'8 presas KFC, 6 alitas picantes, 1 Pop Corn grande, 1 papa grande, 4 helados Jr. y gaseosa 1L.',
    23.47,
    N'/img/festin-xl.png',
    1,
    0,
    0,
    1
),
(
    20,
    3,
    N'Festín XXL',
    N'10 presas KFC, 8 alitas picantes, 1 Pop Corn grande, 1 papa grande, 4 helados Jr. y gaseosa 1L.',
    23.67,
    N'/img/festin-xxl.png',
    1,
    0,
    0,
    1
),

/* === CAT 4: PARA COMPARTIR 2 O 3 PERSONAS === */
(
    21,
    4,
    N'Parte y Comparte XL Brownie',
    N'4 presas KFC, 4 alitas picantes, 2 papas regulares, 2 Avalanchas Brownie y 1 gaseosa 1L.',
    14.77,
    N'/img/pyc-xl-brownie.png',
    1,
    0,
    0,
    1
),
(
    22,
    4,
    N'Parte y Comparte Strips',
    N'6 Crispy Strips, 6 alitas picantes, 1 Pop Corn grande, 2 papas regulares, 1 salsa BBQ y gaseosa 1L.',
    13.03,
    N'/img/pyc-strips.png',
    1,
    0,
    0,
    1
),
(
    23,
    4,
    N'Parte y Comparte Doom',
    N'Balde Doom con 5 presas KFC, 6 alitas, Pop Corn grande, 2 papas regulares, salsa verde y gaseosa 1L.',
    15.64,
    N'/img/pyc-doom.png',
    1,
    0,
    0,
    1
),

/* === CAT 5: BOXES === */
(
    24,
    5,
    N'Big Box Completo',
    N'2 presas de pollo KFC, 1 papa frita pequeña, 1 helado Jr. de mora y 1 bebida personal.',
    5.30,
    N'/img/big-box-completo.png',
    1,
    0,
    0,
    1
),
(
    25,
    5,
    N'Big Box Ultra',
    N'1 Chicken Burger con queso, 3 alitas picantes, 1 papa regular, 1 helado Jr. de mora y bebida personal.',
    6.51,
    N'/img/big-box-ultra.png',
    1,
    0,
    0,
    1
),
(
    26,
    5,
    N'Big Box Gamer',
    N'1 presa KFC, 2 alitas picantes, 1 Pop Corn regular, 1 papa regular, salsa cheddar y bebida personal.',
    7.82,
    N'/img/big-box-gamer.png',
    1,
    0,
    0,
    1
),
(
    27,
    5,
    N'Big Box Recargado',
    N'3 presas de pollo KFC, 1 papa regular, 1 ensalada de col pequeña, helado Jr. de mora y bebida personal.',
    6.95,
    N'/img/big-box-recargado.png',
    1,
    0,
    0,
    1
),
(
    28,
    5,
    N'Doble Big Box',
    N'1 Big Box Gamer + 1 Big Box Ultra con 2 bebidas personales ideal para compartir.',
    13.90,
    N'/img/doble-big-box.png',
    1,
    0,
    0,
    1
),

/* === CAT 6: COMBOS === */
(
    29,
    6,
    N'Combo Económico',
    N'1 presa de pollo KFC, 1 papa frita regular, ensalada de col pequeña y bebida personal.',
    3.47,
    N'/img/combo-economico.png',
    1,
    0,
    0,
    1
),
(
    30,
    6,
    N'Súper Combo 1 (Menestra)',
    N'1 presa de pollo KFC, arroz blanco, menestra tradicional, ensalada fresca y bebida personal.',
    3.90,
    N'/img/super-combo-1.png',
    1,
    0,
    0,
    1
),
(
    31,
    6,
    N'Mega Combo 1 Alitas',
    N'1 presa de pollo KFC, 2 alitas picantes, arroz con menestra, ensalada fresca y bebida personal.',
    5.21,
    N'/img/mega-combo-1-alitas.png',
    1,
    0,
    0,
    1
),
(
    32,
    6,
    N'Mega Combo 1 Mixto',
    N'1 presa de pollo KFC, 2 alitas picantes, 2 strips, arroz con menestra, ensalada y bebida personal.',
    5.64,
    N'/img/mega-combo-1-mixto.png',
    1,
    0,
    0,
    1
),
(
    33,
    6,
    N'Mega Combo 2 Alitas',
    N'2 presas de pollo KFC, 2 alitas picantes, arroz con menestra, ensalada fresca y bebida personal.',
    5.51,
    N'/img/mega-combo-2-alitas.png',
    1,
    0,
    0,
    1
),
(
    34,
    6,
    N'Combo Strips Menestra y Queso',
    N'3 Crispy Strips, salsa de queso cheddar, arroz con menestra, ensalada fresca y bebida personal.',
    5.21,
    N'/img/combo-strips-menestra.png',
    1,
    0,
    0,
    1
),
(
    35,
    6,
    N'Súper Combo 2 (Menestra)',
    N'2 presas de pollo KFC, arroz blanco, menestra tradicional, ensalada fresca y bebida personal.',
    4.70,
    N'/img/super-combo-2.png',
    1,
    0,
    0,
    1
),
(
    36,
    6,
    N'Súper Combo 3 (Menestra)',
    N'3 presas de pollo KFC, arroz blanco, menestra tradicional, ensalada fresca y bebida personal.',
    5.51,
    N'/img/super-combo-3.png',
    1,
    0,
    0,
    1
),
(
    37,
    6,
    N'Combo Completo 2 Presas',
    N'2 presas de pollo KFC, 1 papa frita regular y 1 bebida personal.',
    4.90,
    N'/img/combo-2-presas.png',
    1,
    0,
    0,
    1
),
(
    38,
    6,
    N'Combo Ideal 3 Presas',
    N'3 presas de pollo KFC, 1 papa frita regular y 1 bebida personal.',
    6.51,
    N'/img/combo-3-presas.png',
    1,
    0,
    0,
    1
),
(
    39,
    6,
    N'Ensalada KFC con Pop Corn',
    N'Pop Corn de pollo sobre lechuga, tomate cherry, zanahoria, maíz dulce, huevo y col morada.',
    2.44,
    N'/img/ensalada-kfc-popcorn.png',
    0,
    0,
    0,
    1
),

/* === CAT 7: HAMBURGUESAS Y TWISTERS === */
(
    40,
    7,
    N'Sánduche Ruster Clásico',
    N'Filete de pollo crujiente, lechuga fresca y mayonesa en pan brioche suave.',
    2.17,
    N'/img/ruster-clasico.png',
    0,
    0,
    0,
    1
),
(
    41,
    7,
    N'Sánduche Ruster Picante',
    N'Filete de pollo picante crujiente, lechuga fresca y mayonesa en pan brioche.',
    2.39,
    N'/img/ruster-picante.png',
    0,
    0,
    0,
    1
),
(
    42,
    7,
    N'Chicken Burger Clásica con Queso',
    N'Filete crujiente, queso cheddar fundido, tomate, lechuga fresca y mayonesa en pan brioche.',
    3.26,
    N'/img/chicken-burger-queso.png',
    0,
    0,
    0,
    1
),
(
    43,
    7,
    N'Twister Clásico',
    N'Tortilla de trigo con tiras de pollo Crispy, tomate en cubos, lechuga y salsa ranch.',
    3.04,
    N'/img/twister-clasico.png',
    0,
    0,
    0,
    1
),
(
    44,
    7,
    N'Kentucky Crispy Burger',
    N'Filete extra crujiente de pechuga, queso cheddar y salsa especial en pan brioche dorado.',
    3.90,
    N'/img/kentucky-crispy-burger.png',
    0,
    0,
    0,
    1
),

/* === CAT 8: ALITAS, POPCORN Y STRIPS === */
(
    45,
    8,
    N'Konazo KFC',
    N'Cono portátil con Pop Corn de pollo, papas fritas doradas y salsa BBQ.',
    3.47,
    N'/img/konazo-kfc.png',
    0,
    0,
    1,
    1
),
(
    46,
    8,
    N'Pop Corn Regular',
    N'Bocados crujientes de pechuga 100% pollo con receta secreta.',
    2.60,
    N'/img/popcorn-regular.png',
    0,
    0,
    1,
    1
),
(
    47,
    8,
    N'Pop Corn Familiar',
    N'Cubeta familiar de bocados crujientes de pechuga 100% pollo.',
    5.21,
    N'/img/popcorn-familiar.png',
    0,
    0,
    0,
    1
),
(
    48,
    8,
    N'4 Crispy Strips',
    N'4 tiras de pechuga 100% pollo apanadas y extra crujientes.',
    3.47,
    N'/img/crispy-strips-4.png',
    0,
    0,
    0,
    1
),
(
    49,
    8,
    N'8 Crispy Strips',
    N'8 tiras de pechuga 100% pollo extra crujientes ideales para compartir.',
    5.70,
    N'/img/crispy-strips-8.png',
    0,
    0,
    0,
    1
),
(
    50,
    8,
    N'Snackeable',
    N'4 Crispy Strips, 6 alitas picantes, Pop Corn grande, 1 papa mediana y bebida personal.',
    12.61,
    N'/img/snackeable.png',
    1,
    0,
    0,
    1
),

/* === CAT 9: WOW BOXES === */
(
    51,
    9,
    N'Wow Combo Krunch',
    N'1 Sánduche Ruster, 1 presa de pollo KFC, 1 papa frita regular y 1 bebida personal.',
    4.50,
    N'/img/wow-combo-krunch.png',
    1,
    0,
    0,
    1
),
(
    52,
    9,
    N'Wow Combo 3 Alitas Presa',
    N'1 presa de pollo KFC, 3 alitas picantes, 1 papa frita pequeña y 1 bebida personal.',
    4.43,
    N'/img/wow-combo-alitas-presa.png',
    1,
    0,
    0,
    1
),
(
    53,
    9,
    N'Wow Combo Ruster',
    N'1 Sánduche Ruster, 1 Pop Corn regular, 1 papa frita pequeña y 1 bebida personal.',
    4.08,
    N'/img/wow-combo-ruster.png',
    1,
    0,
    0,
    1
),

/* === CAT 10: CHICKY LUNCH === */
(
    54,
    10,
    N'Chicky Lunch Presa',
    N'1 presa de pollo KFC, 1 papa frita pequeña, 1 jugo Trü y 1 Kinder Joy con sorpresa.',
    5.10,
    N'/img/chicky-lunch-presa.png',
    1,
    0,
    0,
    1
),
(
    55,
    10,
    N'Chicky Lunch Ruster',
    N'1 Sánduche Ruster, 1 papa frita regular, 1 jugo Trü y 1 Kinder Joy con sorpresa.',
    5.10,
    N'/img/chicky-lunch-ruster.png',
    1,
    0,
    0,
    1
),

/* === CAT 11: POSTRES Y HELADOS === */
(
    56,
    11,
    N'Avalancha Brownie',
    N'Helado soft de vainilla con abundantes trozos de brownie y salsa de manjar.',
    2.43,
    N'/img/avalancha-brownie.png',
    0,
    0,
    1,
    1
),
(
    57,
    11,
    N'Avalancha Oreo con Manjar',
    N'Helado soft de vainilla con galleta Oreo troceada y salsa de manjar.',
    2.43,
    N'/img/avalancha-oreo.png',
    0,
    0,
    1,
    1
),
(
    58,
    11,
    N'Sundae de Mora',
    N'Helado soft de vainilla con tradicional salsa de mora ecuatoriana.',
    1.61,
    N'/img/sundae-mora.png',
    0,
    0,
    1,
    1
),
(
    59,
    11,
    N'Sundae de Chocolate',
    N'Helado soft de vainilla con salsa caliente de chocolate.',
    1.61,
    N'/img/sundae-chocolate.png',
    0,
    0,
    0,
    1
),

/* === CAT 12: COMPLEMENTOS Y BEBIDAS === */
(
    60,
    12,
    N'Papa Frita Mediana',
    N'Porción mediana de papas fritas doradas y crujientes.',
    1.73,
    N'/img/papa-mediana.png',
    0,
    1,
    1,
    1
),
(
    61,
    12,
    N'Papa Frita Grande',
    N'Porción grande de papas fritas doradas y crujientes.',
    2.60,
    N'/img/papa-grande.png',
    0,
    1,
    0,
    1
),
(
    62,
    12,
    N'Ensalada de Col Mediana',
    N'Clásica ensalada Coleslaw fresca con aderezo cremoso KFC.',
    1.52,
    N'/img/ensalada-col.png',
    0,
    1,
    0,
    1
),
(
    63,
    12,
    N'Porción de Arroz con Menestra',
    N'Arroz blanco caliente acompañado de menestra tradicional ecuatoriana.',
    2.17,
    N'/img/arroz-menestra.png',
    0,
    1,
    0,
    1
),
(
    64,
    12,
    N'Puré de Papa con Salsa',
    N'Cremoso puré de papa bañado en salsa gravy receta secreta.',
    1.73,
    N'/img/pure-papa.png',
    0,
    1,
    0,
    1
),
(
    65,
    12,
    N'Porción de Maduros Fritos',
    N'Plátano maduro frito dorado y dulce.',
    1.52,
    N'/img/maduros-fritos.png',
    0,
    1,
    0,
    1
),
(
    66,
    12,
    N'Pepsi Personal 500ml',
    N'Bebida gaseosa Pepsi bien fría.',
    1.52,
    N'/img/pepsi-500.png',
    0,
    0,
    0,
    1
),
(
    67,
    12,
    N'7Up Personal 500ml',
    N'Bebida gaseosa sabor lima-limón bien fría.',
    1.52,
    N'/img/7up-500.png',
    0,
    0,
    0,
    1
),
(
    68,
    12,
    N'Agua Sin Gas 500ml',
    N'Agua purificada embotellada.',
    1.17,
    N'/img/agua-500.png',
    0,
    0,
    0,
    1
),
(
    69,
    12,
    N'Pepsi Familiar 1 Litro',
    N'Botella familiar de Pepsi 1L para compartir.',
    2.17,
    N'/img/pepsi-1l.png',
    0,
    0,
    0,
    1
),

/* === CAT 13: PONTE PILAS === */
(
    70,
    13,
    N'Balde Ponte Pilas (8 Presas)',
    N'Promoción especial: 8 presas de pollo KFC + 1 papa frita grande.',
    13.03,
    N'/img/ponte-pilas-balde.png',
    1,
    0,
    0,
    1
),
(
    71,
    13,
    N'Combo Ponte Pilas (2 Presas)',
    N'Promoción rápida: 2 presas de pollo KFC + 1 papa pequeña + 1 bebida personal.',
    3.47,
    N'/img/ponte-pilas-combo.png',
    1,
    0,
    0,
    1
);
GO

/* ----------------------------------------------------------------------------
6. PASOS DE PERSONALIZACIÓN (producto_grupo_opcion)
1=Presa | 2=Acompañamiento | 3=Bebida | 4=Extras
5=Salsa | 6=Bebida Familiar | 7=Bebida Kids | 8=Helado Box
---------------------------------------------------------------------------- */
INSERT INTO
    dbo.producto_grupo_opcion (
        id_producto,
        id_grupo_opcion,
        orden_paso
    )
VALUES
    -- Menú Doom
    (4, 2, 1),
    (4, 3, 2),
    (4, 4, 3), -- Combo Hamburguesa Doom
    (5, 5, 1),
    (5, 2, 2),
    (5, 3, 3),
    (5, 4, 4), -- Combo Strips Doom
    (6, 2, 1),
    (6, 3, 2),
    (6, 8, 3),
    (6, 4, 4), -- Big Box Doom
    (7, 1, 1),
    (7, 6, 2),
    (7, 4, 3), -- Festín Doom

-- Festines y Presas Solas
(11, 1, 1),
(11, 4, 2), -- 7 Presas Solas
(12, 1, 1),
(12, 4, 2), -- 9 Presas Solas
(13, 1, 1),
(13, 4, 2), -- 12 Presas Solas
(14, 1, 1),
(14, 4, 2), -- 15 Presas Solas
(15, 1, 1),
(15, 6, 2),
(15, 4, 3), -- Festín Sin Igual
(16, 1, 1),
(16, 6, 2),
(16, 4, 3), -- Festín Familiar 1
(17, 1, 1),
(17, 6, 2),
(17, 4, 3), -- Festín Familiar 2
(18, 1, 1),
(18, 5, 2),
(18, 6, 3),
(18, 4, 4), -- Festín Strips
(19, 1, 1),
(19, 6, 2),
(19, 4, 3), -- Festín XL
(20, 1, 1),
(20, 6, 2),
(20, 4, 3), -- Festín XXL

-- Para Compartir
(21, 1, 1),
(21, 6, 2),
(21, 4, 3), -- Parte y Comparte XL Brownie
(22, 5, 1),
(22, 6, 2),
(22, 4, 3), -- Parte y Comparte Strips
(23, 1, 1),
(23, 6, 2),
(23, 4, 3), -- Parte y Comparte Doom

-- Boxes
(24, 1, 1),
(24, 2, 2),
(24, 3, 3),
(24, 8, 4),
(24, 4, 5), -- Big Box Completo
(25, 2, 1),
(25, 3, 2),
(25, 8, 3),
(25, 4, 4), -- Big Box Ultra
(26, 1, 1),
(26, 2, 2),
(26, 3, 3),
(26, 4, 4), -- Big Box Gamer
(27, 1, 1),
(27, 2, 2),
(27, 3, 3),
(27, 8, 4),
(27, 4, 5), -- Big Box Recargado
(28, 1, 1),
(28, 3, 2),
(28, 8, 3),
(28, 4, 4), -- Doble Big Box

-- Combos
(29, 1, 1),
(29, 2, 2),
(29, 3, 3),
(29, 4, 4), -- Combo Económico
(30, 1, 1),
(30, 3, 2),
(30, 4, 3), -- Súper Combo 1
(31, 1, 1),
(31, 3, 2),
(31, 4, 3), -- Mega Combo 1 Alitas
(32, 1, 1),
(32, 3, 2),
(32, 4, 3), -- Mega Combo 1 Mixto
(33, 1, 1),
(33, 3, 2),
(33, 4, 3), -- Mega Combo 2 Alitas
(34, 5, 1),
(34, 3, 2),
(34, 4, 3), -- Combo Strips Menestra y Queso
(35, 1, 1),
(35, 3, 2),
(35, 4, 3), -- Súper Combo 2
(36, 1, 1),
(36, 3, 2),
(36, 4, 3), -- Súper Combo 3
(37, 1, 1),
(37, 2, 2),
(37, 3, 3),
(37, 4, 4), -- Combo Completo 2 Presas
(38, 1, 1),
(38, 2, 2),
(38, 3, 3),
(38, 4, 4), -- Combo Ideal 3 Presas

-- Snacks / Wow / Kids / Ponte Pilas
(50, 5, 1),
(50, 3, 2),
(50, 4, 3), -- Snackeable
(51, 1, 1),
(51, 2, 2),
(51, 3, 3),
(51, 4, 4), -- Wow Combo Krunch
(52, 1, 1),
(52, 2, 2),
(52, 3, 3),
(52, 4, 4), -- Wow Combo 3 Alitas Presa
(53, 2, 1),
(53, 3, 2),
(53, 4, 3), -- Wow Combo Ruster
(54, 1, 1),
(54, 7, 2), -- Chicky Lunch Presa
(55, 7, 1), -- Chicky Lunch Ruster
(70, 1, 1),
(70, 4, 2), -- Balde Ponte Pilas
(71, 1, 1),
(71, 2, 2),
(71, 3, 3),
(71, 4, 4);
-- Combo Ponte Pilas
GO

-- Verificación rápida (Debe mostrar 13 categorías y 71 productos)
SELECT COUNT(*) AS total_categorias
FROM dbo.categoria_menu
WHERE
    estado_activo = 1;

SELECT COUNT(*) AS total_productos
FROM dbo.producto
WHERE
    estado_activo = 1;
GO