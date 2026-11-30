import {useState} from 'react';
import Button from '../components/Button';

/**
 * Displays the customers booking cart.
 *
 * @param {Object} props - Component props.
 * @param {Array} props.workouts - Selected workouts.
 * @param {Function} props.onRemove - Workout removal handler.
 * @param {Function} props.onConfirm - Booking confirmation handler.
 * @returns Booking cart view.
 */
function BookingCart({workouts, onRemove, onConfirm}) {
  const [confirmed, setConfirmed] = useState(false);

  /**
   * Confirms the workouts in the cart.
   */
  function confirmCart() {
    onConfirm();
    setConfirmed(true);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Varauskori</h1>

      {confirmed && (
        <p className="text-green-700 mb-4">Varaukset vahvistettu.</p>
      )}

      {workouts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <p className="mb-4">Varauskori on tyhjä.</p>
          <Button to="/asiakas/varaa">Selaa tunteja</Button>
        </div>
      ) : (
        <>
          <p className="mb-4">Valittuja tunteja: {workouts.length}</p>

          <div className="space-y-4">
            {workouts.map((workout) => (
              <article
                key={workout.id}
                className="flex flex-col md:flex-row bg-white rounded-lg shadow-sm overflow-hidden"
              >
                <div className={`${workout.color} p-6 text-center`}>
                  <p>{workout.day}</p>
                  <p className="text-2xl font-bold">{workout.date}</p>
                </div>
                <div className="flex-1 p-6">
                  <h2 className="text-xl font-bold">{workout.name}</h2>
                  <p>
                    {workout.time} - {workout.duration} min
                  </p>
                  <p>{workout.location}</p>
                  <p>Ohjaaja: {workout.instructor}</p>
                </div>

                <div className="flex items-center p-6">
                  <Button onClick={() => onRemove(workout.id)}>Poista</Button>
                </div>
              </article>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-4 mt-6">
            <Button to="/asiakas/varaa">Jatka tuntien selaamista</Button>
            <Button onClick={confirmCart}>Vahvista varaukset</Button>
          </div>
        </>
      )}
    </div>
  );
}

export default BookingCart;
