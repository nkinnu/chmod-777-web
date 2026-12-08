import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';

/**
 * Frontdesk schedule view scoped to the active shift location.
 * Allows checking in walk-in participants when free spots remain.
 *
 * @returns FrontdeskClasses view.
 */
function FrontdeskClasses() {
  const {adminState, updateAdminState, activeLocation, activeLocationSlug} =
    useOutletContext();
  const [feedback, setFeedback] = useState('');

  const locationClasses = (adminState.classes || []).filter(
    (item) => item.locationSlug === activeLocationSlug
  );

  const handleAdjustBooking = (cls, delta) => {
    const nextBooked = Math.max(
      0,
      Math.min(cls.capacity, (cls.booked || 0) + delta)
    );
    if (nextBooked === cls.booked) {
      return;
    }

    updateAdminState((prev) => ({
      ...prev,
      classes: (prev.classes || []).map((item) =>
        item.id === cls.id ? {...item, booked: nextBooked} : item
      ),
    }));

    setFeedback(
      delta > 0
        ? `Walk-in-osallistuja kirjattu tunnille ${cls.name}.`
        : `Osallistuja poistettu tunnilta ${cls.name}.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">
          Tunnit – {activeLocation?.name}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Seuraa toimipaikan ohjattuja tunteja ja kirjaa vastaanotosta saapuvia
          walk-in-asiakkaita.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {feedback}
        </div>
      )}

      {locationClasses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
          Ei ajastettuja tunteja toimipaikalle {activeLocation?.name}.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/5 bg-white shadow-sm">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <th className="p-4 font-semibold">Tunti</th>
                <th className="p-4 font-semibold">Tila</th>
                <th className="p-4 font-semibold">Ajankohta</th>
                <th className="p-4 font-semibold">Ohjaaja</th>
                <th className="p-4 font-semibold">Paikat</th>
                <th className="p-4 text-right font-semibold">
                  Vastaanottokirjaus
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {locationClasses.map((item) => {
                const spotsLeft = Math.max(0, item.capacity - item.booked);
                return (
                  <tr key={item.id} className="hover:bg-background/50">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-3 w-3 rounded-full ${item.color}`}
                        />
                        <div>
                          <p className="font-bold text-dark">{item.name}</p>
                          <p className="text-xs text-gray-500">
                            {item.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-700">{item.room}</td>
                    <td className="p-4 tabular-nums">
                      <p className="font-medium text-dark">
                        {item.day} {item.date}
                      </p>
                      <p className="text-xs text-gray-500">
                        klo {item.time} ({item.duration} min)
                      </p>
                    </td>
                    <td className="p-4 text-gray-700">{item.instructor}</td>
                    <td className="p-4 tabular-nums">
                      <span className="font-semibold text-dark">
                        {item.booked} / {item.capacity}
                      </span>{' '}
                      <span
                        className={`text-xs ${
                          spotsLeft === 0 ? 'font-semibold text-red-700' : 'text-gray-500'
                        }`}
                      >
                        ({spotsLeft === 0 ? 'Täynnä' : `${spotsLeft} vap.`})
                      </span>
                    </td>
                    <td className="space-x-2 p-4 text-right">
                      <Button
                        variant="light"
                        disabled={item.booked <= 0}
                        onClick={() => handleAdjustBooking(item, -1)}
                        className="border border-gray-300 px-2.5! py-1! text-xs!"
                      >
                        -1
                      </Button>
                      <Button
                        disabled={spotsLeft === 0}
                        onClick={() => handleAdjustBooking(item, 1)}
                        className="px-3! py-1! text-xs!"
                      >
                        +1 Walk-in
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default FrontdeskClasses;
