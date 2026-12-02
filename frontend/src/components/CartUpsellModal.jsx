import { X, Plus, Minus, Trash2, Sparkles } from "lucide-react";

export default function CartUpsellModal({
  cart,
  upsells,
  onUpdateQty,
  onRemove,
  onAddUpsell,
  onClose,
  onCheckout,
}) {
  const subtotal = Number(
    cart
      .reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0)
      .toFixed(2),
  );
  const iva = Number((subtotal * 0.15).toFixed(2));
  const total = Number((subtotal + iva).toFixed(2));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h3 className="text-2xl font-black text-[#202124]">Tu Pedido</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Lista de ítems */}
          {cart.length === 0 ? (
            <p className="text-center text-neutral-500 py-8">
              Tu carrito está vacío.
            </p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.uid}
                  className="bg-neutral-50 rounded-2xl p-4 flex items-center justify-between gap-4 border border-neutral-200"
                >
                  <div className="flex-1">
                    <h4 className="font-extrabold text-[#202124]">
                      {item.nombre_producto}
                    </h4>
                    {item.descripcion_personalizada && (
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {item.descripcion_personalizada}
                      </p>
                    )}
                    <p className="text-sm font-black text-[#E4002B] mt-1">
                      ${(item.cantidad * item.precio_unitario).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateQty(item.uid, -1)}
                      className="w-9 h-9 rounded-xl bg-white border border-neutral-300 flex items-center justify-center hover:bg-neutral-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-7 text-center font-black">
                      {item.cantidad}
                    </span>
                    <button
                      onClick={() => onUpdateQty(item.uid, 1)}
                      className="w-9 h-9 rounded-xl bg-white border border-neutral-300 flex items-center justify-center hover:bg-neutral-100"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemove(item.uid)}
                      className="ml-1 p-2 text-neutral-400 hover:text-[#E4002B]"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sección Upselling (es_upsell = 1) */}
          {upsells.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-amber-800 font-black text-sm uppercase mb-3">
                <Sparkles className="w-4 h-4" />
                <span>¿Deseas complementar tu pedido?</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {upsells.map((up) => (
                  <button
                    key={up.id_producto}
                    onClick={() => onAddUpsell(up)}
                    className="bg-white hover:border-[#E4002B] border border-amber-200 rounded-xl p-3 flex items-center justify-between text-left active:scale-95 transition"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#202124]">
                        {up.nombre_producto}
                      </p>
                      <p className="text-xs font-black text-[#E4002B]">
                        +${Number(up.precio_base).toFixed(2)}
                      </p>
                    </div>
                    <span className="bg-[#E4002B] text-white p-1.5 rounded-lg">
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Resumen financiero IVA 15% */}
        <div className="border-t border-neutral-200 bg-neutral-50 p-6">
          <div className="space-y-1 text-sm mb-4">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="font-bold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>IVA (15% Ecuador)</span>
              <span className="font-bold">${iva.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-black text-[#202124] pt-2 border-t border-neutral-200">
              <span>Total a Pagar</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl border-2 border-neutral-300 font-bold text-neutral-700 hover:bg-white"
            >
              Seguir pidiendo
            </button>
            <button
              disabled={cart.length === 0}
              onClick={onCheckout}
              className="flex-[1.5] py-4 rounded-2xl bg-[#E4002B] hover:bg-red-700 disabled:bg-neutral-300 text-white font-black text-lg uppercase shadow-lg active:scale-95 transition"
            >
              Ir a Pagar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
