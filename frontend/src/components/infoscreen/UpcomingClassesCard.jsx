/**
 * Formats remaining spot badge styles and label.
 *
 * @param {number} spotsLeft - Remaining available spots.
 * @returns {{label: string, className: string}} Display badge configuration.
 */
function getSpotsBadge(spotsLeft) {
  if (spotsLeft <= 0) {
    return {
      label: 'Täynnä',
      className: 'bg-accent/20 text-accent border border-accent/40',
    };
  }
  if (spotsLeft <= 3) {
    return {
      label: `${spotsLeft} paikkaa`,
      className: 'bg-amber-400/20 text-amber-200 border border-amber-400/40',
    };
  }
  return {
    label: `${spotsLeft} vapaana`,
    className: 'bg-primary/15 text-primary border border-primary/35',
  };
}

/**
 * Displays today's upcoming guided classes for the active gym location.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.classes - List of upcoming classes.
 * @returns UpcomingClassesCard component.
 */
function UpcomingClassesCard({classes = []}) {
  return (
    <section
      aria-labelledby="upcoming-classes-heading"
      className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-5 xl:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id="upcoming-classes-heading"
          className="text-xl font-bold tracking-tight text-white xl:text-2xl"
        >
          Alkavat tunnit
        </h2>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 xl:text-sm">
          Tänään · {classes.length} tuntia
        </span>
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/15 p-6 text-center text-white/60">
          Ei alkavia ohjattuja tunteja tälle päivälle.
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
          {classes.map((item, index) => {
            const isNext = index === 0;
            const spots = getSpotsBadge(item.spotsLeft);

            return (
              <li
                key={item.id}
                className={`flex items-center gap-4 rounded-xl border p-3.5 transition-colors xl:p-4 ${
                  isNext
                    ? 'border-primary/45 bg-primary/10'
                    : 'border-white/10 bg-black/25'
                }`}
              >
                <div className="w-20 shrink-0 text-center xl:w-24">
                  <p className="text-2xl font-extrabold tabular-nums leading-none text-primary xl:text-3xl">
                    {item.time}
                  </p>
                  <p className="mt-1 text-xs text-white/65 xl:text-sm">
                    {item.duration} min
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`h-11 w-1.5 shrink-0 rounded-full ${
                    item.color || 'bg-primary'
                  }`}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-lg font-bold text-white xl:text-2xl">
                      {item.name}
                    </h3>
                    {isNext && (
                      <span className="rounded bg-primary px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-dark">
                        Seuraavaksi
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-white/75 xl:text-base">
                    {[item.room, item.instructor, item.category]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold xl:text-sm ${spots.className}`}
                >
                  {spots.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default UpcomingClassesCard;
