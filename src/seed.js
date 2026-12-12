const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString();

export const seedCategories = [
  { id: 1, name: "Electronics" },
  { id: 2, name: "Stationery" },
  { id: 3, name: "Furniture" },
];

export const seedProducts = [
  { id: 1, name: "USB-C Cable", sku: "EL-001", categoryId: 1, price: 299, qty: 40, min: 10 },
  { id: 2, name: "Wireless Mouse", sku: "EL-002", categoryId: 1, price: 799, qty: 4, min: 8 },
  { id: 3, name: "Keyboard", sku: "EL-003", categoryId: 1, price: 1499, qty: 15, min: 6 },
  { id: 4, name: "A4 Notebook", sku: "ST-001", categoryId: 2, price: 60, qty: 120, min: 30 },
  { id: 5, name: "Gel Pen (Blue)", sku: "ST-002", categoryId: 2, price: 20, qty: 18, min: 50 },
  { id: 6, name: "Stapler", sku: "ST-003", categoryId: 2, price: 140, qty: 25, min: 10 },
  { id: 7, name: "Office Chair", sku: "FU-001", categoryId: 3, price: 5200, qty: 7, min: 3 },
  { id: 8, name: "Desk Lamp", sku: "FU-002", categoryId: 3, price: 950, qty: 2, min: 5 },
  { id: 9, name: "Monitor Stand", sku: "FU-003", categoryId: 3, price: 1100, qty: 12, min: 4 },
  { id: 10, name: "HDMI Cable", sku: "EL-004", categoryId: 1, price: 350, qty: 33, min: 10 },
];

export const seedHistory = [
  { id: 1, productId: 1, product: "USB-C Cable", type: "IN", qty: 50, note: "Opening stock", date: daysAgo(6) },
  { id: 2, productId: 1, product: "USB-C Cable", type: "OUT", qty: 10, note: "Order #1042", date: daysAgo(4) },
  { id: 3, productId: 4, product: "A4 Notebook", type: "IN", qty: 150, note: "Supplier delivery", date: daysAgo(3) },
  { id: 4, productId: 4, product: "A4 Notebook", type: "OUT", qty: 30, note: "School order", date: daysAgo(2) },
  { id: 5, productId: 2, product: "Wireless Mouse", type: "OUT", qty: 6, note: "Order #1051", date: daysAgo(1) },
];
