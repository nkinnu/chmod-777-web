import {useCallback, useEffect, useState} from 'react';
import {Outlet} from 'react-router';
import DashboardNav from '../DashboardNav';
import Footer from '../Footer';
import Sidebar from '../Sidebar';
import {
  fetchLiveAdminState,
  loadAdminState,
  saveAdminState,
} from '../../services/adminService';

const FRONTDESK_LOCATION_KEY = 'moveit_frontdesk_location_v1';

const frontdeskSections = [
  {
    title: 'Hallintapaneeli',
    links: [
      {to: '/frontdesk', label: 'Yleisnäkymä', end: true},
      {to: '/frontdesk/tunnit', label: 'Tunnit'},
      {to: '/frontdesk/vuokrat', label: 'Vuokrat'},
      {to: '/frontdesk/jasenet', label: 'Jäsenet'},
      {to: '/frontdesk/infonaytto', label: 'Infonäyttö'},
    ],
  },
  {
    title: 'Tilinhallinta',
    links: [
      {to: '/frontdesk/asetukset', label: 'Asetukset'},
      {to: '/frontdesk/apukeskus', label: 'Apukeskus', disabled: true},
    ],
  },
];

/**
 * Reads the employee's last selected shift location slug from localStorage.
 *
 * @param {string} fallbackSlug - Default location slug.
 * @returns {string} Active location slug.
 */
function loadActiveLocationSlug(fallbackSlug) {
  try {
    return window.localStorage.getItem(FRONTDESK_LOCATION_KEY) || fallbackSlug;
  } catch {
    return fallbackSlug;
  }
}

/**
 * Shared layout shell for the Frontdesk (reception/staff) workspace (/frontdesk/*).
 * Places the shift location switcher on the left side of the top navigation bar.
 *
 * @returns FrontdeskLayout component.
 */
function FrontdeskLayout() {
  const [adminState, setAdminState] = useState(() => loadAdminState());
  const [backendOnline, setBackendOnline] = useState(false);
  const [activeLocationSlug, setActiveLocationSlugState] = useState(() => {
    const initial = loadAdminState();
    const firstSlug = initial.locations?.[0]?.slug || 'helsinki';
    return loadActiveLocationSlug(firstSlug);
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchLiveAdminState(loadAdminState(), controller.signal)
      .then(({online, state}) => {
        if (!controller.signal.aborted) {
          setBackendOnline(online);
          if (online) {
            setAdminState(state);
          }
        }
      })
      .catch(() => {
        // Keep local mock state when backend is unavailable.
      });

    return () => controller.abort();
  }, []);

  const updateAdminState = useCallback((updater) => {
    setAdminState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveAdminState(next);
      return next;
    });
  }, []);

  const setActiveLocationSlug = useCallback((nextSlug) => {
    setActiveLocationSlugState(nextSlug);
    try {
      window.localStorage.setItem(FRONTDESK_LOCATION_KEY, nextSlug);
    } catch {
      // Ignore storage quota errors.
    }
  }, []);

  const locations = adminState.locations || [];
  const activeLocation =
    locations.find((loc) => loc.slug === activeLocationSlug) ||
    locations[0] ||
    null;

  const locationSwitcher = (
    <div className="flex flex-wrap items-center gap-2.5">
      <label
        htmlFor="frontdesk-location-select"
        className="text-xs font-semibold uppercase tracking-wider text-gray-500"
      >
        Toimipaikka
      </label>
      <select
        id="frontdesk-location-select"
        value={activeLocation?.slug || ''}
        onChange={(e) => setActiveLocationSlug(e.target.value)}
        className="rounded-md border border-gray-300 bg-white py-1.5 pl-3 pr-9 text-sm font-semibold text-dark"
      >
        {locations.map((loc) => (
          <option key={loc.slug} value={loc.slug}>
            {loc.name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-dark md:flex-row">
      <Sidebar sections={frontdeskSections} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNav
          leftContent={locationSwitcher}
          actionLabel="Infonäyttö"
          actionTo="/frontdesk/infonaytto"
          profileTo="/frontdesk/asetukset"
        />

        <main className="flex-1 p-6">
          <Outlet
            context={{
              adminState,
              updateAdminState,
              activeLocation,
              activeLocationSlug: activeLocation?.slug || activeLocationSlug,
              setActiveLocationSlug,
              backendOnline,
            }}
          />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default FrontdeskLayout;
