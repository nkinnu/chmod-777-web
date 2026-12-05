/**
 * Displays the information of a location.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.location - Location information.
 * @returns Location card component.
 */
function LocationCard({location}) {
  return (
    <article className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="bg-dark text-primary p-8 text-center">
        <h2 className="text-2xl font-bold">{location.name}</h2>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <h3 className="font-bold">Osoite</h3>
          <p>{location.address}</p>
          <p>{location.city}</p>
        </div>
        <div>
          <h3 className="font-bold mb-2">Aukioloajat</h3>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Ma-Pe</span>
              <span>{location.weekdays}</span>
            </div>
            <div className="flex justify-between">
              <span>La</span>
              <span>{location.saturday}</span>
            </div>
            <div className="flex justify-between">
              <span>Su</span>
              <span>{location.sunday}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default LocationCard;
