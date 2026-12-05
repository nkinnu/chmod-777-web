import {useState} from 'react';
import LocationCard from '../components/LocationCard';
import Button from '../components/Button';
import locations from '../data/locations';

/**
 * Displays and filters available locations.
 *
 * @returns Public locations view.
 */
function Locations() {
  const [search, setSearch] = useState('');

  // Filter locations by name
  const filteredLocations = locations.filter((location) =>
    location.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <section className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold">Löydä lähin toimipaikkasi</h1>
        <p className="text-lg text-gray-600">
          Tutustu toimipaikkoihimme ja niiden aukioloaikoihin.
        </p>
      </section>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <label htmlFor="search" className="block font-medium mb-2">
          Toimipaikka
        </label>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            id="search"
            type="text"
            placeholder="Hae toimipaikkaa nimellä..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="flex-1 border border-gray-300 rounded-md p-3"
          />

          <Button onClick={() => setSearch('')}>Tyhjennä suodatin</Button>
        </div>
      </div>

      {filteredLocations.length === 0 && (
        <p>Hakuehdoilla ei löytynyt toimipaikkoja.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLocations.map((location) => (
          <LocationCard key={location.id} location={location} />
        ))}
      </div>
    </div>
  );
}

export default Locations;
