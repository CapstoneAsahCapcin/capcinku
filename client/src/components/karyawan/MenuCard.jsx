import { LuPlus, LuCheck } from "react-icons/lu";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

function getNameFontClass(name = "") {
  const length = name.trim().length;
  if (length <= 12) return "text-xs sm:text-sm leading-snug";
  if (length <= 20) return "text-[11px] sm:text-xs leading-snug";
  return "text-[10px] sm:text-[11px] leading-tight";
}

export default function MenuCard({
  product,
  isSelected = false,
  isOutOfStock = false,
  onSelect,
}) {
  const isDisabled = isSelected || isOutOfStock;
  const nameFontClass = getNameFontClass(product?.name);

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-label={
        isSelected
          ? `${product.name} sudah terpilih`
          : isOutOfStock
            ? `${product.name} tidak tersedia`
            : `Tambah ${product.name}`
      }
      onClick={() => !isDisabled && onSelect(product)}
      className={`w-36 h-40 min-w-36 max-w-36 min-h-40 max-h-40 sm:w-40 sm:h-44 sm:min-w-40 sm:max-w-40 sm:min-h-44 sm:max-h-44 shrink-0 snap-start rounded-xl border overflow-hidden flex flex-col justify-between text-left select-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
        isSelected
          ? "border-brand-primary ring-1 ring-brand-primary cursor-default"
          : isOutOfStock
            ? "border-border-main opacity-55 cursor-not-allowed"
            : "border-border-main bg-white hover:border-brand-primary cursor-pointer"
      }`}
    >
      {/* Area Atas: Takaran, Harga & Status / Ikon */}
      <div
        className={`flex-1 w-full p-2.5 sm:p-3 flex flex-col justify-between min-h-0 overflow-hidden transition-colors ${
          isSelected ? "bg-brand-mint/35" : "bg-white hover:bg-brand-mint/10"
        }`}
      >
        <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 whitespace-nowrap">
          {product.size} • {product.takaranGram} gr
        </span>
        <div className="flex flex-col items-start gap-2 min-w-0">
          <span className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums whitespace-nowrap leading-none">
            {formatRupiah(product.price)}
          </span>

          {isSelected ? (
            <span
              aria-hidden="true"
              className="h-7 px-2.5 rounded-lg inline-flex items-center gap-1.5 shrink-0 bg-brand-primary text-white text-[10px] sm:text-[11px] font-bold whitespace-nowrap shadow-2xs"
            >
              <LuCheck className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
              <span>Dipilih</span>
            </span>
          ) : (
            <span
              aria-hidden="true"
              className={`h-7 sm:h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 shrink-0 text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-colors ${
                isOutOfStock
                  ? "bg-surface-muted text-slate-400"
                  : "bg-brand-mint text-brand-primary"
              }`}
            >
              <LuPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 stroke-[2.5]" />
              <span>{isOutOfStock ? "Habis" : "Pilih"}</span>
            </span>
          )}
        </div>
      </div>

      {/* Blok Label Bawah: Nama Menu */}
      <div
        className={`h-11 sm:h-12 w-full px-2.5 flex items-center justify-center text-center shrink-0 overflow-hidden transition-colors ${
          isSelected
            ? "bg-brand-primary text-white"
            : isOutOfStock
              ? "bg-slate-400 text-white"
              : "bg-brand-cta text-white"
        }`}
      >
        <span
          title={product.name}
          className={`font-bold line-clamp-2 w-full wrap-break-word ${nameFontClass}`}
        >
          {product.name}
        </span>
      </div>
    </button>
  );
}
