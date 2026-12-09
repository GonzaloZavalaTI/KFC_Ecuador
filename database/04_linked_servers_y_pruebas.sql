/* ============================================================================
PROYECTO: Kioscos Distribuidos KFC Ecuador
ARCHIVO:  04_linked_servers_y_pruebas.sql
EJECUTAR EN: SQL Server Local (Nodo Hub Sierra — Base de datos master)
DESCRIPCIÓN:
Configura los Linked Servers desde el nodo coordinador local hacia
Azure SQL Database (Costa) y Amazon RDS (Oriente) usando MSOLEDBSQL19,
y valida la conectividad entre los 3 servidores.
============================================================================ */

-- 1. Linked Server hacia Región Costa (Azure SQL Database)
EXEC sp_addlinkedserver @server = N'LS_KFC_COSTA',
@srvproduct = N'',
@provider = N'MSOLEDBSQL19',
@datasrc = N'TU_SERVIDOR_AZURE.database.windows.net',
@catalog = N'KFC_Costa';
GO

EXEC sp_addlinkedsrvlogin @rmtsrvname = N'LS_KFC_COSTA',
@useself = N'false',
@locallogin = NULL,
@rmtuser = N'adminkfc',
@rmtpassword = N'TU_PASSWORD_AZURE';
GO

-- 2. Linked Server hacia Región Oriente (Amazon RDS SQL Server)
--    Se habilita Encrypt y TrustServerCertificate para el cifrado TLS de RDS
EXEC sp_addlinkedserver @server = N'LS_KFC_ORIENTE',
@srvproduct = N'',
@provider = N'MSOLEDBSQL19',
@datasrc = N'TU_ENDPOINT_AWS.rds.amazonaws.com,1433',
@provstr = N'Encrypt=Yes;TrustServerCertificate=Yes;',
@catalog = N'KFC_Oriente';
GO

EXEC sp_addlinkedsrvlogin @rmtsrvname = N'LS_KFC_ORIENTE',
@useself = N'false',
@locallogin = NULL,
@rmtuser = N'adminkfc',
@rmtpassword = N'TU_PASSWORD_AWS';
GO

/* ============================================================================
PRUEBAS RÁPIDAS DE CONECTIVIDAD ENTRE LOS 3 NODOS
============================================================================ */

-- Prueba 1: Inventario de kioscos activos en las 3 regiones
SELECT
    id_kiosko  COLLATE Modern_Spanish_CI_AS AS id_kiosko,
    region     COLLATE Modern_Spanish_CI_AS AS region,
    ciudad     COLLATE Modern_Spanish_CI_AS AS ciudad,
    local_kfc  COLLATE Modern_Spanish_CI_AS AS local_kfc,
    estado     COLLATE Modern_Spanish_CI_AS AS estado
FROM [KFC_Sierra].[dbo].[kiosko]
UNION ALL
SELECT
    id_kiosko  COLLATE Modern_Spanish_CI_AS,
    region     COLLATE Modern_Spanish_CI_AS,
    ciudad     COLLATE Modern_Spanish_CI_AS,
    local_kfc  COLLATE Modern_Spanish_CI_AS,
    estado     COLLATE Modern_Spanish_CI_AS
FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[kiosko]
UNION ALL
SELECT
    id_kiosko  COLLATE Modern_Spanish_CI_AS,
    region     COLLATE Modern_Spanish_CI_AS,
    ciudad     COLLATE Modern_Spanish_CI_AS,
    local_kfc  COLLATE Modern_Spanish_CI_AS,
    estado     COLLATE Modern_Spanish_CI_AS
FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[kiosko];
GO

-- Prueba 2: Verificación de volumen de catálogo y órdenes por servidor
SELECT
    N'SIERRA (Local)' AS nodo,
    (SELECT COUNT(*) FROM [KFC_Sierra].[dbo].[producto])         AS productos,
    (SELECT COUNT(*) FROM [KFC_Sierra].[dbo].[cliente])          AS clientes,
    (SELECT COUNT(*) FROM [KFC_Sierra].[dbo].[cabecera_factura]) AS ordenes
UNION ALL
SELECT
    N'COSTA (Azure)',
    (SELECT COUNT(*) FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[producto]),
    (SELECT COUNT(*) FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente]),
    (SELECT COUNT(*) FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura])
UNION ALL
SELECT
    N'ORIENTE (AWS)',
    (SELECT COUNT(*) FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[producto]),
    (SELECT COUNT(*) FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente]),
    (SELECT COUNT(*) FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura]);
GO