/* ============================================================================
PROYECTO: Kioscos Distribuidos KFC Ecuador (Sierra / Costa / Oriente)
ARCHIVO:  05_consultas_distribuidas.sql
EJECUTAR EN: SQL Server Local (Nodo Hub Sierra — Base de datos KFC_Sierra)
DESCRIPCIÓN:
Batería de 10 consultas distribuidas que consolidan información en tiempo
real entre SQL Server Local (KFC_Sierra), Azure SQL (LS_KFC_COSTA) y
Amazon RDS (LS_KFC_ORIENTE). Utiliza COLLATE Modern_Spanish_CI_AS en
comparaciones de texto para evitar conflictos de intercalación entre nodos.
============================================================================ */

-- ============================================================================
-- CONSULTA 1: Resumen nacional de ventas, IVA recaudado (15%) y ticket promedio
-- ============================================================================
SELECT
    N'SIERRA (Quito - Local)' AS region,
    COUNT(*)                   AS total_ordenes,
    ISNULL(SUM(subtotal), 0)   AS subtotal_usd,
    ISNULL(SUM(iva), 0)        AS iva_15_usd,
    ISNULL(SUM(total), 0)      AS total_ventas_usd,
    ISNULL(CAST(AVG(total) AS DECIMAL(10, 2)), 0) AS ticket_promedio_usd
FROM [KFC_Sierra].[dbo].[cabecera_factura]
UNION ALL
SELECT
    N'COSTA (Guayaquil - Azure)',
    COUNT(*),
    ISNULL(SUM(subtotal), 0),
    ISNULL(SUM(iva), 0),
    ISNULL(SUM(total), 0),
    ISNULL(CAST(AVG(total) AS DECIMAL(10, 2)), 0)
FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura]
UNION ALL
SELECT
    N'ORIENTE (Puyo - AWS)',
    COUNT(*),
    ISNULL(SUM(subtotal), 0),
    ISNULL(SUM(iva), 0),
    ISNULL(SUM(total), 0),
    ISNULL(CAST(AVG(total) AS DECIMAL(10, 2)), 0)
FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura];
GO

-- ============================================================================
-- CONSULTA 2: Top 10 productos más vendidos a nivel nacional
-- ============================================================================
WITH DetalleNacional AS (
    SELECT id_producto, cantidad, total_linea FROM [KFC_Sierra].[dbo].[detalle_factura]
    UNION ALL
    SELECT id_producto, cantidad, total_linea FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[detalle_factura]
    UNION ALL
    SELECT id_producto, cantidad, total_linea FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[detalle_factura]
)
SELECT TOP 10
    p.id_producto,
    p.nombre_producto,
    c.nombre_categoria,
    SUM(d.cantidad)    AS unidades_vendidas,
    SUM(d.total_linea) AS ingreso_sin_iva_usd
FROM DetalleNacional AS d
INNER JOIN [KFC_Sierra].[dbo].[producto]       AS p ON d.id_producto  = p.id_producto
INNER JOIN [KFC_Sierra].[dbo].[categoria_menu] AS c ON p.id_categoria = c.id_categoria
GROUP BY p.id_producto, p.nombre_producto, c.nombre_categoria
ORDER BY unidades_vendidas DESC, ingreso_sin_iva_usd DESC;
GO

-- ============================================================================
-- CONSULTA 3: Ventas nacionales agrupadas por forma de pago
-- ============================================================================
WITH FacturasPago AS (
    SELECT id_forma_pago, total FROM [KFC_Sierra].[dbo].[cabecera_factura]
    UNION ALL
    SELECT id_forma_pago, total FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura]
    UNION ALL
    SELECT id_forma_pago, total FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura]
)
SELECT
    fp.nombre_metodo,
    CASE WHEN fp.requiere_caja = 1 THEN N'Caja' ELSE N'Autoservicio' END AS canal_cobro,
    COUNT(*)         AS total_transacciones,
    SUM(f.total)     AS monto_total_usd
FROM FacturasPago AS f
INNER JOIN [KFC_Sierra].[dbo].[forma_pago] AS fp ON f.id_forma_pago = fp.id_forma_pago
GROUP BY fp.nombre_metodo, fp.requiere_caja
ORDER BY monto_total_usd DESC;
GO

-- ============================================================================
-- CONSULTA 4: Comparativa de modalidad de consumo por región
-- ============================================================================
SELECT
    N'SIERRA'                                  AS region,
    tipo_consumo COLLATE Modern_Spanish_CI_AS  AS tipo_consumo,
    COUNT(*)                                   AS cantidad_ordenes,
    SUM(total)                                 AS total_usd
FROM [KFC_Sierra].[dbo].[cabecera_factura]
GROUP BY tipo_consumo COLLATE Modern_Spanish_CI_AS
UNION ALL
SELECT
    N'COSTA',
    tipo_consumo COLLATE Modern_Spanish_CI_AS,
    COUNT(*),
    SUM(total)
FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura]
GROUP BY tipo_consumo COLLATE Modern_Spanish_CI_AS
UNION ALL
SELECT
    N'ORIENTE',
    tipo_consumo COLLATE Modern_Spanish_CI_AS,
    COUNT(*),
    SUM(total)
FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura]
GROUP BY tipo_consumo COLLATE Modern_Spanish_CI_AS
ORDER BY region, tipo_consumo;
GO

-- ============================================================================
-- CONSULTA 5: Clientes multirregión (registrados en 2 o más nodos)
--             Excluye Consumidor Final (9999999999999)
-- ============================================================================
WITH ClientesPorRegion AS (
    SELECT
        N'SIERRA'                                    AS region,
        identificacion COLLATE Modern_Spanish_CI_AS  AS identificacion,
        nombre         COLLATE Modern_Spanish_CI_AS  AS nombre
    FROM [KFC_Sierra].[dbo].[cliente]
    WHERE identificacion <> N'9999999999999'
    UNION ALL
    SELECT
        N'COSTA',
        identificacion COLLATE Modern_Spanish_CI_AS,
        nombre         COLLATE Modern_Spanish_CI_AS
    FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente]
    WHERE identificacion <> N'9999999999999'
    UNION ALL
    SELECT
        N'ORIENTE',
        identificacion COLLATE Modern_Spanish_CI_AS,
        nombre         COLLATE Modern_Spanish_CI_AS
    FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente]
    WHERE identificacion <> N'9999999999999'
)
SELECT
    identificacion,
    MAX(nombre)                       AS nombre_cliente,
    COUNT(DISTINCT region)            AS regiones_registradas,
    STRING_AGG(region, N', ')         AS detalle_regiones
FROM ClientesPorRegion
GROUP BY identificacion
HAVING COUNT(DISTINCT region) > 1
ORDER BY regiones_registradas DESC, nombre_cliente;
GO

-- ============================================================================
-- CONSULTA 6: Clientes exclusivos de Sierra (ausentes en Costa y Oriente)
-- ============================================================================
SELECT
    s.identificacion,
    s.nombre,
    s.correo,
    s.fecha_registro
FROM [KFC_Sierra].[dbo].[cliente] AS s
WHERE s.identificacion <> N'9999999999999'
  AND NOT EXISTS (
      SELECT 1
      FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente] AS c
      WHERE c.identificacion COLLATE Modern_Spanish_CI_AS = s.identificacion COLLATE Modern_Spanish_CI_AS
  )
  AND NOT EXISTS (
      SELECT 1
      FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente] AS o
      WHERE o.identificacion COLLATE Modern_Spanish_CI_AS = s.identificacion COLLATE Modern_Spanish_CI_AS
  );
GO

-- ============================================================================
-- CONSULTA 7: Rendimiento de ventas por categoría de menú a nivel nacional
-- ============================================================================
WITH DetalleNacional AS (
    SELECT id_producto, cantidad, total_linea FROM [KFC_Sierra].[dbo].[detalle_factura]
    UNION ALL
    SELECT id_producto, cantidad, total_linea FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[detalle_factura]
    UNION ALL
    SELECT id_producto, cantidad, total_linea FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[detalle_factura]
)
SELECT
    c.nombre_categoria,
    SUM(d.cantidad)    AS total_items_vendidos,
    SUM(d.total_linea) AS total_sin_iva_usd
FROM DetalleNacional AS d
INNER JOIN [KFC_Sierra].[dbo].[producto]       AS p ON d.id_producto  = p.id_producto
INNER JOIN [KFC_Sierra].[dbo].[categoria_menu] AS c ON p.id_categoria = c.id_categoria
GROUP BY c.nombre_categoria
ORDER BY total_sin_iva_usd DESC;
GO

-- ============================================================================
-- CONSULTA 8: Últimas 20 órdenes emitidas a nivel nacional (trazabilidad)
-- ============================================================================

SELECT TOP 20 *
FROM (
    SELECT
        k.region         COLLATE Modern_Spanish_CI_AS AS region,
        f.numero_orden   COLLATE Modern_Spanish_CI_AS AS numero_orden,
        f.numero_factura COLLATE Modern_Spanish_CI_AS AS numero_factura,
        c.nombre         COLLATE Modern_Spanish_CI_AS AS cliente,
        fp.nombre_metodo COLLATE Modern_Spanish_CI_AS AS forma_pago,
        f.tipo_consumo   COLLATE Modern_Spanish_CI_AS AS tipo_consumo,
        f.total,
        f.estado_orden   COLLATE Modern_Spanish_CI_AS AS estado_orden,
        f.fecha_hora
    FROM [KFC_Sierra].[dbo].[cabecera_factura] AS f
    INNER JOIN [KFC_Sierra].[dbo].[kiosko]     AS k  ON f.id_kiosko     = k.id_kiosko
    INNER JOIN [KFC_Sierra].[dbo].[cliente]    AS c  ON f.id_cliente    = c.id_cliente
    INNER JOIN [KFC_Sierra].[dbo].[forma_pago] AS fp ON f.id_forma_pago = fp.id_forma_pago

    UNION ALL

    SELECT
        k.region         COLLATE Modern_Spanish_CI_AS,
        f.numero_orden   COLLATE Modern_Spanish_CI_AS,
        f.numero_factura COLLATE Modern_Spanish_CI_AS,
        c.nombre         COLLATE Modern_Spanish_CI_AS,
        fp.nombre_metodo COLLATE Modern_Spanish_CI_AS,
        f.tipo_consumo   COLLATE Modern_Spanish_CI_AS,
        f.total,
        f.estado_orden   COLLATE Modern_Spanish_CI_AS,
        f.fecha_hora
    FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura] AS f
    INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[kiosko]     AS k  ON f.id_kiosko     = k.id_kiosko
    INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente]    AS c  ON f.id_cliente    = c.id_cliente
    INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[forma_pago] AS fp ON f.id_forma_pago = fp.id_forma_pago

    UNION ALL

    SELECT
        k.region         COLLATE Modern_Spanish_CI_AS,
        f.numero_orden   COLLATE Modern_Spanish_CI_AS,
        f.numero_factura COLLATE Modern_Spanish_CI_AS,
        c.nombre         COLLATE Modern_Spanish_CI_AS,
        fp.nombre_metodo COLLATE Modern_Spanish_CI_AS,
        f.tipo_consumo   COLLATE Modern_Spanish_CI_AS,
        f.total,
        f.estado_orden   COLLATE Modern_Spanish_CI_AS,
        f.fecha_hora
    FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura] AS f
    INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[kiosko]     AS k  ON f.id_kiosko     = k.id_kiosko
    INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente]    AS c  ON f.id_cliente    = c.id_cliente
    INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[forma_pago] AS fp ON f.id_forma_pago = fp.id_forma_pago
) AS HistorialNacional
ORDER BY fecha_hora DESC;
GO

-- ============================================================================
-- CONSULTA 9: Control operativo de estados de orden por kiosco y región
-- ============================================================================
SELECT
    k.region       COLLATE Modern_Spanish_CI_AS AS region,
    k.id_kiosko    COLLATE Modern_Spanish_CI_AS AS id_kiosko,
    k.local_kfc    COLLATE Modern_Spanish_CI_AS AS local_kfc,
    f.estado_orden COLLATE Modern_Spanish_CI_AS AS estado_orden,
    COUNT(*)                                    AS cantidad_ordenes,
    SUM(f.total)                                AS monto_usd
FROM [KFC_Sierra].[dbo].[cabecera_factura] AS f
INNER JOIN [KFC_Sierra].[dbo].[kiosko]     AS k ON f.id_kiosko = k.id_kiosko
GROUP BY
    k.region COLLATE Modern_Spanish_CI_AS,
    k.id_kiosko COLLATE Modern_Spanish_CI_AS,
    k.local_kfc COLLATE Modern_Spanish_CI_AS,
    f.estado_orden COLLATE Modern_Spanish_CI_AS
UNION ALL
SELECT
    k.region       COLLATE Modern_Spanish_CI_AS,
    k.id_kiosko    COLLATE Modern_Spanish_CI_AS,
    k.local_kfc    COLLATE Modern_Spanish_CI_AS,
    f.estado_orden COLLATE Modern_Spanish_CI_AS,
    COUNT(*),
    SUM(f.total)
FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura] AS f
INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[kiosko]     AS k ON f.id_kiosko = k.id_kiosko
GROUP BY
    k.region COLLATE Modern_Spanish_CI_AS,
    k.id_kiosko COLLATE Modern_Spanish_CI_AS,
    k.local_kfc COLLATE Modern_Spanish_CI_AS,
    f.estado_orden COLLATE Modern_Spanish_CI_AS
UNION ALL
SELECT
    k.region       COLLATE Modern_Spanish_CI_AS,
    k.id_kiosko    COLLATE Modern_Spanish_CI_AS,
    k.local_kfc    COLLATE Modern_Spanish_CI_AS,
    f.estado_orden COLLATE Modern_Spanish_CI_AS,
    COUNT(*),
    SUM(f.total)
FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura] AS f
INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[kiosko]     AS k ON f.id_kiosko = k.id_kiosko
GROUP BY
    k.region COLLATE Modern_Spanish_CI_AS,
    k.id_kiosko COLLATE Modern_Spanish_CI_AS,
    k.local_kfc COLLATE Modern_Spanish_CI_AS,
    f.estado_orden COLLATE Modern_Spanish_CI_AS
ORDER BY region, estado_orden;
GO

-- ============================================================================
-- CONSULTA 10: Auditoría de integridad del catálogo replicado entre los 3 nodos
--              Un resultado de 0 filas confirma sincronización exacta de precios
-- ============================================================================
SELECT
    s.id_producto,
    s.nombre_producto,
    s.precio_base AS precio_sierra,
    c.precio_base AS precio_costa,
    o.precio_base AS precio_oriente
FROM [KFC_Sierra].[dbo].[producto] AS s
LEFT JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[producto]     AS c ON s.id_producto = c.id_producto
LEFT JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[producto] AS o ON s.id_producto = o.id_producto
WHERE c.id_producto IS NULL
   OR o.id_producto IS NULL
   OR s.precio_base <> c.precio_base
   OR s.precio_base <> o.precio_base;
GO