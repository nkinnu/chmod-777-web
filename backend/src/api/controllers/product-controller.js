import {ok} from '../../utils/response.js';
import {validate} from '../../utils/validate.js';
import {mapProduct} from '../../utils/mappers.js';
import {
  listProducts,
  findProduct,
  addProduct,
  editProduct,
  removeProduct,
} from '../models/product-model.js';

const CATEGORIES = ['gear_rental', 'pass', 'coaching'];

const spec = {
  location_id: {type: 'int', min: 1, nullable: true}, // tyhjä = myydään kaikissa toimipisteissä
  title_fi: {type: 'string', required: true, max: 150},
  title_en: {type: 'string', required: true, max: 150},
  category: {type: 'enum', required: true, values: CATEGORIES},
  price: {type: 'number', required: true, min: 0, max: 10000},
  requires_size_selection: {type: 'bool', default: false},
  total_stock: {type: 'int', min: 0, max: 5000, default: 10},
  available_stock: {type: 'int', min: 0, max: 5000, default: 10},
  available: {type: 'bool', default: true},
};

export const getProducts = async (req, res) => {
  const q = validate(req.query, {
    location_id: {type: 'int', min: 1, coerce: true},
    category: {type: 'enum', values: CATEGORIES},
  }, true);
  res.json(ok((await listProducts(q)).map(mapProduct)));
};

export const getProduct = async (req, res) => {
  res.json(ok(mapProduct(await findProduct(Number(req.params.id)))));
};

export const postProduct = async (req, res) => {
  const id = await addProduct(validate(req.body, spec));
  res.status(201).json(ok(mapProduct(await findProduct(id))));
};

export const putProduct = async (req, res) => {
  const id = Number(req.params.id);
  await findProduct(id);
  await editProduct(id, validate(req.body, spec, true));
  res.json(ok(mapProduct(await findProduct(id))));
};

export const deleteProduct = async (req, res) => {
  const id = Number(req.params.id);
  await findProduct(id);
  await removeProduct(id);
  res.status(204).end();
};
