const DEPARTURE_CLOCK_FORMATTER = new Intl.DateTimeFormat('fi-FI', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Helsinki',
});

const MODE_BADGE_CLASSES = {
  BUS: 'bg-sky-600 text-white',
  TRAM: 'bg-emerald-600 text-white',
  SUBWAY: 'bg-orange-600 text-white',
  RAIL: 'bg-purple-600 text-white',
  FERRY: 'bg-cyan-600 text-white',
};

/**
 * Formats a departure's time for TV readability ('Nyt', '4 min', or '14:25').
 *
 * @param {Object} departure - Departure item from hslService.
 * @returns {string} Formatted departure text.
 */
function formatDepartureTime(departure) {
  const minutes =
    typeof departure.minutesUntil === 'number'
      ? departure.minutesUntil
      : Math.max(
          0,
          Math.round((departure.departureEpoch * 1000 - Date.now()) / 60000)
        );

  if (minutes <= 0) {
    return 'Nyt';
  }
  if (minutes <= 15) {
    return `${minutes} min`;
  }
  return DEPARTURE_CLOCK_FORMATTER.format(
    new Date(departure.departureEpoch * 1000)
  );
}

/**
 * Displays up to 2 local HSL stops and their upcoming departures for a gym location.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.stops - Up to 2 stop objects with departures arrays.
 * @param {'live' | 'mock'} [props.source='mock'] - Indicates whether data came from live backend or mock fallback.
 * @param {boolean} [props.loading=false] - Shows loading placeholder during initial fetch.
 * @param {string | null} [props.updatedAt=null] - ISO timestamp of the latest update.
 * @returns HslStopsSection component.
 */
function HslStopsSection({
  stops = [],
  source = 'mock',
  loading = false,
  updatedAt = null,
}) {
  const updatedLabel = updatedAt
    ? DEPARTURE_CLOCK_FORMATTER.format(new Date(updatedAt))
    : null;

  return (
    <section
      aria-labelledby="hsl-stops-heading"
      className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-white/5 p-5 xl:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="rounded-md bg-sky-600 px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-white xl:text-sm">
            HSL
          </span>
          <h2
            id="hsl-stops-heading"
            className="text-xl font-bold tracking-tight text-white xl:text-2xl"
          >
            Lähimmät pysäkit
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/65 xl:text-sm">
          {source === 'live' && (
            <span className="inline-flex items-center gap-1.5 text-primary">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-primary"
              />
              Live
            </span>
          )}
          {updatedLabel && (
            <span className="tabular-nums">Päivitetty {updatedLabel}</span>
          )}
        </div>
      </div>

      {loading && stops.length === 0 ? (
        <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="h-44 animate-pulse rounded-xl bg-white/5" />
          <div className="h-44 animate-pulse rounded-xl bg-white/5" />
        </div>
      ) : stops.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/15 p-6 text-center text-white/60">
          Toimipaikalle ei ole vielä määritetty HSL-pysäkkejä.
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-2">
          {stops.slice(0, 2).map((stop) => (
            <article
              key={stop.gtfsId}
              className="flex flex-col rounded-xl border border-white/10 bg-black/30 p-4"
            >
              <header className="mb-3 flex items-baseline justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold text-white xl:text-xl">
                    {stop.name}
                  </h3>
                  <p className="text-xs text-white/60 xl:text-sm">
                    {stop.code}
                    {stop.platformCode ? ` · Laituri ${stop.platformCode}` : ''}
                  </p>
                </div>
              </header>

              {!stop.departures || stop.departures.length === 0 ? (
                <p className="py-4 text-sm text-white/60">
                  Ei lähteviä vuoroja lähiaikoina.
                </p>
              ) : (
                <ul className="space-y-2">
                  {stop.departures.slice(0, 5).map((dep, idx) => {
                    const badgeClass =
                      MODE_BADGE_CLASSES[dep.mode] ||
                      'bg-white/20 text-white';
                    const timeText = formatDepartureTime(dep);

                    return (
                      <li
                        key={`${stop.gtfsId}-${dep.line}-${dep.departureEpoch}-${idx}`}
                        className="flex items-center justify-between gap-2.5 rounded-lg bg-white/5 px-2.5 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`inline-flex min-w-11 shrink-0 items-center justify-center rounded-md px-2 py-0.5 text-sm font-extrabold tabular-nums xl:min-w-12 xl:text-base ${badgeClass}`}
                          >
                            {dep.line}
                          </span>
                          <span className="truncate text-sm font-medium text-white/90 xl:text-base">
                            {dep.headsign}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 text-right text-sm font-bold tabular-nums xl:text-base ${
                            dep.realtime ? 'text-primary' : 'text-white/80'
                          }`}
                        >
                          {dep.realtime ? `~${timeText}` : timeText}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default HslStopsSection;
