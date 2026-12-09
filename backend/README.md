# Pulse Training & Boulder – palvelin (Express + MariaDB)

REST API, tietokanta ja kirjautuminen. Frontend (Vite build) tarjoillaan samasta palvelimesta kansiosta `public/`.

## Kansiorakenne

```
src/
  app.js                 Käynnistys: middlewaret, reitit, frontend
  config.js              Lukee .env-tiedoston
  api/
    index.js             Liittää kaikki reitit polkuun /api/v1
    routes/              Mikä URL kutsuu mitäkin funktiota
    controllers/         Tarkistaa syötteen, kutsuu mallia, palauttaa vastauksen
    models/              Vain SQL-kyselyt
  middlewares/
    authentication.js    JWT-kirjautuminen ja roolit (admin)
    rate-limit.js        Kirjautumisyritysten rajoitus
    error-handlers.js    Virheet yhtenäiseen JSON-muotoon
  utils/                 Apufunktiot (tietokanta, validointi, päivämäärät, HSL)
database/
  schema.sql             Taulut
  seed.sql               Esimerkkidata
scripts/
  create-admin.js        Luo ylläpitäjän
  smoke-test.js          64 automaattista testiä
test/test-requests.http  Käsin kokeiltavat pyynnöt (VS Code REST Client)
public/                  Frontendin build tänne
```

Pyyntö kulkee näin: **route → controller → model → tietokanta**.

## 1. Tietokanta (kerran)

Palvelimella (jos tietokanta ja käyttäjä on jo tehty, ohita ensimmäinen komento):

```bash
sudo mysql -u root
```
```sql
CREATE DATABASE kuntokeskus CHARACTER SET utf8mb4;
CREATE USER 'kuntokeskus_user'@'localhost' IDENTIFIED BY 'VAIHDA_SALASANA';
GRANT ALL ON kuntokeskus.* TO 'kuntokeskus_user'@'localhost';
EXIT;
```

Taulut ja esimerkkidata:

```bash
sudo mysql kuntokeskus < database/schema.sql
sudo mysql kuntokeskus < database/seed.sql
```

## 2. Asetukset

```bash
cp .env.sample .env
nano .env        # täytä DB_PASSWORD ja JWT_SECRET
```

JWT_SECRET voi olla mikä tahansa pitkä satunnainen jono, esim. `openssl rand -hex 32`.
**.env-tiedostoa ei koskaan viedä Gitiin** (se on `.gitignore`ssa).

## 3. Asennus ja ajo

```bash
npm install
npm run create-admin -- admin@pulse.fi SalasanaVähintään8 "Admin"
npm run dev            # kehitys, käynnistyy uudelleen tiedostomuutoksista
```

Kokeile: <http://127.0.0.1:3000/api/v1/health>

## 4. Testit

Palvelimen ollessa käynnissä toisessa terminaalissa:

```bash
ADMIN_EMAIL=admin@pulse.fi ADMIN_PASSWORD=SalasanaVähintään8 npm run test:api
```

Testit luovat tilauksia ja muokkaavat dataa, joten aja ne vain kehitystietokantaan.

## 5. Käyttöönotto Azure-palvelimella

1. Frontend: aja frontend-projektissa `npm run build` ja kopioi `dist/`-kansion sisältö tämän projektin `public/`-kansioon.
2. Kopioi tämä projekti palvelimelle (`git pull` tai `scp`), aja `npm install --omit=dev`.
3. Tee `.env` (NODE_ENV=production).
4. Käynnistä pm2:lla:
   ```bash
   npm run production
   pm2 save
   ```
5. Apache välittää liikenteen: `ProxyPass / http://127.0.0.1:3000/`
6. Tarkista: `https://OMA-DOMAIN/api/v1/health`

Päivitys: `git pull && npm install --omit=dev && pm2 restart pulse-api`

## API lyhyesti

Kaikki polut alkavat `/api/v1`. Vastaus on `{success: true, data}` tai `{success: false, error: {code, message, details}}`.

| Polku | Kuka |
|---|---|
| `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | kaikki / kirjautunut |
| `GET /locations`, `/classes`, `/products`, `/announcements` | kaikki |
| `POST/PUT/DELETE` samoihin | admin |
| `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel` | kirjautunut |
| `GET /admin/bookings`, `PATCH /admin/bookings/:id/status` | admin |
| `GET /kiosk/:locationId` | kaikki (aulanäyttö) |
| `GET /transit/:locationId` | kaikki (HSL, vaatii `DIGITRANSIT_API_KEY`) |

Täydelliset esimerkit: `test/test-requests.http`.
