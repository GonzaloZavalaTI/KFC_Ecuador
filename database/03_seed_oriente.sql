/* ============================================================================
PROYECTO: Kioscos Distribuidos KFC Ecuador
ARCHIVO:  03_seed_oriente.sql
NODO:     Amazon RDS SQL Server — Base de datos KFC_Oriente (Puyo)
DESCRIPCIÓN:
Registra la configuración del kiosco de la región Oriente y el cliente base
Consumidor Final para facturación rápida sin datos personales.
============================================================================ */

-- 1. Registro del kiosco regional (Establecimiento SRI 003)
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
        N'Puyo',
        N'cf@kfc.ec'
    );
GO