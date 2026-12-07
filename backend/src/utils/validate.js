// Syötteen tarkistus. spec kertoo jokaisen kentän säännöt, esim.
//   { name: { type: 'string', required: true, max: 100 } }
// partial = true: PUT-päivitys, jossa kaikkia kenttiä ei tarvitse antaa.
import {ApiError} from './errors.js';
import {isValidDate, toMysqlDt} from './dates.js';

// Palauttaa virheilmoituksen tai null, jos arvo on kunnossa
function tarkista(v, rule) {
  switch (rule.type) {
    case 'string':
    case 'email': {
      if (typeof v !== 'string') return 'Arvon pitää olla teksti';
      const s = v.trim();
      if (rule.required && !s) return 'Kenttä vaaditaan';
      if (rule.min && s.length < rule.min) return `Vähintään ${rule.min} merkkiä`;
      if (rule.max && s.length > rule.max) return `Enintään ${rule.max} merkkiä`;
      if (rule.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)) return 'Sähköpostin muoto on virheellinen';
      if (rule.pattern && !rule.pattern.test(s)) return rule.patternMsg || 'Virheellinen muoto';
      return null;
    }
    case 'int':
    case 'number':
      if (typeof v !== 'number' || !Number.isFinite(v)) return 'Arvon pitää olla numero';
      if (rule.type === 'int' && !Number.isInteger(v)) return 'Arvon pitää olla kokonaisluku';
      if (rule.min !== undefined && v < rule.min) return `Vähintään ${rule.min}`;
      if (rule.max !== undefined && v > rule.max) return `Enintään ${rule.max}`;
      return null;
    case 'bool':
      return typeof v === 'boolean' ? null : 'Arvon pitää olla true tai false';
    case 'enum':
      return rule.values.includes(v) ? null : `Sallitut arvot: ${rule.values.join(', ')}`;
    case 'time':
      return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? null : 'Kellonajan muoto on HH:MM';
    case 'date':
      return typeof v === 'string' && isValidDate(v) ? null : 'Päivämäärän muoto on YYYY-MM-DD';
    case 'datetime':
      return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? null : 'Käytä ISO-aikaa, esim. 2026-11-04T12:00:00Z';
    default:
      return 'Tuntematon sääntö';
  }
}

export function validate(body, spec, partial = false) {
  const data = body && typeof body === 'object' ? body : {};
  const errors = [];
  const out = {};

  for (const [field, rule] of Object.entries(spec)) {
    let v = data[field];

    if (v === undefined) {
      if (partial) continue; // päivityksessä puuttuva kenttä jätetään ennalleen
      if (rule.required) {
        errors.push({field, issue: 'Kenttä vaaditaan'});
        continue;
      }
      out[field] = rule.default !== undefined ? rule.default : null;
      continue;
    }
    if (v === null && rule.nullable) {
      out[field] = null;
      continue;
    }
    // Kyselyparametrit tulevat tekstinä: "5" -> 5
    if (rule.coerce && typeof v === 'string' && v.trim() !== '') v = Number(v);

    const issue = tarkista(v, rule);
    if (issue) {
      errors.push({field, issue});
      continue;
    }
    if (typeof v === 'string' && rule.type !== 'datetime') v = v.trim();
    if (rule.type === 'email') v = v.toLowerCase();
    if (rule.type === 'datetime') v = toMysqlDt(v);
    out[field] = v;
  }

  if (errors.length) throw new ApiError(400, 'VALIDATION_ERROR', 'Syötteessä on virheitä', errors);
  return out;
}
