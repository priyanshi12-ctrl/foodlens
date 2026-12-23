import { analyze } from '../lib/score.js'
import { imageUrl, isIndian } from '../lib/off.js'
import { GradeBadge } from './ui.jsx'

export default function ProductCard({ product, onOpen }) {
  const a = analyze(product)
  const img = imageUrl(product)
  return (
    <button
      type="button"
      onClick={() => onOpen(product)}
      data-india={isIndian(product) ? '1' : '0'}
      className="group rounded-2xl border border-stone-200 bg-white p-3 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700 dark:hover:shadow-black/30"
    >
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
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
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900 dark:text-stone-100">
          {product.product_name}
        </p>
        <p className="mt-1 truncate text-xs text-stone-500 dark:text-stone-400">
          {product.brands || '—'}
        </p>
      </div>
    </button>
  )
}
