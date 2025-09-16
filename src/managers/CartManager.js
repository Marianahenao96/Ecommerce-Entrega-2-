import fs from 'fs';
import path from 'path';
import ProductManager from './ProductManager.js';

const dataDir = path.resolve('src/data');
const cartsPath = path.join(dataDir, 'carts.json');

export default class CartManager {
  constructor() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(cartsPath)) {
      fs.writeFileSync(cartsPath, JSON.stringify([], null, 2), 'utf-8');
    }
    this.path = cartsPath;
    this.productManager = new ProductManager();
  }

  async #readAll() {
    try {
      const data = await fs.promises.readFile(this.path, 'utf-8');
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error('Error leyendo carts.json:', err);
      return [];
    }
  }

  async #writeAll(carts) {
    await fs.promises.writeFile(this.path, JSON.stringify(carts, null, 2), 'utf-8');
  }

  #nextId(carts) {
    const maxId = carts.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0);
    return maxId + 1;
  }

  async createCart() {
    const carts = await this.#readAll();
    const newCart = { id: this.#nextId(carts), products: [] };
    carts.push(newCart);
    await this.#writeAll(carts);
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.#readAll();
    const numId = Number(id);
    return carts.find(c => Number(c.id) === numId) || null;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readAll();
    const numCartId = Number(cartId);
    const numProductId = Number(productId);

    const cIdx = carts.findIndex(c => Number(c.id) === numCartId);
    if (cIdx === -1) return null;

    const product = await this.productManager.getProductById(numProductId);
    if (!product) {
      const err = new Error('El producto no existe');
      err.code = 'PRODUCT_NOT_FOUND';
      throw err;
    }

    const existing = carts[cIdx].products.find(p => Number(p.product) === numProductId);
    if (existing) {
      existing.quantity += 1;
    } else {
      carts[cIdx].products.push({ product: numProductId, quantity: 1 });
    }

    await this.#writeAll(carts);
    return carts[cIdx];
  }
}
