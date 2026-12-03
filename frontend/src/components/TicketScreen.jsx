import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Printer,
  Receipt,
  FileText,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import VoucherReceipt from "./VoucherReceipt";
import FacturaReceipt from "./FacturaReceipt";

export default function TicketScreen({ ticket, onNewOrder }) {
  const requiereCaja =
    ticket.forma_pago?.requiere_caja ??
    ticket.estado_orden === "Pendiente Pago";

  const [activeTab, setActiveTab] = useState("voucher"); // 'voucher' | 'factura'
  const [printMode, setPrintMode] = useState(null); // 'voucher' | 'factura' | 'ambos' | null

  // Dispara window.print() una vez que React renderizó el comprobante seleccionado
  useEffect(() => {
    if (!printMode) return;

    const timer = setTimeout(() => {
      window.print();
    }, 150);

    const handleAfterPrint = () => {
      setPrintMode(null);
    };

    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printMode]);

  const handlePrint = (mode) => {
    if (requiereCaja && mode !== "voucher") return;
    setPrintMode(mode);
  };

  // Si el usuario presiona Ctrl+P manualmente, imprime lo que esté viendo en pantalla
  const efectivoPrintMode = printMode || (requiereCaja ? "voucher" : activeTab);

  return (
    <>
      {/* INTERFAZ EN PANTALLA (se oculta al imprimir) */}
      <div className="no-print min-h-screen bg-[#F8F7F5] flex flex-col">
        <div className="h-3 w-full kfc-stripes shrink-0" />

        <div className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna izquierda: Estado, Turno y Botones de Impresión */}
          <div className="lg:col-span-5 bg-white rounded-3xl shadow-xl border border-neutral-200 p-6 text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <p className="text-xs font-black uppercase tracking-widest text-neutral-400">
              {ticket.local_kfc} • {ticket.region}
            </p>
            <h2 className="text-2xl font-black text-[#202124] mt-1">
              {requiereCaja
                ? "Acércate a Caja para Pagar"
                : "¡Pedido Enviado a Cocina!"}
            </h2>

            {/* Turno gigante */}
            <div className="my-5 bg-[#E4002B] text-white rounded-2xl py-5 px-4 shadow-inner">
              <span className="text-xs font-bold uppercase tracking-widest text-white/80 block">
                Tu número de turno
              </span>
              <span className="text-6xl font-black tracking-tight">
                {ticket.numero_orden}
              </span>
              <span className="block text-xs font-bold mt-2 bg-black/20 rounded-full px-3 py-1 w-fit mx-auto">
                {ticket.tipo_consumo} • {ticket.estado_orden}
              </span>
            </div>

            {/* Aviso legal para pago en efectivo */}
            {requiereCaja ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-left text-xs flex gap-3 mb-5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-black uppercase text-[11px] mb-0.5">
                    Pago pendiente en efectivo
                  </p>
                  <p>
                    Presenta tu <strong>Voucher de Orden</strong> en caja. Tu{" "}
                    <strong>Factura Electrónica SRI</strong> se emitirá y
                    entregará en caja al confirmar el pago en efectivo.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3.5 text-left text-xs mb-5">
                <p className="font-bold">
                  Pago confirmado ({ticket.forma_pago?.nombre_metodo}). Puedes
                  imprimir tu Voucher de Orden y tu Factura Electrónica SRI.
                </p>
              </div>
            )}

            {/* Botones de impresión */}
            <div className="space-y-2.5">
              {requiereCaja ? (
                <button
                  type="button"
                  onClick={() => handlePrint("voucher")}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#E4002B] hover:bg-red-700 text-white font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md active:scale-95 transition"
                >
                  <Printer className="w-5 h-5" />
                  Imprimir Voucher de Orden
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handlePrint("ambos")}
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#E4002B] hover:bg-red-700 text-white font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md active:scale-95 transition"
                  >
                    <Printer className="w-5 h-5" />
                    Imprimir Ambos (Voucher + Factura)
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePrint("voucher")}
                      className="py-3 px-3 rounded-2xl bg-neutral-100 hover:bg-neutral-200 text-[#202124] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                    >
                      <Receipt className="w-4 h-4 text-[#E4002B]" />
                      Solo Voucher
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrint("factura")}
                      className="py-3 px-3 rounded-2xl bg-neutral-100 hover:bg-neutral-200 text-[#202124] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                    >
                      <FileText className="w-4 h-4 text-[#E4002B]" />
                      Solo Factura SRI
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={onNewOrder}
                className="mt-2 w-full py-3.5 rounded-2xl bg-[#202124] hover:bg-black text-white font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 active:scale-95 transition"
              >
                <RotateCcw className="w-4 h-4" />
                Nuevo Pedido
              </button>
            </div>
          </div>

          {/* Columna derecha: Vista previa térmica 80mm */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-neutral-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-neutral-200">
              <span className="text-xs font-black uppercase tracking-wider text-neutral-500">
                Vista Previa Térmica (80 mm)
              </span>

              {!requiereCaja && (
                <div className="flex bg-neutral-100 p-1 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("voucher")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      activeTab === "voucher"
                        ? "bg-white text-[#E4002B] shadow-xs"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    Voucher de Orden
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("factura")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      activeTab === "factura"
                        ? "bg-white text-[#E4002B] shadow-xs"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    Factura Electrónica SRI
                  </button>
                </div>
              )}
            </div>

            <div className="bg-neutral-100 rounded-2xl p-4 sm:p-6 overflow-y-auto max-h-[72vh] flex justify-center">
              {requiereCaja || activeTab === "voucher" ? (
                <div className="shadow-lg">
                  <VoucherReceipt ticket={ticket} />
                </div>
              ) : (
                <div className="shadow-lg">
                  <FacturaReceipt ticket={ticket} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ÁREA EXCLUSIVA DE IMPRESIÓN TÉRMICA 80mm */}
      <div className="print-only hidden print:block">
        {(efectivoPrintMode === "voucher" || efectivoPrintMode === "ambos") && (
          <VoucherReceipt ticket={ticket} />
        )}

        {efectivoPrintMode === "ambos" && !requiereCaja && (
          <div className="receipt-page-break" />
        )}

        {(efectivoPrintMode === "factura" || efectivoPrintMode === "ambos") &&
          !requiereCaja && <FacturaReceipt ticket={ticket} />}
      </div>
    </>
  );
}
