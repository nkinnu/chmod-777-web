import {useState} from 'react';
import {useNavigate} from 'react-router';
import WorkoutCard from '../components/WorkoutCard';
import Button from '../components/Button';

/**
 * Displays and filters workouts for public users.
 *
 * @param {Object} props - Component props.
 * @param {Array} props.workouts - Workout information.
 * @returns Public workouts view.
 */
function Workouts({workouts}) {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [time, setTime] = useState('');

  // Get available locations and workout times
  const locations = [];
  const times = [];

  for (const workout of workouts) {
    if (!locations.includes(workout.location)) {
      locations.push(workout.location);
    }

    if (!times.includes(workout.time)) {
      times.push(workout.time);
    }
  }

  // Filter workouts
  const filteredWorkouts = workouts.filter((workout) => {
    return (
      workout.name.toLowerCase().includes(search.toLowerCase()) &&
      (location === '' || workout.location === location) &&
      (time === '' || workout.time === time)
    );
  });

  // Reset all filters
  function resetFilters() {
    setSearch('');
    setLocation('');
    setTime('');
  }

  return (
    <div className="space-y-6">
      <section className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold">Ohjatut treenit</h1>
        <p className="text-lg text-gray-600">Löydä itsellesi sopiva treeni.</p>
      </section>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="search" className="block font-medium mb-2">
              Treenin nimi
            </label>
            <input
              id="search"
              type="text"
              placeholder="Hae treeniä..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full border border-gray-300 rounded-md p-3"
            />
          </div>
          <div>
            <label htmlFor="location" className="block font-medium mb-2">
              Toimipaikka
            </label>
            <select
              id="location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="w-full border border-gray-300 rounded-md p-3"
            >
              <option value="">Kaikki toimipaikat</option>
              {locations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="time" className="block font-medium mb-2">
              Kellonaika
            </label>
            <select
              id="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="w-full border border-gray-300 rounded-md p-3"
            >
              <option value="">Kaikki ajat</option>
              {times.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <Button onClick={resetFilters}>Tyhjennä suodattimet</Button>
        </div>
      </div>
      <div className="space-y-6">
        {filteredWorkouts.length === 0 && (
          <p>Hakuehdoilla ei löytynyt treenejä.</p>
        )}

        {filteredWorkouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            selected={false}
            isPublic={true}
            onBook={() => navigate('/kirjaudu')}
          />
        ))}
      </div>
    </div>
  );
}

export default Workouts;
