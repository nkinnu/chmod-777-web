import {useEffect, useState} from 'react';

const TIME_FORMATTER = new Intl.DateTimeFormat('fi-FI', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Helsinki',
});

const DATE_FORMATTER = new Intl.DateTimeFormat('fi-FI', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'Europe/Helsinki',
});

/**
 * Returns today's opening hours string for the given location.
 *
 * @param {Object} location - Location metadata with weekdays, saturday, and sunday hours.
 * @param {Date} date - Current date.
 * @returns {string} Opening hours string (e.g. '05.00-24.00').
 */
function getTodayOpeningHours(location, date) {
  if (!location) {
    return '';
  }

  const day = date.getDay();
  if (day === 0) {
    return location.sunday || location.opening_hours || '';
  }
  if (day === 6) {
    return location.saturday || location.opening_hours || '';
  }
  return location.weekdays || location.opening_hours || '';
}

/**
 * Checks whether the location is currently within today's opening hours.
 *
 * @param {string} hoursText - Range formatted like '05.00-24.00'.
 * @param {Date} date - Current date.
 * @returns {boolean} True when currently open.
 */
function isOpenNow(hoursText, date) {
  const match = hoursText.match(/^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})$/);
  if (!match) {
    return true;
  }

  const openMinutes = Number(match[1]) * 60 + Number(match[2]);
  const closeMinutes = Number(match[3]) * 60 + Number(match[4]);
  const currentMinutes = date.getHours() * 60 + date.getMinutes();

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

/**
 * Displays the top bar of the 16:9 lobby infoscreen with location info, opening hours, and live clock.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.location - Active location metadata.
 * @param {boolean} [props.isKiosk=false] - Hides interactive controls when true.
 * @returns InfoScreenHeader component.
 */
function InfoScreenHeader({location, isKiosk = false}) {
  const [now, setNow] = useState(() => new Date());
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const canFullscreen =
    !isKiosk &&
    typeof document !== 'undefined' &&
    Boolean(document.documentElement?.requestFullscreen);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore browser permission rejections for fullscreen requests.
    }
  };

  const todayHours = getTodayOpeningHours(location, now);
  const open = isOpenNow(todayHours, now);
  const formattedTime = TIME_FORMATTER.format(now);
  const formattedDate = DATE_FORMATTER.format(now);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-black/25 px-6 py-4 xl:px-8 xl:py-5">
      <div className="flex flex-wrap items-center gap-4 xl:gap-6">
        <span className="text-3xl font-extrabold tracking-tight text-primary xl:text-4xl">
          MoveIT
        </span>
        <span
          aria-hidden="true"
          className="hidden h-8 w-px bg-white/20 sm:inline-block"
        />
        <div>
          <h1 className="text-xl font-bold text-white xl:text-3xl">
            {location?.name}
          </h1>
          {todayHours && (
            <p className="mt-0.5 text-sm text-white/75 xl:text-base">
              {open ? 'Avoinna tänään' : 'Suljettu · Aukiolo'} {todayHours}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right">
          <time
            dateTime={now.toISOString()}
            className="block text-3xl font-bold tabular-nums leading-none text-white xl:text-5xl"
          >
            {formattedTime}
          </time>
          <p className="mt-1 text-sm capitalize text-white/70 xl:text-base">
            {formattedDate}
          </p>
        </div>

        {canFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={
              isFullscreen ? 'Poistu koko näytöstä' : 'Avaa koko näytöllä'
            }
            title={isFullscreen ? 'Poistu koko näytöstä' : 'Koko näyttö'}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 p-2.5 text-white/80 transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5 xl:h-6 xl:w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {isFullscreen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 9V4.5M9 9H4.5M15 9h4.5M15 9V4.5M9 15v4.5M9 15H4.5M15 15h4.5M15 15v4.5"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 3.75v4.5m0-4.5h4.5m12 0h-4.5m4.5 0v4.5m-16.5 12v-4.5m0 4.5h4.5m12 0h-4.5m4.5 0v-4.5"
                />
              )}
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}

export default InfoScreenHeader;
