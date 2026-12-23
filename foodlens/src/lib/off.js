const BASE = 'https://world.openfoodfacts.org'

const FIELDS = [
  'code',
  'product_name',
  'product_name_hi',
  'brands',
  'quantity',
  'image_front_url',
  'image_front_small_url',
  'image_small_url',
  'nutriscore_grade',
  'nova_group',
  'categories_tags',
  'countries_tags',
  'additives_tags',
  'nutriments',
  'serving_size',
  'product_quantity',
].join(',')

async function getJSON(url, signal, retries = 1) {
  let lastErr
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal })
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      return await res.json()
    } catch (e) {
      if (e && e.name === 'AbortError') throw e
      lastErr = e
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 600))
      }
    }
  }
  throw lastErr
}

/** Is this product tagged as Indian in the open database? */
export function isIndian(product) {
  return (product?.countries_tags || []).some((c) =>
    String(c).toLowerCase().includes('india'),
  )
}

/**
 * Indian products first, original relevance preserved within each group.
 * (Array.prototype.sort is stable, but filter/concat is even clearer.)
 */
export function rankIndianFirst(list) {
  return list.filter(isIndian).concat(list.filter((p) => !isIndian(p)))
}

/** Full-text search against Open Food Facts, Indian products ranked first. */
export async function searchProducts(term, signal) {
  const url =
    `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(term)}` +
    `&search_simple=1&action=process&json=1&page_size=16&fields=${FIELDS}`
  const data = await getJSON(url, signal)
  if (!Array.isArray(data.products)) return []
  const prods = data.products.filter((p) => p && p.code && p.product_name)
  return rankIndianFirst(prods)
}

/** Fetch a single product by barcode. Returns null when not found. */
export async function fetchByBarcode(code, signal) {
  const url = `${BASE}/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`
  const data = await getJSON(url, signal)
  if (!data.product || !data.product.code) return null
  return data.product
}

export function imageUrl(p) {
  return (
    p.image_front_small_url || p.image_small_url || p.image_front_url || null
  )
}

export function productUrl(code) {
  return `${BASE}/product/${code}`
}
