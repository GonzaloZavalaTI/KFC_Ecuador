/* ============================================================================
PROYECTO: Kioscos Distribuidos KFC Ecuador
ARCHIVO:  03_seed_sierra.sql
NODO:     SQL Server Local — Base de datos KFC_Sierra (Quito)
DESCRIPCIÓN:
Registra la configuración del kiosco de la región Sierra y el cliente base
Consumidor Final para facturación rápida sin datos personales.
============================================================================ */

-- 1. Registro del kiosco local (Establecimiento SRI 001)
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
        N'Quito',
        N'cf@kfc.ec'
    );
GO