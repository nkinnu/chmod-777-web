import {useEffect, useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import StatCard from '../../components/StatCard';
import LocationActivityCard from '../../components/admin/LocationActivityCard';
import QuickToolsCard from '../../components/admin/QuickToolsCard';
import TeamSummaryCard from '../../components/admin/TeamSummaryCard';
import {computeAdminStats} from '../../services/adminService';
import {
  fetchInfoScreenByToken,
  getTokenForLocationId,
  subscribeInfoScreenUpdates,
} from '../../services/infoscreenService';

/**
 * Main Admin Dashboard overview matching Figma wireframe (node 87:1457).
 *
 * @returns AdminDashboard view.
 */
function AdminDashboard() {
  const {adminState} = useOutletContext();
  const [bannersBySlug, setBannersBySlug] = useState({});

  useEffect(() => {
    let cancelled = false;
    const locations = adminState.locations || [];

    const loadBanners = async () => {
      const results = await Promise.all(
        locations.map(async (loc) => {
          const token = getTokenForLocationId(loc.id);
          const res = await fetchInfoScreenByToken(token);
          return [loc.slug, res.data?.banner || null];
        })
      );

      if (!cancelled) {
        setBannersBySlug(Object.fromEntries(results));
      }
    };

    loadBanners();
    const unsubscribe = subscribeInfoScreenUpdates(loadBanners);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [adminState.locations]);

  const stats = computeAdminStats(adminState);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">Hyvää päivää, admin</h1>
          <p className="mt-1 text-sm text-gray-600">
            Ketjutason yleisnäkymä kaikista toimipaikoista, tunneista,
            infonäytöistä ja henkilöstöstä.
          </p>
        </div>

        <Button to="/admin/tunnit" className="px-5! py-3!">
          Avaa kalenteri &rarr;
        </Button>
      </div>

      <section aria-label="Statistiikkaa">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Jäseniä"
            value={stats.totalMembers.toLocaleString('fi-FI')}
            badge={`+${stats.newMembersThisMonth} / kk`}
            detail="Aktiiviset jäsenet kaikissa toimipaikoissa"
            to="/admin/jasenet"
          />
          <StatCard
            label="Tunteja ja varauksia"
            value={`${stats.totalClasses} / ${stats.totalBookings}`}
            badge={`${stats.avgOccupancyPercent}% täyttö`}
            detail="Ohjattuja tunteja ja varauksia aikataulussa"
            to="/admin/tunnit"
          />
          <StatCard
            label="Toimipaikkoja"
            value={stats.activeLocations}
            badge="Kaikki auki"
            detail={(adminState.locations || [])
              .map((loc) => loc.city)
              .join(', ')}
            to="/admin/toimipaikat"
          />
          <StatCard
            label="Tulevia vuokria"
            value={stats.upcomingRentals}
            detail="Aktiiviset ja tulevat tila- ja välinevuokrat"
            to="/admin/vuokrat"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <LocationActivityCard
            locations={adminState.locations}
            metricsBySlug={adminState.locationMetrics}
            bannersBySlug={bannersBySlug}
          />
        </div>
        <div className="lg:col-span-4">
          <QuickToolsCard />
        </div>
      </div>

      <TeamSummaryCard
        staff={adminState.staff}
        locations={adminState.locations}
      />
    </div>
  );
}

export default AdminDashboard;
