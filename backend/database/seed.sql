SET NAMES utf8mb4;
-- Example data for development and demos. Run ONCE, after schema.sql:
--   mysql -u <user> -p <database> < database/seed.sql
-- HSL stop ids below are examples: check the real ones in the Digitransit GraphiQL tool.

INSERT INTO locations (name, address, description_fi, description_en, opening_hours, hsl_stop_id, occupancy_percent) VALUES
('Pulse Pasila', 'Ratapihantie 13, 00520 Helsinki',
 'Boulder- ja köysikiipeilyhalli Pasilassa.', 'Bouldering and rope climbing hall in Pasila.',
 'Ma-Pe 06-22, La-Su 08-20', 'HSL:1220411', 65),
('Pulse Ruoholahti', 'Itämerenkatu 21, 00180 Helsinki',
 'Kuntosali ja ryhmäliikuntaa Ruoholahdessa.', 'Gym and group classes in Ruoholahti.',
 'Ma-Su 06-23', 'HSL:1140105', 40);

INSERT INTO classes
 (location_id, title_fi, title_en, description_fi, description_en, instructor, weekday, start_time,
  duration_minutes, category, level, price, capacity,
  is_beginner_friendly, is_equipment_included, is_wheelchair_accessible) VALUES
(1, 'Boulder Alkeet & Tekniikka', 'Bouldering Basics & Technique',
 'Opi kiipeilyn perusotteet, tasapaino ja turvallinen alastulo.', 'Learn basic grips, balance, and safe landing.',
 'Sara K.', 'wednesday', '17:30:00', 75, 'boulder', 'beginner', 18.00, 15, 1, 0, 1),
(1, 'Core & Mobility Kiipeilijöille', 'Core & Mobility for Climbers',
 'Keskivartalo- ja liikkuvuusharjoittelua kiipeilijän tarpeisiin.', 'Core and mobility training for climbers.',
 'Mikko V.', 'wednesday', '19:00:00', 60, 'gym', 'all', 12.00, 12, 1, 1, 1),
(1, 'Köysikiipeily Perusteet', 'Rope Climbing Basics',
 'Varmistustekniikka ja ensimmäiset köysireitit.', 'Belaying technique and your first rope routes.',
 'Sara K.', 'tuesday', '18:00:00', 90, 'rope', 'beginner', 22.00, 8, 1, 0, 0),
(1, 'Boulder Pro-sessio', 'Bouldering Pro Session',
 'Vaativia ongelmia kokeneille kiipeilijöille.', 'Hard problems for experienced climbers.',
 'Jari L.', 'friday', '18:30:00', 90, 'boulder', 'pro', 20.00, 10, 0, 0, 0),
(2, 'Aamujooga', 'Morning Yoga',
 'Rauhallinen aamujooga kaikille.', 'A calm morning yoga class for everyone.',
 'Laura P.', 'monday', '07:00:00', 60, 'yoga', 'all', 14.00, 20, 1, 1, 1),
(2, 'Spinning Intervalli', 'Spinning Intervals',
 'Intervallipohjainen spinning-tunti.', 'Interval-based spinning class.',
 'Mikko V.', 'thursday', '17:45:00', 45, 'spinning', 'intermediate', 12.00, 20, 0, 1, 1),
(2, 'Kuntosalin Aloitusopastus', 'Gym Introduction',
 'Laitteiden käyttö ja turvallinen treenaaminen.', 'How to use the equipment and train safely.',
 'Laura P.', 'saturday', '10:00:00', 60, 'gym', 'beginner', 10.00, 10, 1, 1, 1);

INSERT INTO products (location_id, title_fi, title_en, category, price, requires_size_selection, available) VALUES
(NULL, 'Kiipeilykengät (Vuokra)', 'Climbing Shoes (Rental)', 'gear_rental', 5.00, 1, 1),
(NULL, 'Valjaat + Varmistuslaite', 'Harness + Belay Device', 'gear_rental', 4.00, 1, 1),
(NULL, 'Mankkapussi (Liitupussi)', 'Chalk Bag', 'gear_rental', 3.00, 0, 1),
(NULL, '10 kerran sarjakortti', '10-Visit Pass', 'pass', 120.00, 0, 1),
(NULL, 'Opiskelijan kuukausikortti', 'Student Monthly Pass', 'pass', 39.00, 0, 1),
(1, 'Henkilökohtainen valmennus (60 min)', 'Personal Coaching (60 min)', 'coaching', 55.00, 0, 1);

INSERT INTO announcements (location_id, title_fi, title_en, message_fi, message_en) VALUES
(1, 'Boulder-seinä C suljettu reitinteon vuoksi', 'Boulder Wall C closed for route setting',
 'Uusia släbiratoja tulossa illaksi klo 18:00 mennessä!', 'New slab problems coming up by 18:00!'),
(NULL, 'Tervetuloa Pulseen!', 'Welcome to Pulse!',
 'Ensikertalaiset: kysy opastusta respasta.', 'First time here? Ask reception for an introduction.');
