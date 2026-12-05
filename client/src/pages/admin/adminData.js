export const INITIAL_ACCOUNTS = Array.from({ length: 13 }, (_, i) => {
  const isAdmin = i % 2 === 0 && i !== 12;
  const num = String(Math.floor(i / 2) + 1).padStart(2, "0");

  return isAdmin
    ? {
        id: `ADM-${num}`,
        name: `Budi Hartono ${num}`,
        role: "admin",
        username: `admin.budi${num}`,
        email: `budi${num}@capcinku.id`,
        password: "admin123",
        outlet: "Outlet UNAIR",
        status: "Aktif",
      }
    : {
        id: `KRY-${num}`,
        name: `Siti Aminah ${num}`,
        role: "karyawan",
        username: `siti.aminah${num}`,
        email: `siti.aminah${num}@capcinku.id`,
        password: "kasir123",
        outlet: "Outlet UNAIR",
        status: "Aktif",
      };
});

const PRODUCT_TEMPLATES = [
  {
    name: "Es Cincau Jumbo",
    price: 12000,
    stock: 24,
    exp: "2026-11-23",
    lastMutation: "Restock +30 (Kemarin)",
    status: "Aktif",
  },
  {
    name: "Es Cincau Gula Aren",
    price: 11000,
    stock: 28,
    exp: "2026-11-23",
    lastMutation: "Restock +35 (Kemarin)",
    status: "Aktif",
  },
  {
    name: "Es Cincau Milo",
    price: 13000,
    stock: 20,
    exp: "2026-11-23",
    lastMutation: "Restock +25 (Kemarin)",
    status: "Aktif",
  },
];

export const INITIAL_PRODUCTS = Array.from({ length: 14 }, (_, i) => {
  const id = `PRD-${String(i + 1).padStart(2, "0")}`;

  if (i === 0) {
    return {
      id,
      name: "Es Cincau",
      price: 9000,
      stock: 56,
      exp: "2026-11-22",
      lastMutation: "Terjual 161 (Hari Ini)",
      status: "Aktif",
    };
  }

  return {
    id,
    ...PRODUCT_TEMPLATES[(i - 1) % PRODUCT_TEMPLATES.length],
  };
});

export const INITIAL_LOGS = [
  {
    id: 1,
    time: "Hari Ini, 08:30",
    product: "PRD-01 - Es Cincau",
    type: "Restock",
    qty: "+50",
    note: "Produksi pagi",
  },
  {
    id: 2,
    time: "Kemarin, 17:00",
    product: "PRD-02 - Es Cincau Jumbo",
    type: "Restock",
    qty: "+30",
    note: "Stok sore",
  },
];
