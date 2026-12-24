// Unit tests for the FoodLens scoring engine. Run with: npm test (node --test)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analyze, GRADE_COLORS } from '../src/lib/score.js'

const P = (nutriments, extra = {}) => ({
  product_name: 'Test Product',
  nutriments,
  ...extra,
})

const CORE_OK = {
  sugars_100g: 4,
  salt_100g: 0.2,
  'saturated-fat_100g': 1,
  fat_100g: 2,
}

test('sugar tiers apply the documented penalties', () => {
  assert.equal(analyze(P({ ...CORE_OK, sugars_100g: 26 })).score, 70) // -30
  assert.equal(analyze(P({ ...CORE_OK, sugars_100g: 16 })).score, 80) // -20
  assert.equal(analyze(P({ ...CORE_OK, sugars_100g: 6 })).score, 90) // -10
  assert.equal(analyze(P({ ...CORE_OK, sugars_100g: 5 })).score, 100) // no penalty at ≤5
})

test('drink penalty applies only to exact beverage tags', () => {
  const drink = analyze(
    P({ ...CORE_OK, sugars_100g: 10 }, { categories_tags: ['en:beverages'] }),
  )
  assert.equal(drink.isDrink, true)
  assert.ok(drink.breakdown.some((b) => b.labelKey === 'flag_liquidSugar'))
  assert.ok(drink.breakdown.some((b) => b.labelKey === 'flag_heavySugar'))
  assert.equal(drink.score, 45) //100 -10 (sugar tier) -10 (liquid) -35 (heavy ≥8 g/100 ml)

  // "plant-based-foods-and-beverages" is solid food — must NOT be a drink
  const solid = analyze(
    P({ ...CORE_OK, sugars_100g: 10 }, {
      categories_tags: ['en:plant-based-foods-and-beverages'],
    }),
  )
  assert.equal(solid.isDrink, false)
  assert.equal(solid.score, 90)

  // "steaks" contains the letters "tea" — substring trap, must NOT be a drink
  const steak = analyze(
    P({ ...CORE_OK, sugars_100g: 10 }, { categories_tags: ['en:beef-steaks'] }),
  )
  assert.equal(steak.isDrink, false)
  assert.equal(steak.score, 90)
})

test('missing core nutrients mark the score partial, not zero-filled', () => {
  const a = analyze(P({ sugars_100g: 4 })) // salt + satFat missing
  assert.equal(a.insufficient, false)
  assert.equal(a.partial, true)
  assert.deepEqual(a.missingCore, ['salt', 'satFat'])
  assert.equal(a.score, 100) // only present nutrients counted, but labelled partial
})

test('no core nutrients at all → insufficient, never a number', () => {
  const a = analyze(P({ fiber_100g: 5, proteins_100g: 3 }))
  assert.equal(a.insufficient, true)
  assert.equal(a.score, null)
  assert.equal(a.grade, null)
})

test('grade boundaries: A≥80, B≥65, C≥50, D≥35, else F', () => {
  assert.equal(analyze(P({ ...CORE_OK, sugars_100g: 16 })).grade, 'A') // 80
  assert.equal(
    analyze(P({ ...CORE_OK, sugars_100g: 16, 'saturated-fat_100g': 2 })).grade,
    'B', // 80 -10 = 70
  )
  assert.equal(
    analyze(P({ ...CORE_OK, sugars_100g: 26, 'saturated-fat_100g': 6, salt_100g: 2 })).grade,
    'F', // 100 -30 -20 -20 = 30
  )
})

test('fibre bonus is +5', () => {
  // Start below100 so the +5 bonus isn't clipped by the ceiling.
  const base = analyze(P({ ...CORE_OK, sugars_100g: 6 })) // 90
  const fibrous = analyze(P({ ...CORE_OK, sugars_100g: 6, fiber_100g: 3 })) // 95
  assert.equal(fibrous.score - base.score, 5)
})

test('additive penalty caps at -24', () => {
  const one = analyze(P(CORE_OK, { additives_tags: ['en:e472'] }))
  const entry = one.breakdown.find((b) => b.labelKey === 'bd_additives')
  assert.equal(entry.amount, -4)
  // ten caution-tier additives would be -40 without the cap
  const capped = analyze(
    P(CORE_OK, {
      additives_tags: Array.from({ length: 10 }, () => 'en:e472'),
    }),
  )
  const capEntry = capped.breakdown.find((b) => b.labelKey === 'bd_additives')
  assert.equal(capEntry.amount, -24)
})

test('NOVA 4 costs5 points', () => {
  const a = analyze(P(CORE_OK, { nova_group: 4 }))
  const entry = a.breakdown.find((b) => b.labelKey === 'flag_ultra')
  assert.equal(entry.amount, -5)
})

test('breakdown records every adjustment and sums to the score', () => {
  const a = analyze(
    P({ sugars_100g: 16, salt_100g: 0.5, 'saturated-fat_100g': 2, fat_100g: 5, fiber_100g: 4 }, {
      additives_tags: ['en:e472'],
      nova_group: 4,
    }),
  )
  const sum = a.breakdown.reduce((s, b) => s + b.amount, 0)
  assert.equal(100 + sum, a.score)
})

test('grade colours exist for every grade', () => {
  for (const g of ['A', 'B', 'C', 'D', 'F']) {
    assert.match(GRADE_COLORS[g], /^#[0-9a-f]{6}$/i)
  }
})

// ── Household profile ─────────────────────────────────────────────

test('profile: diabetes adds an extra sugar penalty with a reason', () => {
  const base = analyze(P({ ...CORE_OK, sugars_100g: 16 }))
  const withP = analyze(P({ ...CORE_OK, sugars_100g: 16 }), {
    diabetes: true, bp: false, child: false, allergens: [],
  })
  assert.ok(withP.score < base.score, 'score must drop under diabetes profile')
  assert.equal(withP.profileNotes[0].key, 'profNoteDiabetes')
  assert.ok(withP.profileNotes[0].amount < 0)
})

test('profile: high BP adds an extra salt penalty with a reason', () => {
  const base = analyze(P({ ...CORE_OK, salt_100g: 0.6 }))
  const withP = analyze(P({ ...CORE_OK, salt_100g: 0.6 }), {
    diabetes: false, bp: true, child: false, allergens: [],
  })
  assert.ok(withP.score < base.score)
  assert.equal(withP.profileNotes[0].key, 'profNoteBp')
})

test('profile: selected allergen hit → avoid, grade F, with reason', () => {
  const a = analyze(P(CORE_OK, { ingredients_text: 'Wheat flour, milk solids, sugar' }), {
    diabetes: false, bp: false, child: false, allergens: ['milk'],
  })
  assert.equal(a.avoid, true)
  assert.equal(a.avoidAllergen, 'milk')
  assert.equal(a.grade, 'F')
  assert.equal(a.level, 'bad')
})

test('profile: no allergen present → no avoidance', () => {
  const a = analyze(P(CORE_OK, { ingredients_text: 'Wheat flour, sugar, palm oil' }), {
    diabetes: false, bp: false, child: false, allergens: ['milk'],
  })
  assert.equal(a.avoid, false)
  assert.equal(a.avoidAllergen, null)
})

test('profile: absent → identical to base score, no notes', () => {
  const base = analyze(P({ ...CORE_OK, sugars_100g: 16 }))
  const none = analyze(P({ ...CORE_OK, sugars_100g: 16 }), null)
  assert.equal(none.score, base.score)
  assert.deepEqual(none.profileNotes, [])
  assert.equal(none.avoid, false)
})

test('sugary drink: a cola is graded D, never better than the biscuit', () => {
  const cola = analyze(
    P({
      sugars_100g: 10.6,
      salt_100g: 0.01,
      "saturated-fat_100g": 0,
      fat_100g: 0,
    }, { categories_tags: ["en:colas"] }),
  )
  assert.equal(cola.isDrink, true)
  assert.ok(cola.score < 50, `expected D-range score, got ${cola.score}`)
  assert.equal(cola.grade, 'D')
  assert.ok(cola.flags.includes('heavySugar'))
})

test('profile: no allergen data → allergenUnknown (silence is not safe)', () => {
  const none = { diabetes: false, bp: false, child: false, allergens: ['milk'] }
  // no ingredients_text, no allergens_tags → unknown must be flagged
  const bare = analyze(P({ ...CORE_OK }), none)
  assert.equal(bare.allergenUnknown, true)
  // ingredients present (scanned, no hit) → not unknown
  const labelled = analyze(P({ ...CORE_OK }, { ingredients_text: 'Wheat flour, sugar' }), none)
  assert.equal(labelled.allergenUnknown, false)
  // declared allergen tags present → not unknown (and milk hit → avoid)
  const tagged = analyze(P({ ...CORE_OK }, { allergens_tags: ['en:milk'] }), none)
  assert.equal(tagged.allergenUnknown, false)
  // no profile selected → flag never appears
  assert.equal(analyze(P({ ...CORE_OK }), null).allergenUnknown, false)
})

test('sourcelist: WHO/FSSAI references are published', async () => {
  const { SOURCES } = await import('../src/lib/score.js')
  assert.ok(SOURCES.length >= 3)
  assert.ok(SOURCES.some((s) => s.url.includes('who.int')))
  assert.ok(SOURCES.some((s) => s.url.includes('fssai')))
})
