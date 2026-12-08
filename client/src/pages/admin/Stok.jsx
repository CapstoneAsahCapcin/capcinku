import { useState } from "react";
import { LuHistory, LuPlus, LuPencil } from "react-icons/lu";
import SectionHeader from "../../components/HeaderHalaman";
import TombolInput from "../../components/Admin/TombolInput";
import FilterSearch from "../../components/FilterSearch";
import Tabel, { Td } from "../../components/Tabel";
import MutasiModal from "../../components/Admin/MutasiModal";
import LogMutasiModal from "../../components/Admin/LogMutasiModal";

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

const INITIAL_PRODUCTS = Array.from({ length: 14 }, (_, i) => {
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

const INITIAL_LOGS = [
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

const TABLE_HEADERS = [
  "ID",
  "Nama Produk",
  "Harga",
  "Stok Saat Ini",
  "Mutasi Terakhir",
  "Status",
  "Aksi",
];

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function Stok() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [mutationLogs, setMutationLogs] = useState(INITIAL_LOGS);
  const [mutasiModal, setMutasiModal] = useState({
    open: false,
    productId: "PRD-01",
  });
  const [isLogOpen, setIsLogOpen] = useState(false);

  const [filterProduct, setFilterProduct] = useState("all");
  const [filterMutasi, setFilterMutasi] = useState("all");
  const [search, setSearch] = useState("");

  const productOptions = [
    ...new Set(products.map((p) => p.name).filter(Boolean)),
  ];
  const mutasiOptions = [
    ...new Set(products.map((p) => p.lastMutation).filter(Boolean)),
  ];

  // filter
  const activeProduct =
    filterProduct === "all" || productOptions.includes(filterProduct)
      ? filterProduct
      : "all";
  const activeMutasi =
    filterMutasi === "all" || mutasiOptions.includes(filterMutasi)
      ? filterMutasi
      : "all";

  const filteredProducts = products.filter((item) => {
    const matchProduct = activeProduct === "all" || item.name === activeProduct;
    const matchMutasi =
      activeMutasi === "all" || item.lastMutation === activeMutasi;

    // search
    const keyword = search.trim().toLowerCase();
    const matchSearch =
      !keyword ||
      [
        item.id,
        item.name,
        item.price,
        formatRupiah(item.price),
        `${item.stock} porsi`,
        item.exp,
        item.lastMutation,
        item.status,
      ].some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(keyword),
      );

    return matchProduct && matchMutasi && matchSearch;
  });

  const handleSaveMutasi = (form) => {
    const qtyNum = Number(form.qty) || 0;
    const delta = form.type === "restock" ? qtyNum : -qtyNum;
    const selected = products.find((p) => p.id === form.productId);
    if (!selected) return "Produk tidak ditemukan.";
    if (qtyNum <= 0) return "Jumlah porsi harus lebih dari 0.";
    if (selected.stock + delta < 0) {
      return `Stok tidak mencukupi. Stok tersedia: ${selected.stock} porsi.`;
    }

    const signLabel = delta >= 0 ? `+${delta}` : `${delta}`;
    const typeLabel =
      form.type === "restock"
        ? "Restock"
        : form.type === "expired"
          ? "Kedaluwarsa"
          : "Penyesuaian";

    setProducts((prev) =>
      prev.map((item) =>
        item.id === form.productId
          ? {
              ...item,
              stock: item.stock + delta,
              exp: form.type === "restock" ? form.exp : item.exp,
              lastMutation: `${typeLabel} ${signLabel} (Baru saja)`,
            }
          : item,
      ),
    );

    if (selected) {
      setMutationLogs((prev) => [
        {
          id: Date.now(),
          time: "Baru saja",
          product: `${selected.id} - ${selected.name}`,
          type: typeLabel,
          qty: signLabel,
          note: form.note || "-",
        },
        ...prev,
      ]);
    }

    setMutasiModal({ open: false, productId: form.productId });
    return "";
  };

  // style kolom status
  const renderStatusBadge = (status) => (
    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
      {status}
    </span>
  );

  // style kolom aksi
  const renderMutasiBtn = (id) => (
    <button
      type="button"
      onClick={() => setMutasiModal({ open: true, productId: id })}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-badge-tunai-bg hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
    >
      <LuPencil className="w-3.5 h-3.5 shrink-0" />
      <span>Edit</span>
    </button>
  );

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Manajemen Stok & Produk"
        subtitle="Demo lokal: perubahan stok hanya dipertahankan selama sesi aplikasi dan belum disimpan ke backend."
      >
        <div className="flex flex-wrap items-center gap-3">
          <TombolInput
            label="Log Mutasi Stok"
            icon={<LuHistory className="w-4 h-4 shrink-0" />}
            variant="secondary"
            onClick={() => setIsLogOpen(true)}
          />
          <TombolInput
            label="Input Mutasi Stok"
            icon={<LuPlus className="w-4 h-4 shrink-0 stroke-[2.5]" />}
            onClick={() =>
              setMutasiModal({
                open: true,
                productId: products[0]?.id ?? "PRD-01",
              })
            }
          />
        </div>
      </SectionHeader>

      <FilterSearch
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari ID, produk, harga, stok, exp, mutasi, atau status..."
        filters={[
          {
            key: "produk",
            value: activeProduct,
            onChange: setFilterProduct,
            options: [
              { value: "all", label: "Semua Produk" },
              ...productOptions.map((name) => ({ value: name, label: name })),
            ],
          },
          {
            key: "mutasi",
            value: activeMutasi,
            onChange: setFilterMutasi,
            options: [
              { value: "all", label: "Semua Mutasi" },
              ...mutasiOptions.map((m) => ({ value: m, label: m })),
            ],
          },
        ]}
      />

      <Tabel
        headers={TABLE_HEADERS}
        data={filteredProducts}
        emptyMessage="Tidak ada produk yang sesuai filter atau pencarian."
        mobileCard={(item) => ({
          topLeft: { label: "Nama Produk", value: item.name },
          topRight: {
            label: "Status",
            value: renderStatusBadge(item.status),
          },
          bottomLeft: {
            label: "Stok Saat Ini",
            value: `${item.stock} Porsi (Exp: ${item.exp})`,
            valueClass:
              item.stock <= 25 ? "text-amber-600" : "text-brand-primary",
          },
          details: [
            {
              label: "ID Produk",
              value: <span className="font-mono">{item.id}</span>,
            },
            { label: "Harga", value: formatRupiah(item.price) },
            { label: "Mutasi Terakhir", value: item.lastMutation },
            { label: "Aksi", value: renderMutasiBtn(item.id) },
          ],
        })}
        renderRow={(item, idx) => {
          const isLowStock = item.stock <= 25;
          return (
            <tr
              key={`${item.id}-${idx}`}
              className="hover:bg-surface-card transition-colors"
            >
              <Td className="font-mono text-xs font-medium text-slate-500">
                {item.id}
              </Td>
              <Td className="font-bold text-slate-900">{item.name}</Td>
              <Td className="font-medium text-slate-800">
                {formatRupiah(item.price)}
              </Td>
              <Td>
                <div
                  className={`font-bold ${
                    isLowStock ? "text-amber-600" : "text-slate-900"
                  }`}
                >
                  {item.stock} Porsi
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Exp: {item.exp}
                </div>
              </Td>
              <Td className="text-slate-600">{item.lastMutation}</Td>
              <Td>{renderStatusBadge(item.status)}</Td>
              <Td className="text-right">{renderMutasiBtn(item.id)}</Td>
            </tr>
          );
        }}
      />

      <MutasiModal
        isOpen={mutasiModal.open}
        products={products}
        initialProductId={mutasiModal.productId}
        onClose={() => setMutasiModal((prev) => ({ ...prev, open: false }))}
        onSave={handleSaveMutasi}
      />

      <LogMutasiModal
        isOpen={isLogOpen}
        logs={mutationLogs}
        onClose={() => setIsLogOpen(false)}
      />
    </section>
  );
}
