import Button from '../components/Button';

// MOCK DATA
const upcomingBooking = {
  name: 'BodyPump',
  day: 'Tiistai',
  date: '1.12.',
  time: '17.00-18.00',
  duration: 60,
  location: 'Helsinki',
};

/**
 * Displays the customers dashboard.
 *
 * @returns Customer dashboard view.
 */
function CustomerDashboard() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold mb-6">Tulevat varauksesi</h1>
        <div className="flex overflow-hidden rounded-lg bg-white shadow-sm">
          <div className="bg-primary p-6 text-center">
            <p>{upcomingBooking.day}</p>
            <p className="text-2xl font-bold">{upcomingBooking.date}</p>
          </div>
          <div className="p-6">
            <h2 className="text-x1 font-bold">{upcomingBooking.name}</h2>
            <p>
              {upcomingBooking.time} - {upcomingBooking.duration} min
            </p>
            <p>{upcomingBooking.location}</p>
            <p className="text-green-700 mt-2">Varaus vahvistettu</p>
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <Button to="/asiakas/aikataulu">Näytä kaikki varaukset</Button>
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
          <Button className="py-6!" disabled>
            Omat tiedot
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Jäsenyys</h2>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold">MoveIT-jäsenyys</h3>
          <p className="text-green-700 mt-2">Aktiivinen</p>
          <p className="mb-4">Jäsenyytesi on voimassa.</p>
          <Button to="/asiakas/jasenyys">Tarkastele jäsenyyttä</Button>
        </div>
      </section>
    </div>
  );
}

export default CustomerDashboard;
