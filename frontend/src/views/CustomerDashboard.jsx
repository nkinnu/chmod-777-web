import Button from '../components/Button';

/**
 * Displays the customers dashboard.
 *
 * @param {Object} props - Component props.
 * @param {Array} props.bookedWorkouts - Upcoming bookings.
 * @param {Object} props.currentMembership - Current membership.
 * @returns Customer dashboard view.
 */
function CustomerDashboard({bookedWorkouts, currentMembership}) {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold mb-6">Tulevat varauksesi</h1>

        {bookedWorkouts.length === 0 && (
          <p>Sinulla ei ole varattuja tunteja.</p>
        )}

        <div className="space-y-4">
          {bookedWorkouts.map((workout) => (
            <div
              key={workout.bookingId}
              className="flex overflow-hidden rounded-lg bg-white shadow-sm"
            >
              <div className="bg-primary w-32 shrink-0 p-4 text-center flex flex-col justify-center">
                <p>{workout.day}</p>
                <p className="text-2xl font-bold">{workout.date}</p>
              </div>
              <div className="p-6">
                <h2 className="text-xl font-bold">{workout.name}</h2>
                <p>
                  {workout.time}
                  {workout.duration && ` - ${workout.duration} min`}
                </p>
                <p>{workout.location}</p>
                <p className="text-green-700 mt-2">Varaus vahvistettu</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <Button to="/asiakas/aikataulu">Näytä aikataulu</Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Pikatoiminnot</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Button to="/asiakas/varaa" className="py-6!">
            Varaa tunti
          </Button>
          <Button to="/asiakas/aikataulu" className="py-6!">
            Aikataulu
          </Button>
          <Button className="py-6!" disabled>
            Vuokrat
          </Button>
          <Button to="/asiakas/profiili" className="py-6!">
            Omat tiedot
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Jäsenyys</h2>
        <div className="bg-white rounded-lg shadow-sm p-6">
          {currentMembership ? (
            <>
              <h3 className="text-xl font-bold">
                {currentMembership.name}-jäsenyys
              </h3>
              <p className="text-green-700 mt-2">Aktiivinen</p>
              <p className="mb-4">Jäsenyytesi on voimassa.</p>
            </>
          ) : (
            <>
              <h3 className="text-xl font-bold">Kokeilujakso</h3>
              <p className="mb-4">
                Sinulla ei ole vielä aktiivista jäsenyyttä.
              </p>
            </>
          )}

          <Button to="/asiakas/jasenyys">Hallinnoi jäsenyyttä</Button>
        </div>
      </section>
    </div>
  );
}

export default CustomerDashboard;
