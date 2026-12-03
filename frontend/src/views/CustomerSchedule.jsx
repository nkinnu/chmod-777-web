import Button from '../components/Button';

// MOCK DATA
const weekDays = [
  {day: 'Maanantai', date: '30.11.'},
  {day: 'Tiistai', date: '1.12.'},
  {day: 'Keskiviikko', date: '2.12.'},
  {day: 'Torstai', date: '3.12.'},
  {day: 'Perjantai', date: '4.12.'},
  {day: 'Lauantai', date: '5.12.'},
  {day: 'Sunnuntai', date: '6.12.'},
];

/**
 * Displays the customers weekly schedule.
 *
 * @param {Object} props - Component props.
 * @param {Array} props.workouts - Workout information.
 * @param {Function} props.onCancel - Booking cancellation handler.
 * @returns Customer schedule view.
 */
function CustomerSchedule({workouts, onCancel}) {
  const bookedWorkouts = workouts.filter((workout) => workout.booked);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Minun aikatauluni</h1>
      <h2 className="text-xl font-bold mb-4">30.11.-6.12.2026</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-7 gap-2">
        {weekDays.map((weekDay) => (
          <section
            key={weekDay.day}
            className="bg-white rounded-lg shadow-sm overflow-hidden"
          >
            <div className="bg-primary p-3 text-center">
              <h3 className="font-bold">{weekDay.day}</h3>
              <p>{weekDay.date}</p>
            </div>
            <div className="min-h-40 p-2 space-y-2">
              {bookedWorkouts
                .filter((workout) => workout.date === weekDay.date)
                .map((workout) => (
                  <article
                    key={workout.id}
                    className={`${workout.color} rounded-md p-3 text-sm`}
                  >
                    <p>{workout.time}</p>
                    <h4 className="font-bold">{workout.name}</h4>
                    <p>{workout.duration} min</p>
                    <p>{workout.location}</p>

                    <Button
                      onClick={() => onCancel(workout.id)}
                      className="mt-2 w-full"
                    >
                      Peruuta
                    </Button>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>

      {bookedWorkouts.length === 0 && (
        <p className="mt-4">Sinulla ei ole varattuja tunteja.</p>
      )}

      <div className="mt-6">
        <Button to="/asiakas/varaa">Varaa tunti</Button>
      </div>
    </div>
  );
}

export default CustomerSchedule;
