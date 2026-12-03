const express = require("express");
const router = express.Router();
const { sql, getPool } = require("../config/db");

const IVA_PORCENTAJE = 15.0;
const ESTADOS_VALIDOS = [
  "Pendiente Pago",
  "En Preparación",
  "Listo",
  "Entregado",
  "Cancelado",
];

// Genera clave de acceso simulada de 49 dígitos (formato SRI Ecuador)
function generarClaveAcceso(estab, ptoEmi, secuencial9) {
  const hoy = new Date();
  const dd = String(hoy.getDate()).padStart(2, "0");
  const mm = String(hoy.getMonth() + 1).padStart(2, "0");
  const yyyy = hoy.getFullYear();
  const rucKfc = "1791415132001";
  const codNumerico = String(Math.floor(10000000 + Math.random() * 90000000));
  const digitoVerificador = String(Math.floor(Math.random() * 10));
  return `${dd}${mm}${yyyy}01${rucKfc}2${estab}${ptoEmi}${secuencial9}${codNumerico}1${digitoVerificador}`;
}

// GET /api/pedidos -> Últimos pedidos del nodo actual
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP 30
        f.id_factura, f.numero_orden, f.numero_factura, f.tipo_consumo,
        f.fecha_hora, f.subtotal, f.iva, f.total, f.estado_orden,
        c.nombre AS cliente_nombre, c.identificacion AS cliente_identificacion,
        fp.nombre_metodo AS forma_pago, k.local_kfc, k.region
      FROM dbo.cabecera_factura f
      INNER JOIN dbo.cliente c ON f.id_cliente = c.id_cliente
      INNER JOIN dbo.forma_pago fp ON f.id_forma_pago = fp.id_forma_pago
      INNER JOIN dbo.kiosko k ON f.id_kiosko = k.id_kiosko
      ORDER BY f.fecha_hora DESC
    `);

    res.json({ region: process.env.REGION, pedidos: result.recordset });
  } catch (err) {
    console.error("Error en GET /api/pedidos:", err);
    res
      .status(500)
      .json({ error: "Error al listar pedidos", detalle: err.message });
  }
});

// POST /api/pedidos -> Crear cabecera_factura + detalle_factura en transacción
router.post("/", async (req, res) => {
  const {
    id_cliente,
    id_forma_pago,
    tipo_consumo,
    id_empleado = null,
    items,
  } = req.body;

  if (
    !id_cliente ||
    !id_forma_pago ||
    !tipo_consumo ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      error:
        "Faltan datos obligatorios: id_cliente, id_forma_pago, tipo_consumo e items[]",
    });
  }

  if (!["Comer Aquí", "Para Llevar"].includes(tipo_consumo)) {
    return res
      .status(400)
      .json({ error: 'tipo_consumo debe ser "Comer Aquí" o "Para Llevar"' });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    // 1. Obtener datos completos del kiosco actual
    const kioskoRes = await new sql.Request(transaction).input(
      "id_kiosko",
      sql.NVarChar(20),
      process.env.KIOSKO_ID,
    ).query(`
        SELECT id_kiosko, region, ciudad, local_kfc, direccion_local,
               codigo_establecimiento, punto_emision
        FROM dbo.kiosko
        WHERE id_kiosko = @id_kiosko
      `);

    if (kioskoRes.recordset.length === 0) {
      throw new Error(
        `Kiosco ${process.env.KIOSKO_ID} no encontrado en dbo.kiosko`,
      );
    }
    const kiosko = kioskoRes.recordset[0];

    // 2. Obtener datos de la forma de pago
    const pagoRes = await new sql.Request(transaction).input(
      "id_forma_pago",
      sql.Int,
      id_forma_pago,
    ).query(`
        SELECT id_forma_pago, nombre_metodo, requiere_caja
        FROM dbo.forma_pago
        WHERE id_forma_pago = @id_forma_pago
      `);

    if (pagoRes.recordset.length === 0) {
      throw new Error(`Forma de pago ${id_forma_pago} no válida`);
    }
    const formaPago = {
      id_forma_pago: pagoRes.recordset[0].id_forma_pago,
      nombre_metodo: pagoRes.recordset[0].nombre_metodo,
      requiere_caja: Boolean(pagoRes.recordset[0].requiere_caja),
    };
    const estadoInicial = formaPago.requiere_caja
      ? "Pendiente Pago"
      : "En Preparación";

    // 3. Obtener datos completos del cliente para la Factura Electrónica SRI
    const clienteRes = await new sql.Request(transaction).input(
      "id_cliente",
      sql.Int,
      id_cliente,
    ).query(`
        SELECT id_cliente, tipo_identificacion, identificacion,
               nombre, telefono, direccion, correo
        FROM dbo.cliente
        WHERE id_cliente = @id_cliente
      `);

    if (clienteRes.recordset.length === 0) {
      throw new Error(`Cliente ${id_cliente} no encontrado en dbo.cliente`);
    }
    const cliente = clienteRes.recordset[0];

    // 4. Consultar nombres reales de productos involucrados
    const idsUnicos = [
      ...new Set(items.map((i) => parseInt(i.id_producto, 10))),
    ];
    const prodRequest = new sql.Request(transaction);
    const placeholders = idsUnicos.map((id, idx) => {
      if (Number.isNaN(id))
        throw new Error("id_producto inválido en los ítems del pedido");
      prodRequest.input(`p${idx}`, sql.Int, id);
      return `@p${idx}`;
    });
    const prodRes = await prodRequest.query(`
      SELECT id_producto, nombre_producto
      FROM dbo.producto
      WHERE id_producto IN (${placeholders.join(", ")})
    `);
    const nombresMap = new Map(
      prodRes.recordset.map((p) => [p.id_producto, p.nombre_producto]),
    );

    // 5. Calcular secuencial, número de orden regional y número de factura SRI
    const seqRes = await new sql.Request(transaction).query(
      "SELECT ISNULL(MAX(id_factura), 0) + 1 AS siguiente FROM dbo.cabecera_factura",
    );
    const siguiente = seqRes.recordset[0].siguiente;
    const numeroOrden = `${process.env.PREFIJO_ORDEN}${String(siguiente).padStart(3, "0")}`;
    const secuencial9 = String(siguiente).padStart(9, "0");
    const numeroFactura = `${kiosko.codigo_establecimiento}-${kiosko.punto_emision}-${secuencial9}`;
    const claveAcceso = generarClaveAcceso(
      kiosko.codigo_establecimiento,
      kiosko.punto_emision,
      secuencial9,
    );

    // 6. Calcular totales en servidor (IVA 15% Ecuador)
    let subtotal = 0;
    const itemsProcesados = items.map((item) => {
      const idProducto = parseInt(item.id_producto, 10);
      const cantidad = parseInt(item.cantidad, 10);
      const precioUnitario = Number(item.precio_unitario);
      if (cantidad <= 0 || Number.isNaN(precioUnitario) || precioUnitario < 0) {
        throw new Error(
          "Cantidad o precio_unitario inválido en los ítems del pedido",
        );
      }
      const totalLinea = Number((cantidad * precioUnitario).toFixed(2));
      subtotal += totalLinea;
      return {
        id_producto: idProducto,
        nombre_producto:
          nombresMap.get(idProducto) || `Producto #${idProducto}`,
        cantidad,
        precio_unitario: precioUnitario,
        total_linea: totalLinea,
        descripcion_personalizada: item.descripcion_personalizada || null,
      };
    });

    subtotal = Number(subtotal.toFixed(2));
    const iva = Number((subtotal * (IVA_PORCENTAJE / 100)).toFixed(2));
    const total = Number((subtotal + iva).toFixed(2));

    // 7. Insertar cabecera_factura
    const cabRes = await new sql.Request(transaction)
      .input("numero_orden", sql.NVarChar(15), numeroOrden)
      .input("numero_factura", sql.NVarChar(20), numeroFactura)
      .input("clave_acceso", sql.NVarChar(50), claveAcceso)
      .input("id_kiosko", sql.NVarChar(20), kiosko.id_kiosko)
      .input("id_cliente", sql.Int, id_cliente)
      .input("id_forma_pago", sql.Int, id_forma_pago)
      .input("id_empleado", sql.Int, id_empleado)
      .input("tipo_consumo", sql.NVarChar(30), tipo_consumo)
      .input("subtotal", sql.Decimal(10, 2), subtotal)
      .input("porcentaje_iva", sql.Decimal(5, 2), IVA_PORCENTAJE)
      .input("iva", sql.Decimal(10, 2), iva)
      .input("total", sql.Decimal(10, 2), total)
      .input("estado_orden", sql.NVarChar(30), estadoInicial).query(`
        INSERT INTO dbo.cabecera_factura (
          numero_orden, numero_factura, clave_acceso, id_kiosko, id_cliente,
          id_forma_pago, id_empleado, tipo_consumo, subtotal, porcentaje_iva,
          iva, total, estado_orden
        )
        OUTPUT INSERTED.id_factura, INSERTED.fecha_hora
        VALUES (
          @numero_orden, @numero_factura, @clave_acceso, @id_kiosko, @id_cliente,
          @id_forma_pago, @id_empleado, @tipo_consumo, @subtotal, @porcentaje_iva,
          @iva, @total, @estado_orden
        )
      `);

    const idFactura = cabRes.recordset[0].id_factura;
    const fechaHora = cabRes.recordset[0].fecha_hora;

    // 8. Insertar cada línea en detalle_factura
    for (const item of itemsProcesados) {
      await new sql.Request(transaction)
        .input("id_factura", sql.Int, idFactura)
        .input("id_producto", sql.Int, item.id_producto)
        .input("cantidad", sql.Int, item.cantidad)
        .input("precio_unitario", sql.Decimal(10, 2), item.precio_unitario)
        .input("total_linea", sql.Decimal(10, 2), item.total_linea)
        .input(
          "descripcion_personalizada",
          sql.NVarChar(350),
          item.descripcion_personalizada,
        ).query(`
          INSERT INTO dbo.detalle_factura (
            id_factura, id_producto, cantidad, precio_unitario, total_linea, descripcion_personalizada
          )
          VALUES (
            @id_factura, @id_producto, @cantidad, @precio_unitario, @total_linea, @descripcion_personalizada
          )
        `);
    }

    await transaction.commit();

    res.status(201).json({
      mensaje: "Pedido registrado con éxito",
      ticket: {
        id_factura: idFactura,
        numero_orden: numeroOrden,
        numero_factura: numeroFactura,
        clave_acceso: claveAcceso,
        region: process.env.REGION,
        local_kfc: kiosko.local_kfc,
        tipo_consumo,
        estado_orden: estadoInicial,
        fecha_hora: fechaHora,
        subtotal,
        porcentaje_iva: IVA_PORCENTAJE,
        iva,
        total,
        kiosko,
        cliente,
        forma_pago: formaPago,
        items: itemsProcesados,
      },
    });
  } catch (err) {
    await transaction.rollback();
    console.error("Error en POST /api/pedidos:", err);
    res
      .status(500)
      .json({ error: "No se pudo crear el pedido", detalle: err.message });
  }
});

// PATCH /api/pedidos/:id/estado -> Actualizar estado en cocina (Listo, Entregado, etc.)
router.patch("/:id/estado", async (req, res) => {
  try {
    const { estado_orden } = req.body;
    if (!ESTADOS_VALIDOS.includes(estado_orden)) {
      return res.status(400).json({
        error: `estado_orden debe ser uno de: ${ESTADOS_VALIDOS.join(", ")}`,
      });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("id_factura", sql.Int, parseInt(req.params.id, 10))
      .input("estado_orden", sql.NVarChar(30), estado_orden).query(`
        UPDATE dbo.cabecera_factura
        SET estado_orden = @estado_orden
        OUTPUT INSERTED.id_factura, INSERTED.numero_orden, INSERTED.estado_orden
        WHERE id_factura = @id_factura
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    res.json({ mensaje: "Estado actualizado", pedido: result.recordset[0] });
  } catch (err) {
    console.error("Error en PATCH /api/pedidos/:id/estado:", err);
    res
      .status(500)
      .json({ error: "Error al actualizar estado", detalle: err.message });
  }
});

module.exports = router;
