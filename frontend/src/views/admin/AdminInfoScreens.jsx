import {useEffect, useState} from 'react';
import {useOutletContext, useSearchParams} from 'react-router';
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
 * Admin control desk for managing per-location lobby infoscreens, banners,
 * announcements, and up to 2 local HSL stops per gym location.
 *
 * @returns AdminInfoScreens view.
 */
function AdminInfoScreens() {
  const {adminState} = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const locations = adminState.locations || [];

  const initialSlug = searchParams.get('location') || locations[0]?.slug || 'helsinki';
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [screenData, setScreenData] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  // Banner form state
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');
  const [bannerSeverity, setBannerSeverity] = useState('info');
  const [bannerScope, setBannerScope] = useState('location');

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  // HSL stop search state
  const [stopQuery, setStopQuery] = useState('');
  const [stopResults, setStopResults] = useState([]);
  const [manualGtfsId, setManualGtfsId] = useState('');
  const [manualStopName, setManualStopName] = useState('');

  const selectedLocation =
    locations.find((loc) => loc.slug === selectedSlug) || locations[0] || null;
  const selectedToken = selectedLocation
    ? getTokenForLocationId(selectedLocation.id)
    : null;
  const tvUrl = selectedLocation
    ? getLocationInfoScreenUrl(selectedLocation, true)
    : null;

  useEffect(() => {
    let cancelled = false;

    const loadCurrentScreen = async () => {
      if (!selectedToken) {
        return;
      }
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

  const handleSelectLocation = (slug) => {
    setSelectedSlug(slug);
    setSearchParams({location: slug});
    setStatusMessage('');
  };

  const showFeedback = (text) => {
    setStatusMessage(text);
  };

  const handleCopyTvLink = async () => {
    if (!tvUrl) {
      return;
    }
    const fullUrl = `${window.location.origin}${tvUrl}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      showFeedback('Infonäytön linkki kopioitu leikepöydälle.');
    } catch {
      showFeedback(`Linkki: ${fullUrl}`);
    }
  };

  const handlePublishBanner = async (event) => {
    event.preventDefault();
    if (!bannerTitle.trim() && !bannerMessage.trim()) {
      return;
    }

    await publishBanner(bannerScope === 'all' ? null : selectedSlug, {
      title: bannerTitle,
      message: bannerMessage,
      severity: bannerSeverity,
      scope: bannerScope,
      locationId: selectedLocation?.id ?? null,
    });

    setBannerTitle('');
    setBannerMessage('');
    showFeedback(
      bannerScope === 'all'
        ? 'Banneri julkaistu kaikille toimipaikoille.'
        : 'Banneri julkaistu valitulle toimipaikalle.'
    );
  };

  const handleClearBanner = async (clearGlobal = false) => {
    await clearBanner(clearGlobal ? null : selectedSlug, screenData?.banner?.id);
    showFeedback(
      clearGlobal
        ? 'Kaikkien toimipaikkojen globaali banneri poistettu.'
        : 'Toimipaikan aktiivinen banneri poistettu.'
    );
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

    await saveAnnouncements(selectedSlug, next, {
      type: 'add',
      item: newItem,
      locationId: selectedLocation?.id ?? null,
    });
    setAnnTitle('');
    setAnnBody('');
    showFeedback('Tiedote lisätty infonäytölle.');
  };

  const handleRemoveAnnouncement = async (id) => {
    if (!screenData) {
      return;
    }
    const next = (screenData.announcements || []).filter((item) => item.id !== id);
    await saveAnnouncements(selectedSlug, next, {type: 'delete', id});
    showFeedback('Tiedote poistettu.');
  };

  const handleSearchStops = async (event) => {
    event.preventDefault();
    const res = await searchHslStops(stopQuery);
    setStopResults(res.stops || []);
  };

  const handleAddStop = async (stop) => {
    const current = screenData?.hslStops || [];
    if (current.length >= MAX_HSL_STOPS) {
      showFeedback(`Toimipaikalla voi olla enintään ${MAX_HSL_STOPS} pysäkkiä.`);
      return;
    }
    if (current.some((item) => item.gtfsId === stop.gtfsId)) {
      showFeedback('Valittu pysäkki on jo lisätty tälle toimipaikalle.');
      return;
    }

    await setLocationHslStops(
      selectedSlug,
      [...current, stop],
      selectedLocation?.id ?? null
    );
    showFeedback(`HSL-pysäkki "${stop.name}" lisätty infonäytölle.`);
  };

  const handleAddManualStop = async (event) => {
    event.preventDefault();
    if (!manualGtfsId.trim() || !manualStopName.trim()) {
      return;
    }
    await handleAddStop({
      gtfsId: manualGtfsId.trim(),
      name: manualStopName.trim(),
      code: '',
      platformCode: null,
    });
    setManualGtfsId('');
    setManualStopName('');
  };

  const handleRemoveStop = async (gtfsId) => {
    const current = screenData?.hslStops || [];
    await setLocationHslStops(
      selectedSlug,
      current.filter((item) => item.gtfsId !== gtfsId),
      selectedLocation?.id ?? null
    );
    showFeedback('HSL-pysäkki poistettu toimipaikalta.');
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
            Infonäytöt &amp; aula-TV:t
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Avaa toimipaikkakohtainen aula-TV, julkaise ilmoitusbannereita ja
            hallitse kunkin toimipaikan 2 HSL-pysäkkiä.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="light" onClick={handleCopyTvLink} className="border border-dark/20">
            Kopioi TV-linkki
          </Button>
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
      </div>

      {/* Location selector tabs */}
      <div className="flex flex-wrap gap-2">
        {locations.map((loc) => (
          <button
            key={loc.slug}
            type="button"
            onClick={() => handleSelectLocation(loc.slug)}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              selectedSlug === loc.slug
                ? 'bg-dark text-primary'
                : 'border border-black/10 bg-white text-dark hover:bg-gray-50'
            }`}
          >
            {loc.name}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {statusMessage}
        </div>
      )}

      {/* Banner management */}
      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-dark">
              Ilmoitusbanneri (aula-TV:n yläreuna)
            </h2>
            <p className="text-sm text-gray-500">
              Muutokset päivittyvät samassa selaimessa auki olevalle infonäytölle
              välittömästi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {screenData?.banner && (
              <Button
                variant="light"
                onClick={() =>
                  handleClearBanner(screenData.banner.scope === 'all')
                }
                className="border border-red-300 text-red-700!"
              >
                Poista aktiivinen banneri
              </Button>
            )}
          </div>
        </div>

        <div className="mb-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Nyt näkyvissä infonäytöllä
          </p>
          {screenData?.banner ? (
            <div className="overflow-hidden rounded-lg">
              <InfoBanner banner={screenData.banner} />
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Ei aktiivista banneria tälle toimipaikalle.
            </p>
          )}
        </div>

        <form onSubmit={handlePublishBanner} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="banner-title"
                className="mb-1 block text-sm font-medium"
              >
                Otsikko
              </label>
              <input
                id="banner-title"
                type="text"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Esim. Poikkeusaukiolo tai saunahuolto"
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="banner-severity"
                  className="mb-1 block text-sm font-medium"
                >
                  Taso
                </label>
                <select
                  id="banner-severity"
                  value={bannerSeverity}
                  onChange={(e) => setBannerSeverity(e.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
                >
                  <option value="info">Tiedote (vihreä)</option>
                  <option value="urgent">Kiireellinen (koralli)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="banner-scope"
                  className="mb-1 block text-sm font-medium"
                >
                  Kohdistus (Admin)
                </label>
                <select
                  id="banner-scope"
                  value={bannerScope}
                  onChange={(e) => setBannerScope(e.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
                >
                  <option value="location">Vain valittu toimipaikka</option>
                  <option value="all">Kaikki toimipaikat</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="banner-message"
              className="mb-1 block text-sm font-medium"
            >
              Viesti asiakkaille
            </label>
            <textarea
              id="banner-message"
              rows={2}
              value={bannerMessage}
              onChange={(e) => setBannerMessage(e.target.value)}
              placeholder="Lyhyt ja kaukaa luettava ilmoitusteksti..."
              required
              className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
            />
          </div>

          {previewBanner && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Esikatselu
              </p>
              <div className="overflow-hidden rounded-lg">
                <InfoBanner banner={previewBanner} />
              </div>
            </div>
          )}

          <Button type="submit">Julkaise banneri</Button>
        </form>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* HSL stops management (max 2) */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-dark">
                HSL-pysäkit ({currentStops.length} / {MAX_HSL_STOPS})
              </h2>
              <p className="text-sm text-gray-500">
                Jokaisella toimipaikalla voi näkyä enintään 2 lähintä pysäkkiä.
              </p>
            </div>
          </div>

          <ul className="mb-5 space-y-2.5">
            {currentStops.length === 0 ? (
              <li className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                Ei valittuja pysäkkejä. Hae ja lisää pysäkki alta.
              </li>
            ) : (
              currentStops.map((stop) => (
                <li
                  key={stop.gtfsId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 px-4 py-3"
                >
                  <div>
                    <p className="font-bold text-dark">{stop.name}</p>
                    <p className="text-xs text-gray-500">
                      {stop.gtfsId}
                      {stop.code ? ` · ${stop.code}` : ''}
                      {stop.platformCode ? ` · Laituri ${stop.platformCode}` : ''}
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
              ))
            )}
          </ul>

          <form onSubmit={handleSearchStops} className="mb-4 flex gap-2">
            <input
              type="text"
              value={stopQuery}
              onChange={(e) => setStopQuery(e.target.value)}
              placeholder="Hae HSL-pysäkkiä (esim. Kamppi, Tikkurila)..."
              className="flex-1 rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <Button type="submit">Hae</Button>
          </form>

          {stopResults.length > 0 && (
            <ul className="mb-5 divide-y divide-gray-100 rounded-lg border border-gray-200">
              {stopResults.map((stop) => (
                <li
                  key={stop.gtfsId}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-dark">{stop.name}</p>
                    <p className="text-xs text-gray-500">
                      {stop.code} ({stop.gtfsId})
                    </p>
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

          <form
            onSubmit={handleAddManualStop}
            className="border-t border-gray-200 pt-4"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Tai lisää GTFS-tunnuksella
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={manualGtfsId}
                onChange={(e) => setManualGtfsId(e.target.value)}
                placeholder="HSL:1040129"
                className="rounded-md border border-gray-300 p-2 text-sm"
              />
              <input
                type="text"
                value={manualStopName}
                onChange={(e) => setManualStopName(e.target.value)}
                placeholder="Pysäkin nimi"
                className="rounded-md border border-gray-300 p-2 text-sm"
              />
            </div>
            <Button
              type="submit"
              variant="light"
              disabled={currentStops.length >= MAX_HSL_STOPS}
              className="mt-2 border border-gray-300"
            >
              Lisää manuaalisesti
            </Button>
          </form>
        </section>

        {/* Announcements management */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            Toimipaikan tiedotteet
          </h2>
          <p className="mb-4 text-sm text-gray-500">
            Näkyvät infonäytön Tiedotteet-kortissa (3 uusinta).
          </p>

          <ul className="mb-5 space-y-2.5">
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
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Lisää uusi tiedote
            </p>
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

export default AdminInfoScreens;
