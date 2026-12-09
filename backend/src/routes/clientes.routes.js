const express = require("express");
const router = express.Router();
const { sql, getPool } = require("../config/db");

const TIPOS_VALIDOS = ["Consumidor Final", "Cedula", "RUC", "Pasaporte"];

// Valida cédula ecuatoriana (10 dígitos, provincia 01-24 o 30, 3er dígito 0-5, Módulo 10)
function validarCedulaEcuador(cedula) {
  if (!/^\d{10}$/.test(cedula)) return false;

  const provincia = parseInt(cedula.substring(0, 2), 10);
  if ((provincia < 1 || provincia > 24) && provincia !== 30) return false;

  const tercerDigito = parseInt(cedula[2], 10);
  if (tercerDigito >= 6) return false;

  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let valor = parseInt(cedula[i], 10);
    if (i % 2 === 0) {
      valor *= 2;
      if (valor >= 10) valor -= 9;
    }
    suma += valor;
  }

  const verificadorEsperado = (10 - (suma % 10)) % 10;
  return verificadorEsperado === parseInt(cedula[9], 10);
}

// GET /api/clientes/:identificacion -> Buscar por Cédula, RUC o Pasaporte
router.get("/:identificacion", async (req, res) => {
  try {
    const identificacion = req.params.identificacion.trim();
    const pool = await getPool();

    // 1. Búsqueda en el nodo local
    const localRes = await pool
      .request()
      .input("identificacion", sql.NVarChar(20), identificacion).query(`
        SELECT id_cliente, tipo_identificacion, identificacion, nombre, telefono, direccion, correo
        FROM dbo.cliente
        WHERE identificacion = @identificacion
      `);

    if (localRes.recordset.length > 0) {
      return res.json({
        encontrado: true,
        origen: process.env.REGION,
        cliente: localRes.recordset[0],
      });
    }

    // 2. Si es el Hub (SIERRA), buscar en los otros nodos vía Linked Servers
    if (process.env.IS_HUB === "true") {
      const remotoRes = await pool
        .request()
        .input("identificacion", sql.NVarChar(20), identificacion).query(`
          SELECT TOP 1
            'COSTA' AS origen,
            tipo_identificacion COLLATE Modern_Spanish_CI_AS AS tipo_identificacion,
            identificacion      COLLATE Modern_Spanish_CI_AS AS identificacion,
            nombre              COLLATE Modern_Spanish_CI_AS AS nombre,
            telefono            COLLATE Modern_Spanish_CI_AS AS telefono,
            direccion           COLLATE Modern_Spanish_CI_AS AS direccion,
            correo              COLLATE Modern_Spanish_CI_AS AS correo
          FROM [LS_KFC_COSTA].[KFC_Costa].[dbo].[cliente]
          WHERE identificacion COLLATE Modern_Spanish_CI_AS = @identificacion

          UNION ALL

          SELECT TOP 1
            'ORIENTE' AS origen,
            tipo_identificacion COLLATE Modern_Spanish_CI_AS,
            identificacion      COLLATE Modern_Spanish_CI_AS,
            nombre              COLLATE Modern_Spanish_CI_AS,
            telefono            COLLATE Modern_Spanish_CI_AS,
            direccion           COLLATE Modern_Spanish_CI_AS,
            correo              COLLATE Modern_Spanish_CI_AS
          FROM [LS_KFC_ORIENTE].[KFC_Oriente].[dbo].[cliente]
          WHERE identificacion COLLATE Modern_Spanish_CI_AS = @identificacion
        `);

      if (remotoRes.recordset.length > 0) {
        const { origen, ...datosCliente } = remotoRes.recordset[0];
        return res.json({
          encontrado: true,
          origen,
          requiere_registro_local: true,
          cliente: datosCliente,
        });
      }
    }
    // Si no está en la BD local y este nodo NO es el Hub, consultar al Hub (SIERRA :3001)
    if (process.env.IS_HUB !== "true") {
      try {
        const hubUrl = process.env.HUB_API_URL || "http://localhost:3001/api";
        const hubRes = await fetch(
          `${hubUrl}/clientes/${encodeURIComponent(identificacion)}`,
        );
        if (hubRes.ok) {
          const hubData = await hubRes.json();
          if (hubData.encontrado) {
            return res.json({
              encontrado: true,
              origen: hubData.origen,
              requiere_registro_local: true,
              cliente: hubData.cliente,
            });
          }
        }
      } catch (hubErr) {
        console.warn(
          `[${process.env.REGION}] No se pudo consultar al Hub:`,
          hubErr.message,
        );
      }
    }
    res
      .status(404)
      .json({ encontrado: false, mensaje: "Cliente no registrado" });
  } catch (err) {
    console.error("Error en GET /api/clientes/:identificacion:", err);
    res
      .status(500)
      .json({ error: "Error al buscar cliente", detalle: err.message });
  }
});

// POST /api/clientes -> Registrar nuevo cliente en el nodo actual
router.post("/", async (req, res) => {
  try {
    const {
      tipo_identificacion,
      identificacion,
      nombre,
      telefono,
      direccion,
      correo,
    } = req.body;

    if (!tipo_identificacion || !identificacion || !nombre) {
      return res.status(400).json({
        error:
          "Los campos tipo_identificacion, identificacion y nombre son obligatorios",
      });
    }

    if (!TIPOS_VALIDOS.includes(tipo_identificacion)) {
      return res.status(400).json({
        error: `tipo_identificacion debe ser uno de: ${TIPOS_VALIDOS.join(", ")}`,
      });
    }

    const idLimpio = identificacion.trim();

    if (tipo_identificacion === "Cedula" && !validarCedulaEcuador(idLimpio)) {
      return res.status(400).json({
        error: "La cédula ecuatoriana ingresada no es válida",
      });
    }

    const pool = await getPool();

    // Si ya existe en este nodo, devolver el registro existente
    const existente = await pool
      .request()
      .input("identificacion", sql.NVarChar(20), identificacion.trim())
      .query(
        "SELECT * FROM dbo.cliente WHERE identificacion = @identificacion",
      );

    if (existente.recordset.length > 0) {
      return res.status(200).json({
        mensaje: "El cliente ya existía en este nodo",
        cliente: existente.recordset[0],
      });
    }

    const insertRes = await pool
      .request()
      .input("tipo_identificacion", sql.NVarChar(25), tipo_identificacion)
      .input("identificacion", sql.NVarChar(20), identificacion.trim())
      .input("nombre", sql.NVarChar(150), nombre.trim())
      .input("telefono", sql.NVarChar(20), telefono || null)
      .input("direccion", sql.NVarChar(250), direccion || null)
      .input("correo", sql.NVarChar(100), correo || null).query(`
        INSERT INTO dbo.cliente (tipo_identificacion, identificacion, nombre, telefono, direccion, correo)
        OUTPUT INSERTED.*
        VALUES (@tipo_identificacion, @identificacion, @nombre, @telefono, @direccion, @correo)
      `);

    res.status(201).json({
      mensaje: "Cliente registrado exitosamente",
      cliente: insertRes.recordset[0],
    });
  } catch (err) {
    console.error("Error en POST /api/clientes:", err);
    res
      .status(500)
      .json({ error: "Error al registrar cliente", detalle: err.message });
  }
});

module.exports = router;
