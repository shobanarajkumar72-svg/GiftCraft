// The server is the authority on prices; the browser's numbers are never trusted.
const { PRODUCTS } = require('../public/js/catalog.js');

const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const PHOTO_FEE = 100, FREE_DELIVERY_ABOVE = 999, STANDARD_FEE = 79, EXPRESS_FEE = 149;

function priceOrder(lines, delivery) {
  const items = lines.map((l) => {
    const product = findProduct(l.productId);
    if (!product) throw Object.assign(new Error('Unknown product'), { status: 400 });
    const qty = Math.min(50, Math.max(1, parseInt(l.qty, 10) || 1));
    const unit = product.price + (product.customizable && l.customization?.photo ? PHOTO_FEE : 0);
    const customization = l.customization ? { ...l.customization, finalPrice: unit } : null;
    return { productId: product.id, name: product.name, qty, unit, customization };
  });
  const subtotal = items.reduce((s, i) => s + i.unit * i.qty, 0);
  const discount = Math.round(subtotal * 0.05);
  const deliveryFee = delivery === 'express' ? EXPRESS_FEE : subtotal > FREE_DELIVERY_ABOVE ? 0 : STANDARD_FEE;
  const tax = Math.round((subtotal - discount) * 0.05);
  return { items, subtotal, discount, deliveryFee, tax, total: subtotal - discount + deliveryFee + tax };
}

module.exports = { priceOrder, findProduct };
