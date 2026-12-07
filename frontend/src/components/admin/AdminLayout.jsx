import {useCallback, useState} from 'react';
import {Outlet} from 'react-router';
import DashboardNav from '../DashboardNav';
import Footer from '../Footer';
import Sidebar from '../Sidebar';
import {loadAdminState, saveAdminState} from '../../services/adminService';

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
 * Provides reactive mock state to child views via React Router Outlet context.
 *
 * @returns AdminLayout component.
 */
function AdminLayout() {
  const [adminState, setAdminState] = useState(() => loadAdminState());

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
        />
        <main className="flex-1 p-6">
          <Outlet context={{adminState, updateAdminState}} />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default AdminLayout;
