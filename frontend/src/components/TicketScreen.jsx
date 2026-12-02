import { CheckCircle2, Receipt, RotateCcw } from "lucide-react";

export default function TicketScreen({ ticket, onNewOrder }) {
  const esCaja = ticket.estado_orden === "Pendiente Pago";

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-neutral-200">
        <div className="h-3 w-full kfc-stripes" />

        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <p className="text-xs font-black uppercase tracking-widest text-neutral-400">
            {ticket.local_kfc} • {ticket.region}
          </p>
          <h2 className="text-2xl font-black text-[#202124] mt-1">
            {esCaja
              ? "Acércate a Caja para Pagar"
              : "¡Pedido Enviado a Cocina!"}
          </h2>

          {/* Número de turno regional gigante */}
          <div className="my-6 bg-[#E4002B] text-white rounded-2xl py-6 px-4 shadow-inner">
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

          {/* Comprobante SRI */}
          <div className="bg-neutral-50 rounded-2xl p-4 text-left text-xs space-y-1.5 border border-neutral-200">
            <div className="flex items-center gap-1.5 font-black text-neutral-700 mb-2">
              <Receipt className="w-4 h-4 text-[#E4002B]" />
              <span>Comprobante Electrónico SRI</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Factura N°:</span>
              <span className="font-mono font-bold">
                {ticket.numero_factura}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Subtotal:</span>
              <span className="font-bold">
                ${Number(ticket.subtotal).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">
                IVA ({ticket.porcentaje_iva}%):
              </span>
              <span className="font-bold">
                ${Number(ticket.iva).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-black text-[#202124] pt-1.5 border-t border-neutral-200">
              <span>TOTAL:</span>
              <span>${Number(ticket.total).toFixed(2)}</span>
            </div>
            <div className="pt-2">
              <span className="text-[10px] text-neutral-400 block">
                Clave de Acceso SRI:
              </span>
              <span className="font-mono text-[10px] text-neutral-600 break-all">
                {ticket.clave_acceso}
              </span>
            </div>
          </div>

          <button
            onClick={onNewOrder}
            className="mt-6 w-full py-4 rounded-2xl bg-[#202124] hover:bg-black text-white font-black uppercase tracking-wide flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RotateCcw className="w-5 h-5" />
            Nuevo Pedido
          </button>
        </div>
      </div>
    </div>
  );
}
