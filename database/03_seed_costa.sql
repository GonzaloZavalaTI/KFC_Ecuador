/* ============================================================================
ARCHIVO: 03_seed_costa.sql
NODO:    Azure SQL Database (Región COSTA - Guayaquil)
============================================================================ */

-- 1. Kiosco Costa
INSERT INTO
    dbo.kiosko (
        id_kiosko,
        region,
        ciudad,
        local_kfc,
        direccion_local,
        codigo_establecimiento,
        punto_emision,
        estado
    )
VALUES (
        N'COS-GYE-K01',
        N'COSTA',
        N'Guayaquil',
        N'KFC Mall del Sol',
        N'Av. Joaquín Orrantia y Juan Tanca Marengo',
        '002',
        '001',
        N'Activo'
    );
GO

-- 2. Empleados de soporte del local
INSERT INTO
    dbo.empleado (
        id_kiosko,
        cedula,
        nombre,
        apellido,
        cargo,
        estado_activo
    )
VALUES (
        N'COS-GYE-K01',
        N'0923456781',
        N'Kevin',
        N'Vera',
        N'Cajero',
        1
    ),
    (
        N'COS-GYE-K01',
        N'0918765432',
        N'Génesis',
        N'Cedeño',
        N'Supervisor',
        1
    );
GO

-- 3. Clientes (IDs generados: 1=CF, 2=Carlos [compartido], 3=Tech SA [compartido], 4=Valeria [local])
INSERT INTO
    dbo.cliente (
        tipo_identificacion,
        identificacion,
        nombre,
        telefono,
        direccion,
        correo
    )
VALUES (
        N'Consumidor Final',
        N'9999999999999',
        N'Consumidor Final',
        N'0999999999',
        N'Guayaquil',
        N'cf@kfc.ec'
    ),
    (
        N'Cedula',
        N'1712345678',
        N'Carlos Mendoza',
        N'0987654321',
        N'Av. Amazonas y NNUU, Quito',
        N'cmendoza@gmail.com'
    ),
    (
        N'RUC',
        N'1791234567001',
        N'Empresa Tech S.A.',
        N'022334455',
        N'Av. 10 de Agosto, Quito',
        N'facturacion@tech.com.ec'
    ),
    (
        N'Cedula',
        N'0928374655',
        N'Valeria Zambrano',
        N'0984455667',
        N'Cdla. Urdesa Central, Guayaquil',
        N'vzambrano@gmail.com'
    );
GO

-- 4. Cabeceras de Factura Iniciales (IVA 15%)
INSERT INTO
    dbo.cabecera_factura (
        numero_orden,
        numero_factura,
        clave_acceso,
        id_kiosko,
        id_cliente,
        id_forma_pago,
        id_empleado,
        tipo_consumo,
        subtotal,
        porcentaje_iva,
        iva,
        total,
        estado_orden
    )
VALUES (
        N'C-001',
        N'002-001-000000001',
        N'3011202601179001691900120020010000000011234567821',
        N'COS-GYE-K01',
        2,
        2,
        NULL,
        N'Comer Aquí',
        7.49,
        15.00,
        1.12,
        8.61,
        N'Entregado'
    ),
    (
        N'C-002',
        N'002-001-000000002',
        N'3011202601179001691900120020010000000021234567822',
        N'COS-GYE-K01',
        4,
        3,
        NULL,
        N'Para Llevar',
        29.00,
        15.00,
        4.35,
        33.35,
        N'En Preparación'
    ),
    (
        N'C-003',
        N'002-001-000000003',
        N'3011202601179001691900120020010000000031234567823',
        N'COS-GYE-K01',
        3,
        4,
        NULL,
        N'Comer Aquí',
        6.50,
        15.00,
        0.98,
        7.48,
        N'Listo'
    );
GO

-- 5. Detalles de Factura
INSERT INTO
    dbo.detalle_factura (
        id_factura,
        id_producto,
        cantidad,
        precio_unitario,
        total_linea,
        descripcion_personalizada
    )
VALUES (
        1,
        3,
        1,
        6.99,
        6.99,
        N'Acomp: Papas Medianas | Bebida: Pepsi 500ml'
    ),
    (
        1,
        16,
        1,
        0.50,
        0.50,
        N'Extra salsa BBQ'
    ),
    (
        2,
        5,
        1,
        25.50,
        25.50,
        N'Presa: Extra Crispy | Bebida: Pepsi 500ml'
    ),
    (
        2,
        10,
        2,
        1.75,
        3.50,
        N'Bien frías con hielo'
    ),
    (
        3,
        1,
        1,
        6.50,
        6.50,
        N'Presa: Receta Original | Acomp: Ensalada Coleslaw | Bebida: Agua Sin Gas'
    );
GO