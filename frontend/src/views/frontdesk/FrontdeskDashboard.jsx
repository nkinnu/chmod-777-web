import {useEffect, useState} from 'react';
import {Link, useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {updateBookingStatusInBackend} from '../../services/adminService';
import {
  fetchInfoScreenByToken,
  getTokenForLocationId,
  subscribeInfoScreenUpdates,
} from '../../services/infoscreenService';

const RENTAL_STATUS_BADGE = {
  Tulossa: 'bg-sky-100 text-sky-900',
  Käytössä: 'bg-amber-100 text-amber-900',
  Palautettu: 'bg-green-100 text-green-800',
};

/**
 * Main Frontdesk overview matching Figma wireframe "Dashboard - Staff" (node 87:1436).
 * All metrics, pickups, inventory, and quick member registration are scoped to the
 * employee's currently selected shift location.
 *
 * @returns FrontdeskDashboard view.
 */
function FrontdeskDashboard() {
  const {adminState, updateAdminState, activeLocation, activeLocationSlug} =
    useOutletContext();

  const [activeBanner, setActiveBanner] = useState(null);

  // Quick "Rekisteröi Uusi Jäsen" inline form state
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPlan, setMemberPlan] = useState('Plus');
  const [memberSavedMsg, setMemberSavedMsg] = useState('');

  useEffect(() => {
    if (!activeLocation?.id) {
      return undefined;
    }

    let cancelled = false;
    const token = getTokenForLocationId(activeLocation.id);

    const loadBanner = async () => {
      const res = await fetchInfoScreenByToken(token);
      if (!cancelled) {
        setActiveBanner(res.data?.banner || null);
      }
    };

    loadBanner();
    const unsubscribe = subscribeInfoScreenUpdates(loadBanner);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [activeLocation?.id]);

  const locationClasses = (adminState.classes || []).filter(
    (item) => item.locationSlug === activeLocationSlug
  );
  const locationRentals = (adminState.rentals || []).filter(
    (item) => item.locationSlug === activeLocationSlug
  );
  const locationInventory = (adminState.inventory || []).filter(
    (item) =>
      item.locationSlug === activeLocationSlug || item.locationSlug === 'all'
  );
  const locationMembers = (adminState.members || []).filter(
    (item) => item.locationSlug === activeLocationSlug
  );

  const pickupsToday = locationRentals.filter(
    (item) => item.status !== 'Palautettu' && item.status !== 'Peruttu'
  );
  const activeBookingsCount = locationClasses.reduce(
    (sum, item) => sum + (item.booked || 0),
    0
  );

  const handleQuickRegister = (event) => {
    event.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) {
      return;
    }

    const newMember = {
      id: Date.now(),
      name: memberName.trim(),
      email: memberEmail.trim(),
      phone: '—',
      membershipPlan: memberPlan,
      locationSlug: activeLocationSlug,
      status: 'Aktiivinen',
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    updateAdminState((prev) => ({
      ...prev,
      members: [newMember, ...(prev.members || [])],
    }));

    setMemberName('');
    setMemberEmail('');
    setMemberSavedMsg(`"${newMember.name}" rekisteröity toimipaikalle!`);
  };

  const handleAdvancePickup = async (rental) => {
    const nextMap = {
      Tulossa: {fi: 'Käytössä', api: 'prepared'},
      Käytössä: {fi: 'Palautettu', api: 'completed'},
      Palautettu: {fi: 'Tulossa', api: null},
    };
    const transition = nextMap[rental.status] || {
      fi: 'Palautettu',
      api: 'completed',
    };

    if (rental.bookingId && transition.api) {
      await updateBookingStatusInBackend(rental.bookingId, transition.api);
    }

    updateAdminState((prev) => ({
      ...prev,
      rentals: (prev.rentals || []).map((item) =>
        item.id === rental.id ? {...item, status: transition.fi} : item
      ),
    }));
  };

  const handleAdjustStock = (id, delta) => {
    updateAdminState((prev) => ({
      ...prev,
      inventory: (prev.inventory || []).map((item) => {
        if (item.id !== id) {
          return item;
        }
        const nextAvailable = Math.max(
          0,
          Math.min(item.totalStock, item.availableStock + delta)
        );
        return {...item, availableStock: nextAvailable};
      }),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Hyvää päivää, frontdesk
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {activeLocation?.name || 'Toimipaikka'} · päivittäinen vastaanotto,
            vuokranoudot ja asiakaspalvelu
          </p>
        </div>

        <Button to="/frontdesk/tunnit" className="px-5! py-3!">
          Avaa kalenteri &rarr;
        </Button>
      </div>

      {/* Top row: Live statistiikkaa (8/12) + Rekisteröi Uusi Jäsen (4/12) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="frontdesk-live-stats-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="frontdesk-live-stats-heading"
                className="text-xl font-bold text-dark"
              >
                Live statistiikkaa
              </h2>
              <span className="text-xs font-medium text-gray-500">
                {activeLocation?.name}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Link
                to="/frontdesk/vuokrat"
                className="rounded-lg border border-black/8 bg-background/60 p-4 transition-colors hover:border-dark/30"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Noutoja tänään
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {pickupsToday.length}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Odottavat &amp; käytössä olevat vuokrat
                </p>
              </Link>

              <Link
                to="/frontdesk/jasenet"
                className="rounded-lg border border-black/8 bg-background/60 p-4 transition-colors hover:border-dark/30"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Uusia jäseniä
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {locationMembers.length}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Toimipaikan rekisteröidyt jäsenet
                </p>
              </Link>

              <Link
                to="/frontdesk/tunnit"
                className="rounded-lg border border-black/8 bg-background/60 p-4 transition-colors hover:border-dark/30"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Varauksia käynnissä
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {activeBookingsCount}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  {locationClasses.length} ohjattua tuntia aikataulussa
                </p>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/8 bg-background/60 px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-dark">Aulan infonäyttö:</span>
              {activeBanner ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    activeBanner.severity === 'urgent'
                      ? 'bg-accent/30 text-dark'
                      : 'bg-primary/60 text-dark'
                  }`}
                >
                  {activeBanner.title}
                </span>
              ) : (
                <span className="text-xs text-gray-500">
                  Ei aktiivista banneria
                </span>
              )}
            </div>
            <Link
              to="/frontdesk/infonaytto"
              className="text-xs font-semibold text-dark underline hover:opacity-80"
            >
              Hallitse banneria &amp; HSL-pysäkkejä
            </Link>
          </div>
        </section>

        {/* Rekisteröi Uusi Jäsen (4/12) */}
        <section
          aria-labelledby="quick-register-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <div>
            <h2
              id="quick-register-heading"
              className="text-xl font-bold text-dark"
            >
              Rekisteröi uusi jäsen
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Pikarekisteröinti toimipaikalle {activeLocation?.name}
            </p>

            <form onSubmit={handleQuickRegister} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Asiakkaan nimi"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
              <input
                type="email"
                placeholder="Sähköposti"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
              <select
                value={memberPlan}
                onChange={(e) => setMemberPlan(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option value="Perus">Perus-jäsenyys</option>
                <option value="Plus">Plus-jäsenyys</option>
                <option value="VIP">VIP-jäsenyys</option>
              </select>

              <Button type="submit" className="w-full">
                Rekisteröi jäsen
              </Button>
            </form>

            {memberSavedMsg && (
              <p
                role="status"
                className="mt-2.5 text-xs font-semibold text-green-700"
              >
                {memberSavedMsg}
              </p>
            )}
          </div>

          <Link
            to="/frontdesk/jasenet"
            className="mt-4 block text-right text-xs font-semibold text-gray-600 underline hover:text-dark"
          >
            Näytä kaikki jäsenet &rarr;
          </Link>
        </section>
      </div>

      {/* Bottom row: Varastotilanne (4/12) + Saapumiset & Vuokranoudot Next 90min (8/12) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="frontdesk-inventory-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2
                id="frontdesk-inventory-heading"
                className="text-xl font-bold text-dark"
              >
                Varastotilanne
              </h2>
              <Link
                to="/frontdesk/vuokrat"
                className="text-xs font-semibold text-gray-600 underline hover:text-dark"
              >
                Hallitse
              </Link>
            </div>

            {locationInventory.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                Ei varastonimikkeitä tällä toimipaikalla.
              </p>
            ) : (
              <ul className="space-y-3">
                {locationInventory.slice(0, 5).map((item) => {
                  const pct =
                    item.totalStock > 0
                      ? Math.round((item.availableStock / item.totalStock) * 100)
                      : 0;
                  const lowStock = pct <= 25;

                  return (
                    <li
                      key={item.id}
                      className="rounded-lg border border-gray-200 bg-background/60 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-dark">
                            {item.name}
                          </p>
                          <p
                            className={`text-xs font-semibold tabular-nums ${
                              lowStock ? 'text-red-700' : 'text-gray-600'
                            }`}
                          >
                            Vapaana {item.availableStock} / {item.totalStock}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="light"
                            onClick={() => handleAdjustStock(item.id, -1)}
                            className="border border-gray-300 px-2! py-0.5! text-xs!"
                          >
                            -
                          </Button>
                          <Button
                            variant="light"
                            onClick={() => handleAdjustStock(item.id, 1)}
                            className="border border-gray-300 px-2! py-0.5! text-xs!"
                          >
                            +
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full rounded-full ${
                            lowStock ? 'bg-accent' : 'bg-dark'
                          }`}
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Saapumiset & Vuokranoudot (Next 90 min) */}
        <section
          aria-labelledby="frontdesk-pickups-heading"
          className="flex flex-col rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="frontdesk-pickups-heading"
                className="text-xl font-bold text-dark"
              >
                Saapumiset &amp; vuokranoudot · seuraavat 90 min
              </h2>
              <p className="text-xs text-gray-500">
                Kuittaa asiakkaiden välinenoudot, palautukset ja tarkista
                alkavat tunnit
              </p>
            </div>
            <Button
              to="/frontdesk/vuokrat"
              variant="light"
              className="border border-gray-300"
            >
              Kaikki vuokrat
            </Button>
          </div>

          <div className="space-y-4">
            {/* Rental pickup queue */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                Vuokranoudot &amp; palautukset
              </h3>
              {locationRentals.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                  Ei vuokranoutoja tälle toimipaikalle juuri nyt.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                        <th className="pb-2.5 font-semibold">Asiakas</th>
                        <th className="pb-2.5 font-semibold">Kohde</th>
                        <th className="pb-2.5 font-semibold">Aika</th>
                        <th className="pb-2.5 font-semibold">Tila</th>
                        <th className="pb-2.5 text-right font-semibold">
                          Toiminto
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {locationRentals.map((rental) => (
                        <tr key={rental.id} className="hover:bg-background/50">
                          <td className="py-2.5 font-semibold text-dark">
                            {rental.customerName}
                            {rental.pickupCode && (
                              <span className="ml-2 rounded bg-dark px-1.5 py-0.5 text-xs font-bold text-primary">
                                {rental.pickupCode}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-gray-700">
                            {rental.itemName}
                          </td>
                          <td className="py-2.5 tabular-nums text-gray-600">
                            {rental.dueDate}
                          </td>
                          <td className="py-2.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                RENTAL_STATUS_BADGE[rental.status] ||
                                'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {rental.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            <Button
                              variant="light"
                              onClick={() => handleAdvancePickup(rental)}
                              className="border border-gray-300 px-3! py-1! text-xs!"
                            >
                              {rental.status === 'Tulossa'
                                ? 'Luovuta'
                                : rental.status === 'Käytössä'
                                  ? 'Kuittaa palautus'
                                  : 'Palauta jonoon'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Upcoming classes arriving soon */}
            <div className="border-t border-gray-100 pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                Alkavat tunnit ({activeLocation?.name})
              </h3>
              {locationClasses.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Ei alkavia tunteja tällä toimipaikalla.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {locationClasses.slice(0, 4).map((cls) => (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-dark">
                          {cls.time} · {cls.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {cls.room} · {cls.instructor}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-dark px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary">
                        {cls.booked}/{cls.capacity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default FrontdeskDashboard;
