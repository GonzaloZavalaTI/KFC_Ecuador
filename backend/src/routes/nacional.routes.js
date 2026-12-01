const express = require("express");
const router = express.Router();
const { getPool } = require("../config/db");

// Middleware: solo el nodo Hub (SIERRA :3001) tiene los Linked Servers
router.use((req, res, next) => {
  if (process.env.IS_HUB !== "true") {
    return res.status(400).json({
      error:
        "Las consultas consolidadas nacionales solo se ejecutan desde el Hub SIERRA (puerto 3001)",
    });
  }
  next();
});

// GET /api/nacional/resumen -> Ventas por región, últimos 20 pedidos y clientes multirregión
router.get("/resumen", async (req, res) => {
  try {
    const pool = await getPool();

    const [ventasRes, ultimosRes, clientesMultiRes] = await Promise.all([
      pool.request().query(`
        SELECT 'SIERRA' AS region, 'SQL Server Local' AS infraestructura,
               COUNT(*) AS total_ordenes,
               ISNULL(SUM(subtotal), 0) AS total_subtotal,
               ISNULL(SUM(iva), 0) AS total_iva,
               ISNULL(SUM(total), 0) AS total_ventas_usd
        FROM [KFC_Sierra].[dbo].[cabecera_factura]
        UNION ALL
        SELECT 'COSTA', 'Azure SQL Database',
               COUNT(*), ISNULL(SUM(subtotal), 0), ISNULL(SUM(iva), 0), ISNULL(SUM(total), 0)
        FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura]
        UNION ALL
        SELECT 'ORIENTE', 'Amazon AWS RDS',
               COUNT(*), ISNULL(SUM(subtotal), 0), ISNULL(SUM(iva), 0), ISNULL(SUM(total), 0)
        FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura]
      `),

      pool.request().query(`
        SELECT TOP 20 * FROM (
          SELECT 'SIERRA' AS region,
                 f.numero_orden COLLATE Modern_Spanish_CI_AS AS numero_orden,
                 f.tipo_consumo COLLATE Modern_Spanish_CI_AS AS tipo_consumo,
                 f.estado_orden COLLATE Modern_Spanish_CI_AS AS estado_orden,
                 f.total, f.fecha_hora,
                 c.nombre COLLATE Modern_Spanish_CI_AS AS cliente,
                 k.local_kfc COLLATE Modern_Spanish_CI_AS AS local_kfc
          FROM [KFC_Sierra].[dbo].[cabecera_factura] f
          INNER JOIN [KFC_Sierra].[dbo].[cliente] c ON f.id_cliente = c.id_cliente
          INNER JOIN [KFC_Sierra].[dbo].[kiosko] k ON f.id_kiosko = k.id_kiosko

          UNION ALL

          SELECT 'COSTA',
                 f.numero_orden COLLATE Modern_Spanish_CI_AS,
                 f.tipo_consumo COLLATE Modern_Spanish_CI_AS,
                 f.estado_orden COLLATE Modern_Spanish_CI_AS,
                 f.total, f.fecha_hora,
                 c.nombre COLLATE Modern_Spanish_CI_AS,
                 k.local_kfc COLLATE Modern_Spanish_CI_AS
          FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cabecera_factura] f
          INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente] c ON f.id_cliente = c.id_cliente
          INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[kiosko] k ON f.id_kiosko = k.id_kiosko

          UNION ALL

          SELECT 'ORIENTE',
                 f.numero_orden COLLATE Modern_Spanish_CI_AS,
                 f.tipo_consumo COLLATE Modern_Spanish_CI_AS,
                 f.estado_orden COLLATE Modern_Spanish_CI_AS,
                 f.total, f.fecha_hora,
                 c.nombre COLLATE Modern_Spanish_CI_AS,
                 k.local_kfc COLLATE Modern_Spanish_CI_AS
          FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cabecera_factura] f
          INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente] c ON f.id_cliente = c.id_cliente
          INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[kiosko] k ON f.id_kiosko = k.id_kiosko
        ) AS consolidado
        ORDER BY fecha_hora DESC
      `),

      pool.request().query(`
        SELECT identificacion, MAX(nombre) AS nombre, COUNT(DISTINCT region) AS regiones_visitadas
        FROM (
          SELECT 'SIERRA' AS region,
                 identificacion COLLATE Modern_Spanish_CI_AS AS identificacion,
                 nombre         COLLATE Modern_Spanish_CI_AS AS nombre
          FROM [KFC_Sierra].[dbo].[cliente]
          WHERE identificacion <> N'9999999999999'
          UNION ALL
          SELECT 'COSTA',
                 identificacion COLLATE Modern_Spanish_CI_AS,
                 nombre         COLLATE Modern_Spanish_CI_AS
          FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente]
          WHERE identificacion <> N'9999999999999'
          UNION ALL
          SELECT 'ORIENTE',
                 identificacion COLLATE Modern_Spanish_CI_AS,
                 nombre         COLLATE Modern_Spanish_CI_AS
          FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente]
          WHERE identificacion <> N'9999999999999'
        ) AS todos_clientes
        GROUP BY identificacion
        HAVING COUNT(DISTINCT region) > 1
        ORDER BY regiones_visitadas DESC
      `),
    ]);

    const totalNacionalUsd = ventasRes.recordset.reduce(
      (acc, row) => acc + Number(row.total_ventas_usd || 0),
      0,
    );
    const totalOrdenesNacional = ventasRes.recordset.reduce(
      (acc, row) => acc + Number(row.total_ordenes || 0),
      0,
    );

    res.json({
      total_nacional_usd: Number(totalNacionalUsd.toFixed(2)),
      total_ordenes_nacional: totalOrdenesNacional,
      ventas_por_region: ventasRes.recordset,
      ultimos_pedidos: ultimosRes.recordset,
      clientes_multiregion: clientesMultiRes.recordset,
    });
  } catch (err) {
    console.error("Error en GET /api/nacional/resumen:", err);
    res
      .status(500)
      .json({
        error: "Error en consulta distribuida nacional",
        detalle: err.message,
      });
  }
});

// GET /api/nacional/top-productos -> Productos más vendidos en todo Ecuador
router.get("/top-productos", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP 10
        id_producto,
        MAX(nombre_producto) AS nombre_producto,
        SUM(cantidad) AS unidades_vendidas,
        SUM(total_linea) AS ingresos_sin_iva
      FROM (
        SELECT d.id_producto,
               p.nombre_producto COLLATE Modern_Spanish_CI_AS AS nombre_producto,
               d.cantidad, d.total_linea
        FROM [KFC_Sierra].[dbo].[detalle_factura] d
        INNER JOIN [KFC_Sierra].[dbo].[producto] p ON d.id_producto = p.id_producto
        UNION ALL
        SELECT d.id_producto,
               p.nombre_producto COLLATE Modern_Spanish_CI_AS,
               d.cantidad, d.total_linea
        FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[detalle_factura] d
        INNER JOIN [LS_KFC_COSTA].[KFC_Costa].[dbo].[producto] p ON d.id_producto = p.id_producto
        UNION ALL
        SELECT d.id_producto,
               p.nombre_producto COLLATE Modern_Spanish_CI_AS,
               d.cantidad, d.total_linea
        FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[detalle_factura] d
        INNER JOIN [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[producto] p ON d.id_producto = p.id_producto
      ) AS ventas_productos
      GROUP BY id_producto
      ORDER BY unidades_vendidas DESC
    `);

    res.json({ top_productos: result.recordset });
  } catch (err) {
    console.error("Error en GET /api/nacional/top-productos:", err);
    res
      .status(500)
      .json({ error: "Error al obtener top productos", detalle: err.message });
  }
});

module.exports = router;
