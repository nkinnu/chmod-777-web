// MOCK DATA FOR DEVELOPMENT (replaced by backend /api/infoscreen/:screenToken in production)

/**
 * Development-only token mapping.
 * In production, screen tokens live exclusively in the backend database and
 * are never bundled into frontend code.
 */
export const MOCK_SCREEN_TOKENS = {
  f4c9a2e7b81d4e60a3f5c912d84e7b10: 'helsinki',
  '9b2e6d41c7a54f83b109e6d2a4c8f351': 'espoo',
  '3e8a1c59d4b247f69e02a7c5b1d9e482': 'vantaa',
};

/**
 * Maximum number of HSL stops displayed per location infoscreen.
 */
export const MAX_HSL_STOPS = 2;

/**
 * Default per-location infoscreen mockup data.
 */
export const initialInfoScreens = {
  helsinki: {
    banner: {
      id: 'bnr-hki-1',
      title: 'Perjantain ryhmäliikuntamuutos',
      message:
        'Klo 17.00 BodyPump pidetään tänään Salissa 2 lattiahuollon vuoksi. Tervetuloa mukaan!',
      severity: 'info',
      scope: 'location',
      active: true,
      publishedAt: '2026-12-07T07:30:00.000Z',
      expiresAt: null,
    },
    upcomingClasses: [
      {
        id: 101,
        name: 'Jooga',
        category: 'Liikkuvuus',
        color: 'bg-sky-400',
        time: '15.00',
        duration: 60,
        room: 'Sali 3',
        instructor: 'Anna',
        spotsLeft: 2,
      },
      {
        id: 102,
        name: 'HIIT',
        category: 'Kestävyys',
        color: 'bg-red-400',
        time: '16.00',
        duration: 45,
        room: 'Sali 1',
        instructor: 'Mikko',
        spotsLeft: 15,
      },
      {
        id: 103,
        name: 'BodyPump',
        category: 'Voima',
        color: 'bg-green-400',
        time: '17.00',
        duration: 60,
        room: 'Sali 2',
        instructor: 'Laura',
        spotsLeft: 8,
      },
      {
        id: 104,
        name: 'Sisäpyöräily',
        category: 'Kestävyys',
        color: 'bg-amber-400',
        time: '18.15',
        duration: 45,
        room: 'Spinning-sali',
        instructor: 'Joni',
        spotsLeft: 0,
      },
      {
        id: 105,
        name: 'Kehonhuolto',
        category: 'Liikkuvuus',
        color: 'bg-sky-400',
        time: '19.15',
        duration: 45,
        room: 'Sali 3',
        instructor: 'Anna',
        spotsLeft: 11,
      },
    ],
    announcements: [
      {
        id: 'ann-hki-1',
        title: 'Saunat lämpimänä klo 16–22',
        body: 'Naisten ja miesten saunat lämmitetään arkisin klo 16 alkaen. Viikonloppuisin klo 12–21.',
        publishedAt: '2026-12-07T06:00:00.000Z',
      },
      {
        id: 'ann-hki-2',
        title: 'Muista hikipyyhe ja sisäkengät',
        body: 'Pidetään yhdessä laitteet ja salitilat siisteinä. Pyyhkeitä voi vuokrata vastaanotosta.',
        publishedAt: '2026-12-06T09:00:00.000Z',
      },
      {
        id: 'ann-hki-3',
        title: 'Talvikauden lukujärjestys voimassa',
        body: 'Uudet aamujoogat ja tehokkaat 30 min lounastreenit nyt varattavissa omilla sivuilla.',
        publishedAt: '2026-12-05T10:00:00.000Z',
      },
    ],
    hslStops: [
      {
        gtfsId: 'HSL:1040129',
        name: 'Kamppi',
        code: 'H1225',
        platformCode: '41',
      },
      {
        gtfsId: 'HSL:1020601',
        name: 'Kamppi (M)',
        code: 'H0012',
        platformCode: '1',
      },
    ],
  },

  espoo: {
    banner: {
      id: 'bnr-esp-1',
      title: 'Miesten saunan huoltokatko',
      message:
        'Miesten sauna on pois käytöstä kiukaan huollon vuoksi tänään klo 14–18. Pahoittelemme häiriötä!',
      severity: 'urgent',
      scope: 'location',
      active: true,
      publishedAt: '2026-12-07T08:15:00.000Z',
      expiresAt: null,
    },
    upcomingClasses: [
      {
        id: 201,
        name: 'Kahvakuula',
        category: 'Voima',
        color: 'bg-green-400',
        time: '15.30',
        duration: 45,
        room: 'Toiminnallinen alue',
        instructor: 'Sami',
        spotsLeft: 5,
      },
      {
        id: 202,
        name: 'Pilates',
        category: 'Liikkuvuus',
        color: 'bg-sky-400',
        time: '16.30',
        duration: 55,
        room: 'Studio A',
        instructor: 'Emilia',
        spotsLeft: 3,
      },
      {
        id: 203,
        name: 'CrossTraining',
        category: 'Kestävyys',
        color: 'bg-red-400',
        time: '17.45',
        duration: 60,
        room: 'Toiminnallinen alue',
        instructor: 'Sami',
        spotsLeft: 9,
      },
      {
        id: 204,
        name: 'Venyttely & Rentoutus',
        category: 'Liikkuvuus',
        color: 'bg-sky-400',
        time: '19.00',
        duration: 45,
        room: 'Studio A',
        instructor: 'Emilia',
        spotsLeft: 14,
      },
    ],
    announcements: [
      {
        id: 'ann-esp-1',
        title: 'Maksuton pysäköinti 2 h',
        body: 'Syötä rekisterinumerosi aulan pysäköintipäätteelle ennen treeniä.',
        publishedAt: '2026-12-07T07:00:00.000Z',
      },
      {
        id: 'ann-esp-2',
        title: 'Uudet juoksumatot käytössä',
        body: 'Cardio-alueelle on asennettu 6 uutta juoksumattoa. Kysy opastusta vastaanotosta.',
        publishedAt: '2026-12-06T11:00:00.000Z',
      },
      {
        id: 'ann-esp-3',
        title: 'PT-esittelypäivä torstaina',
        body: 'Varaa maksuton 20 min treenikartoitus henkilökunnalta torstaina klo 15–19.',
        publishedAt: '2026-12-04T12:00:00.000Z',
      },
    ],
    hslStops: [
      {
        gtfsId: 'HSL:2111203',
        name: 'Leppävaaran asema',
        code: 'E1102',
        platformCode: '12',
      },
      {
        gtfsId: 'HSL:2111551',
        name: 'Leppävaara',
        code: 'E1001',
        platformCode: '2',
      },
    ],
  },

  vantaa: {
    banner: null,
    upcomingClasses: [
      {
        id: 301,
        name: 'Kiertoharjoittelu',
        category: 'Voima',
        color: 'bg-green-400',
        time: '15.15',
        duration: 50,
        room: 'Sali 1',
        instructor: 'Ville',
        spotsLeft: 12,
      },
      {
        id: 302,
        name: 'Zumba',
        category: 'Kestävyys',
        color: 'bg-red-400',
        time: '16.30',
        duration: 55,
        room: 'Sali 2',
        instructor: 'Sofia',
        spotsLeft: 4,
      },
      {
        id: 303,
        name: 'Core & Selkä',
        category: 'Voima',
        color: 'bg-green-400',
        time: '17.45',
        duration: 45,
        room: 'Sali 1',
        instructor: 'Ville',
        spotsLeft: 7,
      },
      {
        id: 304,
        name: 'Yin-jooga',
        category: 'Liikkuvuus',
        color: 'bg-sky-400',
        time: '18.45',
        duration: 60,
        room: 'Sali 2',
        instructor: 'Sofia',
        spotsLeft: 1,
      },
    ],
    announcements: [
      {
        id: 'ann-van-1',
        title: 'Aamupala-smoothiet vastaanotosta',
        body: 'Arkipäivisin klo 7–10 tuore proteiinismoothie jäsenhintaan 4,50 €.',
        publishedAt: '2026-12-07T06:30:00.000Z',
      },
      {
        id: 'ann-van-2',
        title: 'Kaveriviikko käynnissä',
        body: 'Tuo ystävä veloituksetta treenaamaan kanssasi vastaanoton aukioloaikoina.',
        publishedAt: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ann-van-3',
        title: 'Pukukaappien tyhjennys iltaisin',
        body: 'Muistathan tyhjentää päiväkaapit lähtiessäsi. Kaapit avataan yösiivouksen yhteydessä.',
        publishedAt: '2026-12-03T14:00:00.000Z',
      },
    ],
    hslStops: [
      {
        gtfsId: 'HSL:4611214',
        name: 'Tikkurilan matkakeskus',
        code: 'V6104',
        platformCode: '5',
      },
      {
        gtfsId: 'HSL:4611502',
        name: 'Tikkurila',
        code: 'V6101',
        platformCode: '4',
      },
    ],
  },
};

/**
 * Mock HSL departure templates keyed by gtfsId.
 * Departures are dynamically computed relative to the current clock time.
 */
export const MOCK_HSL_DEPARTURE_TEMPLATES = {
  'HSL:1040129': [
    {line: '20', mode: 'BUS', headsign: 'Eira', offsetMinutes: 2, realtime: true},
    {
      line: '30',
      mode: 'BUS',
      headsign: 'Myyrmäki',
      offsetMinutes: 6,
      realtime: true,
    },
    {
      line: '70',
      mode: 'BUS',
      headsign: 'Malmi',
      offsetMinutes: 11,
      realtime: false,
    },
    {
      line: '212',
      mode: 'BUS',
      headsign: 'Kauniainen',
      offsetMinutes: 16,
      realtime: true,
    },
    {
      line: '20',
      mode: 'BUS',
      headsign: 'Munkkivuori',
      offsetMinutes: 22,
      realtime: true,
    },
  ],
  'HSL:1020601': [
    {
      line: 'M1',
      mode: 'SUBWAY',
      headsign: 'Kivenlahti',
      offsetMinutes: 3,
      realtime: true,
    },
    {
      line: 'M2',
      mode: 'SUBWAY',
      headsign: 'Mellunmäki',
      offsetMinutes: 5,
      realtime: true,
    },
    {
      line: 'M1',
      mode: 'SUBWAY',
      headsign: 'Vuosaari',
      offsetMinutes: 9,
      realtime: true,
    },
    {
      line: 'M2',
      mode: 'SUBWAY',
      headsign: 'Tapiola',
      offsetMinutes: 13,
      realtime: false,
    },
    {
      line: 'M1',
      mode: 'SUBWAY',
      headsign: 'Kivenlahti',
      offsetMinutes: 17,
      realtime: true,
    },
  ],
  'HSL:2111203': [
    {
      line: '550',
      mode: 'TRAM',
      headsign: 'Itäkeskus',
      offsetMinutes: 4,
      realtime: true,
    },
    {
      line: '200',
      mode: 'BUS',
      headsign: 'Elielinaukio',
      offsetMinutes: 7,
      realtime: true,
    },
    {
      line: '502',
      mode: 'BUS',
      headsign: 'Merihaka',
      offsetMinutes: 12,
      realtime: false,
    },
    {
      line: '113',
      mode: 'BUS',
      headsign: 'Tapiola (M)',
      offsetMinutes: 18,
      realtime: true,
    },
    {
      line: '550',
      mode: 'TRAM',
      headsign: 'Keilaniemi',
      offsetMinutes: 21,
      realtime: true,
    },
  ],
  'HSL:2111551': [
    {
      line: 'A',
      mode: 'RAIL',
      headsign: 'Helsinki',
      offsetMinutes: 3,
      realtime: true,
    },
    {
      line: 'E',
      mode: 'RAIL',
      headsign: 'Kauklahti',
      offsetMinutes: 8,
      realtime: true,
    },
    {
      line: 'U',
      mode: 'RAIL',
      headsign: 'Kirkkonummi',
      offsetMinutes: 14,
      realtime: true,
    },
    {
      line: 'A',
      mode: 'RAIL',
      headsign: 'Helsinki',
      offsetMinutes: 19,
      realtime: false,
    },
    {
      line: 'L',
      mode: 'RAIL',
      headsign: 'Helsinki',
      offsetMinutes: 26,
      realtime: true,
    },
  ],
  'HSL:4611214': [
    {
      line: '570',
      mode: 'BUS',
      headsign: 'Lentoasema',
      offsetMinutes: 2,
      realtime: true,
    },
    {
      line: '611',
      mode: 'BUS',
      headsign: 'Rautatientori',
      offsetMinutes: 7,
      realtime: true,
    },
    {
      line: '576',
      mode: 'BUS',
      headsign: 'Kivistö',
      offsetMinutes: 13,
      realtime: false,
    },
    {
      line: '717',
      mode: 'BUS',
      headsign: 'Hakaniemi',
      offsetMinutes: 19,
      realtime: true,
    },
    {
      line: '570',
      mode: 'BUS',
      headsign: 'Mellunmäki (M)',
      offsetMinutes: 24,
      realtime: true,
    },
  ],
  'HSL:4611502': [
    {
      line: 'P',
      mode: 'RAIL',
      headsign: 'Helsinki',
      offsetMinutes: 4,
      realtime: true,
    },
    {
      line: 'I',
      mode: 'RAIL',
      headsign: 'Lentoasema',
      offsetMinutes: 9,
      realtime: true,
    },
    {
      line: 'K',
      mode: 'RAIL',
      headsign: 'Kerava',
      offsetMinutes: 12,
      realtime: true,
    },
    {
      line: 'R',
      mode: 'RAIL',
      headsign: 'Tampere',
      offsetMinutes: 17,
      realtime: false,
    },
    {
      line: 'P',
      mode: 'RAIL',
      headsign: 'Helsinki',
      offsetMinutes: 23,
      realtime: true,
    },
  ],
};

/**
 * Fallback catalog for stop searches before backend /api/hsl/stops is online.
 */
export const MOCK_HSL_STOP_CATALOG = [
  {gtfsId: 'HSL:1040129', name: 'Kamppi', code: 'H1225', platformCode: '41'},
  {gtfsId: 'HSL:1020601', name: 'Kamppi (M)', code: 'H0012', platformCode: '1'},
  {
    gtfsId: 'HSL:1020110',
    name: 'Rautatientori',
    code: 'H2041',
    platformCode: '14',
  },
  {
    gtfsId: 'HSL:2111203',
    name: 'Leppävaaran asema',
    code: 'E1102',
    platformCode: '12',
  },
  {
    gtfsId: 'HSL:2111551',
    name: 'Leppävaara',
    code: 'E1001',
    platformCode: '2',
  },
  {
    gtfsId: 'HSL:2222201',
    name: 'Tapiola (M)',
    code: 'E2101',
    platformCode: '3',
  },
  {
    gtfsId: 'HSL:4611214',
    name: 'Tikkurilan matkakeskus',
    code: 'V6104',
    platformCode: '5',
  },
  {gtfsId: 'HSL:4611502', name: 'Tikkurila', code: 'V6101', platformCode: '4'},
];
