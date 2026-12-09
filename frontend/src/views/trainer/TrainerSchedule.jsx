import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {
  deleteClassInBackend,
  getLocationName,
} from '../../services/adminService';

const WEEK_DAYS = [
  'Maanantai',
  'Tiistai',
  'Keskiviikko',
  'Torstai',
  'Perjantai',
  'Lauantai',
  'Sunnuntai',
];

/**
 * Displays the trainer's 7-day weekly teaching schedule with quick add/remove actions.
 *
 * @returns TrainerSchedule view.
 */
function TrainerSchedule() {
  const {adminState, updateAdminState, activeTrainerName, myClasses} =
    useOutletContext();
  const [feedback, setFeedback] = useState('');

  const handleDeleteClass = async (cls) => {
    const apiRes = await deleteClassInBackend(cls.id);
    if (apiRes.online && !apiRes.ok) {
      setFeedback(
        apiRes.error?.message ||
          'Tuntia ei voitu poistaa (tunnilla saattaa olla aktiivisia varauksia).'
      );
      return;
    }

    updateAdminState((prev) => ({
      ...prev,
      classes: (prev.classes || []).filter((item) => item.id !== cls.id),
    }));
    setFeedback(`Tunti "${cls.name}" poistettu aikataulustasi.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">Minun aikatauluni</h1>
          <p className="mt-1 text-sm text-gray-600">
            {activeTrainerName} · viikon ohjattavat tunnit päivittäin
          </p>
        </div>

        <Button to="/ohjaaja/tunnit?action=new">+ Lisää tunti</Button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
        {WEEK_DAYS.map((weekDay) => {
          const dayClasses = myClasses
            .filter((cls) => cls.day === weekDay)
            .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

          return (
            <section
              key={weekDay}
              className="overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm"
            >
              <div className="bg-dark p-3 text-center">
                <h2 className="font-bold text-primary">{weekDay}</h2>
                <p className="text-xs text-white/70">
                  {dayClasses.length}{' '}
                  {dayClasses.length === 1 ? 'tunti' : 'tuntia'}
                </p>
              </div>

              <div className="min-h-44 space-y-2.5 p-2.5">
                {dayClasses.length === 0 ? (
                  <p className="py-6 text-center text-xs text-gray-400">
                    Vapaapäivä
                  </p>
                ) : (
                  dayClasses.map((cls) => (
                    <article
                      key={cls.id}
                      className={`${cls.color || 'bg-primary/50'} rounded-lg p-3 text-xs text-dark`}
                    >
                      <p className="font-bold tabular-nums">
                        klo {cls.time} ({cls.duration} min)
                      </p>
                      <h3 className="mt-1 text-sm font-extrabold">
                        {cls.name}
                      </h3>
                      <p className="mt-1">
                        {getLocationName(cls.locationSlug, adminState.locations)}
                      </p>
                      {cls.room && <p className="opacity-80">{cls.room}</p>}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="font-bold tabular-nums">
                          {cls.booked} / {cls.capacity} hlö
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteClass(cls)}
                          className="cursor-pointer rounded bg-dark/15 px-2 py-0.5 text-[11px] font-bold text-dark transition-colors hover:bg-dark hover:text-white"
                        >
                          Poista
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default TrainerSchedule;
