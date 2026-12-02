import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { kfcApi } from "./api/kfcApi";
import AttractScreen from "./components/AttractScreen";
import OrderTypeScreen from "./components/OrderTypeScreen";
import MenuScreen from "./components/MenuScreen";
import CustomizeModal from "./components/CustomizeModal";
import CartUpsellModal from "./components/CartUpsellModal";
import CheckoutModal from "./components/CheckoutModal";
import TicketScreen from "./components/TicketScreen";

const REGION = import.meta.env.VITE_REGION || "SIERRA";
const INFRA_LABEL = import.meta.env.VITE_INFRA_LABEL || "SQL Server Local";

let nextCartUid = 1;

export default function App() {
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [screen, setScreen] = useState("attract"); // 'attract' | 'orderType' | 'menu' | 'ticket'
  const [tipoConsumo, setTipoConsumo] = useState("Comer Aquí");
  const [cart, setCart] = useState([]);

  const [productoPersonalizar, setProductoPersonalizar] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [ticket, setTicket] = useState(null);

  const cargarMenu = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await kfcApi.getMenu();
      setMenuData(data);
    } catch (err) {
      setLoadError(
        err.message || "No se pudo conectar con el Backend del nodo.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = `KFC Kiosco ${REGION}`;
    let cancelled = false;

    kfcApi
      .getMenu()
      .then((data) => {
        if (!cancelled) {
          setMenuData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err.message || "No se pudo conectar con el Backend del nodo.",
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const agregarAlCarrito = (itemNuevo) => {
    setCart((prev) => {
      if (!itemNuevo.descripcion_personalizada) {
        const idx = prev.findIndex(
          (i) =>
            i.id_producto === itemNuevo.id_producto &&
            !i.descripcion_personalizada,
        );
        if (idx >= 0) {
          const copia = [...prev];
          copia[idx] = {
            ...copia[idx],
            cantidad: copia[idx].cantidad + itemNuevo.cantidad,
          };
          return copia;
        }
      }
      const uid = itemNuevo.uid || `${itemNuevo.id_producto}-${nextCartUid++}`;
      return [...prev, { ...itemNuevo, uid }];
    });
  };

  const handleSelectProduct = (prod) => {
    if (prod.es_combo && prod.grupos_opciones?.length > 0) {
      setProductoPersonalizar(prod);
    } else {
      agregarAlCarrito({
        uid: `${prod.id_producto}-simple`,
        id_producto: prod.id_producto,
        nombre_producto: prod.nombre_producto,
        cantidad: 1,
        precio_unitario: Number(prod.precio_base),
        descripcion_personalizada: null,
      });
    }
  };

  const handleUpdateQty = (uid, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.uid === uid
            ? { ...item, cantidad: item.cantidad + delta }
            : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  };

  const handleRemove = (uid) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
  };

  const reiniciarKiosco = () => {
    setCart([]);
    setTicket(null);
    setShowCart(false);
    setShowCheckout(false);
    setProductoPersonalizar(null);
    setScreen("attract");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4002B] text-white flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin" />
        <p className="font-black text-xl tracking-wide">
          Conectando Kiosco {REGION} ({INFRA_LABEL})...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F8F7F5] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-3xl p-8 max-w-md shadow-xl border border-neutral-200">
          <p className="text-[#E4002B] font-black text-2xl mb-2">
            Nodo {REGION} sin conexión
          </p>
          <p className="text-neutral-600 text-sm mb-6">{loadError}</p>
          <button
            onClick={cargarMenu}
            className="bg-[#E4002B] text-white font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar conexión
          </button>
        </div>
      </div>
    );
  }

  if (screen === "attract") {
    return (
      <AttractScreen
        kiosko={menuData.kiosko}
        region={menuData.region || REGION}
        infraLabel={INFRA_LABEL}
        onStart={() => setScreen("orderType")}
      />
    );
  }

  if (screen === "orderType") {
    return (
      <OrderTypeScreen
        kiosko={menuData.kiosko}
        region={menuData.region || REGION}
        onSelect={(tipo) => {
          setTipoConsumo(tipo);
          setScreen("menu");
        }}
        onBack={() => setScreen("attract")}
      />
    );
  }

  if (screen === "ticket" && ticket) {
    return <TicketScreen ticket={ticket} onNewOrder={reiniciarKiosco} />;
  }

  return (
    <>
      <MenuScreen
        kiosko={menuData.kiosko}
        region={menuData.region || REGION}
        infraLabel={INFRA_LABEL}
        tipoConsumo={tipoConsumo}
        categorias={menuData.categorias}
        productos={menuData.productos}
        cart={cart}
        onSelectProduct={handleSelectProduct}
        onOpenCart={() => setShowCart(true)}
        onReset={reiniciarKiosco}
      />

      {productoPersonalizar && (
        <CustomizeModal
          producto={productoPersonalizar}
          onClose={() => setProductoPersonalizar(null)}
          onAdd={(item) => {
            agregarAlCarrito(item);
            setProductoPersonalizar(null);
          }}
        />
      )}

      {showCart && (
        <CartUpsellModal
          cart={cart}
          upsells={menuData.upsells || []}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onAddUpsell={(up) =>
            agregarAlCarrito({
              uid: `${up.id_producto}-simple`,
              id_producto: up.id_producto,
              nombre_producto: up.nombre_producto,
              cantidad: 1,
              precio_unitario: Number(up.precio_base),
              descripcion_personalizada: null,
            })
          }
          onClose={() => setShowCart(false)}
          onCheckout={() => {
            setShowCart(false);
            setShowCheckout(true);
          }}
        />
      )}

      {showCheckout && (
        <CheckoutModal
          region={menuData.region || REGION}
          tipoConsumo={tipoConsumo}
          cart={cart}
          formasPago={menuData.formas_pago || []}
          onClose={() => setShowCheckout(false)}
          onOrderSuccess={(nuevoTicket) => {
            setTicket(nuevoTicket);
            setShowCheckout(false);
            setScreen("ticket");
          }}
        />
      )}
    </>
  );
}
