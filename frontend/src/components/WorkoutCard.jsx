import Button from './Button';

/**
 * Displays the information of a workout
 *
 * @param {Object} props - Component props.
 * @param {Object} props.workout - Workout information.
 * @param {boolean} props.selected - Whether the workout is selected.
 * @param {Function} props.onBook - Workout selection handler.
 * @param {boolean} props.isPublic - Whether the card is displayed on a public page.
 * @returns Workout card component.
 */
function WorkoutCard({workout, selected, onBook, isPublic = false}) {
  const displaySpots =
    selected && !workout.booked
      ? Math.max(0, workout.spotsLeft - 1)
      : workout.spotsLeft;

  return (
    <article className="flex flex-col md:flex-row bg-white rounded-lg shadow-sm overflow-hidden">
      <div
        className={`${workout.color} md:w-40 p-6 flex items-center justify-center`}
      >
        <p className="font-bold">{workout.category}</p>
      </div>
      <div className="p-6 text-center">
        <p>{workout.day}</p>
        <p className="text-2xl font-bold">{workout.date}</p>
      </div>
      <div className="flex-1 p-6">
        <h2 className="text-xl font-bold mb-2">{workout.name}</h2>
        <p className="mb-2">{workout.description}</p>
        <p>
          {workout.time} - {workout.duration} min - {workout.location}
        </p>
        <p>Ohjaaja: {workout.instructor}</p>
        <p>Hinta: {workout.price} €</p>
      </div>
      <div className="flex flex-col justify-center items-center gap-3 p-6">
        <p
          className={
            displaySpots <= 3 ? 'text-red-600 font-medium' : 'text-green-700'
          }
        >
          {displaySpots} paikkaa jäljellä
        </p>

        {workout.booked && !isPublic ? (
          <>
            <p className="text-sm text-green-700 font-semibold">
              Varaus vahvistettu.
            </p>
            <Button to="/asiakas/aikataulu">Tarkastele</Button>
          </>
        ) : (
          <Button
            onClick={() => onBook(workout.id)}
            disabled={selected || workout.spotsLeft === 0}
          >
            {isPublic ? 'Ilmoittaudu' : selected ? 'Valittu' : 'Varaa'}
          </Button>
        )}
      </div>
    </article>
  );
}

export default WorkoutCard;
