/* ============================================================================
PROYECTO: Kioscos Distribuidos KFC Ecuador
ARCHIVO:  03_seed_costa.sql
NODO:     Azure SQL Database — Base de datos KFC_Costa (Guayaquil)
DESCRIPCIÓN:
Registra la configuración del kiosco de la región Costa y el cliente base
Consumidor Final para facturación rápida sin datos personales.
============================================================================ */

-- 1. Registro del kiosco regional (Establecimiento SRI 002)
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

-- 2. Cliente base Consumidor Final (id_cliente = 1)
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
    );
GO