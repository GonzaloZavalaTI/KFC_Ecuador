import { useState } from "react";
import { ShoppingCart, Plus, RotateCcw, SlidersHorizontal } from "lucide-react";

const CATEGORY_EMOJI = {
  1: "🦸", // Menú Doom
  2: "🔥", // Alitas Todos los Días
  3: "🪣", // Festines y Presas Solas
  4: "🤝", // Para Compartir 2 o 3 Personas
  5: "📦", // Boxes
  6: "🍗", // Combos
  7: "🍔", // Hamburguesas y Twisters
  8: "🍟", // Alitas, Popcorn y Strips
  9: "⚡", // Wow Boxes
  10: "🧸", // Chicky Lunch
  11: "🍨", // Postres y Helados
  12: "🥤", // Complementos y Bebidas
  13: "🚀", // Ponte Pilas
};

function ProductImage({ src, alt, categoryId }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-36 bg-linear-to-br from-red-50 to-amber-50 rounded-2xl flex items-center justify-center text-5xl">
        {CATEGORY_EMOJI[categoryId] || "🍗"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-full h-36 object-contain rounded-2xl bg-neutral-50 p-2"
    />
  );
}

function CategoryImage({ src, alt, categoryId }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="text-2xl shrink-0">
        {CATEGORY_EMOJI[categoryId] || "🍗"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-12 h-12 rounded-xl object-cover shrink-0 bg-white shadow-xs"
    />
  );
}

export default function MenuScreen({
  kiosko,
  region,
  infraLabel,
  tipoConsumo,
  categorias,
  productos,
  cart,
  onSelectProduct,
  onOpenCart,
  onReset,
}) {
  const [activeCat, setActiveCat] = useState(categorias[0]?.id_categoria || 1);

  const productosFiltrados = productos.filter(
    (p) => p.id_categoria === activeCat,
  );
  const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotal = cart.reduce(
    (acc, item) => acc + item.cantidad * item.precio_unitario,
    0,
  );
  const totalConIva = subtotal * 1.15;

  return (
    <div className="h-screen flex flex-col bg-[#F8F7F5] overflow-hidden">
      <div className="h-2.5 w-full kfc-stripes shrink-0" />

      {/* Header superior */}
      <header className="bg-white border-b border-neutral-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-[#E4002B] text-white font-black text-xl px-3 py-1 rounded-lg tracking-tighter">
            KFC
          </div>
          <div>
            <h1 className="font-black text-sm sm:text-base leading-tight">
              {kiosko?.local_kfc || `KFC ${region}`}
            </h1>
            <p className="text-xs text-neutral-500">
              {tipoConsumo} • Nodo {region} ({infraLabel})
            </p>
          </div>
        </div>

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-600 hover:text-[#E4002B] px-3 py-2 rounded-xl hover:bg-red-50 transition"
        >
          <RotateCcw className="w-4 h-4" />
          Cancelar
        </button>
      </header>

      {/* Cuerpo principal: barra lateral + grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar categorías */}
        <aside className="w-32 sm:w-56 bg-white border-r border-neutral-200 overflow-y-auto p-3 flex flex-col gap-2 shrink-0">
          {categorias.map((cat) => {
            const selected = cat.id_categoria === activeCat;
            return (
              <button
                key={cat.id_categoria}
                onClick={() => setActiveCat(cat.id_categoria)}
                className={`w-full text-left px-3 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all flex flex-col sm:flex-row items-center gap-2.5 ${
                  selected
                    ? "bg-[#E4002B] text-white shadow-md scale-[1.02]"
                    : "bg-neutral-50 text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <CategoryImage
                  src={cat.icono_url}
                  alt={cat.nombre_categoria}
                  categoryId={cat.id_categoria}
                />
                <span className="leading-tight text-center sm:text-left">
                  {cat.nombre_categoria}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Cuadrícula de productos */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <h2 className="text-2xl font-black text-[#202124] mb-4">
            {
              categorias.find((c) => c.id_categoria === activeCat)
                ?.nombre_categoria
            }
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-6">
            {productosFiltrados.map((prod) => (
              <div
                key={prod.id_producto}
                onClick={() => onSelectProduct(prod)}
                className="bg-white rounded-3xl p-4 border border-neutral-200 hover:border-[#E4002B] shadow-sm hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <ProductImage
                    src={prod.imagen_url}
                    alt={prod.nombre_producto}
                    categoryId={prod.id_categoria}
                  />
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-base leading-snug text-[#202124]">
                      {prod.nombre_producto}
                    </h3>
                    {prod.es_combo && (
                      <span className="shrink-0 text-[10px] font-black uppercase bg-red-100 text-[#E4002B] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <SlidersHorizontal className="w-3 h-3" />
                        Combo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                    {prod.descripcion}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-black text-[#202124]">
                      ${Number(prod.precio_base).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-neutral-400 block">
                      + IVA
                    </span>
                  </div>
                  <span className="bg-[#E4002B] text-white p-2.5 rounded-xl shadow">
                    <Plus className="w-5 h-5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Barra inferior fija del carrito */}
      <footer className="bg-[#202124] text-white px-5 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="relative bg-white/10 p-3 rounded-2xl">
            <ShoppingCart className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#E4002B] text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </div>
          <div>
            <p className="text-xs text-neutral-400 uppercase font-bold">
              Total estimado (inc. IVA 15%)
            </p>
            <p className="text-2xl font-black">${totalConIva.toFixed(2)}</p>
          </div>
        </div>

        <button
          disabled={cart.length === 0}
          onClick={onOpenCart}
          className={`px-8 py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wide transition-all ${
            cart.length > 0
              ? "bg-[#E4002B] hover:bg-red-700 text-white active:scale-95 shadow-lg"
              : "bg-neutral-700 text-neutral-400 cursor-not-allowed"
          }`}
        >
          Ver Pedido ({totalItems})
        </button>
      </footer>
    </div>
  );
}
