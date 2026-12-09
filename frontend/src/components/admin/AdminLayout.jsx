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

const adminSections = [
  {
    title: 'Hallintapaneeli',
    links: [
      {to: '/admin', label: 'Yleisnäkymä', end: true},
      {to: '/admin/toimipaikat', label: 'Toimipaikat'},
      {to: '/admin/tunnit', label: 'Tunnit'},
      {to: '/admin/infonaytot', label: 'Infonäytöt'},
      {to: '/admin/vuokrat', label: 'Vuokrat'},
      {to: '/admin/jasenet', label: 'Jäsenet'},
      {to: '/admin/henkilosto', label: 'Henkilöstö'},
    ],
  },
  {
    title: 'Tilinhallinta',
    links: [
      {to: '/admin/asetukset', label: 'Asetukset'},
      {to: '/admin/apukeskus', label: 'Apukeskus', disabled: true},
    ],
  },
];

/**
 * Shared layout shell for the highest-privilege Admin dashboard (/admin/*).
 * Hydrates from live /api/v1 backend when available and falls back to local mock state.
 *
 * @returns AdminLayout component.
 */
function AdminLayout() {
  const [adminState, setAdminState] = useState(() => loadAdminState());
  const [backendOnline, setBackendOnline] = useState(false);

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

  return (
    <div className="flex min-h-screen flex-col bg-background text-dark md:flex-row">
      <Sidebar sections={adminSections} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNav
          actionLabel="Infonäytöt"
          actionTo="/admin/infonaytot"
          profileTo="/admin/asetukset"
        />
        <main className="flex-1 p-6">
          <Outlet context={{adminState, updateAdminState, backendOnline}} />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default AdminLayout;
