import {useState} from 'react';
import {Link, useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {
  archiveLocationInBackend,
  createLocationInBackend,
  createLocationSlug,
  createRoomInBackend,
  deleteRoomInBackend,
  updateLocationInBackend,
  updateRoomInBackend,
} from '../../services/adminService';

const ROOM_TYPES = [
  'Ryhmäliikunta',
  'Voima',
  'Jooga & Liikkuvuus',
  'Pyöräily',
  'Toiminnallinen',
  'Studio',
  'Muu',
];

/**
 * Admin view for managing gym locations, adding new locations, and managing
 * each location's bookable class rooms/spaces.
 *
 * @returns AdminLocations view.
 */
function AdminLocations() {
  const {adminState, updateAdminState} = useOutletContext();
  const locations = adminState.locations || [];

  const [showAddLocation, setShowAddLocation] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(
    () => locations[0]?.slug || 'helsinki'
  );
  const [feedback, setFeedback] = useState('');

  // New location form state
  const [locName, setLocName] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locWeekdays, setLocWeekdays] = useState('06.00-23.00');
  const [locSaturday, setLocSaturday] = useState('08.00-22.00');
  const [locSunday, setLocSunday] = useState('09.00-21.00');
  const [locDailyCapacity, setLocDailyCapacity] = useState(180);
  const [firstRoomName, setFirstRoomName] = useState('Sali 1');

  // New room form state
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('Ryhmäliikunta');
  const [roomCapacity, setRoomCapacity] = useState(20);

  // Per-location opening hours & address edit drafts
  const [locationEdits, setLocationEdits] = useState({});

  const activeLocation =
    locations.find((loc) => loc.slug === selectedSlug) || locations[0] || null;

  const activeDraft = activeLocation
    ? {...activeLocation, ...(locationEdits[activeLocation.slug] || {})}
    : null;

  const handleDraftField = (field, value) => {
    if (!activeLocation) {
      return;
    }
    setLocationEdits((prev) => ({
      ...prev,
      [activeLocation.slug]: {
        ...(prev[activeLocation.slug] || {}),
        [field]: value,
      },
    }));
  };

  const handleSaveLocationHours = async (event) => {
    event.preventDefault();
    if (!activeLocation || !activeDraft) {
      return;
    }

    const updatedFields = {
      address: activeDraft.address.trim() || activeLocation.address,
      weekdays: activeDraft.weekdays.trim() || activeLocation.weekdays,
      saturday: activeDraft.saturday.trim() || activeLocation.saturday,
      sunday: activeDraft.sunday.trim() || activeLocation.sunday,
    };

    await updateLocationInBackend(activeLocation.id, updatedFields);

    updateAdminState((prev) => ({
      ...prev,
      locations: (prev.locations || []).map((loc) =>
        loc.slug === activeLocation.slug ? {...loc, ...updatedFields} : loc
      ),
    }));

    setFeedback(
      `Toimipaikan "${activeLocation.name}" osoite ja aukioloajat tallennettu.`
    );
  };

  const handleAddLocation = async (event) => {
    event.preventDefault();
    if (!locName.trim() || !locCity.trim() || !locAddress.trim()) {
      return;
    }

    const slug = createLocationSlug(locCity.trim() || locName.trim(), locations);
    const initialRoom = firstRoomName.trim()
      ? [
          {
            id: `room-${Date.now()}`,
            name: firstRoomName.trim(),
            type: 'Ryhmäliikunta',
            capacity: 20,
          },
        ]
      : [];

    const draftPayload = {
      slug,
      name: locName.trim(),
      city: locCity.trim(),
      address: locAddress.trim(),
      weekdays: locWeekdays.trim() || '06.00-23.00',
      saturday: locSaturday.trim() || '08.00-22.00',
      sunday: locSunday.trim() || '09.00-21.00',
      dailyCapacity: Number(locDailyCapacity) || 180,
    };

    const apiRes = await createLocationInBackend(draftPayload);
    const createdId = apiRes.ok && apiRes.data?.id ? apiRes.data.id : Date.now();
    if (apiRes.ok && apiRes.data?.id && initialRoom[0]) {
      const roomRes = await createRoomInBackend(createdId, initialRoom[0]);
      if (roomRes.ok && roomRes.data?.id) {
        initialRoom[0].id = roomRes.data.id;
      }
    }

    const newLocation = {
      id: createdId,
      slug,
      screen_token: apiRes.data?.screen_token || null,
      ...draftPayload,
      rooms: initialRoom,
    };

    updateAdminState((prev) => ({
      ...prev,
      locations: [...(prev.locations || []), newLocation],
      locationMetrics: {
        ...(prev.locationMetrics || {}),
        [slug]: {
          visitorsToday: 0,
          dailyCapacity: Number(locDailyCapacity) || 180,
          classOccupancyPercent: 0,
          activeMembers: 0,
        },
      },
    }));

    setSelectedSlug(slug);
    setLocName('');
    setLocCity('');
    setLocAddress('');
    setFirstRoomName('Sali 1');
    setShowAddLocation(false);
    setFeedback(`Uusi toimipaikka "${newLocation.name}" lisätty.`);
  };

  const handleRemoveLocation = async (slug, name) => {
    if (locations.length <= 1) {
      setFeedback('Viimeistä toimipaikkaa ei voi poistaa.');
      return;
    }

    const targetLoc = locations.find((loc) => loc.slug === slug);
    if (targetLoc?.id) {
      await archiveLocationInBackend(targetLoc.id);
    }

    updateAdminState((prev) => {
      const nextLocations = (prev.locations || []).filter(
        (loc) => loc.slug !== slug
      );
      const nextMetrics = {...(prev.locationMetrics || {})};
      delete nextMetrics[slug];
      return {
        ...prev,
        locations: nextLocations,
        locationMetrics: nextMetrics,
      };
    });

    if (selectedSlug === slug) {
      const remaining = locations.find((loc) => loc.slug !== slug);
      setSelectedSlug(remaining?.slug || '');
    }
    setFeedback(`Toimipaikka "${name}" poistettu.`);
  };

  const handleAddRoom = async (event) => {
    event.preventDefault();
    if (!activeLocation || !roomName.trim()) {
      return;
    }

    const draftRoom = {
      name: roomName.trim(),
      type: roomType,
      capacity: Math.max(1, Number(roomCapacity) || 15),
    };

    const apiRes = await createRoomInBackend(activeLocation.id, draftRoom);
    const newRoom = {
      id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : `room-${Date.now()}`,
      ...draftRoom,
    };

    updateAdminState((prev) => ({
      ...prev,
      locations: (prev.locations || []).map((loc) =>
        loc.slug === activeLocation.slug
          ? {...loc, rooms: [...(loc.rooms || []), newRoom]}
          : loc
      ),
    }));

    setRoomName('');
    setRoomCapacity(20);
    setFeedback(
      `Tila "${newRoom.name}" lisätty toimipaikalle ${activeLocation.name}.`
    );
  };

  const handleAdjustRoomCapacity = async (roomId, delta) => {
    if (!activeLocation) {
      return;
    }

    const targetRoom = (activeLocation.rooms || []).find((r) => r.id === roomId);
    const nextCapacity = Math.max(1, (targetRoom?.capacity || 20) + delta);
    if (typeof roomId === 'number') {
      await updateRoomInBackend(activeLocation.id, roomId, {
        capacity: nextCapacity,
      });
    }

    updateAdminState((prev) => ({
      ...prev,
      locations: (prev.locations || []).map((loc) => {
        if (loc.slug !== activeLocation.slug) {
          return loc;
        }
        return {
          ...loc,
          rooms: (loc.rooms || []).map((room) =>
            room.id === roomId ? {...room, capacity: nextCapacity} : room
          ),
        };
      }),
    }));
  };

  const handleRemoveRoom = async (roomId, name) => {
    if (!activeLocation) {
      return;
    }

    if (typeof roomId === 'number') {
      await deleteRoomInBackend(activeLocation.id, roomId);
    }

    updateAdminState((prev) => ({
      ...prev,
      locations: (prev.locations || []).map((loc) =>
        loc.slug === activeLocation.slug
          ? {
              ...loc,
              rooms: (loc.rooms || []).filter((room) => room.id !== roomId),
            }
          : loc
      ),
    }));
    setFeedback(`Tila "${name}" poistettu.`);
  };

  const activeRooms = activeLocation?.rooms || [];
  const totalRoomCapacity = activeRooms.reduce(
    (sum, room) => sum + (room.capacity || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Toimipaikat &amp; tilat
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Lisää ja hallinnoi kuntokeskuksen toimipaikkoja sekä niiden
            ryhmäliikunta- ja treenitiloja.
          </p>
        </div>

        <Button onClick={() => setShowAddLocation((prev) => !prev)}>
          {showAddLocation ? 'Sulje lomake' : '+ Lisää toimipaikka'}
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

      {showAddLocation && (
        <form
          onSubmit={handleAddLocation}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-bold text-dark">
            Uusi toimipaikka
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              placeholder="Nimi (esim. MoveIT Tampere)"
              value={locName}
              onChange={(e) => setLocName(e.target.value)}
              required
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Kaupunki (esim. Tampere)"
              value={locCity}
              onChange={(e) => setLocCity(e.target.value)}
              required
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Katuosoite"
              value={locAddress}
              onChange={(e) => setLocAddress(e.target.value)}
              required
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Ensimmäinen tila (esim. Sali 1)"
              value={firstRoomName}
              onChange={(e) => setFirstRoomName(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Ma–Pe (esim. 06.00-23.00)"
              value={locWeekdays}
              onChange={(e) => setLocWeekdays(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
            />
            <input
              type="text"
              placeholder="La (esim. 08.00-22.00)"
              value={locSaturday}
              onChange={(e) => setLocSaturday(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
            />
            <input
              type="text"
              placeholder="Su (esim. 09.00-21.00)"
              value={locSunday}
              onChange={(e) => setLocSunday(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
            />
            <input
              type="number"
              min={20}
              max={1000}
              placeholder="Kävijäkapasiteetti / pv"
              value={locDailyCapacity}
              onChange={(e) => setLocDailyCapacity(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
            />
          </div>
          <div className="mt-4">
            <Button type="submit">Luo toimipaikka</Button>
          </div>
        </form>
      )}

      {/* Location cards overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {locations.map((loc) => {
          const isSelected = activeLocation?.slug === loc.slug;
          const roomCount = (loc.rooms || []).length;

          return (
            <article
              key={loc.slug}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 shadow-sm transition-colors ${
                isSelected ? 'border-dark ring-1 ring-dark' : 'border-black/5'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-dark">{loc.name}</h2>
                    <p className="text-xs text-gray-500">
                      {loc.address}, {loc.city}
                    </p>
                  </div>
                  <span className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-dark">
                    {roomCount} {roomCount === 1 ? 'tila' : 'tilaa'}
                  </span>
                </div>

                <dl className="mt-4 space-y-1 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <dt>Ma–Pe</dt>
                    <dd className="font-medium tabular-nums text-dark">
                      {loc.weekdays}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>La</dt>
                    <dd className="font-medium tabular-nums text-dark">
                      {loc.saturday}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Su</dt>
                    <dd className="font-medium tabular-nums text-dark">
                      {loc.sunday}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                <Button
                  variant={isSelected ? 'dark' : 'light'}
                  onClick={() => setSelectedSlug(loc.slug)}
                  className={isSelected ? '' : 'border border-gray-300'}
                >
                  {isSelected ? 'Tilat auki' : 'Hallitse tiloja'}
                </Button>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/admin/infonaytot?location=${loc.slug}`}
                    className="text-xs font-semibold text-gray-600 underline hover:text-dark"
                  >
                    Infonäyttö
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemoveLocation(loc.slug, loc.name)}
                    className="cursor-pointer text-xs font-semibold text-red-700 hover:underline"
                  >
                    Poista
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Selected location details (opening hours + rooms) */}
      {activeLocation && activeDraft && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveLocationHours}
            className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-dark">
                  Perustiedot &amp; aukioloajat – {activeLocation.name}
                </h2>
                <p className="text-sm text-gray-500">
                  Päivitä toimipaikan osoite ja viikonpäiväkohtaiset aukioloajat.
                </p>
              </div>
              <Button type="submit">Tallenna aukioloajat</Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Osoite
                </label>
                <input
                  type="text"
                  value={activeDraft.address}
                  onChange={(e) => handleDraftField('address', e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Ma–Pe
                </label>
                <input
                  type="text"
                  value={activeDraft.weekdays}
                  onChange={(e) => handleDraftField('weekdays', e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Lauantai
                </label>
                <input
                  type="text"
                  value={activeDraft.saturday}
                  onChange={(e) => handleDraftField('saturday', e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Sunnuntai
                </label>
                <input
                  type="text"
                  value={activeDraft.sunday}
                  onChange={(e) => handleDraftField('sunday', e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
                />
              </div>
            </div>
          </form>

          <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-dark">
                Tilat – {activeLocation.name}
              </h2>
              <p className="text-sm text-gray-500">
                Toimipaikan salit ja studiot, joissa ohjattuja tunteja
                järjestetään ({activeRooms.length} tilaa · yht.{' '}
                {totalRoomCapacity} paikkaa).
              </p>
            </div>
            <Button to="/admin/tunnit" variant="light" className="border border-gray-300">
              Avaa tuntikalenteri
            </Button>
          </div>

          {activeRooms.length === 0 ? (
            <p className="mb-5 rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Tälle toimipaikalle ei ole vielä lisätty tiloja. Lisää ensimmäinen
              tila alla olevalla lomakkeella.
            </p>
          ) : (
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeRooms.map((room) => (
                <article
                  key={room.id}
                  className="flex flex-col justify-between rounded-lg border border-gray-200 bg-background/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-dark">{room.name}</h3>
                      <p className="text-xs text-gray-500">{room.type}</p>
                    </div>
                    <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary">
                      {room.capacity} hlö
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-gray-500">Kapasiteetti:</span>
                      <Button
                        variant="light"
                        onClick={() => handleAdjustRoomCapacity(room.id, -2)}
                        className="border border-gray-300 px-2! py-0.5! text-xs!"
                      >
                        -2
                      </Button>
                      <Button
                        variant="light"
                        onClick={() => handleAdjustRoomCapacity(room.id, 2)}
                        className="border border-gray-300 px-2! py-0.5! text-xs!"
                      >
                        +2
                      </Button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveRoom(room.id, room.name)}
                      className="cursor-pointer text-xs font-semibold text-red-700 hover:underline"
                    >
                      Poista
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddRoom}
            className="border-t border-gray-200 pt-5"
          >
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-600">
              Lisää uusi tila toimipaikalle {activeLocation.name}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                placeholder="Tilan nimi (esim. Sali 4, Joogastudio)"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                required
                className="rounded-md border border-gray-300 p-2.5 text-sm"
              />
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                {ROOM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={200}
                value={roomCapacity}
                onChange={(e) => setRoomCapacity(e.target.value)}
                placeholder="Kapasiteetti (hlö)"
                className="rounded-md border border-gray-300 p-2.5 text-sm tabular-nums"
              />
              <Button type="submit">Lisää tila</Button>
            </div>
          </form>
        </section>
        </div>
      )}
    </div>
  );
}

export default AdminLocations;
