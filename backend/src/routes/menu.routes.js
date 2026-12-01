const express = require("express");
const router = express.Router();
const { sql, getPool } = require("../config/db");

// GET /api/menu -> Catálogo completo, opciones de combos, upsells y formas de pago
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();

    const [
      kioskoRes,
      categoriasRes,
      productosRes,
      gruposRes,
      opcionesRes,
      relRes,
      pagosRes,
    ] = await Promise.all([
      pool
        .request()
        .input("id_kiosko", sql.NVarChar(20), process.env.KIOSKO_ID)
        .query("SELECT * FROM dbo.kiosko WHERE id_kiosko = @id_kiosko"),
      pool.request().query(`
          SELECT id_categoria, nombre_categoria, icono_url, orden_pantalla
          FROM dbo.categoria_menu
          WHERE estado_activo = 1
          ORDER BY orden_pantalla ASC
        `),
      pool.request().query(`
          SELECT id_producto, id_categoria, nombre_producto, descripcion,
                 precio_base, imagen_url, es_combo, es_adicional, es_upsell
          FROM dbo.producto
          WHERE estado_activo = 1
          ORDER BY id_categoria, id_producto
        `),
      pool.request().query(`
          SELECT id_grupo_opcion, nombre_grupo, es_obligatorio, max_selecciones
          FROM dbo.grupo_opcion
        `),
      pool.request().query(`
          SELECT id_opcion, id_grupo_opcion, nombre_opcion, precio_adicional
          FROM dbo.opcion_producto
          WHERE estado_activo = 1
          ORDER BY id_grupo_opcion, id_opcion
        `),
      pool.request().query(`
          SELECT id_producto, id_grupo_opcion, orden_paso
          FROM dbo.producto_grupo_opcion
          ORDER BY id_producto, orden_paso ASC
        `),
      pool.request().query(`
          SELECT id_forma_pago, nombre_metodo, descripcion_metodo, requiere_caja
          FROM dbo.forma_pago
          WHERE estado_activo = 1
          ORDER BY id_forma_pago
        `),
    ]);

    // Agrupar opciones dentro de cada grupo_opcion
    const gruposMap = new Map();
    for (const g of gruposRes.recordset) {
      gruposMap.set(g.id_grupo_opcion, { ...g, opciones: [] });
    }
    for (const op of opcionesRes.recordset) {
      const grupo = gruposMap.get(op.id_grupo_opcion);
      if (grupo) grupo.opciones.push(op);
    }

    // Asociar grupos ordenados por paso a cada producto
    const productos = productosRes.recordset.map((prod) => {
      const relaciones = relRes.recordset.filter(
        (r) => r.id_producto === prod.id_producto,
      );
      const grupos_opciones = relaciones
        .map((r) => {
          const g = gruposMap.get(r.id_grupo_opcion);
          return g ? { ...g, orden_paso: r.orden_paso } : null;
        })
        .filter(Boolean);

      return { ...prod, grupos_opciones };
    });

    const upsells = productos.filter((p) => p.es_upsell);

    res.json({
      region: process.env.REGION,
      kiosko: kioskoRes.recordset[0] || null,
      categorias: categoriasRes.recordset,
      productos,
      upsells,
      formas_pago: pagosRes.recordset,
    });
  } catch (err) {
    console.error("Error en GET /api/menu:", err);
    res
      .status(500)
      .json({ error: "Error al cargar el menú", detalle: err.message });
  }
});

module.exports = router;
