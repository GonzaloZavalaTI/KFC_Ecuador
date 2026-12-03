import { QRCodeSVG } from "qrcode.react";

function formatFechaVoucher(isoDate) {
  const d = isoDate ? new Date(isoDate) : new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
}

export default function VoucherReceipt({ ticket }) {
  const qrPayload = `ORDEN:${ticket.numero_orden}|FAC:${ticket.numero_factura}|TOTAL:${Number(
    ticket.total,
  ).toFixed(2)}`;

  const metodoPago = ticket.forma_pago?.nombre_metodo || "EFECTIVO EN CAJA";
  const items = ticket.items || [];

  return (
    <div className="receipt-80mm bg-white text-black font-mono text-[11px] leading-snug p-4 mx-auto w-[80mm] max-w-full border border-neutral-200 print:border-0 print:p-2">
      {/* Número de Orden */}
      <div className="text-center mb-3">
        <p className="text-sm font-bold tracking-tight">
          Numero de Orden:{" "}
          <span className="text-base">{ticket.numero_orden}</span>
        </p>
      </div>

      {/* Código QR real */}
      <div className="flex justify-center my-3">
        <QRCodeSVG value={qrPayload} size={136} level="M" />
      </div>

      {/* Fecha y hora */}
      <p className="text-center text-[11px] mb-2">
        {formatFechaVoucher(ticket.fecha_hora)}
      </p>

      {/* Cabecera de detalle */}
      <div className="border-t border-b border-dashed border-black py-1 my-1 flex font-bold">
        <span className="w-12 shrink-0">CANT.</span>
        <span className="flex-1">DESCRIPCION</span>
      </div>

      {/* Ítems y sub-ítems personalizados */}
      <div className="space-y-1.5 my-2">
        {items.map((item, idx) => {
          const detalles = item.descripcion_personalizada
            ? item.descripcion_personalizada
                .split("|")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];

          return (
            <div key={`${item.id_producto}-${idx}`}>
              <div className="flex font-bold">
                <span className="w-12 shrink-0">{item.cantidad}</span>
                <span className="flex-1 uppercase">
                  {item.nombre_producto || `PRODUCTO #${item.id_producto}`}
                </span>
              </div>

              {detalles.length > 0 && (
                <div className="pl-4 mt-0.5 space-y-0.5 text-[10px]">
                  {detalles.map((det, detIdx) => (
                    <div key={detIdx} className="flex">
                      <span className="w-6 shrink-0">1</span>
                      <span className="flex-1 uppercase">{det}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Totales y Forma de Pago */}
      <div className="border-t border-dashed border-black pt-2 mt-2 space-y-1">
        <div className="flex justify-between font-bold text-xs">
          <span>TOTAL A PAGAR:</span>
          <span>$ {Number(ticket.total).toFixed(2)}</span>
        </div>
        <div className="text-[11px]">
          <span className="font-bold">FORMA DE PAGO: </span>
          <span className="uppercase">{metodoPago}</span>
        </div>
      </div>

      {/* Pie versión del kiosco */}
      <p className="text-center text-[10px] mt-4 pt-2 border-t border-dashed border-black">
        V 1.3.0.a
      </p>
    </div>
  );
}
