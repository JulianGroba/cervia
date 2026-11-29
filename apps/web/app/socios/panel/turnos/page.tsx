import { PageHead } from "@/components/app/page-head";
import { TurnosDemo } from "@/components/app/turnos-demo";
import { getTurnos } from "@/lib/data";
import { NOMBRE_DEMO, YO_DEMO } from "@/lib/demo/turnos";

export default async function TurnosPage() {
  const turnos = await getTurnos();

  return (
    <div className="stack">
      <PageHead
        eyebrow="Barra"
        title="Turnos de barra"
        description="Jueves abre Mauri; viernes y sábados se apunta quien quiera. Quien abre y cierra tiene el descuento de barra."
      >
        <span className="badge badge--info">{turnos.length} turnos</span>
      </PageHead>
      <TurnosDemo turnos={turnos} yo={YO_DEMO} nombre={NOMBRE_DEMO} />
    </div>
  );
}
