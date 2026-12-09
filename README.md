# MoveIT — Kuntokeskuksen verkkosovellus (CHMOD777)

MoveIT on monitoimipaikkaisen kuntokeskuksen (kuntosali, ryhmäliikunta ja kiipeily/boulderointi) kokonaisvaltainen web-sovellus, joka yhdistää asiakkaiden varausportaalin, henkilökunnan roolipohjaiset hallintanäkymät sekä toimipaikkojen aulatelevisioiden infonäytöt yhteen järjestelmään.

---

## Sisällysluettelo

1. [Sovelluksen idea, tarkoitus ja kohderyhmä](#sovelluksen-idea-tarkoitus-ja-kohderyhmä)
2. [Miksi sovellus on hyödyllinen](#miksi-sovellus-on-hyödyllinen)
3. [Sovelluksen toiminnallisuudet](#sovelluksen-toiminnallisuudet)
4. [Wireframe- ja mockup-kuvat](#wireframe--ja-mockup-kuvat)
5. [Teknologiat ja projektin rakenne](#teknologiat-ja-projektin-rakenne)
6. [Asennus ja paikallinen käyttöönotto](#asennus-ja-paikallinen-käyttöönotto)
7. [Testausohje ja testitunnukset](#testausohje-ja-testitunnukset)
8. [Kehitys ja tuki](#kehitys-ja-tuki)

---

## Sovelluksen idea, tarkoitus ja kohderyhmä

**Mitä sovellus tekee:**
MoveIT-sovellus tarjoaa yhden keskitetyn alustan kuntokeskusketjun arjen pyörittämiseen. Asiakkaat voivat selata eri toimipaikkojen ohjattuja tunteja, varata ja perua paikkoja, hallita jäsenyyttään ja päivittää omia tietojaan. Henkilökunta (vastaanotto, ohjaajat ja ylläpito) hallinnoi samoja tietoja roolipohjaisista näkymistä käsin, ja aulatiloissa pyörivät 16:9-infonäytöt näyttävät asiakkaille reaaliaikaiset alkavat tunnit, ajankohtaiset tiedotteet sekä lähimpien HSL-pysäkkien lähtöajat.

**Kohderyhmä:**
- **Kuntokeskuksen asiakkaat ja uudet kävijät:** haluavat varata ryhmäliikunta- ja kiipeilytunteja nopeasti, seurata omaa aikatauluaan ja hallita jäsenyyttään itsepalveluna.
- **Ohjaajat:** tarvitsevat selkeän näkymän omiin ohjattaviin tunteihin, osallistujiin, ensikertalaisiin ja asiakaspalautteisiin sekä mahdollisuuden lisätä ja hallita omia tuntejaan.
- **Vastaanotto / Frontdesk:** hoitaa toimipaikan päivittäistä asiakaspalvelua, välinevuokrien noutoja, tuntien täyttöasteen seurantaa sekä aulan infonäytön tiedotteita ja bannereita.
- **Ylläpito / Admin:** hallinnoi koko ketjun toimipaikkoja, saleja/tiloja, lukujärjestyksiä, henkilöstöä, jäseniä ja kaikkien keskusten infonäyttöjä.

---

## Miksi sovellus on hyödyllinen

- **Yksi järjestelmä kaikille rooleille:** Tuntivaraukset, jäsenyydet, salit, välinevuokrat ja aulan infonäytöt toimivat saman tietokannan päällä, jolloin muutokset (esim. uusi tunti tai hätätiedote) näkyvät heti kaikissa näkymissä.
- **Monitoimipaikkaisuus sisäänrakennettuna:** Jokaisella toimipaikalla (MoveIT Helsinki, Espoo, Vantaa) on omat salit, aukioloajat, tunnit, HSL-pysäkit ja suojatulla osoitteella avattava aulan TV-infonäyttö. Frontdesk-työntekijä voi myös vaihtaa aktiivisen työvuoron toimipaikkaa yhdellä valinnalla.
- **Turvallinen arkkitehtuuri:** Kaikki tietokantayhteydet, JWT-autentikaatio, bcrypt-salasanahashaus ja ulkoisten rajapintojen (HSL Digitransit) API-avaimet pidetään pelkästään backendissä — frontendiin ei tarvita `.env`-tiedostoa.

---

## Sovelluksen toiminnallisuudet

### Julkiset sivut
- **Etusivu (`/`)**: Esittely, toimipaikkojen tiedot ja pikaohjaukset tunteihin sekä jäsenyyksiin.
- **Ohjatut treenit (`/treenit`)**: Julkinen tuntitarjonta suodatettuna toimipaikan, kategorian ja ajankohdan mukaan.
- **Jäsenyys (`/jasenyys`)**: Jäsenyystasojen (`MoveIT`, `MoveIT+`, `MoveIT++`) vertailu.
- **Toimipaikat (`/toimipaikat`)**: Keskusten osoitteet, kuvaukset ja aukioloajat.
- **Kirjautuminen ja rekisteröityminen (`/kirjaudu`)**: Roolipohjainen ohjaus oikeaan näkymään kirjautumisen jälkeen sekä uuden asiakastilin luonti.

### Asiakasnäkymä (`/asiakas/*`)
- **Yleisnäkymä (`/asiakas`)**: Tulevat varatut tunnit, pikatoiminnot ja aktiivisen jäsenyyden tila.
- **Varaa tunti (`/asiakas/varaa`)**: Tuntien selaus, suodatus, vapaiden paikkojen reaaliaikainen seuranta ja lisäys varauskoriin.
- **Varauskori (`/asiakas/varauskori`)**: Valittujen tuntien tarkistus ja vahvistaminen tietokantaan.
- **Minun aikatauluni (`/asiakas/aikataulu`)**: Omat vahvistetut tunnit ja varausten peruutus (vapauttaa paikan heti).
- **Jäsenyyteni (`/asiakas/jasenyys`)**: Jäsenyyspaketin valinta ja aktivointi (tallentuu tietokantaan).
- **Omat tiedot / Profiili (`/asiakas/profiili`)**: Nimen, sähköpostin ja puhelinnumeron päivitys, salasanan vaihto (nykyisen salasanan tarkistuksella) sekä ilmoitusasetukset.

### Ohjaajan näkymä (`/ohjaaja/*`)
- **Yleisnäkymä (`/ohjaaja`)**: Päivän ja viikon tunnit, keskiarvoarviointi, tulevat ensikertalaiset ja pika-statistiikka.
- **Omat tunnit (`/ohjaaja/tunnit`)**: Omien tuntien tarkastelu, uuden tunnin lisääminen ja oman tunnin poistaminen.
- **Minun aikatauluni (`/ohjaaja/aikataulu`)**: Viikkonäkymä ohjattavista tunneista.
- **Osallistujat (`/ohjaaja/osallistujat`)**: Tuntikohtaiset osallistujalistat, ensikertalaiset ja ohjaajan muistiinpanot.
- **Palautteet (`/ohjaaja/palautteet`)**: Asiakasarviot, palautteet ja ohjaajien vertailu.
- **Asetukset (`/ohjaaja/asetukset`)**: Oman käyttäjätilin ja salasanan hallinta.

### Frontdesk / Vastaanotto (`/frontdesk/*`)
- **Työvuoron toimipaikan vaihto**: Yläpalkin valitsimella työntekijä voi vaihtaa toimipaikkaa vuoron mukaan.
- **Yleisnäkymä (`/frontdesk`)**: Oman toimipaikan päivän tunnit, kävijätilanne, avoimet noudot ja aulan infonäytön tila.
- **Tunnit (`/frontdesk/tunnit`)**: Toimipaikan tuntien täyttöaste ja aikataulut.
- **Vuokrat (`/frontdesk/vuokrat`)**: Välinevuokrien ja varusteiden noutojen sekä palautusten kuittaus.
- **Jäsenet (`/frontdesk/jasenet`)**: Asiakkaiden ja jäsenyyksien tarkastelu.
- **Infonäyttö (`/frontdesk/infonaytto`)**: Oman toimipaikan aulan TV-näytön bannerin julkaisu/poisto, tiedotteiden hallinta, 2 HSL-pysäkin määritys ja suora TV-näkymän avauslinkki.
- **Asetukset (`/frontdesk/asetukset`)**: Oman käyttäjätilin ja salasanan hallinta.

### Admin / Ylläpito (`/admin/*`)
- **Yleisnäkymä (`/admin`)**: Koko ketjun tilannekuva, käyttöasteet, tuntimäärät ja nopeat toiminnot.
- **Toimipaikat (`/admin/toimipaikat`)**: Toimipaikkojen luonti, muokkaus, aukioloaikojen päivitys sekä toimipaikkakohtaisten tilojen/salien hallinta.
- **Tunnit (`/admin/tunnit`)**: Kaikkien toimipaikkojen tuntien lisäys, muokkaus ja poisto.
- **Infonäytöt (`/admin/infonaytot`)**: Kaikkien toimipaikkojen infonäyttöjen keskitetty hallinta, bannerit, tiedotteet ja HSL-pysäkkiasetukset.
- **Vuokrat (`/admin/vuokrat`)**: Välinevaraston ja vuokrausten hallinta.
- **Jäsenet (`/admin/jasenet`)**: Kaikkien jäsenten hallinta.
- **Henkilöstö (`/admin/henkilosto`)**: Admin-, Frontdesk- ja Ohjaaja-käyttäjien hallinta ja lisääminen.
- **Asetukset (`/admin/asetukset`)**: Oman käyttäjätilin ja salasanan hallinta.

### Aulan Infonäyttö (`/infonaytto/:screenToken`)
- **16:9 tumma TV-teema**: Suunniteltu kuntokeskuksen aulaan koko ruudun näytöksi.
- **Suojattu osoite**: Jokaisella toimipaikalla on vaikeasti arvattava token-osoite (`screen_token`), joka avataan Admin- tai Frontdesk-näkymästä.
- **Sisältökortit**: Alkavat tunnit, toimipaikan ajankohtaiset tiedotteet, julkaistava info-/kiireellinen banneri sekä 2 toimipaikkakohtaista HSL-pysäkkiä reaaliaikaisine lähtöaikoineen (HSL Digitransit -rajapinta backendin kautta; automaattinen demo-fallback ilman API-avainta).

---

## Wireframe- ja mockup-kuvat

Sovelluksen rautalankamallit ja käyttöliittymäsuunnitelmat löytyvät Figmasta:

- **Figma (Kuntokeskus-app – CHMOD777):** [Avaa Figma-suunnitelma](https://www.figma.com/design/pnEgM6YOwabxrZJc4WGLmB/Kuntokeskus-app---CHMOD777?node-id=1-60&t=yZrO5YsUShO8muRA-1)

---

## Teknologiat ja projektin rakenne

| Osa-alue | Teknologiat |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router 8, Tailwind CSS v4 |
| **Backend** | Node.js (ESM), Express 5, `mysql2`, `bcryptjs`, `jsonwebtoken`, `express-rate-limit` |
| **Tietokanta** | MariaDB / MySQL (`utf8mb4`) |
| **Ulkoiset rajapinnat** | HSL Digitransit GraphQL API (backend-proxyn kautta) |
| **Tuotantoarkkitehtuuri** | Ubuntu 24 LTS + Apache reverse proxy (frontend ja `/api/v1` saman domainin alla) |

```text
chmod-777-web/
├── frontend/                  # React + Vite -käyttöliittymä
│   ├── src/
│   │   ├── components/        # Yhteiset ja roolikohtaiset komponentit & layoutit
│   │   ├── views/             # Sivunäkymät (julkinen, asiakas, admin, frontdesk, ohjaaja, infonäyttö)
│   │   ├── services/          # API-kutsujen käsittely (apiClient, adminService, infoscreenService, hslService)
│   │   └── data/              # Vakiot ja offline-fallback-data
│   └── vite.config.js         # Kehitysproxy /api -> http://127.0.0.1:3000
├── backend/                   # Express REST API (/api/v1)
│   ├── database/
│   │   ├── schema.sql         # Tietokantataulujen määrittely
│   │   └── seed.sql           # Kattava esimerkkidata ja demotunnukset
│   ├── scripts/               # create-admin.js ja smoke-test.js
│   └── src/                   # Reitit, kontrollerit, mallit ja middlewaret
└── README.md
```

---

## Asennus ja paikallinen käyttöönotto

### Esivaatimukset
- **Node.js** (v20 tai uudempi) ja **npm**
- **MariaDB** (macOS: `brew install mariadb`, Ubuntu/Debian: `sudo apt install mariadb-server`, Windows: MariaDB-asennuspaketti)

### 1. Kloonaa repositorio
```bash
git clone https://github.com/nkinnu/chmod-777-web
cd chmod-777-web
```

### 2. Käynnistä MariaDB ja luo tietokanta
Käynnistä tietokantapalvelin:
- **macOS (Homebrew):** `brew services start mariadb`
- **Ubuntu / Linux:** `sudo systemctl enable --now mariadb`

Avaa MariaDB-konsoli (`mariadb -u root` tai Ubuntu: `sudo mariadb`) ja aja seuraavat komennot (vaihda `OMA_SALASANA` haluamaksesi):
```sql
CREATE DATABASE IF NOT EXISTS kuntokeskus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'kuntokeskus_user'@'127.0.0.1' IDENTIFIED BY 'OMA_SALASANA';
CREATE USER IF NOT EXISTS 'kuntokeskus_user'@'localhost' IDENTIFIED BY 'OMA_SALASANA';
GRANT ALL PRIVILEGES ON kuntokeskus.* TO 'kuntokeskus_user'@'127.0.0.1';
GRANT ALL PRIVILEGES ON kuntokeskus.* TO 'kuntokeskus_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Tuo tietokantarakenne ja esimerkkidata
Aja projektin juurihakemistossa:
```bash
mariadb -u root kuntokeskus < backend/database/schema.sql
mariadb -u root kuntokeskus < backend/database/seed.sql
```
*(Ubuntu-palvelimella käytä komentoa `sudo mariadb kuntokeskus < ...`.)*

### 4. Konfiguroi ja asenna backend
```bash
cd backend
cp .env.sample .env
npm install
```

Muokkaa tiedostoa `backend/.env` vastaamaan omaa ympäristöäsi (älä koskaan commitoi `.env`-tiedostoa versiohallintaan):
```dotenv
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_USER=kuntokeskus_user
DB_PASSWORD=OMA_SALASANA
DB_NAME=kuntokeskus

# Luo satunnainen avain esim. komennolla: openssl rand -hex 32
JWT_SECRET=VAIHDA_PITKA_SATUNNAINEN_MERKKIJONO
JWT_EXPIRES_IN=1d

# Valinnainen: HSL Digitransit API-avain (ilman avainta infonäyttö käyttää mock-aikatauluja)
DIGITRANSIT_API_KEY=

# Kehitysympäristön CORS
CORS_ORIGINS=http://localhost:5173
```

### 5. Asenna frontend
Frontend ei vaadi omaa `.env`-tiedostoa — Vite ohjaa `/api`-pyynnöt kehityksessä automaattisesti osoitteeseen `http://127.0.0.1:3000` (halutessasi voit silti yliajaa osoitteen `VITE_API_URL`-muuttujalla).
```bash
cd ../frontend
npm install
```

### 6. Käynnistä sovellus
Avaa kaksi terminaalia projektin juurihakemistoon:

**Terminaali 1 — Backend (`http://127.0.0.1:3000`):**
```bash
cd backend
npm run dev
```

Tarkista halutessasi, että API vastaa:
```bash
curl http://127.0.0.1:3000/api/v1/health
# Odotettu vastaus: {"success":true,"data":{"status":"ok"}}
```

**Terminaali 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

Avaa selain osoitteessa `http://localhost:5173`.

---

## Testausohje ja testitunnukset

`backend/database/seed.sql` luo valmiiksi 3 toimipaikkaa (MoveIT Helsinki, Espoo, Vantaa), 11 tilaa/salia, 31 tuntia kaikille viikonpäiville, tuotteet, tiedotteet, bannerit sekä valmiit testitunnukset kaikille rooleille.

### Valmiit testitunnukset
Kaikkien esimerkkikäyttäjien salasana on **`Salasana123`**:

| Rooli | Sähköposti | Oletusnäkymä kirjautumisen jälkeen |
| :--- | :--- | :--- |
| **Asiakas** | `aino@example.fi` *(myös `joonas@example.fi`, `katriina@example.fi`)* | `/asiakas` |
| **Ohjaaja** | `ohjaaja@moveit.fi` *(myös `sami.ohjaaja@moveit.fi`, `ville.ohjaaja@moveit.fi`)* | `/ohjaaja` |
| **Frontdesk** | `frontdesk@moveit.fi` *(myös `frontdesk.espoo@moveit.fi`, `frontdesk.vantaa@moveit.fi`)* | `/frontdesk` |
| **Admin** | `admin@moveit.fi` | `/admin` |

---

### Suositeltu testauspolku (jotta kaikki toiminnallisuudet löytyvät)

#### 1. Julkinen sivusto ja rekisteröityminen
1. Selaa etusivua (`/`), ohjattuja treenejä (`/treenit`), jäsenyyksiä (`/jasenyys`) ja toimipaikkoja (`/toimipaikat`).
2. Siirry sivulle `/kirjaudu` ja kokeile halutessasi uuden asiakastilin rekisteröintiä **Rekisteröidy**-näkymän kautta.

#### 2. Asiakasnäkymä (`aino@example.fi` / `Salasana123`)
1. Tarkista **Yleisnäkymä** (`/asiakas`): näet tulevat varaukset, pikatoiminnot ja aktiivisen jäsenyyden.
2. Avaa **Varaa tunti** (`/asiakas/varaa`): suodata tunteja, lisää yksi tai useampi tunti koriin ja vahvista varaus **Varauskorissa** (`/asiakas/varauskori`). Huomaa, että vapaiden paikkojen määrä päivittyy heti.
3. Avaa **Minun aikatauluni** (`/asiakas/aikataulu`): näet varatun tunnin ja voit perua sen — paikka vapautuu heti takaisin tarjontaan.
4. Avaa **Jäsenyyteni** (`/asiakas/jasenyys`): vaihda jäsenyystasoa ja päivitä sivu (`F5`) varmistaaksesi, että valinta tallentui MariaDB:hen.
5. Avaa **Omat tiedot** (`/asiakas/profiili`) tai yläpalkin **Profiili**-painike: päivitä nimi tai puhelinnumero ja kokeile salasanan vaihtoa (tarkistaa nykyisen salasanan ja tallentaa bcrypt-hashin kantaan).

#### 3. Ohjaajan näkymä (`ohjaaja@moveit.fi` / `Salasana123`)
1. Kirjaudu ulos ja kirjaudu sisään ohjaajan tunnuksilla -> ohjautuu `/ohjaaja`-näkymään.
2. Tarkista **Yleisnäkymä** ja **Minun aikatauluni** (`/ohjaaja/aikataulu`).
3. Avaa **Omat tunnit** (`/ohjaaja/tunnit`): lisää itsellesi uusi tunti lomakkeella (valitse toimipaikka, sali, kesto minuutteina jne.) ja testaa myös oman tunnin poistamista.
4. Tarkista **Osallistujat** (`/ohjaaja/osallistujat`), **Palautteet** (`/ohjaaja/palautteet`) ja **Asetukset** (`/ohjaaja/asetukset`).

#### 4. Frontdesk / Vastaanotto (`frontdesk@moveit.fi` / `Salasana123`)
1. Kirjaudu sisään vastaanoton tunnuksilla -> ohjautuu `/frontdesk`-näkymään.
2. Kokeile **Toimipaikka**-valitsinta yläpalkin vasemmasta reunasta (esim. MoveIT Helsinki -> MoveIT Espoo) ja huomaa, miten tunnit, vuokrat ja infonäytön tiedot vaihtuvat valitun toimipaikan mukaan.
3. Avaa **Vuokrat** (`/frontdesk/vuokrat`) ja kuittaa välinevuokraus noudetuksi tai palautetuksi.
4. Avaa **Infonäyttö** (`/frontdesk/infonaytto`): julkaise banneri (esim. kiireellinen ilmoitus), lisää tiedote, tarkista HSL-pysäkkikoodit ja klikkaa **Avaa infonäyttö (TV) ↗**.

#### 5. Aulan Infonäyttö (`/infonaytto/:screenToken`)
1. Infonäyttö aukeaa uuteen välilehteen tummassa 16:9-näkymässä suojatulla token-osoitteella.
2. Varmista, että julkaisemasi banneri, toimipaikan alkavat tunnit, tiedotteet ja 2 HSL-pysäkin lähdöt näkyvät näytöllä.
3. Palaa Frontdesk- tai Admin-näkymään ja poista banneri -> infonäyttö päivittyy.

#### 6. Admin / Ylläpito (`admin@moveit.fi` / `Salasana123`)
1. Kirjaudu sisään ylläpitäjän tunnuksilla -> ohjautuu `/admin`-näkymään.
2. Avaa **Toimipaikat** (`/admin/toimipaikat`): kokeile uuden toimipaikan tai uuden salin/tilan lisäämistä ja aukioloaikojen muokkaamista.
3. Avaa **Tunnit** (`/admin/tunnit`), **Infonäytöt** (`/admin/infonaytot`), **Vuokrat** (`/admin/vuokrat`), **Jäsenet** (`/admin/jasenet`) ja **Henkilöstö** (`/admin/henkilosto`) — kaikki ketjun hallintatoiminnot löytyvät täältä.

#### 7. Automaattiset tarkistukset (CLI)
**Backendin API-savutestit** (backendin ollessa käynnissä):
```bash
cd backend
ADMIN_EMAIL=admin@moveit.fi ADMIN_PASSWORD=Salasana123 npm run test:api
```

**Frontendin lint ja tuotantobuild:**
```bash
cd frontend
npm run lint
npm run build
```

**Tietokannan nollaus alkutilaan (kehityksessä):**
```bash
mariadb -u root -e "DROP DATABASE IF EXISTS kuntokeskus; CREATE DATABASE kuntokeskus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mariadb -u root kuntokeskus < backend/database/schema.sql
mariadb -u root kuntokeskus < backend/database/seed.sql
```

---

## Kehitys ja tuki

- **Koodityyli:** Sekä `frontend/` että `backend/` sisältävät omat ESLint-konfiguraationsa; yhteiset Prettier- ja EditorConfig-asetukset sijaitsevat projektin juuressa.
- **Ylläpito ja tiimi:** CHMOD777-projektiryhmä (Metropolia AMK).
- **Ongelmatilanteet ja parannusehdotukset:** Jos kohtaat virheen tai asennusongelman, avaa GitHub Issue tähän repositorioon tai ole yhteydessä projektitiimiin.
