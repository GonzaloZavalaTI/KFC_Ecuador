/* ============================================================================
ARCHIVO: 03_seed_sierra.sql
NODO:    SQL Server Local (Región SIERRA - Quito)
============================================================================ */

-- 1. Kiosco Sierra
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
        N'SIE-QUI-K01',
        N'SIERRA',
        N'Quito',
        N'KFC Quicentro Shopping',
        N'Av. Naciones Unidas y Av. 6 de Diciembre',
        '001',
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
        N'SIE-QUI-K01',
        N'1723456789',
        N'Mateo',
        N'Pérez',
        N'Cajero',
        1
    ),
    (
        N'SIE-QUI-K01',
        N'1719876543',
        N'Daniela',
        N'Andrade',
        N'Supervisor',
        1
    );
GO

-- 3. Clientes (IDs generados: 1=CF, 2=Carlos [compartido], 3=Tech SA [compartido], 4=Andrea [local])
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
        N'Quito',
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
        N'1722334455',
        N'Andrea Salazar',
        N'0991122334',
        N'La Carolina, Quito',
        N'asalazar@outlook.com'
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
        N'S-001',
        N'001-001-000000001',
        N'3011202601179001691900120010010000000011234567811',
        N'SIE-QUI-K01',
        2,
        2,
        NULL,
        N'Comer Aquí',
        9.50,
        15.00,
        1.43,
        10.93,
        N'Entregado'
    ),
    (
        N'S-002',
        N'001-001-000000002',
        N'3011202601179001691900120010010000000021234567812',
        N'SIE-QUI-K01',
        1,
        3,
        NULL,
        N'Para Llevar',
        18.99,
        15.00,
        2.85,
        21.84,
        N'En Preparación'
    ),
    (
        N'S-003',
        N'001-001-000000003',
        N'3011202601179001691900120010010000000031234567813',
        N'SIE-QUI-K01',
        3,
        1,
        1,
        N'Para Llevar',
        17.00,
        15.00,
        2.55,
        19.55,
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
        1,
        1,
        7.25,
        7.25,
        N'Presa: Extra Crispy | Acomp: Papas Grandes (+$0.75) | Bebida: Pepsi 500ml'
    ),
    (
        1,
        13,
        1,
        2.25,
        2.25,
        N'Sin toppings extra'
    ),
    (
        2,
        4,
        1,
        18.99,
        18.99,
        N'Presa: Mixto (Original y Crispy) | Acomp: Papas Medianas'
    ),
    (
        3,
        2,
        2,
        8.50,
        17.00,
        N'Presa: Receta Original | Acomp: Papas Medianas | Bebida: 7Up 500ml'
    );
GO