import {ok} from '../../utils/response.js';
import {ApiError} from '../../utils/errors.js';
import {mapAnnouncement} from '../../utils/mappers.js';
import {hhmm, helsinkiNow} from '../../utils/dates.js';
import {findLocation} from '../models/location-model.js';
import {listUpcomingToday, countBooked} from '../models/class-model.js';
import {listForKiosk} from '../models/announcement-model.js';
import {listPickupQueue} from '../models/booking-model.js';

const vilkkaus = (p) => (p >= 90 ? ['Erittäin vilkasta', 'Very busy'] : p >= 65 ? ['Vilkasta', 'Busy'] : ['Normaali tila', 'Normal']);

// Yksi pyyntö palauttaa kaiken, mitä aulan TV-näyttö tarvitsee
export const getKiosk = async (req, res) => {
  const id = Number(req.params.locationId);
  const loc = await findLocation(id);
  if (!loc.is_active) throw new ApiError(404, 'NOT_FOUND', 'Toimipistettä ei löytynyt');
  const now = helsinkiNow();

  const tunnit = await listUpcomingToday(id, now.weekday, now.time);
  const maarat = await countBooked(tunnit.map((t) => t.id), now.date);
  const tiedotteet = await listForKiosk(id);
  const jono = await listPickupQueue(id, now.date);
  const [tila, tilaEn] = vilkkaus(loc.occupancy_percent);

  res.json(ok({
    location: {id: loc.id, name: loc.name, current_occupancy: `${loc.occupancy_percent}%`, status: tila, status_en: tilaEn},
    todays_upcoming_classes: tunnit.map((t) => {
      const vapaana = Math.max(0, t.capacity - (maarat.get(`${t.id}|${now.date}`) || 0));
      return {
        id: t.id,
        title_fi: t.title_fi,
        title_en: t.title_en,
        start_time: hhmm(t.start_time),
        instructor: t.instructor,
        category: t.category,
        level: t.level,
        available_slots: vapaana,
        is_full: vapaana === 0,
      };
    }),
    announcements: tiedotteet.map(mapAnnouncement),
    pickup_queue: {
      ready_codes: jono.filter((b) => b.status === 'prepared').map((b) => b.pickup_code),
      preparing_codes: jono.filter((b) => b.status === 'received').map((b) => b.pickup_code),
    },
  }));
};
