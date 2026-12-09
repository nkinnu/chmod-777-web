import {Outlet} from 'react-router';
import Sidebar from './Sidebar';
import DashboardNav from './DashboardNav';
import Footer from './Footer';

const customerLinks = [
  {to: '/asiakas', label: 'Yleisnäkymä', end: true},
  {to: '/asiakas/varaa', label: 'Varaa tunti'},
  {to: '/asiakas/aikataulu', label: 'Minun aikatauluni'},
  {to: '/asiakas/varauskori', label: 'Varauskori'},
  {to: '/asiakas/jasenyys', label: 'Jäsenyyteni'},
  {to: '/asiakas/profiili', label: 'Omat tiedot'},
];

/**
 * Displays the shared layout for customer pages.
 *
 * @returns Customer layout.
 */
function CustomerLayout({onLogout}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-dark md:flex-row">
      <Sidebar title="Omat sivut" links={customerLinks} />
      <div className="flex flex-1 flex-col">
        <DashboardNav
          actionLabel="Tilaa jäsenyys"
          actionTo="/asiakas/jasenyys"
          profileTo="/asiakas/profiili"
          onLogout={onLogout}
        />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default CustomerLayout;
