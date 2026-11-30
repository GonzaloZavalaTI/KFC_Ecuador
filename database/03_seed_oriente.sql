/* ============================================================================
ARCHIVO: 03_seed_oriente.sql
NODO:    Amazon RDS SQL Server (Región ORIENTE - Puyo)
============================================================================ */

-- 1. Kiosco Oriente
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
        N'ORI-PUY-K01',
        N'ORIENTE',
        N'Puyo',
        N'KFC Paseo Shopping Puyo',
        N'Av. Alberto Zambrano y Ceslao Marín',
        '003',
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
        N'ORI-PUY-K01',
        N'1600456789',
        N'Jhonatan',
        N'Grefa',
        N'Cajero',
        1
    ),
    (
        N'ORI-PUY-K01',
        N'1600987654',
        N'Paola',
        N'Vargas',
        N'Supervisor',
        1
    );
GO

-- 3. Clientes (IDs generados: 1=CF, 2=Carlos [compartido en las 3 regiones], 3=Diego [local], 4=María [local])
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
        N'Puyo',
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
        N'Cedula',
        N'1600334455',
        N'Diego Shiguango',
        N'0981122334',
        N'Barrio Obrero, Puyo',
        N'dshiguango@gmail.com'
    ),
    (
        N'Cedula',
        N'1500778899',
        N'María Tanguila',
        N'0996655443',
        N'Centro, Tena',
        N'mtanguila@hotmail.com'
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
        N'O-001',
        N'003-001-000000001',
        N'3011202601179001691900120030010000000011234567831',
        N'ORI-PUY-K01',
        2,
        2,
        NULL,
        N'Comer Aquí',
        8.50,
        15.00,
        1.28,
        9.78,
        N'Entregado'
    ),
    (
        N'O-002',
        N'003-001-000000002',
        N'3011202601179001691900120030010000000021234567832',
        N'ORI-PUY-K01',
        3,
        1,
        1,
        N'Para Llevar',
        21.74,
        15.00,
        3.26,
        25.00,
        N'En Preparación'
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
        2,
        1,
        8.50,
        8.50,
        N'Presa: Extra Crispy | Acomp: Arroz con Menestra | Bebida: Pepsi 500ml'
    ),
    (
        2,
        4,
        1,
        18.99,
        18.99,
        N'Presa: Receta Original | Acomp: Papas Medianas'
    ),
    (
        2,
        15,
        1,
        2.75,
        2.75,
        N'Porción adicional para compartir'
    );
GO