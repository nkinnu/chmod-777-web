import Button from '../components/Button';
import LocationCard from '../components/LocationCard';
import locations from '../data/locations';

/**
 * Displays the public home page.
 *
 * @returns Home view.
 */
function Home() {
  return (
    <div className="space-y-10">
      <section className="bg-dark text-white rounded-lg p-12 text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold">
          Liiku omalla tavallasi.
        </h1>
        <p className="text-lg max-w-2xl mx-auto">
          Löydä itsellesi sopiva tapa liikkua. MoveIT tarjoaa monipuolisia
          treenimahdollisuuksia kaikentasoisille liikkujille.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button to="/jasenyys" variant="light" className="bg-primary!">
            Aloita liikkuminen
          </Button>
          <Button to="/treenit" variant="light">
            Tutustu treeneihin
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6">Tutustu palveluihimme</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="bg-white rounded-lg shadow-sm p-6 space-y-4">
            <h3 className="text-xl font-bold">Ohjatut treenit</h3>
            <p>
              Löydä itsellesi sopivat ryhmäliikuntatunnit ja tutustu
              monipuoliseen treenitarjontaamme.
            </p>
            <Button to="/treenit">Tutustu treeneihin</Button>
          </article>
          <article className="bg-white rounded-lg shadow-sm p-6 space-y-4">
            <h3 className="text-xl font-bold">Jäsenyydet</h3>
            <p>
              Valitse itsellesi sopiva jäsenyys ja nauti liikkumisesta omalla
              tavallasi.
            </p>
            <Button to="/jasenyys">Tutustu jäsenyyksiin</Button>
          </article>
          <article className="bg-white rounded-lg shadow-sm p-6 space-y-4">
            <h3 className="text-xl font-bold">Toimipaikat</h3>
            <p>
              Tutustu kuntokeskuksiimme ja löydä sinua lähinnä oleva
              toimipaikka.
            </p>
            <Button to="/toimipaikat">Näytä toimipaikat</Button>
          </article>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Löydä lähin toimipaikkasi</h2>
        <p>Tutustu toimipaikkoihimme ja niiden aukioloaikoihin.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
        </div>
        <div className="text-center">
          <Button to="/toimipaikat">Kaikki toimipaikat</Button>
        </div>
      </section>
    </div>
  );
}

export default Home;
