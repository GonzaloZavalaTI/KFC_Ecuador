import { MapPin, Server, ChevronRight } from "lucide-react";

export default function AttractScreen({ kiosko, region, infraLabel, onStart }) {
  return (
    <div
      onClick={onStart}
      className="min-h-screen w-full bg-[#E4002B] text-white flex flex-col justify-between cursor-pointer select-none relative overflow-hidden"
    >
      {/* Franjas clásicas KFC */}
      <div className="h-4 w-full kfc-stripes" />

      {/* Encabezado de sede e infraestructura */}
      <header className="px-6 pt-6 flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-2 bg-black/25 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
          <MapPin className="w-4 h-4" />
          <span>
            {kiosko
              ? `${kiosko.local_kfc} • ${kiosko.ciudad}`
              : `KFC Ecuador • ${region}`}
          </span>
        </div>
        <div className="flex items-center gap-2 bg-white/15 px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase">
          <Server className="w-4 h-4" />
          <span>
            NODO {region} • {infraLabel}
          </span>
        </div>
      </header>

      {/* Hero central */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10 z-10">
        <div className="bg-white text-[#E4002B] font-black text-5xl sm:text-6xl tracking-tighter px-8 py-4 rounded-2xl shadow-2xl mb-8">
          KFC
        </div>
        <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight leading-tight max-w-2xl drop-shadow">
          ¡Para chuparse los dedos!
        </h1>
        <p className="mt-4 text-lg sm:text-xl text-white/90 max-w-md font-medium">
          Arma tu combo, personaliza tus presas y paga sin hacer fila.
        </p>

        <button
          type="button"
          className="mt-12 bg-white text-[#202124] hover:bg-neutral-100 active:scale-95 transition-all px-12 py-6 rounded-full text-2xl sm:text-3xl font-black uppercase tracking-wide shadow-2xl flex items-center gap-3"
        >
          <span>Toca para ordenar</span>
          <ChevronRight className="w-8 h-8 text-[#E4002B]" />
        </button>
      </main>

      {/* Pie */}
      <footer className="pb-6 text-center text-xs text-white/80 font-medium z-10">
        Kiosco {kiosko?.id_kiosko || "KFC-EC"} • Autoservicio Digital Ecuador •
        Precios + IVA 15%
      </footer>
    </div>
  );
}
