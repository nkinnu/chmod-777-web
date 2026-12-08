import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {updateBookingStatusInBackend} from '../../services/adminService';

const STATUS_BADGE = {
  Tulossa: 'bg-sky-100 text-sky-900',
  Käytössä: 'bg-amber-100 text-amber-900',
  Palautettu: 'bg-green-100 text-green-800',
};

/**
 * Frontdesk view for handling daily equipment/space rentals, pickup queue handovers,
 * returns, and local inventory counts at the active shift location.
 *
 * @returns FrontdeskRentals view.
 */
function FrontdeskRentals() {
  const {adminState, updateAdminState, activeLocation, activeLocationSlug} =
    useOutletContext();

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Väline');
  const [customerName, setCustomerName] = useState('');
  const [dueDate, setDueDate] = useState('Tänään klo 20:00');
  const [statusFilter, setStatusFilter] = useState('all');

  const locationRentals = (adminState.rentals || []).filter((item) => {
    const matchesLoc = item.locationSlug === activeLocationSlug;
    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;
    return matchesLoc && matchesStatus;
  });

  const locationInventory = (adminState.inventory || []).filter(
    (item) =>
      item.locationSlug === activeLocationSlug || item.locationSlug === 'all'
  );

  const handleAddRental = (event) => {
    event.preventDefault();
    if (!itemName.trim() || !customerName.trim()) {
      return;
    }

    const newRental = {
      id: Date.now(),
      itemName: itemName.trim(),
      category,
      customerName: customerName.trim(),
      locationSlug: activeLocationSlug,
      startDate: 'Tänään',
      dueDate: dueDate.trim(),
      quantity: 1,
      status: 'Käytössä',
    };

    updateAdminState((prev) => ({
      ...prev,
      rentals: [newRental, ...(prev.rentals || [])],
    }));

    setItemName('');
    setCustomerName('');
  };

  const handleAdvanceStatus = async (rental) => {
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
      <div>
        <h1 className="text-3xl font-bold text-dark">
          Vuokrat &amp; noudot – {activeLocation?.name}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Käsittele asiakkaiden vuokranoudot, kuittaa palautukset ja päivitä
          toimipaikan varastosaldoja.
        </p>
      </div>

      {/* Quick new rental form */}
      <form
        onSubmit={handleAddRental}
        className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold text-dark">
          Kirjaa uusi vuokra ({activeLocation?.name})
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Väline tai tila (esim. Nostovyö M)"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            required
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
          >
            <option value="Väline">Väline</option>
            <option value="Tila">Tila</option>
          </select>
          <input
            type="text"
            placeholder="Asiakkaan nimi"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Palautusaika"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
        </div>
        <div className="mt-4">
          <Button type="submit">Kirjaa luovutetuksi</Button>
        </div>
      </form>

      {/* Filter & rental queue */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-dark">Toimipaikan vuokrajono</h2>
          <div className="flex flex-wrap gap-2">
            {['all', 'Tulossa', 'Käytössä', 'Palautettu'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  statusFilter === status
                    ? 'bg-dark text-primary'
                    : 'border border-black/10 bg-background text-dark'
                }`}
              >
                {status === 'all' ? 'Kaikki' : status}
              </button>
            ))}
          </div>
        </div>

        {locationRentals.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            Ei vuokria valitulla suodattimella tässä toimipaikassa.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                  <th className="pb-3 font-semibold">Kohde</th>
                  <th className="pb-3 font-semibold">Asiakas</th>
                  <th className="pb-3 font-semibold">Palautus</th>
                  <th className="pb-3 font-semibold">Tila</th>
                  <th className="pb-3 text-right font-semibold">Toiminto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {locationRentals.map((rental) => (
                  <tr key={rental.id} className="hover:bg-background/50">
                    <td className="py-3">
                      <p className="font-bold text-dark">{rental.itemName}</p>
                      <p className="text-xs text-gray-500">{rental.category}</p>
                    </td>
                    <td className="py-3 text-gray-700">
                      {rental.customerName}
                      {rental.pickupCode && (
                        <span className="ml-2 rounded bg-dark px-1.5 py-0.5 text-xs font-bold text-primary">
                          {rental.pickupCode}
                        </span>
                      )}
                    </td>
                    <td className="py-3 tabular-nums text-gray-600">
                      {rental.dueDate}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE[rental.status] ||
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {rental.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="light"
                        onClick={() => handleAdvanceStatus(rental)}
                        className="border border-gray-300 text-xs!"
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
      </section>

      {/* Local inventory */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-dark">
          Varastotilanne ({activeLocation?.name})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {locationInventory.map((item) => (
            <article
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 p-4"
            >
              <div>
                <p className="font-bold text-dark">{item.name}</p>
                <p className="text-xs text-gray-500">{item.category}</p>
                <p className="mt-1.5 text-sm font-semibold tabular-nums text-dark">
                  Vapaana: {item.availableStock} / {item.totalStock}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="light"
                  onClick={() => handleAdjustStock(item.id, -1)}
                  className="border border-gray-300 px-2.5! py-1!"
                >
                  -
                </Button>
                <Button
                  variant="light"
                  onClick={() => handleAdjustStock(item.id, 1)}
                  className="border border-gray-300 px-2.5! py-1!"
                >
                  +
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default FrontdeskRentals;
