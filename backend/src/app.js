// Sovelluksen käynnistys
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import config from './config.js';
import api from './api/index.js';
import {notFoundHandler, errorHandler} from './middlewares/error-handlers.js';

const app = express();

app.set('trust proxy', 1); // Apache on edessä -> oikea IP-osoite rate limitille
app.use(cors(config.corsOrigins.length ? {origin: config.corsOrigins} : {}));
app.use(express.json());

// REST API
app.use('/api/v1', api);
app.use('/api', notFoundHandler); // tuntematon API-reitti -> JSON-virhe

// Frontend (Vite build kansiossa public/)
const publicDir = path.join(import.meta.dirname, '..', 'public');
app.use(express.static(publicDir));
app.use((req, res) => res.sendFile(path.join(publicDir, 'index.html'), (err) => err && notFoundHandler(req, res)));

app.use(errorHandler);

// Kuunnellaan vain localhostia: Apache välittää liikenteen tänne
app.listen(config.port, '127.0.0.1', () => console.log(`Palvelin käynnissä: http://127.0.0.1:${config.port}`));
