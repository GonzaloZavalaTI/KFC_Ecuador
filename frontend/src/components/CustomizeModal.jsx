import { useState } from "react";
import { X, Check, ChevronLeft, ChevronRight } from "lucide-react";

export default function CustomizeModal({ producto, onClose, onAdd }) {
  const grupos = [...(producto.grupos_opciones || [])].sort(
    (a, b) => a.orden_paso - b.orden_paso,
  );

  const [stepIndex, setStepIndex] = useState(0);
  // { [id_grupo_opcion]: [opcionObj, ...] }
  const [selecciones, setSelecciones] = useState({});

  const grupoActual = grupos[stepIndex];
  const elegidasActual = selecciones[grupoActual?.id_grupo_opcion] || [];

  const toggleOpcion = (grupo, opcion) => {
    setSelecciones((prev) => {
      const actuales = prev[grupo.id_grupo_opcion] || [];
      const existe = actuales.some((o) => o.id_opcion === opcion.id_opcion);

      if (grupo.max_selecciones === 1) {
        return { ...prev, [grupo.id_grupo_opcion]: [opcion] };
      }

      if (existe) {
        return {
          ...prev,
          [grupo.id_grupo_opcion]: actuales.filter(
            (o) => o.id_opcion !== opcion.id_opcion,
          ),
        };
      }

      if (actuales.length >= grupo.max_selecciones) {
        return prev;
      }

      return { ...prev, [grupo.id_grupo_opcion]: [...actuales, opcion] };
    });
  };

  const extraTotal = Object.values(selecciones)
    .flat()
    .reduce((acc, op) => acc + Number(op.precio_adicional || 0), 0);

  const precioFinal = Number(
    (Number(producto.precio_base) + extraTotal).toFixed(2),
  );
  const puedeAvanzar =
    !grupoActual?.es_obligatorio || elegidasActual.length > 0;
  const esUltimoPaso = stepIndex === grupos.length - 1;

  const handleConfirm = () => {
    const partes = grupos
      .map((g) => {
        const ops = selecciones[g.id_grupo_opcion] || [];
        if (ops.length === 0) return null;
        const txt = ops
          .map((o) =>
            Number(o.precio_adicional) > 0
              ? `${o.nombre_opcion} (+$${Number(o.precio_adicional).toFixed(2)})`
              : o.nombre_opcion,
          )
          .join(", ");
        return `${g.nombre_grupo}: ${txt}`;
      })
      .filter(Boolean);

    onAdd({
      id_producto: producto.id_producto,
      nombre_producto: producto.nombre_producto,
      cantidad: 1,
      precio_unitario: precioFinal,
      descripcion_personalizada: partes.join(" | ") || "Estándar",
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-[#E4002B] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-white/80">
              Paso {stepIndex + 1} de {grupos.length}
            </p>
            <h3 className="text-xl font-black">{producto.nombre_producto}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Barra de progreso */}
        <div className="flex gap-1.5 px-6 pt-4">
          {grupos.map((g, idx) => (
            <div
              key={g.id_grupo_opcion}
              className={`h-2 flex-1 rounded-full transition-colors ${
                idx <= stepIndex ? "bg-[#E4002B]" : "bg-neutral-200"
              }`}
            />
          ))}
        </div>

        {/* Opciones del paso actual */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xl font-black text-[#202124]">
              {grupoActual.nombre_grupo}
            </h4>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                grupoActual.es_obligatorio
                  ? "bg-red-100 text-[#E4002B]"
                  : "bg-neutral-100 text-neutral-600"
              }`}
            >
              {grupoActual.es_obligatorio
                ? "Obligatorio"
                : `Opcional (máx. ${grupoActual.max_selecciones})`}
            </span>
          </div>

          <div className="space-y-3">
            {grupoActual.opciones.map((op) => {
              const selected = elegidasActual.some(
                (e) => e.id_opcion === op.id_opcion,
              );
              return (
                <button
                  key={op.id_opcion}
                  type="button"
                  onClick={() => toggleOpcion(grupoActual, op)}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all text-left active:scale-[0.99] ${
                    selected
                      ? "border-[#E4002B] bg-red-50/60"
                      : "border-neutral-200 hover:border-neutral-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                        selected
                          ? "bg-[#E4002B] border-[#E4002B] text-white"
                          : "border-neutral-300"
                      }`}
                    >
                      {selected && <Check className="w-4 h-4" />}
                    </div>
                    <span className="font-bold text-base text-[#202124]">
                      {op.nombre_opcion}
                    </span>
                  </div>

                  <span className="font-extrabold text-sm text-[#E4002B]">
                    {Number(op.precio_adicional) > 0
                      ? `+$${Number(op.precio_adicional).toFixed(2)}`
                      : "Incluido"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer navegación */}
        <div className="border-t border-neutral-200 px-6 py-4 bg-neutral-50 flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <button
              onClick={() => setStepIndex((s) => s - 1)}
              className="px-4 py-3 rounded-xl border border-neutral-300 font-bold text-neutral-700 flex items-center gap-1 hover:bg-white"
            >
              <ChevronLeft className="w-5 h-5" />
              Anterior
            </button>
          ) : (
            <div>
              <span className="text-xs text-neutral-500 block">
                Precio combo
              </span>
              <span className="text-xl font-black">
                ${precioFinal.toFixed(2)}
              </span>
            </div>
          )}

          {esUltimoPaso ? (
            <button
              disabled={!puedeAvanzar}
              onClick={handleConfirm}
              className={`px-6 py-3.5 rounded-2xl font-black text-base uppercase transition-all ${
                puedeAvanzar
                  ? "bg-[#E4002B] hover:bg-red-700 text-white active:scale-95 shadow-lg"
                  : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
              }`}
            >
              Agregar • ${precioFinal.toFixed(2)}
            </button>
          ) : (
            <button
              disabled={!puedeAvanzar}
              onClick={() => setStepIndex((s) => s + 1)}
              className={`px-6 py-3.5 rounded-2xl font-black text-base flex items-center gap-1 transition-all ${
                puedeAvanzar
                  ? "bg-[#202124] hover:bg-black text-white active:scale-95"
                  : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
              }`}
            >
              Siguiente
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
