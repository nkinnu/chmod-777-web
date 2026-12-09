import {useEffect, useState} from 'react';
import {useParams, useSearchParams} from 'react-router';
import AnnouncementsCard from '../components/infoscreen/AnnouncementsCard';
import HslStopsSection from '../components/infoscreen/HslStopsSection';
import InfoBanner from '../components/infoscreen/InfoBanner';
import InfoScreenHeader from '../components/infoscreen/InfoScreenHeader';
import UpcomingClassesCard from '../components/infoscreen/UpcomingClassesCard';
import {fetchStopDepartures} from '../services/hslService';
import {
  fetchInfoScreenByToken,
  subscribeInfoScreenUpdates,
} from '../services/infoscreenService';

const REFRESH_INTERVAL_MS = 30000;

/**
 * Fullscreen 16:9 dark lobby infoscreen for a single gym location addressed by an opaque screen token.
 *
 * @returns InfoScreen view.
 */
function InfoScreen() {
  const {screenToken} = useParams();
  const [searchParams] = useSearchParams();
  const isKiosk = searchParams.get('kiosk') === 'true';

  const [screenState, setScreenState] = useState({
    token: null,
    notFound: false,
    data: null,
  });

  const [hslState, setHslState] = useState({
    stops: [],
    source: 'mock',
    loading: true,
    updatedAt: null,
  });

  // Prevent search engines from indexing opaque infoscreen URLs.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);

    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Update browser tab title without revealing sensitive tokens.
  useEffect(() => {
    const previousTitle = document.title;
    if (screenState.data?.location?.name) {
      document.title = `${screenState.data.location.name} · Infonäyttö`;
    } else {
      document.title = 'MoveIT';
    }

    return () => {
      document.title = previousTitle;
    };
  }, [screenState.data?.location?.name]);

  // Fetch location infoscreen data by opaque token and keep it refreshed.
  useEffect(() => {
    let activeController = null;

    const loadInfoScreen = async () => {
      if (activeController) {
        activeController.abort();
      }
      const controller = new AbortController();
      activeController = controller;

      try {
        const result = await fetchInfoScreenByToken(screenToken, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setScreenState({
            token: screenToken,
            notFound: result.notFound,
            data: result.data,
          });
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setScreenState({
            token: screenToken,
            notFound: true,
            data: null,
          });
        }
      }
    };

    loadInfoScreen();

    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        loadInfoScreen();
      }
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadInfoScreen();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    const unsubscribe = subscribeInfoScreenUpdates(loadInfoScreen);

    return () => {
      if (activeController) {
        activeController.abort();
      }
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      unsubscribe();
    };
  }, [screenToken]);

  const configuredStops = screenState.data?.hslStops;
  const stopsKey = configuredStops
    ? configuredStops.map((stop) => stop.gtfsId).join(',')
    : '';

  // Fetch HSL departures for the location's 2 configured stops every 30 seconds.
  useEffect(() => {
    if (screenState.token !== screenToken || screenState.notFound) {
      return undefined;
    }

    const stops = configuredStops || [];
    let activeController = null;

    const loadDepartures = async () => {
      if (activeController) {
        activeController.abort();
      }
      const controller = new AbortController();
      activeController = controller;

      try {
        const result = await fetchStopDepartures(screenToken, stops, {
          numberOfDepartures: 5,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setHslState({
            stops: result.stops,
            source: result.source,
            loading: false,
            updatedAt: result.updatedAt,
          });
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setHslState((prev) => ({...prev, loading: false}));
        }
      }
    };

    loadDepartures();

    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        loadDepartures();
      }
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadDepartures();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (activeController) {
        activeController.abort();
      }
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [screenToken, screenState.token, screenState.notFound, stopsKey, configuredStops]);

  const isLoading = screenState.token !== screenToken;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark text-white">
        <div className="text-center">
          <p className="text-3xl font-extrabold text-primary">MoveIT</p>
          <p className="mt-2 text-sm text-white/70">Ladataan infonäyttöä...</p>
        </div>
      </div>
    );
  }

  if (screenState.notFound || !screenState.data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-dark p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-2xl font-extrabold text-primary">MoveIT</p>
          <h1 className="mt-4 text-2xl font-bold text-white">
            Näyttöä ei löytynyt
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Tarkista infonäytön osoite toimipaikan hallinnasta.
          </p>
        </div>
      </main>
    );
  }

  const {location, banner, upcomingClasses, announcements} = screenState.data;

  return (
    <div className="flex min-h-screen flex-col bg-dark text-white lg:h-screen lg:overflow-hidden">
      <InfoScreenHeader location={location} isKiosk={isKiosk} />
      <InfoBanner banner={banner} />

      <main className="grid min-h-0 flex-1 grid-cols-1 gap-5 p-5 lg:grid-cols-12 xl:gap-6 xl:p-6">
        <div className="min-h-0 lg:col-span-6 xl:col-span-5">
          <UpcomingClassesCard classes={upcomingClasses} />
        </div>

        <div className="flex min-h-0 flex-col gap-5 lg:col-span-6 xl:col-span-7 xl:gap-6">
          <AnnouncementsCard announcements={announcements} />
          <HslStopsSection
            stops={hslState.stops}
            source={hslState.source}
            loading={hslState.loading}
            updatedAt={hslState.updatedAt}
          />
        </div>
      </main>
    </div>
  );
}

export default InfoScreen;
