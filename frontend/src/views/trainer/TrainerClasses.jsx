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
  Boulder: 'bg-amber-400',
  Köysikiipeily: 'bg-orange-400',
};

const WEEK_DAYS = [
  'Maanantai',
  'Tiistai',
  'Keskiviikko',
  'Torstai',
  'Perjantai',
  'Lauantai',
  'Sunnuntai',
];

/**
 * Displays the trainer's own classes with the ability to add new classes for themselves,
 * remove their own classes, and save per-class preparation notes.
 *
 * @returns TrainerClasses view.
 */
function TrainerClasses() {
  const {
    adminState,
    updateAdminState,
    trainerState,
    updateTrainerState,
    activeTrainerName,
    myClasses,
  } = useOutletContext();

  const [searchParams] = useSearchParams();
  const locations = adminState.locations || [];
  const defaultLocation = locations[0] || {slug: 'helsinki', rooms: []};
  const defaultRoom = defaultLocation.rooms?.[0];

  const [showAddForm, setShowAddForm] = useState(
    () => searchParams.get('action') === 'new'
  );
  const [feedback, setFeedback] = useState('');

  // New class form state (instructor is always locked to activeTrainerName)
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Voima');
  const [locationSlug, setLocationSlug] = useState(defaultLocation.slug);
  const [room, setRoom] = useState(defaultRoom?.name || 'Sali 1');
  const [day, setDay] = useState('Maanantai');
  const [time, setTime] = useState('17.00');
  const [duration, setDuration] = useState(60);
  const [capacity, setCapacity] = useState(defaultRoom?.capacity || 20);

  const [draftNotes, setDraftNotes] = useState(
    () => trainerState.notesByClassId || {}
  );
  const [savedClassId, setSavedClassId] = useState(null);

  const selectedLocationObj =
    locations.find((loc) => loc.slug === locationSlug) || defaultLocation;
  const availableRooms = selectedLocationObj?.rooms || [];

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
    if (!name.trim()) {
      return;
    }

    const matchedRoom = availableRooms.find((r) => r.name === room);
    const draftClass = {
      name: name.trim(),
      category,
      color: CATEGORY_COLORS[category] || 'bg-green-400',
      locationSlug,
      day,
      date: '',
      time: time.trim() || '17.00',
      duration: Number(duration) || 45,
      room: room.trim() || 'Sali 1',
      roomId: typeof matchedRoom?.id === 'number' ? matchedRoom.id : null,
      instructor: activeTrainerName,
      capacity: Number(capacity) || 20,
      booked: 0,
    };

    const apiRes = await createClassInBackend(
      draftClass,
      selectedLocationObj?.id || 1
    );

    if (apiRes.online && !apiRes.ok) {
      setFeedback(
        apiRes.error?.message || 'Tunnin lisääminen epäonnistui.'
      );
      return;
    }

    const newClass = {
      id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : Date.now(),
      ...draftClass,
    };

    updateAdminState((prev) => ({
      ...prev,
      classes: [newClass, ...(prev.classes || [])],
    }));

    setName('');
    setShowAddForm(false);
    setFeedback(`Uusi tunti "${newClass.name}" lisätty kalenteriisi.`);
  };

  const handleDeleteClass = async (cls) => {
    const apiRes = await deleteClassInBackend(cls.id);
    if (apiRes.online && !apiRes.ok) {
      setFeedback(
        apiRes.error?.message ||
          'Tuntia ei voitu poistaa (tunnilla saattaa olla aktiivisia varauksia).'
      );
      return;
    }

    updateAdminState((prev) => ({
      ...prev,
      classes: (prev.classes || []).filter((item) => item.id !== cls.id),
    }));
    setFeedback(`Tunti "${cls.name}" poistettu kalenteristasi.`);
  };

  const handleSaveNote = (classId) => {
    const text = (draftNotes[classId] || '').trim();
    updateTrainerState((prev) => ({
      ...prev,
      notesByClassId: {
        ...(prev.notesByClassId || {}),
        [classId]: text,
      },
    }));
    setSavedClassId(classId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">Omat tunnit</h1>
          <p className="mt-1 text-sm text-gray-600">
            {activeTrainerName} · lisää uusia tunteja, poista omia tunteja ja
            kirjaa tuntimuistiinpanoja
          </p>
        </div>

        <Button onClick={() => setShowAddForm((prev) => !prev)}>
          {showAddForm ? 'Sulje lomake' : '+ Lisää uusi tunti'}
        </Button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {feedback}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddClass}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-1 text-lg font-bold text-dark">
            Lisää uusi tunti itsellesi
          </h2>
          <p className="mb-4 text-xs text-gray-500">
            Ohjaajaksi merkitään automaattisesti {activeTrainerName}.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="trainer-class-name"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Tunnin nimi
              </label>
              <input
                id="trainer-class-name"
                type="text"
                placeholder="Esim. Core & Liikkuvuus"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="trainer-class-category"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kategoria
              </label>
              <select
                id="trainer-class-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option value="Voima">Voima</option>
                <option value="Kestävyys">Kestävyys</option>
                <option value="Liikkuvuus">Liikkuvuus</option>
                <option value="Boulder">Boulder</option>
                <option value="Köysikiipeily">Köysikiipeily</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="trainer-class-location"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Toimipaikka
              </label>
              <select
                id="trainer-class-location"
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
                htmlFor="trainer-class-room"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Sali / tila
              </label>
              {availableRooms.length > 0 ? (
                <select
                  id="trainer-class-room"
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
                  id="trainer-class-room"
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
                htmlFor="trainer-class-day"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Viikonpäivä
              </label>
              <select
                id="trainer-class-day"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                {WEEK_DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="trainer-class-time"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Alkamisaika
              </label>
              <input
                id="trainer-class-time"
                type="text"
                placeholder="Esim. 17.00"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="trainer-class-duration"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kesto (min)
              </label>
              <input
                id="trainer-class-duration"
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
                htmlFor="trainer-class-capacity"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Kapasiteetti (hlö)
              </label>
              <input
                id="trainer-class-capacity"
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

      {myClasses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
          Sinulle ei ole vielä merkitty ohjattavia tunteja. Lisää ensimmäinen
          tunti yllä olevasta painikkeesta.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {myClasses.map((cls) => {
            const pct =
              cls.capacity > 0
                ? Math.round((cls.booked / cls.capacity) * 100)
                : 0;

            return (
              <article
                key={cls.id}
                className="flex flex-col justify-between rounded-xl border border-black/5 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 rounded-full ${cls.color}`}
                      />
                      <div>
                        <h2 className="text-xl font-bold text-dark">
                          {cls.name}
                        </h2>
                        <p className="text-xs text-gray-500">{cls.category}</p>
                      </div>
                    </div>

                    <span className="rounded-full bg-dark px-3 py-1 text-xs font-semibold tabular-nums text-primary">
                      {cls.booked} / {cls.capacity} ({pct}%)
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    {cls.day} klo {cls.time} ({cls.duration} min) ·{' '}
                    {getLocationName(cls.locationSlug, adminState.locations)}
                    {cls.room ? ` · ${cls.room}` : ''}
                  </p>

                  <div className="mt-4">
                    <label
                      htmlFor={`class-note-${cls.id}`}
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-500"
                    >
                      Ohjaajan tuntimuistiinpanot (välineet / rakenne)
                    </label>
                    <textarea
                      id={`class-note-${cls.id}`}
                      rows={2}
                      value={draftNotes[cls.id] || ''}
                      onChange={(e) =>
                        setDraftNotes((prev) => ({
                          ...prev,
                          [cls.id]: e.target.value,
                        }))
                      }
                      placeholder="Esim. Lämmittele olkapäät huolella, varaa 15 kahvakuulaa..."
                      className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Button onClick={() => handleSaveNote(cls.id)}>
                      Tallenna muistiinpano
                    </Button>
                    {savedClassId === cls.id && (
                      <span
                        role="status"
                        className="text-xs font-semibold text-green-700"
                      >
                        Tallennettu!
                      </span>
                    )}
                  </div>

                  <Button
                    variant="light"
                    onClick={() => handleDeleteClass(cls)}
                    className="border border-red-200 text-red-700!"
                  >
                    Poista tunti
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TrainerClasses;
