import { PageHead } from "@/components/app/page-head";
import { StockDemo } from "@/components/app/stock-demo";
import { getBarra, getStock } from "@/lib/data";

export default async function StockPage() {
  const [stock, barra] = await Promise.all([getStock(), getBarra()]);

  return (
    <div className="stack">
      <PageHead
        eyebrow="Inventario"
        title="Cervezas y stock"
        description="Unidades, PVP, mínimos y filtros por tipo. El coste queda oculto: en producción solo barra/junta lo ve con stock_barra()."
      >
        <span className="badge badge--info">Datos de demo</span>
      </PageHead>
      <StockDemo stock={stock} barra={barra} />
    </div>
  );
}
