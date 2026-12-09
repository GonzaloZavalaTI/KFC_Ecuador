import { useState } from "react";
import {
  X,
  Search,
  CreditCard,
  Banknote,
  QrCode,
  Smartphone,
  Globe,
  Loader2,
} from "lucide-react";
import { kfcApi } from "../api/kfcApi";

const PAYMENT_ICON = {
  1: Banknote,
  2: CreditCard,
  3: QrCode,
  4: Smartphone,
};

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

export default function CheckoutModal({
  region,
  tipoConsumo,
  cart,
  formasPago,
  onClose,
  onOrderSuccess,
}) {
  const [modoFactura, setModoFactura] = useState("CF"); // 'CF' | 'DATOS'
  const [tipoId, setTipoId] = useState("Cedula");
  const [identificacion, setIdentificacion] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [correo, setCorreo] = useState("");

  const [clienteEncontrado, setClienteEncontrado] = useState(null);
  const [origenCliente, setOrigenCliente] = useState(null);
  const [requiereRegistroLocal, setRequiereRegistroLocal] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [mensajeBusqueda, setMensajeBusqueda] = useState("");

  const [idFormaPago, setIdFormaPago] = useState(
    formasPago[1]?.id_forma_pago || formasPago[0]?.id_forma_pago || 2,
  );
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  const subtotal = Number(
    cart
      .reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0)
      .toFixed(2),
  );
  const iva = Number((subtotal * 0.15).toFixed(2));
  const total = Number((subtotal + iva).toFixed(2));

  const handleBuscarCliente = async () => {
    const idLimpio = identificacion.trim();
    if (!idLimpio) return;

    if (tipoId === "Cedula" && !validarCedulaEcuador(idLimpio)) {
      setError("La cédula ecuatoriana ingresada no es válida");
      setMensajeBusqueda("");
      setClienteEncontrado(null);
      setOrigenCliente(null);
      setRequiereRegistroLocal(false);
      return;
    }

    setBuscando(true);
    setError("");
    setMensajeBusqueda("");
    try {
      const res = await kfcApi.buscarCliente(idLimpio);
      if (res.encontrado) {
        const c = res.cliente;
        setClienteEncontrado(c);
        setOrigenCliente(res.origen);
        setRequiereRegistroLocal(Boolean(res.requiere_registro_local));
        setTipoId(c.tipo_identificacion || "Cedula");
        setNombre(c.nombre || "");
        setTelefono(c.telefono || "");
        setDireccion(c.direccion || "");
        setCorreo(c.correo || "");
        setMensajeBusqueda(
          res.requiere_registro_local
            ? `Cliente encontrado en nodo ${res.origen} (vía Linked Server). Se replicará en ${region} al confirmar.`
            : `Cliente encontrado en nodo local ${res.origen}.`,
        );
      } else {
        setClienteEncontrado(null);
        setOrigenCliente(null);
        setRequiereRegistroLocal(true);
        setMensajeBusqueda(
          "Cliente nuevo. Completa los datos para registrarlo.",
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBuscando(false);
    }
  };

  const handlePagar = async () => {
    setError("");
    setProcesando(true);
    try {
      let idClienteFinal = 1; // Consumidor Final por defecto

      if (modoFactura === "CF") {
        const cfRes = await kfcApi.buscarCliente("9999999999999");
        if (cfRes.encontrado && cfRes.cliente?.id_cliente) {
          idClienteFinal = cfRes.cliente.id_cliente;
        }
      } else {
        const idLimpio = identificacion.trim();
        if (!idLimpio || !nombre.trim()) {
          throw new Error(
            "Ingresa al menos la identificación y el nombre para la factura.",
          );
        }

        if (tipoId === "Cedula" && !validarCedulaEcuador(idLimpio)) {
          throw new Error("La cédula ecuatoriana ingresada no es válida");
        }

        if (clienteEncontrado?.id_cliente && !requiereRegistroLocal) {
          idClienteFinal = clienteEncontrado.id_cliente;
        } else {
          const regRes = await kfcApi.registrarCliente({
            tipo_identificacion: tipoId,
            identificacion: idLimpio,
            nombre: nombre.trim(),
            telefono: telefono.trim() || null,
            direccion: direccion.trim() || null,
            correo: correo.trim() || null,
          });
          idClienteFinal = regRes.cliente.id_cliente;
        }
      }

      const payload = {
        id_cliente: idClienteFinal,
        id_forma_pago: idFormaPago,
        tipo_consumo: tipoConsumo,
        items: cart.map((item) => ({
          id_producto: item.id_producto,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario,
          descripcion_personalizada: item.descripcion_personalizada || null,
        })),
      };

      const pedidoRes = await kfcApi.crearPedido(payload);
      onOrderSuccess(pedidoRes.ticket);
    } catch (err) {
      setError(err.message || "No se pudo procesar el pago");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="bg-[#202124] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black">Facturación y Pago</h3>
            <p className="text-xs text-neutral-400">
              Total a pagar: ${total.toFixed(2)} (incluye IVA 15%)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Paso 1: Tipo de factura */}
          <section>
            <h4 className="font-black text-sm uppercase text-neutral-500 mb-3">
              1. Datos de Facturación (SRI Ecuador)
            </h4>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => {
                  setModoFactura("CF");
                  setError("");
                }}
                className={`py-3.5 px-4 rounded-2xl font-bold border-2 transition ${
                  modoFactura === "CF"
                    ? "border-[#E4002B] bg-red-50 text-[#E4002B]"
                    : "border-neutral-200 text-neutral-600"
                }`}
              >
                Consumidor Final
              </button>
              <button
                type="button"
                onClick={() => {
                  setModoFactura("DATOS");
                  setError("");
                }}
                className={`py-3.5 px-4 rounded-2xl font-bold border-2 transition ${
                  modoFactura === "DATOS"
                    ? "border-[#E4002B] bg-red-50 text-[#E4002B]"
                    : "border-neutral-200 text-neutral-600"
                }`}
              >
                Factura con Datos (Cédula / RUC)
              </button>
            </div>

            {modoFactura === "DATOS" && (
              <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={tipoId}
                    onChange={(e) => {
                      setTipoId(e.target.value);
                      setError("");
                    }}
                    className="bg-white border border-neutral-300 rounded-xl px-3 py-2.5 text-sm font-bold"
                  >
                    <option value="Cedula">Cédula</option>
                    <option value="RUC">RUC</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Ej: 1710034065"
                    value={identificacion}
                    onChange={(e) => {
                      setIdentificacion(e.target.value);
                      setError("");
                      setMensajeBusqueda("");
                      setClienteEncontrado(null);
                      setOrigenCliente(null);
                    }}
                    className="flex-1 bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleBuscarCliente}
                    disabled={buscando}
                    className="bg-[#202124] hover:bg-black text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5"
                  >
                    {buscando ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                    Buscar
                  </button>
                </div>

                {mensajeBusqueda && (
                  <div
                    className={`text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-2 ${
                      origenCliente
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-blue-50 text-blue-800 border border-blue-200"
                    }`}
                  >
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>{mensajeBusqueda}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Nombre o Razón Social *"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Correo electrónico"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    className="bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Teléfono"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    className="bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Dirección"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    className="bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Paso 2: Forma de pago simulada */}
          <section>
            <h4 className="font-black text-sm uppercase text-neutral-500 mb-3">
              2. Método de Pago
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {formasPago.map((fp) => {
                const Icon = PAYMENT_ICON[fp.id_forma_pago] || CreditCard;
                const active = idFormaPago === fp.id_forma_pago;
                return (
                  <button
                    key={fp.id_forma_pago}
                    type="button"
                    onClick={() => setIdFormaPago(fp.id_forma_pago)}
                    className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${
                      active
                        ? "border-[#E4002B] bg-red-50"
                        : "border-neutral-200 hover:border-neutral-300 bg-white"
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 shrink-0 mt-0.5 ${
                        active ? "text-[#E4002B]" : "text-neutral-500"
                      }`}
                    />
                    <div>
                      <p className="font-extrabold text-sm text-[#202124]">
                        {fp.nombre_metodo}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {fp.descripcion_metodo}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-bold px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
        </div>

        {/* Confirmar pago */}
        <div className="border-t border-neutral-200 p-6 bg-neutral-50">
          <button
            disabled={procesando}
            onClick={handlePagar}
            className="w-full py-4 rounded-2xl bg-[#E4002B] hover:bg-red-700 disabled:bg-neutral-400 text-white font-black text-lg uppercase shadow-lg active:scale-95 transition flex items-center justify-center gap-2"
          >
            {procesando ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Procesando pedido en {region}...
              </>
            ) : (
              `Confirmar y Pagar $${total.toFixed(2)}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
