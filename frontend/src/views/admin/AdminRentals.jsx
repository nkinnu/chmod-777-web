import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {
  getLocationName,
  updateBookingStatusInBackend,
} from '../../services/adminService';

const STATUS_BADGE = {
  Tulossa: 'bg-sky-100 text-sky-900',
  Käytössä: 'bg-amber-100 text-amber-900',
  Palautettu: 'bg-green-100 text-green-800',
};

/**
 * Admin view for managing upcoming rentals and per-location equipment inventory.
 *
 * @returns AdminRentals view.
 */
function AdminRentals() {
  const {adminState, updateAdminState} = useOutletContext();
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Väline');
  const [customerName, setCustomerName] = useState('');
  const [locationSlug, setLocationSlug] = useState('helsinki');
  const [dueDate, setDueDate] = useState('9.12.2026 18:00');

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
      locationSlug,
      startDate: 'Tänään',
      dueDate: dueDate.trim(),
      quantity: 1,
      status: 'Tulossa',
    };

    updateAdminState((prev) => ({
      ...prev,
      rentals: [newRental, ...(prev.rentals || [])],
    }));

    setItemName('');
    setCustomerName('');
  };

  const handleAdvanceStatus = async (id) => {
    const nextMap = {
      Tulossa: {fi: 'Käytössä', api: 'prepared'},
      Käytössä: {fi: 'Palautettu', api: 'completed'},
      Palautettu: {fi: 'Tulossa', api: null},
    };

    const current = (adminState.rentals || []).find((item) => item.id === id);
    const transition = nextMap[current?.status] || {
      fi: 'Palautettu',
      api: 'completed',
    };

    if (current?.bookingId && transition.api) {
      await updateBookingStatusInBackend(current.bookingId, transition.api);
    }

    updateAdminState((prev) => ({
      ...prev,
      rentals: (prev.rentals || []).map((item) =>
        item.id === id ? {...item, status: transition.fi} : item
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
          Vuokrat &amp; varastonhallinta
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Seuraa tulevia tila- ja välinevuokria sekä ylläpidä toimipaikkojen
          varastosaldoja.
        </p>
      </div>

      {/* Add rental form */}
      <form
        onSubmit={handleAddRental}
        className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold text-dark">Kirjaa uusi vuokra</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Väline tai tila"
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
            placeholder="Asiakas / yhdistys"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
          <select
            value={locationSlug}
            onChange={(e) => setLocationSlug(e.target.value)}
            className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
          >
            {adminState.locations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Palautus / loppu"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
        </div>
        <div className="mt-4">
          <Button type="submit">Tallenna vuokra</Button>
        </div>
      </form>

      {/* Rentals table */}
      <section className="overflow-x-auto rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-dark">
          Tulevat ja aktiiviset vuokrat
        </h2>
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="pb-3 font-semibold">Kohde</th>
              <th className="pb-3 font-semibold">Asiakas</th>
              <th className="pb-3 font-semibold">Toimipaikka</th>
              <th className="pb-3 font-semibold">Palautus</th>
              <th className="pb-3 font-semibold">Tila</th>
              <th className="pb-3 text-right font-semibold">Toiminto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(adminState.rentals || []).map((rental) => (
              <tr key={rental.id} className="hover:bg-background/50">
                <td className="py-3">
                  <p className="font-bold text-dark">{rental.itemName}</p>
                  <p className="text-xs text-gray-500">{rental.category}</p>
                </td>
                <td className="py-3 text-gray-700">{rental.customerName}</td>
                <td className="py-3 text-gray-700">
                  {getLocationName(rental.locationSlug, adminState.locations)}
                </td>
                <td className="py-3 tabular-nums text-gray-600">
                  {rental.dueDate}
                </td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[rental.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {rental.status}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <Button
                    variant="light"
                    onClick={() => handleAdvanceStatus(rental.id)}
                    className="border border-gray-300 text-xs!"
                  >
                    Vaihda tila
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Inventory stock */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-dark">
          Varastonhallinta toimipaikoittain
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(adminState.inventory || []).map((item) => (
            <article
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 p-4"
            >
              <div>
                <p className="font-bold text-dark">{item.name}</p>
                <p className="text-xs text-gray-500">
                  {getLocationName(item.locationSlug, adminState.locations)} ·{' '}
                  {item.category}
                </p>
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

export default AdminRentals;
