import { Utensils, ShoppingBag, ArrowLeft } from "lucide-react";

export default function OrderTypeScreen({ kiosko, region, onSelect, onBack }) {
  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col">
      <div className="h-3 w-full kfc-stripes" />

      <header className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-neutral-600 hover:text-black font-semibold px-3 py-2 rounded-xl hover:bg-neutral-100"
        >
          <ArrowLeft className="w-5 h-5" />
          Inicio
        </button>
        <div className="text-center">
          <span className="text-2xl font-black text-[#E4002B] tracking-tighter">
            KFC
          </span>
          <p className="text-xs font-bold text-neutral-500 uppercase">
            {kiosko?.local_kfc || region}
          </p>
        </div>
        <div className="w-20" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <h2 className="text-3xl sm:text-5xl font-black text-center text-[#202124] mb-3">
          ¿Dónde vas a disfrutar tu pedido?
        </h2>
        <p className="text-neutral-500 text-lg mb-10 text-center">
          Selecciona una opción para ver nuestro menú
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
          <button
            onClick={() => onSelect("Comer Aquí")}
            className="group bg-white border-2 border-neutral-200 hover:border-[#E4002B] rounded-3xl p-10 flex flex-col items-center gap-5 shadow-md hover:shadow-xl active:scale-95 transition-all"
          >
            <div className="w-24 h-24 rounded-full bg-red-50 group-hover:bg-[#E4002B] text-[#E4002B] group-hover:text-white flex items-center justify-center transition-colors">
              <Utensils className="w-12 h-12" />
            </div>
            <div className="text-center">
              <span className="block text-2xl font-black text-[#202124]">
                Comer Aquí
              </span>
              <span className="text-sm text-neutral-500">
                En bandeja en el local
              </span>
            </div>
          </button>

          <button
            onClick={() => onSelect("Para Llevar")}
            className="group bg-white border-2 border-neutral-200 hover:border-[#E4002B] rounded-3xl p-10 flex flex-col items-center gap-5 shadow-md hover:shadow-xl active:scale-95 transition-all"
          >
            <div className="w-24 h-24 rounded-full bg-red-50 group-hover:bg-[#E4002B] text-[#E4002B] group-hover:text-white flex items-center justify-center transition-colors">
              <ShoppingBag className="w-12 h-12" />
            </div>
            <div className="text-center">
              <span className="block text-2xl font-black text-[#202124]">
                Para Llevar
              </span>
              <span className="text-sm text-neutral-500">
                Empacado listo para llevar
              </span>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
