import {Link} from 'react-router';
import {getLocationInfoScreenUrl} from '../../services/adminService';

/**
 * Renders status badge for a location's active lobby infoscreen banner.
 *
 * @param {Object | null} banner - Active banner object or null.
 * @returns {Object} Badge text and CSS classes.
 */
function getBannerBadge(banner) {
  if (!banner) {
    return {
      label: 'Ei banneria',
      className: 'bg-gray-100 text-gray-600',
    };
  }
  if (banner.severity === 'urgent') {
    return {
      label: 'Kiireellinen banneri',
      className: 'bg-accent/25 text-dark font-semibold',
    };
  }
  return {
    label: 'Tiedotebanneri',
    className: 'bg-primary/60 text-dark font-semibold',
  };
}

/**
 * Displays per-location activity metrics and quick lobby infoscreen launch links.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.locations - Gym locations list.
 * @param {Object} props.metricsBySlug - Activity metrics keyed by location slug.
 * @param {Object} props.bannersBySlug - Active infoscreen banners keyed by location slug.
 * @returns LocationActivityCard component.
 */
function LocationActivityCard({
  locations = [],
  metricsBySlug = {},
  bannersBySlug = {},
}) {
  return (
    <section
      aria-labelledby="location-activity-heading"
      className="flex h-full flex-col rounded-xl border border-black/5 bg-white p-6 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="location-activity-heading"
            className="text-xl font-bold text-dark"
          >
            Aktiivisuus toimipaikoittain
          </h2>
          <p className="text-sm text-gray-500">
            Päivän kävijät, tuntien täyttöaste, jäsenmäärä ja aulan infonäytön
            tila
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {locations.map((loc) => {
          const metrics = metricsBySlug[loc.slug] || {
            visitorsToday: 0,
            dailyCapacity: 100,
            classOccupancyPercent: 0,
            activeMembers: 0,
          };
          const capacityPct = Math.min(
            100,
            Math.round((metrics.visitorsToday / metrics.dailyCapacity) * 100)
          );
          const bannerBadge = getBannerBadge(bannersBySlug[loc.slug]);
          const tvUrl = getLocationInfoScreenUrl(loc.slug, true);

          return (
            <article
              key={loc.slug}
              className="rounded-lg border border-black/8 bg-background/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-dark">{loc.name}</h3>
                  <p className="text-xs text-gray-500">
                    {loc.address}, {loc.city} · Ma–Pe {loc.weekdays}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${bannerBadge.className}`}
                  >
                    {bannerBadge.label}
                  </span>

                  <Link
                    to={`/admin/infonaytot?location=${loc.slug}`}
                    className="rounded-md border border-dark/20 bg-white px-2.5 py-1 text-xs font-semibold text-dark transition-colors hover:bg-dark hover:text-white"
                  >
                    Hallitse
                  </Link>

                  {tvUrl && (
                    <a
                      href={tvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-dark px-2.5 py-1 text-xs font-semibold text-primary transition-opacity hover:opacity-90"
                    >
                      Avaa TV ↗
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-gray-600">Kävijöitä tänään</span>
                    <span className="font-bold tabular-nums text-dark">
                      {metrics.visitorsToday} / {metrics.dailyCapacity} (
                      {capacityPct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-dark"
                      style={{width: `${capacityPct}%`}}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-gray-600">Tuntien täyttöaste</span>
                    <span className="font-bold tabular-nums text-dark">
                      {metrics.classOccupancyPercent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{width: `${metrics.classOccupancyPercent}%`}}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-md bg-white px-3 py-2 sm:flex-col sm:items-start sm:justify-center">
                  <span className="text-xs text-gray-500">
                    Aktiiviset jäsenet
                  </span>
                  <span className="text-lg font-bold tabular-nums text-dark">
                    {metrics.activeMembers}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default LocationActivityCard;
