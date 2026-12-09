import Button from '../components/Button';
import {useState} from 'react';

/**
 * Displays the customers weekly schedule.
 *
 * @param {Object} props - Component props.
 * @param {Array} props.bookedWorkouts - Upcoming bookings.
 * @param {Function} props.onCancel - Booking cancellation handler.
 * @returns Customer schedule view.
 */
function CustomerSchedule({bookedWorkouts, onCancel}) {
  const [selectedWeek, setSelectedWeek] = useState(0);

  // Find the Monday of the selected week
  const monday = new Date();
  let day = monday.getDay();

  if (day === 0) {
    day = 7;
  }

  monday.setDate(monday.getDate() - day + 1 + selectedWeek * 7);

  // Create the days of the week
  const weekDays = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    weekDays.push({
      day: date.toLocaleDateString('fi-FI', {weekday: 'long'}),
      date: date.toLocaleDateString('fi-FI', {
        day: 'numeric',
        month: 'numeric',
      }),
      fullDate: date.toDateString(),
    });
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Minun aikatauluni</h1>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <Button
          onClick={() => setSelectedWeek(selectedWeek - 1)}
          disabled={selectedWeek === 0}
        >
          Edellinen
        </Button>

        <h2 className="text-xl font-bold">
          {weekDays[0].date} - {weekDays[6].date}
        </h2>

        <Button onClick={() => setSelectedWeek(selectedWeek + 1)}>
          Seuraava
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-7 gap-2">
        {weekDays.map((weekDay) => (
          <section
            key={weekDay.fullDate}
            className="bg-white rounded-lg shadow-sm overflow-hidden"
          >
            <div className="bg-primary p-3 text-center">
              <h3 className="font-bold capitalize">{weekDay.day}</h3>
              <p>{weekDay.date}</p>
            </div>

            <div className="min-h-40 p-2 space-y-2">
              {bookedWorkouts
                .filter(
                  (workout) =>
                    new Date(workout.eventDate + 'T00:00:00').toDateString() ===
                    weekDay.fullDate
                )
                .map((workout) => (
                  <article
                    key={workout.bookingId}
                    className={`${workout.color || 'bg-primary'} rounded-md p-3 text-sm`}
                  >
                    <p>{workout.time}</p>
                    <h4 className="font-bold">{workout.name}</h4>
                    {workout.duration && <p>{workout.duration} min</p>}
                    <p>{workout.location}</p>

                    <Button
                      onClick={() => onCancel(workout.bookingId)}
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
