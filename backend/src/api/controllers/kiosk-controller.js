import {ok} from '../../utils/response.js';
import {ApiError} from '../../utils/errors.js';
import {mapAnnouncement} from '../../utils/mappers.js';
import {hhmm, helsinkiNow} from '../../utils/dates.js';
import {findLocation, findLocationByToken} from '../models/location-model.js';
import {listUpcomingToday, countBooked} from '../models/class-model.js';
import {listForKiosk} from '../models/announcement-model.js';
import {listPickupQueue} from '../models/booking-model.js';

const vilkkaus = (p) => (p >= 90 ? ['Erittäin vilkasta', 'Very busy'] : p >= 65 ? ['Vilkasta', 'Busy'] : ['Normaali tila', 'Normal']);

async function buildKioskPayload(loc) {
  const now = helsinkiNow();
  const tunnit = await listUpcomingToday(loc.id, now.weekday, now.time);
  const maarat = await countBooked(tunnit.map((t) => t.id), now.date);
  const kaikkiTiedotteet = (await listForKiosk(loc.id)).map(mapAnnouncement);
  const jono = await listPickupQueue(loc.id, now.date);
  const [tila, tilaEn] = vilkkaus(loc.occupancy_percent);

  const banners = kaikkiTiedotteet.filter((a) => a.is_banner);
  const activeBanner =
    banners.find((b) => b.severity === 'urgent' && b.location_id === null) ||
    banners.find((b) => b.location_id === loc.id) ||
    banners[0] ||
    null;
  const announcements = kaikkiTiedotteet.filter((a) => !a.is_banner);

  const hslStops = [loc.hsl_stop_id, loc.hsl_stop_id_2]
    .filter(Boolean)
    .map((gtfsId) => ({gtfsId, name: gtfsId, code: gtfsId, platformCode: null}));

  return {
    location: {
      id: loc.id,
      slug: loc.slug || null,
      name: loc.name,
      address: loc.address || '',
      opening_hours: loc.opening_hours || '',
      hsl_stop_id: loc.hsl_stop_id || null,
      hsl_stop_id_2: loc.hsl_stop_id_2 || null,
      current_occupancy: `${loc.occupancy_percent}%`,
      status: tila,
      status_en: tilaEn,
    },
    banner: activeBanner,
    hsl_stops: hslStops,
    todays_upcoming_classes: tunnit.map((t) => {
      const vapaana = Math.max(0, t.capacity - (maarat.get(`${t.id}|${now.date}`) || 0));
      return {
        id: t.id,
        title_fi: t.title_fi,
        title_en: t.title_en,
        start_time: hhmm(t.start_time),
        duration_minutes: t.duration_minutes,
        room_name: t.room_name || '',
        instructor: t.instructor,
        category: t.category,
        level: t.level,
        available_slots: vapaana,
        is_full: vapaana === 0,
      };
    }),
    announcements,
    pickup_queue: {
      ready_codes: jono.filter((b) => b.status === 'prepared').map((b) => b.pickup_code),
      preparing_codes: jono.filter((b) => b.status === 'received').map((b) => b.pickup_code),
    },
  };
}

// Yksi pyyntö palauttaa kaiken, mitä aulan TV-näyttö tarvitsee (id:llä tai salaisella tokenilla)
export const getKiosk = async (req, res) => {
  const id = Number(req.params.locationId);
  const loc = await findLocation(id);
  if (!loc.is_active) throw new ApiError(404, 'NOT_FOUND', 'Toimipistettä ei löytynyt');
  res.json(ok(await buildKioskPayload(loc)));
};

export const getKioskByToken = async (req, res) => {
  const loc = await findLocationByToken(req.params.screenToken);
  res.json(ok(await buildKioskPayload(loc)));
};
