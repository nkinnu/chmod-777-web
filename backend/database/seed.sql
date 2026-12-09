SET NAMES utf8mb4;
-- Rich showcase seed data for MoveIT (CHMOD777). Run ONCE after schema.sql:
--   mariadb -u root kuntokeskus < backend/database/seed.sql
--
-- Demo accounts password for all seeded users: Salasana123
--   Admin:     admin@moveit.fi
--   Frontdesk: frontdesk@moveit.fi (Helsinki), frontdesk.espoo@moveit.fi, frontdesk.vantaa@moveit.fi
--   Ohjaaja:   ohjaaja@moveit.fi (Helsinki), sami.ohjaaja@moveit.fi, ville.ohjaaja@moveit.fi
--   Customer:  aino@example.fi, joonas@example.fi, katriina@example.fi, olli@example.fi, veera@example.fi, markus@example.fi

INSERT INTO locations
 (slug, name, address, description_fi, description_en, opening_hours, hsl_stop_id, hsl_stop_id_2, screen_token, daily_capacity, occupancy_percent) VALUES
('helsinki', 'MoveIT Helsinki', 'Ratapihantie 13, 00520 Helsinki',
 'Monipuolinen kuntokeskus, ryhmäliikuntasalit ja boulder-alue Helsingin sydämessä.',
 'Full-service gym, group studios, and bouldering area in central Helsinki.',
 'Ma-Pe 05.00-24.00, La 07.00-24.00, Su 09.00-24.00',
 'HSL:1040129', 'HSL:1020601', 'f4c9a2e7b81d4e60a3f5c912d84e7b10', 240, 68),
('espoo', 'MoveIT Espoo', 'Leppävaarankatu 7, 02600 Espoo',
 'Moderni treenikeskus toiminnallisen harjoittelun alueella, studiolla ja kiipeilyseinällä.',
 'Modern fitness centre with functional training zone, studio, and climbing wall.',
 'Ma-Pe 06.00-23.00, La 08.00-22.00, Su 09.00-22.00',
 'HSL:2111203', 'HSL:2111551', '9b2e6d41c7a54f83b109e6d2a4c8f351', 190, 54),
('vantaa', 'MoveIT Vantaa', 'Asematie 4, 01300 Vantaa',
 'Valoisa kuntokeskus Tikkurilassa: voima-alue, ryhmäliikunta, spinning ja köysikiipeily.',
 'Bright gym in Tikkurila featuring strength zone, group classes, spinning, and rope climbing.',
 'Ma-Pe 06.00-24.00, La 07.00-23.00, Su 09.00-23.00',
 'HSL:4611214', 'HSL:4611502', '3e8a1c59d4b247f69e02a7c5b1d9e482', 180, 46);

INSERT INTO location_rooms (location_id, name, type, capacity) VALUES
(1, 'Sali 1', 'Ryhmäliikunta', 25),
(1, 'Sali 2', 'Voima', 24),
(1, 'Sali 3', 'Jooga & Liikkuvuus', 20),
(1, 'Spinning-sali', 'Pyöräily', 28),
(1, 'Boulder-halli', 'Boulder', 18),
(2, 'Toiminnallinen alue', 'Voima & CrossTraining', 18),
(2, 'Studio A', 'Pilates & Jooga', 16),
(2, 'Kiipeilyseinä', 'Köysikiipeily', 12),
(3, 'Sali 1', 'Ryhmäliikunta', 22),
(3, 'Sali 2', 'Tanssi & Jooga', 24),
(3, 'Boulder-seinä', 'Boulder', 16);

-- Bcrypt hash ($2b$10$) for "Salasana123"
INSERT INTO users
 (name, email, phone, password_hash, role, home_location_id, shift_status, membership_plan, membership_status) VALUES
('Laura Mäkinen', 'admin@moveit.fi', '040 555 0101', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'admin', NULL, 'Paikalla', NULL, 'Aktiivinen'),
('Jenni Räsänen', 'frontdesk@moveit.fi', '040 555 0201', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'frontdesk', 1, 'Paikalla', NULL, 'Aktiivinen'),
('Noora Koivisto', 'frontdesk.espoo@moveit.fi', '040 555 0202', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'frontdesk', 2, 'Paikalla', NULL, 'Aktiivinen'),
('Henri Salmi', 'frontdesk.vantaa@moveit.fi', '040 555 0203', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'frontdesk', 3, 'Paikalla', NULL, 'Aktiivinen'),
('Mikko Virtanen', 'ohjaaja@moveit.fi', '040 555 0301', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'ohjaaja', 1, 'Vuorossa', NULL, 'Aktiivinen'),
('Anna Korhonen', 'anna.ohjaaja@moveit.fi', '040 555 0302', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'ohjaaja', 1, 'Paikalla', NULL, 'Aktiivinen'),
('Sami Laine', 'sami.ohjaaja@moveit.fi', '040 555 0303', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'ohjaaja', 2, 'Vuorossa', NULL, 'Aktiivinen'),
('Emilia Koskinen', 'emilia.ohjaaja@moveit.fi', '040 555 0304', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'ohjaaja', 2, 'Paikalla', NULL, 'Aktiivinen'),
('Ville Heikkinen', 'ville.ohjaaja@moveit.fi', '040 555 0305', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'ohjaaja', 3, 'Vapaalla', NULL, 'Aktiivinen'),
('Aino Nieminen', 'aino@example.fi', '040 123 4567', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 1, 'Paikalla', 'VIP', 'Aktiivinen'),
('Joonas Salonen', 'joonas@example.fi', '045 234 5678', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 1, 'Paikalla', 'Plus', 'Aktiivinen'),
('Katriina Hämäläinen', 'katriina@example.fi', '050 345 6789', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 2, 'Paikalla', 'Perus', 'Aktiivinen'),
('Olli Rantanen', 'olli@example.fi', '040 987 6543', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 2, 'Paikalla', 'Plus', 'Tauolla'),
('Veera Lehtonen', 'veera@example.fi', '044 555 1212', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 3, 'Paikalla', 'VIP', 'Aktiivinen'),
('Markus Turunen', 'markus@example.fi', '041 666 7890', '$2b$10$71rEIX9R4LUnwklOETzEBOH/DtO0W1PH7I0XgCYYuZAB3FYYKZ8G.', 'customer', 3, 'Paikalla', 'Perus', 'Aktiivinen');

-- Classes across ALL 7 weekdays and ALL 3 MoveIT locations
INSERT INTO classes
 (location_id, room_id, room_name, title_fi, title_en, description_fi, description_en, instructor, weekday, start_time,
  duration_minutes, category, level, price, capacity,
  is_beginner_friendly, is_equipment_included, is_wheelchair_accessible) VALUES
-- MoveIT Helsinki (location_id = 1)
(1, 3, 'Sali 3', 'Aamujooga', 'Morning Yoga', 'Rauhallinen ja avaava aamujooga kaikille tasoille.', 'Calm opening morning yoga for all levels.', 'Anna Korhonen', 'monday', '07:30:00', 60, 'yoga', 'all', 12.00, 20, 1, 1, 1),
(1, 1, 'Sali 1', 'HIIT Intervalli', 'HIIT Interval', 'Tehokas 45 minuutin syketreeni ja kestävyysintervallit.', 'High-intensity 45-minute conditioning session.', 'Mikko Virtanen', 'monday', '16:30:00', 45, 'spinning', 'intermediate', 14.00, 25, 0, 1, 1),
(1, 2, 'Sali 2', 'BodyPump', 'BodyPump', 'Koko kehon levytankotreeni voiman ja kestävyyden kehittämiseen.', 'Full-body barbell workout for strength and endurance.', 'Laura Mäkinen', 'monday', '18:00:00', 60, 'gym', 'all', 14.00, 24, 1, 1, 1),
(1, 5, 'Boulder-halli', 'Boulder Alkeet & Tekniikka', 'Bouldering Basics', 'Opi kiipeilyn perusotteet, jalkatyö ja turvallinen alastulo.', 'Learn basic holds, footwork, and safe landing.', 'Mikko Virtanen', 'tuesday', '17:30:00', 75, 'boulder', 'beginner', 18.00, 18, 1, 0, 1),
(1, 4, 'Spinning-sali', 'Spinning Power 45', 'Spinning Power 45', 'Energisoiva pyöräilytunti vaihtuvilla vastuksilla.', 'Energizing cycling workout with varied resistance.', 'Mikko Virtanen', 'tuesday', '19:00:00', 45, 'spinning', 'all', 12.00, 28, 1, 1, 1),
(1, 3, 'Sali 3', 'Jooga Flow', 'Yoga Flow', 'Dynaaminen vinyasa-jooga liikkuvuuden ja tasapainon tueksi.', 'Dynamic vinyasa yoga for mobility and balance.', 'Anna Korhonen', 'wednesday', '15:30:00', 60, 'yoga', 'all', 14.00, 20, 1, 1, 1),
(1, 2, 'Sali 2', 'Core & Voima', 'Core & Strength', 'Keskivartalon hallintaa ja perusvoimaharjoittelua.', 'Core stability and functional strength training.', 'Mikko Virtanen', 'wednesday', '17:15:00', 60, 'gym', 'all', 12.00, 24, 1, 1, 1),
(1, 4, 'Spinning-sali', 'Sisäpyöräily Sprint', 'Indoor Cycling Sprint', 'Napakka 45 minuutin intervallipyöräily.', 'Crisp 45-minute sprint interval cycling.', 'Mikko Virtanen', 'wednesday', '18:30:00', 45, 'spinning', 'intermediate', 12.00, 28, 0, 1, 1),
(1, 1, 'Sali 1', 'Lounas-HIIT 30', 'Lunch HIIT 30', 'Nopea ja tehokas puolen tunnin treeni keskellä päivää.', 'Fast and effective 30-minute midday workout.', 'Mikko Virtanen', 'thursday', '12:00:00', 30, 'gym', 'all', 10.00, 25, 1, 1, 1),
(1, 5, 'Boulder-halli', 'Boulder Pro-sessio', 'Bouldering Pro Session', 'Haastavia ongelmia kokeneemmille kiipeilijöille.', 'Challenging boulder problems for experienced climbers.', 'Mikko Virtanen', 'thursday', '18:00:00', 90, 'boulder', 'pro', 20.00, 16, 0, 0, 0),
(1, 3, 'Sali 3', 'Kehonhuolto & Venyttely', 'Mobility & Stretch', 'Rauhallinen palauttava tunti työpäivän päätteeksi.', 'Calm restorative session after work.', 'Anna Korhonen', 'friday', '16:30:00', 60, 'yoga', 'all', 12.00, 20, 1, 1, 1),
(1, 2, 'Sali 2', 'Perjantai-BodyPump', 'Friday BodyPump', 'Viikonlopun startti koko kehon voimatreenillä.', 'Kick off the weekend with a full-body strength session.', 'Laura Mäkinen', 'friday', '18:00:00', 60, 'gym', 'all', 14.00, 24, 1, 1, 1),
(1, 4, 'Spinning-sali', 'Lauantai-Spinning 60', 'Saturday Spinning 60', 'Pitkä peruskestävyyspyöräily hyvällä musiikilla.', 'Endurance cycling session with great music.', 'Mikko Virtanen', 'saturday', '10:30:00', 60, 'spinning', 'all', 14.00, 28, 1, 1, 1),
(1, 3, 'Sali 3', 'Sunnuntain Yin-jooga', 'Sunday Yin Yoga', 'Syvävenyttävä ja rauhoittava sunnuntaijooga.', 'Deep stretching restorative Sunday yoga.', 'Anna Korhonen', 'sunday', '16:00:00', 75, 'yoga', 'all', 14.00, 20, 1, 1, 1),

-- MoveIT Espoo (location_id = 2)
(2, 6, 'Toiminnallinen alue', 'Kahvakuula', 'Kettlebell', 'Monipuolinen voima- ja syketreeni kahvakuulilla.', 'Full-body strength and cardio with kettlebells.', 'Sami Laine', 'monday', '17:00:00', 45, 'gym', 'all', 12.00, 18, 1, 1, 1),
(2, 7, 'Studio A', 'Pilates', 'Pilates', 'Syvien lihasten vahvistusta ja ryhdin huoltoa.', 'Deep core strengthening and posture focus.', 'Emilia Koskinen', 'tuesday', '16:30:00', 55, 'yoga', 'all', 14.00, 16, 1, 1, 1),
(2, 8, 'Kiipeilyseinä', 'Köysikiipeily Perusteet', 'Rope Climbing Basics', 'Varmistustekniikka ja ensimmäiset köysireitit.', 'Belaying technique and first top-rope routes.', 'Sami Laine', 'tuesday', '18:00:00', 90, 'rope', 'beginner', 22.00, 12, 1, 0, 0),
(2, 6, 'Toiminnallinen alue', 'CrossTraining', 'CrossTraining', 'Monipuolinen toiminnallinen kiertoharjoittelu.', 'Functional high-energy circuit training.', 'Sami Laine', 'wednesday', '17:30:00', 60, 'gym', 'intermediate', 15.00, 18, 0, 1, 1),
(2, 7, 'Studio A', 'Venyttely & Rentoutus', 'Stretch & Relax', 'Rauhallinen liikkuvuusharjoitus kaikille.', 'Gentle mobility and relaxation for everyone.', 'Emilia Koskinen', 'wednesday', '19:00:00', 45, 'yoga', 'all', 12.00, 16, 1, 1, 1),
(2, 6, 'Toiminnallinen alue', 'Voimapiiri', 'Strength Circuit', 'Lihaskuntoa vapailla painoilla ja oman kehon painolla.', 'Strength training with free weights and bodyweight.', 'Sami Laine', 'thursday', '17:45:00', 50, 'gym', 'all', 14.00, 18, 1, 1, 1),
(2, 7, 'Studio A', 'Aamupilates', 'Morning Pilates', 'Virkeä startti perjantaihin keskivartalotreenillä.', 'Fresh start to Friday with core-focused pilates.', 'Emilia Koskinen', 'friday', '08:00:00', 50, 'yoga', 'all', 12.00, 16, 1, 1, 1),
(2, 8, 'Kiipeilyseinä', 'Viikonlopun Köysisessio', 'Weekend Rope Session', 'Ohjattua yläköysikiipeilyä reittivinkeillä.', 'Guided top-rope climbing with route coaching.', 'Sami Laine', 'saturday', '13:00:00', 75, 'rope', 'all', 20.00, 12, 1, 0, 0),
(2, 7, 'Studio A', 'Sunnuntain Jooga & Core', 'Sunday Yoga & Core', 'Tasapainoinen yhdistelmä liikkuvuutta ja tukilihaksia.', 'Balanced mix of mobility and core stability.', 'Emilia Koskinen', 'sunday', '15:00:00', 60, 'yoga', 'all', 14.00, 16, 1, 1, 1),

-- MoveIT Vantaa (location_id = 3)
(3, 9, 'Sali 1', 'Kiertoharjoittelu', 'Circuit Training', 'Helposti seurattava koko kehon lihaskuntotunti.', 'Accessible full-body strength circuit.', 'Ville Heikkinen', 'monday', '16:30:00', 50, 'gym', 'all', 12.00, 22, 1, 1, 1),
(3, 10, 'Sali 2', 'Zumba & Cardio', 'Zumba & Cardio', 'Rytmikäs ja hauska kestävyystunti.', 'Fun rhythmic cardio session.', 'Anna Korhonen', 'tuesday', '17:30:00', 55, 'spinning', 'all', 12.00, 24, 1, 1, 1),
(3, 9, 'Sali 1', 'Core & Selkä', 'Core & Back', 'Selän hyvinvointia ja keskivartalon tukilihaksia.', 'Back health and deep core conditioning.', 'Ville Heikkinen', 'wednesday', '17:00:00', 45, 'gym', 'all', 12.00, 22, 1, 1, 1),
(3, 11, 'Boulder-seinä', 'Boulder-ilta', 'Boulder Evening', 'Ohjattu boulder-treeni tekniikkavinkeillä.', 'Guided bouldering session with technique tips.', 'Ville Heikkinen', 'wednesday', '18:30:00', 75, 'boulder', 'all', 18.00, 16, 1, 0, 1),
(3, 10, 'Sali 2', 'Yin-jooga', 'Yin Yoga', 'Syvävenyttävä ja palauttava iltajooga.', 'Restorative evening yin yoga.', 'Anna Korhonen', 'thursday', '18:15:00', 60, 'yoga', 'all', 14.00, 24, 1, 1, 1),
(3, 9, 'Sali 1', 'Perjantai-HIIT', 'Friday HIIT', 'Reipas syketreeni viikon päätteeksi.', 'Upbeat cardio conditioning to finish the week.', 'Ville Heikkinen', 'friday', '17:00:00', 45, 'spinning', 'intermediate', 12.00, 22, 0, 1, 1),
(3, 9, 'Sali 1', 'Kuntosalin Aloitusopastus', 'Gym Introduction', 'Laitteiden turvallinen käyttö ja treeniohjelman perusteet.', 'Safe equipment use and training fundamentals.', 'Ville Heikkinen', 'saturday', '11:00:00', 60, 'gym', 'beginner', 10.00, 15, 1, 1, 1),
(3, 10, 'Sali 2', 'Sunnuntain Liikkuvuus', 'Sunday Mobility', 'Avaava ja huoltava tunti alkavaan viikkoon.', 'Opening mobility class for the upcoming week.', 'Anna Korhonen', 'sunday', '14:30:00', 60, 'yoga', 'all', 12.00, 24, 1, 1, 1);

-- Products & equipment inventory with stock counts
INSERT INTO products
 (location_id, title_fi, title_en, category, price, requires_size_selection, total_stock, available_stock, available) VALUES
(NULL, 'Kiipeilykengät (Vuokra)', 'Climbing Shoes (Rental)', 'gear_rental', 5.00, 1, 30, 24, 1),
(NULL, 'Valjaat + Varmistuslaite', 'Harness + Belay Device', 'gear_rental', 4.00, 1, 20, 17, 1),
(NULL, 'Mankkapussi (Liitupussi)', 'Chalk Bag', 'gear_rental', 3.00, 0, 25, 22, 1),
(1, 'Nostovyö (nahka, S/M/L)', 'Lifting Belt (S/M/L)', 'gear_rental', 4.00, 1, 12, 9, 1),
(1, 'Sykevyö Polar H10', 'Heart Rate Sensor Polar H10', 'gear_rental', 5.00, 0, 15, 13, 1),
(2, 'Kahvakuulasetti 8–24 kg', 'Kettlebell Set 8–24 kg', 'gear_rental', 6.00, 0, 20, 18, 1),
(2, 'Studio A – yksityisvuoro (2 h)', 'Studio A Private Rental (2 h)', 'coaching', 49.00, 0, 1, 1, 1),
(3, 'Treenipyyhe + lukko -paketti', 'Towel & Locker Lock Pack', 'gear_rental', 3.50, 0, 40, 31, 1),
(3, 'Joogamatto Pro (Vuokra)', 'Yoga Mat Pro (Rental)', 'gear_rental', 3.00, 0, 25, 21, 1),
(NULL, '10 kerran sarjakortti', '10-Visit Pass', 'pass', 120.00, 0, 99, 99, 1),
(NULL, 'Opiskelijan kuukausikortti', 'Student Monthly Pass', 'pass', 39.00, 0, 99, 99, 1),
(1, 'Yksilövalmennus (60 min)', 'Personal Coaching (60 min)', 'coaching', 55.00, 0, 20, 18, 1);

-- Lobby banners (is_banner = 1) + per-location announcements (is_banner = 0)
INSERT INTO announcements
 (location_id, title_fi, title_en, message_fi, message_en, is_banner, severity, show_on_kiosk, is_active) VALUES
-- Banners
(1, 'Perjantain ryhmäliikuntamuutos', 'Friday group class update',
 'Klo 18.00 BodyPump pidetään tänään Salissa 2 lattiahuollon vuoksi. Tervetuloa mukaan!',
 '18:00 BodyPump takes place in Studio 2 today due to floor maintenance.', 1, 'info', 1, 1),
(2, 'Miesten saunan huoltokatko', 'Men''s sauna maintenance',
 'Miesten sauna on pois käytöstä kiukaan huollon vuoksi tänään klo 14–18. Pahoittelemme häiriötä!',
 'Men''s sauna is closed for stove maintenance today 14:00–18:00.', 1, 'urgent', 1, 1),
-- Helsinki announcements
(1, 'Saunat lämpimänä klo 16–22', 'Saunas warm 16:00–22:00',
 'Naisten ja miesten saunat lämmitetään arkisin klo 16 alkaen. Viikonloppuisin klo 12–21.',
 'Saunas are heated weekdays 16:00–22:00 and weekends 12:00–21:00.', 0, 'info', 1, 1),
(1, 'Muista hikipyyhe ja sisäkengät', 'Remember towel & indoor shoes',
 'Pidetään yhdessä laitteet ja salitilat siisteinä. Pyyhkeitä voi vuokrata vastaanotosta.',
 'Please keep equipment clean. Towels are available to rent at reception.', 0, 'info', 1, 1),
(1, 'Talvikauden lukujärjestys voimassa', 'Winter schedule is live',
 'Uudet aamujoogat ja tehokkaat 30 min lounastreenit nyt varattavissa omilla sivuilla.',
 'New morning yoga and 30-min lunch workouts are now open for booking.', 0, 'info', 1, 1),
-- Espoo announcements
(2, 'Maksuton pysäköinti 2 h', 'Free 2h parking',
 'Syötä rekisterinumerosi aulan pysäköintipäätteelle ennen treeniä.',
 'Register your licence plate at the lobby kiosk before working out.', 0, 'info', 1, 1),
(2, 'Uudet juoksumatot käytössä', 'New treadmills installed',
 'Cardio-alueelle on asennettu 6 uutta juoksumattoa. Kysy opastusta vastaanotosta.',
 '6 new treadmills are ready in the cardio zone.', 0, 'info', 1, 1),
(2, 'Ohjaajien esittelypäivä torstaina', 'Instructor intro day on Thursday',
 'Varaa maksuton 20 min treenikartoitus henkilökunnalta torstaina klo 15–19.',
 'Book a free 20-minute training check-in this Thursday 15:00–19:00.', 0, 'info', 1, 1),
-- Vantaa announcements
(3, 'Aamupala-smoothiet vastaanotosta', 'Morning smoothies at reception',
 'Arkipäivisin klo 7–10 tuore proteiinismoothie jäsenhintaan 4,50 €.',
 'Fresh protein smoothies weekdays 07:00–10:00 for €4.50.', 0, 'info', 1, 1),
(3, 'Kaveriviikko käynnissä', 'Bring-a-friend week',
 'Tuo ystävä veloituksetta treenaamaan kanssasi vastaanoton aukioloaikoina.',
 'Bring a friend for free during reception hours.', 0, 'info', 1, 1),
(3, 'Pukukaappien tyhjennys iltaisin', 'Empty day lockers nightly',
 'Muistathan tyhjentää päiväkaapit lähtiessäsi. Kaapit avataan yösiivouksen yhteydessä.',
 'Remember to empty day lockers before leaving.', 0, 'info', 1, 1),
-- Global welcome announcement
(NULL, 'Tervetuloa MoveITiin!', 'Welcome to MoveIT!',
 'Ensikertalaiset: kysy maksutonta sali- ja laiteopastusta vastaanotosta.',
 'First time here? Ask reception for a free gym introduction.', 0, 'info', 1, 1);

-- Sample upcoming bookings & rental pickups so Admin/Frontdesk queues have live data immediately
INSERT INTO bookings (user_id, location_id, class_id, event_date, pickup_code, status, total_price) VALUES
(11, 1, 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'HKI-101', 'prepared', 18.00),
(10, 1, 4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'HKI-102', 'received', 23.00),
(12, 2, 16, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'ESP-201', 'received', 26.00),
(14, 3, 25, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'VAN-301', 'received', 15.50);

INSERT INTO booking_items (booking_id, product_id, quantity, unit_price, notes) VALUES
(1, 4, 1, 4.00, 'Koko M'),
(2, 1, 1, 5.00, 'Koko 39'),
(3, 2, 1, 4.00, 'Koko S/M'),
(4, 8, 1, 3.50, 'Pyyhe + lukko');
