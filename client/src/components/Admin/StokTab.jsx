import { LuPlus, LuHistory } from "react-icons/lu";
import TombolInput from "./TombolInput";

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
  }).format(amount);

function Td({ children, className = "" }) {
  return (
    <td className={`py-4 px-5 whitespace-nowrap ${className}`}>{children}</td>
  );
}

export default function StokTab({ products, onOpenMutasi, onOpenLog }) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Manajemen Stok &amp; Produk
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Kelola harga jual, pantau batas kedaluwarsa, dan catat mutasi stok
            harian
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TombolInput
            label="Log Mutasi Stok"
            icon={<LuHistory className="w-4 h-4 shrink-0" />}
            variant="secondary"
            onClick={onOpenLog}
          />
          <TombolInput
            label="Input Mutasi Stok"
            icon={<LuPlus className="w-4 h-4 shrink-0 stroke-[2.5]" />}
            onClick={() => onOpenMutasi("PRD-01")}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border-main shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-main bg-surface-card text-slate-500 text-xs font-semibold uppercase tracking-wider">
                {TABLE_HEADERS.map((header, idx) => (
                  <th
                    key={header}
                    className={`py-3.5 px-5 ${
                      idx === TABLE_HEADERS.length - 1 ? "text-right" : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {products.map((item) => {
                const isLowStock = item.stock <= 25;
                return (
                  <tr
                    key={item.id}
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
                    <Td>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
                        {item.status}
                      </span>
                    </Td>
                    <Td className="text-right">
                      <button
                        type="button"
                        onClick={() => onOpenMutasi(item.id)}
                        className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold bg-badge-tunai-bg hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
                      >
                        Mutasi
                      </button>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
