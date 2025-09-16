import fs from 'fs';
import path from 'path';

const dataDir = path.resolve('src/data');
const productsPath = path.join(dataDir, 'products.json');

export default class ProductManager {
  constructor() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(productsPath)) {
      fs.writeFileSync(productsPath, JSON.stringify([], null, 2), 'utf-8');
    }
    this.path = productsPath;
  }

  async #readAll() {
    try {
      const data = await fs.promises.readFile(this.path, 'utf-8');
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error('Error leyendo products.json:', err);
      return [];
    }
  }

  async #writeAll(products) {
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2), 'utf-8');
  }

  async getProducts() {
    return await this.#readAll();
  }

  async getProductById(id) {
    const products = await this.#readAll();
    const numId = Number(id);
    return products.find(p => Number(p.id) === numId) || null;
  }

  #nextId(products) {
    const maxId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
    return maxId + 1;
  }

  async addProduct(product) {
    const { title, description, code, price, status = true, stock, category, thumbnails = [] } = product || {};
    if (!title || !description || !code || price == null || stock == null || !category) {
      throw new Error('Campos obligatorios: title, description, code, price, stock, category');
    }
    const priceNum = Number(price);
    const stockNum = Number(stock);
    if (Number.isNaN(priceNum) || Number.isNaN(stockNum)) {
      throw new Error('price y stock deben ser numéricos');
    }
    const products = await this.#readAll();
    if (products.some(p => p.code === code)) {
      throw new Error('El campo code debe ser único');
    }
    const newProduct = {
      id: this.#nextId(products),
      title,
      description,
      code,
      price: priceNum,
      status: Boolean(status),
      stock: stockNum,
      category,
      thumbnails: Array.isArray(thumbnails) ? thumbnails.map(String) : (thumbnails ? [String(thumbnails)] : [])
    };
    products.push(newProduct);
    await this.#writeAll(products);
    return newProduct;
  }

  async updateProduct(id, fields) {
    const products = await this.#readAll();
    const numId = Number(id);
    const idx = products.findIndex(p => Number(p.id) === numId);
    if (idx === -1) return null;
    if ('id' in fields) delete fields.id;
    if (fields.code && products.some(p => p.code === fields.code && Number(p.id) !== numId)) {
      throw new Error("El campo 'code' ya existe en otro producto");
    }
    const updated = { ...products[idx], ...fields };
    if ('price' in fields) updated.price = Number(fields.price);
    if ('stock' in fields) updated.stock = Number(fields.stock);
    if ('status' in fields) updated.status = Boolean(fields.status);
    if ('thumbnails' in fields) {
      updated.thumbnails = Array.isArray(fields.thumbnails) ? fields.thumbnails.map(String) : (fields.thumbnails ? [String(fields.thumbnails)] : []);
    }
    products[idx] = updated;
    await this.#writeAll(products);
    return products[idx];
  }

  async deleteProduct(id) {
    const products = await this.#readAll();
    const numId = Number(id);
    const next = products.filter(p => Number(p.id) !== numId);
    if (next.length === products.length) return false;
    await this.#writeAll(next);
    return true;
  }
}
