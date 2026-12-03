function formatFechaFactura(isoDate) {
  const d = isoDate ? new Date(isoDate) : new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  let hours = d.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const hh = String(hours).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min} ${ampm}`;
}

export default function FacturaReceipt({ ticket }) {
  const kiosko = ticket.kiosko || {};
  const cliente = ticket.cliente || {};
  const formaPago = ticket.forma_pago || {};
  const items = ticket.items || [];

  const trans9 = String(ticket.id_factura || 0).padStart(9, "0");
  const estab = kiosko.codigo_establecimiento || "001";
  const idKiosko = kiosko.id_kiosko || "KIOSKO";
  const region = kiosko.region || ticket.region || "";
  const ciudad = kiosko.ciudad || "";
  const local = kiosko.local_kfc || ticket.local_kfc || "";
  const direccionLocal = kiosko.direccion_local || "";
  const metodoPago = formaPago.nombre_metodo || "PAGO DIGITAL";

  return (
    <div className="receipt-80mm bg-white text-black font-mono text-[10px] leading-tight p-4 mx-auto w-[80mm] max-w-full border border-neutral-200 print:border-0 print:p-2">
      {/* Encabezado Emisor KFC Ecuador */}
      <div className="text-center space-y-0.5 mb-2">
        <p className="font-bold text-xs">INT FOOD SERVICES CORP SA</p>
        <p className="font-bold">RUC : 1791415132001</p>
        <p>GRAN CONTRIBUYENTE</p>
        <p>RESOL. N° : NAC-GCFOIOC21-00000900-E</p>
        <p>CONTRIBUYENTE ESPECIAL</p>
        <p>RESOL. N. : 155</p>
        <p className="pt-1 uppercase">
          MATRIZ: PICHINCHA / QUITO / IÑAQUITO / COREA 126 Y AV. AMAZONAS
        </p>
        <p className="uppercase">
          SUCURSAL:{" "}
          {[region, ciudad, local, direccionLocal].filter(Boolean).join(" / ")}
        </p>
        <p>Obligado a llevar contabilidad : SI</p>
        <p className="font-bold text-xs pt-1 tracking-widest">FACTURA</p>
      </div>

      {/* Bloque SRI */}
      <div className="border-t border-dashed border-black pt-1.5 pb-1.5 space-y-0.5">
        <p className="font-bold">N. Autorizacion / Clave de Acceso:</p>
        <p className="break-all text-[9.5px]">{ticket.clave_acceso}</p>
        <div className="flex justify-between pt-0.5">
          <span>LOCAL: {estab}</span>
          <span>TRANS: {trans9}</span>
        </div>
        <p>FECHA: {formatFechaFactura(ticket.fecha_hora)}</p>
        <p className="font-bold">N. COMPROBANTE: {ticket.numero_factura}</p>
        <div className="flex justify-between">
          <span>Orden #: {ticket.numero_orden}</span>
          <span>
            FAC #: {idKiosko}-{ticket.id_factura}
          </span>
        </div>
        <p>AMBIENTE: PRODUCCION</p>
        <p>EMISION: EMISION NORMAL</p>
      </div>

      {/* Bloque Cliente */}
      <div className="border-t border-dashed border-black pt-1.5 pb-1.5 space-y-0.5">
        <p className="uppercase">
          CLIENTE: {cliente.nombre || "CONSUMIDOR FINAL"}
        </p>
        <div className="flex justify-between gap-2">
          <span>RUC/CI: {cliente.identificacion || "9999999999999"}</span>
          <span>TEL: {cliente.telefono || "---"}</span>
        </div>
        <p className="uppercase">DIR: {cliente.direccion || "---"}</p>
        <p className="break-all">E-MAIL: {cliente.correo || "---"}</p>
        <p>CAJERO/A: {idKiosko}</p>
      </div>

      {/* Detalle de Productos (Sin IVA) */}
      <div className="border-t border-b border-dashed border-black py-1 my-1 grid grid-cols-12 font-bold">
        <span className="col-span-2">CNT</span>
        <span className="col-span-5">DESCRIPCION</span>
        <span className="col-span-2 text-right">P.UNI</span>
        <span className="col-span-3 text-right">VALOR</span>
      </div>

      <div className="space-y-1 my-1.5">
        {items.map((item, idx) => (
          <div
            key={`${item.id_producto}-${idx}`}
            className="grid grid-cols-12 gap-0.5"
          >
            <span className="col-span-2">{item.cantidad}</span>
            <span className="col-span-5 uppercase wrap-break-word">
              {item.nombre_producto || `PROD #${item.id_producto}`}
            </span>
            <span className="col-span-2 text-right">
              {Number(item.precio_unitario).toFixed(2)}
            </span>
            <span className="col-span-3 text-right">
              {Number(item.total_linea).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Totales SRI */}
      <div className="border-t border-dashed border-black pt-1.5 space-y-0.5">
        <div className="flex justify-between">
          <span>Descuento:</span>
          <span>$ 0.00</span>
        </div>
        <div className="flex justify-between">
          <span>Subtotal Sin Impuestos</span>
          <span>$ {Number(ticket.subtotal).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Subtotal 15%</span>
          <span>$ {Number(ticket.subtotal).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Iva 15%</span>
          <span>$ {Number(ticket.iva).toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-xs pt-1 border-t border-dashed border-black">
          <span>VALOR TOTAL</span>
          <span>$ {Number(ticket.total).toFixed(2)}</span>
        </div>
      </div>

      {/* Bloque Forma de Pago */}
      <div className="border-t border-dashed border-black mt-2 pt-1.5 space-y-0.5">
        <p className="font-bold">FORMA DE PAGO</p>
        <div className="flex justify-between uppercase">
          <span>{metodoPago}</span>
          <span>$ {Number(ticket.total).toFixed(2)}</span>
        </div>
      </div>

      {/* Pie Legal SRI */}
      <div className="border-t border-dashed border-black mt-2 pt-2 text-[9px] text-center space-y-1.5">
        <p className="wrap-break-word">
          Para obtener su factura electronica ingrese a:
          https://facturasrestaurantes.corlasosa.com (Usuario: CI/RUC, Clave:
          CI/RUC) o a la pagina web del SRI con la Clave de Acceso:{" "}
          {ticket.clave_acceso}
        </p>
        <p className="font-bold uppercase pt-1">KIOSKO - {metodoPago}</p>
      </div>
    </div>
  );
}
