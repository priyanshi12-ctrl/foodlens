import { analyze } from "../lib/score.js";
import { imageUrl, isIndian } from "../lib/off.js";
import { GradeBadge } from "./ui.jsx";

export default function ProductCard({ product, onOpen }) {
  const a = analyze(product);
  const img = imageUrl(product);
  return (
    <button
      type="button"
      onClick={() => onOpen(product)}
      data-india={isIndian(product) ? "1" : "0"}
      className="group rounded-2xl border border-ink/10 bg-surface p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-ink/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:bg-surface"
    >
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-ink/5">
        {img ? (
          <img
            src={img}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-5xl opacity-60">📦</span>
        )}
        {!a.insufficient && (
          <span className="absolute right-2 top-2">
            <GradeBadge grade={a.grade} size="sm" />
          </span>
        )}
      </div>
      <div className="mt-3 min-h-[3rem]">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">
          {product.product_name}
        </p>
        <p className="mt-1 truncate text-xs text-ink/60">
          {product.brands || "—"}
        </p>
      </div>
    </button>
  );
}
