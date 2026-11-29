import { PageHead } from "@/components/app/page-head";
import { CatasDemo } from "@/components/app/catas-demo";
import { getCatas, getHistorialCatas } from "@/lib/data";

export default async function CatasPage() {
  const [catas, historial] = await Promise.all([getCatas(), getHistorialCatas()]);

  return (
    <div className="stack">
      <PageHead
        eyebrow="Agenda"
        title="Catas"
        description="Inscripciones, plazas y notas. Estas pantallas usan datos de demo; las inscripciones se guardarán en Supabase."
      >
        <span className="badge badge--info">{catas.length} próximas</span>
      </PageHead>
      <CatasDemo catas={catas} historial={historial} />
    </div>
  );
}
