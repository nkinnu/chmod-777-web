import {useState} from 'react';
import {useOutletContext, useSearchParams} from 'react-router';
import Button from '../../components/Button';
import {
  createClassInBackend,
  deleteClassInBackend,
  getLocationName,
} from '../../services/adminService';

const CATEGORY_COLORS = {
  Voima: 'bg-green-400',
  Kestävyys: 'bg-red-400',
  Liikkuvuus: 'bg-sky-300',
};

/**
 * Admin view for managing guided classes across all gym locations and their rooms.
 *
 * @returns AdminClasses view.
 */
function AdminClasses() {
  const {adminState, updateAdminState} = useOutletContext();
  const [searchParams] = useSearchParams();
  const locations = adminState.locations || [];
  const defaultLocation = locations[0] || {slug: 'helsinki', rooms: []};
  const defaultRoom = defaultLocation.rooms?.[0];

  const [locationFilter, setLocationFilter] = useState('all');
  const [showForm, setShowForm] = useState(
    () => searchParams.get('action') === 'new'
  );

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Voima');
  const [locationSlug, setLocationSlug] = useState(defaultLocation.slug);
  const [day, setDay] = useState('Maanantai');
  const [date, setDate] = useState('7.12.');
  const [time, setTime] = useState('17.00');
  const [duration, setDuration] = useState(60);
  const [room, setRoom] = useState(defaultRoom?.name || 'Sali 1');
  const [instructor, setInstructor] = useState('');
  const [capacity, setCapacity] = useState(defaultRoom?.capacity || 20);

  const selectedLocationObj =
    locations.find((loc) => loc.slug === locationSlug) || defaultLocation;
  const availableRooms = selectedLocationObj?.rooms || [];

  const instructors = (adminState.staff || []).filter(
    (member) => member.role === 'Ohjaaja'
  );

  const filteredClasses = (adminState.classes || []).filter((item) =>
    locationFilter === 'all' ? true : item.locationSlug === locationFilter
  );

  const handleLocationChange = (nextSlug) => {
    setLocationSlug(nextSlug);
    const nextLoc = locations.find((loc) => loc.slug === nextSlug);
    const firstRoom = nextLoc?.rooms?.[0];
    if (firstRoom) {
      setRoom(firstRoom.name);
      setCapacity(firstRoom.capacity);
    } else {
      setRoom('');
    }
  };

  const handleRoomChange = (nextRoomName) => {
    setRoom(nextRoomName);
    const matched = availableRooms.find((item) => item.name === nextRoomName);
    if (matched) {
      setCapacity(matched.capacity);
    }
  };

  const handleAddClass = async (event) => {
    event.preventDefault();
    if (!name.trim() || !instructor.trim()) {
      return;
    }

    const draftClass = {
      name: name.trim(),
      category,
      color: CATEGORY_COLORS[category] || 'bg-green-400',
      locationSlug,
      day,
      date: date.trim(),
      time: time.trim(),
      duration: Number(duration) || 45,
      room: room.trim() || 'Sali 1',
      instructor: instructor.trim(),
      capacity: Number(capacity) || 20,
      booked: 0,
    };

    const apiRes = await createClassInBackend(
      draftClass,
      selectedLocationObj?.id || 1
    );

    const newClass = {
      id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : Date.now(),
      ...draftClass,
    };

    updateAdminState((prev) => ({
      ...prev,
      classes: [newClass, ...(prev.classes || [])],
    }));

    setName('');
    setInstructor('');
    setShowForm(false);
  };

  const handleDeleteClass = async (id) => {
    await deleteClassInBackend(id);
    updateAdminState((prev) => ({
      ...prev,
      classes: (prev.classes || []).filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Tunnit &amp; kalenteri
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Hallinnoi ohjattuja tunteja, tiloja ja paikkamääriä kaikissa
            toimipaikoissa.
          </p>
        </div>

        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? 'Sulje lomake' : '+ Lisää kalenteriin'}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddClass}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-bold text-dark">
            Uusi ohjattu tunti
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="admin-class-name"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Tunnin nimi
              </label>
              <input
                id="admin-class-name"
                type="text"
                placeholder="Esim. BodyPump"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-class-category"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kategoria
              </label>
              <select
                id="admin-class-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option value="Voima">Voima</option>
                <option value="Kestävyys">Kestävyys</option>
                <option value="Liikkuvuus">Liikkuvuus</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-class-location"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Toimipaikka
              </label>
              <select
                id="admin-class-location"
                value={locationSlug}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                {locations.map((loc) => (
                  <option key={loc.slug} value={loc.slug}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-class-room"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Sali / tila
              </label>
              {availableRooms.length > 0 ? (
                <select
                  id="admin-class-room"
                  value={room}
                  onChange={(e) => handleRoomChange(e.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
                >
                  {availableRooms.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name} ({item.capacity} hlö)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="admin-class-room"
                  type="text"
                  placeholder="Esim. Sali 1"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="admin-class-instructor"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Ohjaaja
              </label>
              <input
                id="admin-class-instructor"
                type="text"
                list="admin-instructors-list"
                placeholder="Ohjaajan nimi"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
              <datalist id="admin-instructors-list">
                {instructors.map((item) => (
                  <option key={item.id} value={item.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="admin-class-day"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Viikonpäivä
              </label>
              <select
                id="admin-class-day"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option>Maanantai</option>
                <option>Tiistai</option>
                <option>Keskiviikko</option>
                <option>Torstai</option>
                <option>Perjantai</option>
                <option>Lauantai</option>
                <option>Sunnuntai</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-class-date"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Päivämäärä
              </label>
              <input
                id="admin-class-date"
                type="text"
                placeholder="Esim. 8.12."
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-class-time"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Alkamisaika
              </label>
              <input
                id="admin-class-time"
                type="text"
                placeholder="Esim. 17.00"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="admin-class-duration"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kesto (min)
              </label>
              <input
                id="admin-class-duration"
                type="number"
                min={15}
                max={180}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="admin-class-capacity"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kapasiteetti (hlö)
              </label>
              <input
                id="admin-class-capacity"
                type="number"
                min={1}
                max={100}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="mt-4">
            <Button type="submit">Tallenna tunti</Button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setLocationFilter('all')}
          className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
            locationFilter === 'all'
              ? 'bg-dark text-primary'
              : 'border border-black/10 bg-white text-dark'
          }`}
        >
          Kaikki toimipaikat
        </button>
        {locations.map((loc) => (
          <button
            key={loc.slug}
            type="button"
            onClick={() => setLocationFilter(loc.slug)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              locationFilter === loc.slug
                ? 'bg-dark text-primary'
                : 'border border-black/10 bg-white text-dark'
            }`}
          >
            {loc.name}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="p-4 font-semibold">Tunti</th>
              <th className="p-4 font-semibold">Toimipaikka &amp; tila</th>
              <th className="p-4 font-semibold">Ajankohta</th>
              <th className="p-4 font-semibold">Ohjaaja</th>
              <th className="p-4 font-semibold">Varaukset</th>
              <th className="p-4 text-right font-semibold">Toiminnot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredClasses.map((item) => {
              const pct = Math.round((item.booked / item.capacity) * 100);
              return (
                <tr key={item.id} className="hover:bg-background/50">
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-full ${item.color}`}
                      />
                      <div>
                        <p className="font-bold text-dark">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-dark">
                      {getLocationName(item.locationSlug, locations)}
                    </p>
                    <p className="text-xs text-gray-500">{item.room}</p>
                  </td>
                  <td className="p-4 tabular-nums">
                    <p className="font-medium text-dark">
                      {item.day} {item.date}
                    </p>
                    <p className="text-xs text-gray-500">
                      klo {item.time} ({item.duration} min)
                    </p>
                  </td>
                  <td className="p-4 text-gray-700">{item.instructor}</td>
                  <td className="p-4 tabular-nums">
                    <span className="font-semibold text-dark">
                      {item.booked} / {item.capacity}
                    </span>{' '}
                    <span className="text-xs text-gray-500">({pct}%)</span>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant="light"
                      onClick={() => handleDeleteClass(item.id)}
                      className="border border-gray-300 text-xs!"
                    >
                      Poista
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminClasses;
