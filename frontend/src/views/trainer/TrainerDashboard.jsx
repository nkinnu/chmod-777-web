import {Link, useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {getLocationName} from '../../services/adminService';

const WEEKDAY_ORDER = [
  'Maanantai',
  'Tiistai',
  'Keskiviikko',
  'Torstai',
  'Perjantai',
  'Lauantai',
  'Sunnuntai',
];

/**
 * Main Ohjaaja (Trainer) dashboard matching Figma wireframe (node 87:1478).
 *
 * @returns TrainerDashboard view.
 */
function TrainerDashboard() {
  const {
    adminState,
    updateTrainerState,
    activeTrainerName,
    myClasses,
    myFirstTimers,
    leaderboard,
  } = useOutletContext();

  const sortedClasses = [...myClasses].sort((a, b) => {
    const dayDiff =
      WEEKDAY_ORDER.indexOf(a.day) - WEEKDAY_ORDER.indexOf(b.day);
    if (dayDiff !== 0) {
      return dayDiff;
    }
    return (a.time || '').localeCompare(b.time || '');
  });

  const nextClass = sortedClasses[0] || null;
  const totalParticipants = myClasses.reduce(
    (sum, item) => sum + (item.booked || 0),
    0
  );
  const totalCapacity = myClasses.reduce(
    (sum, item) => sum + (item.capacity || 0),
    0
  );
  const occupancyPct =
    totalCapacity > 0
      ? Math.round((totalParticipants / totalCapacity) * 100)
      : 0;

  const myRankIndex = leaderboard.findIndex(
    (item) => item.name === activeTrainerName
  );
  const myStats =
    myRankIndex >= 0
      ? leaderboard[myRankIndex]
      : {
          name: activeTrainerName,
          avgRating: 4.8,
          reviewCount: 24,
          classesThisMonth: myClasses.length * 4,
        };

  const pendingFirstTimers = myFirstTimers.filter((item) => !item.greeted).length;

  const handleToggleGreeted = (id) => {
    updateTrainerState((prev) => ({
      ...prev,
      firstTimers: (prev.firstTimers || []).map((item) =>
        item.id === id ? {...item, greeted: !item.greeted} : item
      ),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Hyvää päivää, ohjaaja
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {activeTrainerName} · omat ohjatut tunnit, palautteet ja
            ensikertalaiset
          </p>
        </div>

        <Button to="/ohjaaja/aikataulu" className="px-5! py-3!">
          Avaa kalenteri &rarr;
        </Button>
      </div>

      {/* Top row: Tilanne tänään (8/12) + AVG Rating & Leaderboard (4/12) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="trainer-today-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div>
            <h2
              id="trainer-today-heading"
              className="mb-5 text-xl font-bold text-dark"
            >
              Tilanne tänään
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-black/8 bg-background/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Tunteja kalenterissa
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {myClasses.length}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Omat ohjattavat viikkotunnit
                </p>
              </div>

              <div className="rounded-lg border border-black/8 bg-background/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Ryhmäliikunnan osallistujat
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {totalParticipants}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Yhteensä {totalCapacity} paikasta ({occupancyPct}%)
                </p>
              </div>

              <div className="rounded-lg border border-black/8 bg-background/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Ensikertalaisia
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-dark">
                  {pendingFirstTimers}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Odottaa tervehdystä tunneilla
                </p>
              </div>
            </div>
          </div>

          {/* Seuraava tunti / event */}
          <div className="mt-6 rounded-xl bg-dark p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Seuraava tunti · Koska &amp; missä
                </p>
                {nextClass ? (
                  <>
                    <h3 className="mt-1 text-2xl font-bold text-white">
                      {nextClass.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/80">
                      {nextClass.day} klo {nextClass.time} ({nextClass.duration}{' '}
                      min) ·{' '}
                      {getLocationName(
                        nextClass.locationSlug,
                        adminState.locations
                      )}
                      {nextClass.room ? ` · ${nextClass.room}` : ''}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-white/75">
                    Ei tulevia tunteja kalenterissa tällä hetkellä.
                  </p>
                )}
              </div>

              {nextClass && (
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white/10 px-3.5 py-2 text-center">
                    <p className="text-xs text-white/70">Osallistujat</p>
                    <p className="text-lg font-bold tabular-nums text-primary">
                      {nextClass.booked} / {nextClass.capacity}
                    </p>
                  </div>
                  <Button to="/ohjaaja/tunnit" variant="light">
                    Avaa tunti
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* AVG Rating & Leaderboard (4/12) */}
        <section
          aria-labelledby="trainer-rating-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2
                id="trainer-rating-heading"
                className="text-xl font-bold text-dark"
              >
                AVG Rating
              </h2>
              {myRankIndex >= 0 && (
                <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-bold text-primary">
                  Sija #{myRankIndex + 1}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tabular-nums text-dark">
                {myStats.avgRating.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-gray-500">/ 5.0 ★</span>
              <span className="ml-auto text-xs text-gray-500">
                {myStats.reviewCount} arviota
              </span>
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gray-500">
                Kuukauden Leaderboard
              </p>
              <ol className="space-y-2">
                {leaderboard.slice(0, 5).map((entry, idx) => {
                  const isMe = entry.name === activeTrainerName;
                  return (
                    <li
                      key={entry.name}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
                        isMe
                          ? 'bg-primary/50 font-bold text-dark'
                          : 'bg-background/60 text-gray-700'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 text-xs font-bold tabular-nums text-gray-500">
                          #{idx + 1}
                        </span>
                        <span className="truncate">{entry.name}</span>
                      </div>
                      <span className="shrink-0 font-bold tabular-nums text-dark">
                        {entry.avgRating.toFixed(1)} ★
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <Link
            to="/ohjaaja/palautteet"
            className="mt-4 block text-right text-xs font-semibold text-gray-600 underline hover:text-dark"
          >
            Katso asiakaspalautteet &rarr;
          </Link>
        </section>
      </div>

      {/* Bottom row: Lukujärjestys (8/12) + Ensikertalaisia keitä tervehtiä (4/12) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="trainer-schedule-heading"
          className="flex flex-col rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="trainer-schedule-heading"
                className="text-xl font-bold text-dark"
              >
                Lukujärjestys
              </h2>
              <p className="text-xs text-gray-500">
                Tulevat ohjattavat tuntisi toimipaikoittain
              </p>
            </div>
            <Link
              to="/ohjaaja/aikataulu"
              className="text-xs font-semibold text-dark underline hover:opacity-80"
            >
              Viikkonäkymä &rarr;
            </Link>
          </div>

          {sortedClasses.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Sinulle ei ole vielä merkitty tunteja lukujärjestykseen.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                    <th className="pb-2.5 font-semibold">Ajankohta</th>
                    <th className="pb-2.5 font-semibold">Tunti</th>
                    <th className="pb-2.5 font-semibold">Toimipaikka &amp; tila</th>
                    <th className="pb-2.5 text-right font-semibold">
                      Osallistujat
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sortedClasses.slice(0, 6).map((cls) => (
                    <tr key={cls.id} className="hover:bg-background/50">
                      <td className="py-3 tabular-nums">
                        <p className="font-semibold text-dark">{cls.day}</p>
                        <p className="text-xs text-gray-500">
                          klo {cls.time} · {cls.duration} min
                        </p>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={`h-2.5 w-2.5 rounded-full ${cls.color}`}
                          />
                          <div>
                            <p className="font-bold text-dark">{cls.name}</p>
                            <p className="text-xs text-gray-500">
                              {cls.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <p className="font-medium text-dark">
                          {getLocationName(
                            cls.locationSlug,
                            adminState.locations
                          )}
                        </p>
                        <p className="text-xs text-gray-500">{cls.room}</p>
                      </td>
                      <td className="py-3 text-right tabular-nums">
                        <span className="rounded-full bg-background px-2.5 py-1 text-xs font-bold text-dark">
                          {cls.booked} / {cls.capacity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Ensikertalaisia keitä tervehtiä (4/12) */}
        <section
          aria-labelledby="trainer-firsttimers-heading"
          className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <div>
            <h2
              id="trainer-firsttimers-heading"
              className="text-xl font-bold text-dark"
            >
              Ensikertalaisia keitä tervehtiä
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Muista moikata ja varmistaa turvallinen aloitus tunnilla
            </p>

            {myFirstTimers.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                Ei uusia ensikertalaisia tulevilla tunneilla.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {myFirstTimers.map((person) => (
                  <li
                    key={person.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      person.greeted
                        ? 'border-green-200 bg-green-50/70'
                        : 'border-gray-200 bg-background/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-dark">{person.name}</p>
                        <p className="text-xs font-medium text-gray-600">
                          {person.className} · klo {person.time}
                        </p>
                      </div>
                      <Button
                        variant={person.greeted ? 'light' : 'dark'}
                        onClick={() => handleToggleGreeted(person.id)}
                        className={`px-2.5! py-1! text-xs! ${
                          person.greeted
                            ? 'border border-green-300 text-green-800!'
                            : ''
                        }`}
                      >
                        {person.greeted ? 'Tervehditty ✓' : 'Kuittaa'}
                      </Button>
                    </div>
                    <p className="mt-1.5 text-xs text-gray-500">
                      {person.note}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            to="/ohjaaja/osallistujat"
            className="mt-4 block text-right text-xs font-semibold text-gray-600 underline hover:text-dark"
          >
            Kaikki osallistujat &rarr;
          </Link>
        </section>
      </div>
    </div>
  );
}

export default TrainerDashboard;
