import {useEffect, useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import InfoBanner from '../../components/infoscreen/InfoBanner';
import {MAX_HSL_STOPS} from '../../data/infoscreen';
import {getLocationInfoScreenUrl} from '../../services/adminService';
import {searchHslStops} from '../../services/hslService';
import {
  clearBanner,
  fetchInfoScreenByToken,
  getTokenForLocationId,
  publishBanner,
  saveAnnouncements,
  setLocationHslStops,
  subscribeInfoScreenUpdates,
} from '../../services/infoscreenService';

/**
 * Frontdesk control view for the currently selected shift location's lobby infoscreen.
 * Unlike Admin, banner publishing is strictly scoped to the active shift location.
 *
 * @returns FrontdeskInfoScreen view.
 */
function FrontdeskInfoScreen() {
  const {activeLocation, activeLocationSlug} = useOutletContext();

  const [screenData, setScreenData] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');
  const [bannerSeverity, setBannerSeverity] = useState('info');

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  const [stopQuery, setStopQuery] = useState('');
  const [stopResults, setStopResults] = useState([]);

  const selectedToken = activeLocation?.id
    ? getTokenForLocationId(activeLocation.id)
    : null;
  const tvUrl = activeLocation
    ? getLocationInfoScreenUrl(activeLocation, true)
    : null;

  useEffect(() => {
    if (!selectedToken) {
      return undefined;
    }

    let cancelled = false;

    const loadCurrentScreen = async () => {
      const res = await fetchInfoScreenByToken(selectedToken);
      if (!cancelled) {
        setScreenData(res.data || null);
      }
    };

    loadCurrentScreen();
    const unsubscribe = subscribeInfoScreenUpdates(loadCurrentScreen);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [selectedToken]);

  const handlePublishBanner = async (event) => {
    event.preventDefault();
    if (!bannerTitle.trim() && !bannerMessage.trim()) {
      return;
    }

    await publishBanner(activeLocationSlug, {
      title: bannerTitle,
      message: bannerMessage,
      severity: bannerSeverity,
      scope: 'location',
      locationId: activeLocation?.id ?? null,
    });

    setBannerTitle('');
    setBannerMessage('');
    setStatusMessage(
      `Banneri julkaistu toimipaikan ${activeLocation?.name} aulanäytölle.`
    );
  };

  const handleClearBanner = async () => {
    await clearBanner(activeLocationSlug, screenData?.banner?.id);
    setStatusMessage('Toimipaikan aktiivinen banneri poistettu.');
  };

  const handleAddAnnouncement = async (event) => {
    event.preventDefault();
    if (!annTitle.trim() || !annBody.trim() || !screenData) {
      return;
    }

    const newItem = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      body: annBody.trim(),
      publishedAt: new Date().toISOString(),
    };
    const next = [newItem, ...(screenData.announcements || [])];

    await saveAnnouncements(activeLocationSlug, next, {
      type: 'add',
      item: newItem,
      locationId: activeLocation?.id ?? null,
    });
    setAnnTitle('');
    setAnnBody('');
    setStatusMessage('Tiedote lisätty aulanäytölle.');
  };

  const handleRemoveAnnouncement = async (id) => {
    if (!screenData) {
      return;
    }
    const next = (screenData.announcements || []).filter((item) => item.id !== id);
    await saveAnnouncements(activeLocationSlug, next, {type: 'delete', id});
    setStatusMessage('Tiedote poistettu.');
  };

  const handleSearchStops = async (event) => {
    event.preventDefault();
    const res = await searchHslStops(stopQuery);
    setStopResults(res.stops || []);
  };

  const handleAddStop = async (stop) => {
    const current = screenData?.hslStops || [];
    if (current.length >= MAX_HSL_STOPS) {
      setStatusMessage(
        `Toimipaikalla voi olla enintään ${MAX_HSL_STOPS} HSL-pysäkkiä.`
      );
      return;
    }
    if (current.some((item) => item.gtfsId === stop.gtfsId)) {
      setStatusMessage('Valittu pysäkki on jo lisätty.');
      return;
    }

    await setLocationHslStops(
      activeLocationSlug,
      [...current, stop],
      activeLocation?.id ?? null
    );
    setStatusMessage(`HSL-pysäkki "${stop.name}" lisätty.`);
  };

  const handleRemoveStop = async (gtfsId) => {
    const current = screenData?.hslStops || [];
    await setLocationHslStops(
      activeLocationSlug,
      current.filter((item) => item.gtfsId !== gtfsId),
      activeLocation?.id ?? null
    );
    setStatusMessage('HSL-pysäkki poistettu.');
  };

  const currentStops = screenData?.hslStops || [];
  const previewBanner =
    bannerTitle.trim() || bannerMessage.trim()
      ? {
          title: bannerTitle.trim(),
          message: bannerMessage.trim(),
          severity: bannerSeverity,
        }
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Infonäyttö – {activeLocation?.name}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Julkaise tai poista oman toimipaikan ilmoitusbanneri, hallitse
            tiedotteita ja valitse 2 lähintä HSL-pysäkkiä.
          </p>
        </div>

        {tvUrl && (
          <a
            href={tvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md bg-dark px-4 py-2 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
          >
            Avaa infonäyttö (TV) ↗
          </a>
        )}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {statusMessage}
        </div>
      )}

      {/* Banner management (location-scoped only) */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-dark">
              Toimipaikan ilmoitusbanneri
            </h2>
            <p className="text-sm text-gray-500">
              Julkaisu näkyy välittömästi {activeLocation?.name} -aulan
              infonäytöllä.
            </p>
          </div>
          {screenData?.banner && (
            <Button
              variant="light"
              onClick={handleClearBanner}
              className="border border-red-300 text-red-700!"
            >
              Poista aktiivinen banneri
            </Button>
          )}
        </div>

        <div className="mb-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Nyt näkyvissä
          </p>
          {screenData?.banner ? (
            <div className="overflow-hidden rounded-lg">
              <InfoBanner banner={screenData.banner} />
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Ei aktiivista banneria.
            </p>
          )}
        </div>

        <form onSubmit={handlePublishBanner} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label
                htmlFor="fd-banner-title"
                className="mb-1 block text-sm font-medium"
              >
                Otsikko
              </label>
              <input
                id="fd-banner-title"
                type="text"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Esim. Saunan huolto tai salimuutos"
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="fd-banner-severity"
                className="mb-1 block text-sm font-medium"
              >
                Taso
              </label>
              <select
                id="fd-banner-severity"
                value={bannerSeverity}
                onChange={(e) => setBannerSeverity(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option value="info">Tiedote (vihreä)</option>
                <option value="urgent">Kiireellinen (koralli)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="fd-banner-message"
              className="mb-1 block text-sm font-medium"
            >
              Viesti asiakkaille
            </label>
            <textarea
              id="fd-banner-message"
              rows={2}
              value={bannerMessage}
              onChange={(e) => setBannerMessage(e.target.value)}
              placeholder="Lyhyt ilmoitus aula-TV:lle..."
              required
              className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
            />
          </div>

          {previewBanner && (
            <div className="overflow-hidden rounded-lg">
              <InfoBanner banner={previewBanner} />
            </div>
          )}

          <Button type="submit">Julkaise banneri</Button>
        </form>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* HSL stops */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            HSL-pysäkit ({currentStops.length} / {MAX_HSL_STOPS})
          </h2>
          <p className="mb-4 text-sm text-gray-500">
            Valitse toimipaikan 2 lähintä pysäkkiä.
          </p>

          <ul className="mb-4 space-y-2.5">
            {currentStops.map((stop) => (
              <li
                key={stop.gtfsId}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 px-4 py-3"
              >
                <div>
                  <p className="font-bold text-dark">{stop.name}</p>
                  <p className="text-xs text-gray-500">
                    {stop.gtfsId}
                    {stop.code ? ` · ${stop.code}` : ''}
                  </p>
                </div>
                <Button
                  variant="light"
                  onClick={() => handleRemoveStop(stop.gtfsId)}
                  className="border border-gray-300 text-xs!"
                >
                  Poista
                </Button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSearchStops} className="mb-3 flex gap-2">
            <input
              type="text"
              value={stopQuery}
              onChange={(e) => setStopQuery(e.target.value)}
              placeholder="Hae HSL-pysäkkiä nimellä tai koodilla..."
              className="flex-1 rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <Button type="submit">Hae</Button>
          </form>

          {stopResults.length > 0 && (
            <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
              {stopResults.map((stop) => (
                <li
                  key={stop.gtfsId}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-dark">{stop.name}</p>
                    <p className="text-xs text-gray-500">{stop.code}</p>
                  </div>
                  <Button
                    disabled={currentStops.length >= MAX_HSL_STOPS}
                    onClick={() => handleAddStop(stop)}
                    className="px-3! py-1.5! text-xs!"
                  >
                    Lisää
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Announcements */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            Toimipaikan tiedotteet
          </h2>
          <p className="mb-4 text-sm text-gray-500">
            Ajankohtaiset nostot aulan infonäytöllä.
          </p>

          <ul className="mb-4 space-y-2.5">
            {(screenData?.announcements || []).map((ann) => (
              <li
                key={ann.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 p-3.5"
              >
                <div>
                  <p className="font-bold text-dark">{ann.title}</p>
                  <p className="mt-0.5 text-sm text-gray-600">{ann.body}</p>
                </div>
                <Button
                  variant="light"
                  onClick={() => handleRemoveAnnouncement(ann.id)}
                  className="shrink-0 border border-gray-300 text-xs!"
                >
                  Poista
                </Button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={handleAddAnnouncement}
            className="space-y-3 border-t border-gray-200 pt-4"
          >
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Tiedotteen otsikko"
              required
              className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Lyhyt kuvaus..."
              required
              className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <Button type="submit">Lisää tiedote</Button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default FrontdeskInfoScreen;
