import {useOutletContext} from 'react-router';
import Button from '../../components/Button';

/**
 * Displays first-time attendees to greet and interactive class attendance check-ins.
 *
 * @returns TrainerParticipants view.
 */
function TrainerParticipants() {
  const {trainerState, updateTrainerState, activeTrainerName, myFirstTimers} =
    useOutletContext();

  const participants = trainerState.participants || [];
  const presentCount = participants.filter((p) => p.present).length;

  const handleToggleGreeted = (id) => {
    updateTrainerState((prev) => ({
      ...prev,
      firstTimers: (prev.firstTimers || []).map((item) =>
        item.id === id ? {...item, greeted: !item.greeted} : item
      ),
    }));
  };

  const handleTogglePresent = (id) => {
    updateTrainerState((prev) => ({
      ...prev,
      participants: (prev.participants || []).map((item) =>
        item.id === id ? {...item, present: !item.present} : item
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">
          Osallistujat &amp; ensikertalaiset
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {activeTrainerName} · tervehdi uusia kävijöitä ja kuittaa tuntien
          läsnäolot
        </p>
      </div>

      {/* First-timers section */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-xl font-bold text-dark">
          Ensikertalaisia keitä tervehtiä
        </h2>
        <p className="mb-4 text-sm text-gray-500">
          Nämä asiakkaat osallistuvat tunnillesi ensimmäistä kertaa.
        </p>

        {myFirstTimers.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            Ei uusia ensikertalaisia listalla.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myFirstTimers.map((person) => (
              <article
                key={person.id}
                className={`flex flex-col justify-between rounded-lg border p-4 ${
                  person.greeted
                    ? 'border-green-200 bg-green-50/70'
                    : 'border-gray-200 bg-background/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-dark">{person.name}</h3>
                    <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-semibold text-primary">
                      klo {person.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-gray-700">
                    {person.className} · {person.location}
                  </p>
                  <p className="mt-2 text-xs text-gray-600">{person.note}</p>
                </div>

                <div className="mt-4">
                  <Button
                    variant={person.greeted ? 'light' : 'dark'}
                    onClick={() => handleToggleGreeted(person.id)}
                    className={`w-full ${
                      person.greeted
                        ? 'border border-green-300 text-green-800!'
                        : ''
                    }`}
                  >
                    {person.greeted
                      ? 'Tervehditty ✓'
                      : 'Merkitse tervehdityksi'}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Class attendance roster */}
      <section className="overflow-x-auto rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-dark">
              Seuraavan tunnin läsnäolokuittaus
            </h2>
            <p className="text-sm text-gray-500">
              Paikalla: {presentCount} / {participants.length} ilmoittautunutta
            </p>
          </div>
        </div>

        <table className="w-full min-w-[540px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="pb-3 font-semibold">Osallistuja</th>
              <th className="pb-3 font-semibold">Jäsenyys</th>
              <th className="pb-3 font-semibold">Huomio</th>
              <th className="pb-3 text-right font-semibold">Läsnäolo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {participants.map((person) => (
              <tr key={person.id} className="hover:bg-background/50">
                <td className="py-3 font-bold text-dark">{person.name}</td>
                <td className="py-3">
                  <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {person.plan}
                  </span>
                </td>
                <td className="py-3">
                  {person.firstTime ? (
                    <span className="rounded-full bg-primary/60 px-2.5 py-0.5 text-xs font-semibold text-dark">
                      Ensikertalainen
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">Vakiokävijä</span>
                  )}
                </td>
                <td className="py-3 text-right">
                  <Button
                    variant={person.present ? 'light' : 'dark'}
                    onClick={() => handleTogglePresent(person.id)}
                    className={`px-3! py-1! text-xs! ${
                      person.present
                        ? 'border border-green-300 text-green-800!'
                        : ''
                    }`}
                  >
                    {person.present ? 'Läsnä ✓' : 'Merkitse läsnä'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default TrainerParticipants;
