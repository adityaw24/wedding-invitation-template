import { CircleCheck, CircleHelp, CircleX, type LucideIcon } from "lucide-react";

export type Totals = {
  invitations: number;
  attending: number;
  declined: number;
  pending: number;
  people: number;
  arrivedInvitations: number;
  arrivedPeople: number;
};

export function Summary({ totals }: { totals: Totals }) {
  const { invitations, attending, declined, pending, people, arrivedInvitations, arrivedPeople } = totals;
  const answers: { label: string; value: number; color: string; icon: LucideIcon }[] = [
    { label: "Hadir", value: attending, color: "#9c2f4c", icon: CircleCheck },
    { label: "Berhalangan", value: declined, color: "#b9812a", icon: CircleX },
    { label: "Belum menjawab", value: pending, color: "#d9cbc4", icon: CircleHelp },
  ];
  const arrivedShare = people ? Math.min(arrivedPeople / people, 1) * 100 : 0;

  return (
    <section
      aria-label="Ringkasan"
      className="grid gap-8 rounded-2xl border border-line bg-paper p-6 sm:p-8 md:grid-cols-[1fr_1.7fr] md:gap-12"
    >
      <div>
        <p className="text-muted">Perkiraan yang datang</p>
        <p className="mt-1 flex items-baseline gap-2 text-burgundy">
          <span className="font-display text-8xl leading-[0.85] lining-nums">{people}</span>
          <span className="text-lg">orang</span>
        </p>
      </div>
      <div className="flex flex-col justify-between gap-7">
        <div>
          <p className="mb-3">
            Jawaban dari <strong>{invitations}</strong> undangan
          </p>
          <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">
            {invitations === 0 && <span className="flex-1 bg-line" />}
            {answers
              .filter((answer) => answer.value > 0)
              .map(({ label, value, color }) => (
                <span
                  key={label}
                  title={`${label}: ${value} undangan`}
                  style={{ flexGrow: value, backgroundColor: color }}
                  className="min-w-1"
                />
              ))}
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
            {answers.map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="flex items-center gap-2">
                <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
                <dt className="flex items-center gap-1.5 text-muted">
                  <Icon aria-hidden className="size-4" />
                  {label}
                </dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="mb-3">
            Sudah tiba <strong>{arrivedPeople}</strong> orang dari <strong>{arrivedInvitations}</strong>{" "}
            undangan
          </p>
          <div aria-hidden className="h-3 overflow-hidden rounded-full bg-line">
            <span className="block h-full rounded-full bg-burgundy" style={{ width: `${arrivedShare}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
