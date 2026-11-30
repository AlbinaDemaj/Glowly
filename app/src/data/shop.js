// Glowly catalogue, ingredient glossary and shop rules. Prices in EUR.

export const store = {
  name: "Glowly",
  email: "hello@glowly.shop",
  phone: "+383 44 123 456",
  address: "Rr. Agim Ramadani 15, Prishtinë",
};

export const FREE_SHIPPING_OVER = 35;
export const SAMPLES_OVER = 25;
export const shipping = [
  { id: "standard", label: "Standard", days: "2–3 working days", fee: 3.9 },
  { id: "express", label: "Express", days: "Next working day", fee: 6.9 },
  { id: "pickup", label: "Pick up in Prishtinë", days: "Ready in 2 hours", fee: 0 },
];
export const POINTS_PER_EURO = 1;
export const POINT_VALUE = 0.05; // 100 points = €5
export const SUB_DISCOUNT = 10; // % off subscribe & save
export const subFrequencies = [
  { weeks: 4, label: "Every 4 weeks" },
  { weeks: 6, label: "Every 6 weeks" },
  { weeks: 8, label: "Every 8 weeks" },
  { weeks: 12, label: "Every 12 weeks" },
];
export const defaultPromos = [
  { code: "GLOW15", percent: 15, label: "15% off everything", active: true },
  { code: "WELCOME10", percent: 10, label: "10% off your first order", active: true },
];

export const categories = [
  { id: "cleanser", label: "Cleansers" },
  { id: "toner", label: "Toners & mists" },
  { id: "serum", label: "Serums" },
  { id: "moisturiser", label: "Moisturisers" },
  { id: "oil", label: "Face oils" },
  { id: "spf", label: "Sunscreen" },
  { id: "eye", label: "Eye care" },
  { id: "mask", label: "Masks" },
  { id: "treatment", label: "Treatments" },
  { id: "set", label: "Sets & tools" },
];

export const skinTypes = [
  { id: "dry", label: "Dry" },
  { id: "oily", label: "Oily" },
  { id: "combination", label: "Combination" },
  { id: "normal", label: "Normal" },
  { id: "sensitive", label: "Sensitive" },
];

export const concerns = [
  { id: "acne", label: "Breakouts" },
  { id: "dryness", label: "Dryness" },
  { id: "dullness", label: "Dullness" },
  { id: "pigmentation", label: "Dark spots" },
  { id: "ageing", label: "Fine lines" },
  { id: "redness", label: "Redness" },
  { id: "pores", label: "Pores & oil" },
];

// Layering order in a routine, thinnest to thickest.
export const steps = [
  { id: "cleanse", label: "Cleanse" },
  { id: "tone", label: "Tone" },
  { id: "serum", label: "Serum" },
  { id: "treat", label: "Spot treat" },
  { id: "eye", label: "Eye" },
  { id: "moisturise", label: "Moisturise" },
  { id: "oil", label: "Oil" },
  { id: "spf", label: "SPF" },
  { id: "mask", label: "Mask (weekly)" },
];

const P = (o) => ({ stock: 40, rating: 4.6, reviews: 60, time: "both", sizes: [["50 ml", o.price]], ...o });

export const products = [
  P({ id: "cloud-cleanser", name: "Cloud Foaming Cleanser", cat: "cleanser", step: "cleanse", price: 16, image: "./images/p1.webp", skin: ["oily", "combination", "normal"], concerns: ["pores", "acne"], ingredients: ["glycerin", "green-tea"], actives: [], rating: 4.7, reviews: 214, bestseller: true, sizes: [["150 ml", 16], ["300 ml", 26]], short: "A pillowy foam that lifts oil and sunscreen without stripping.", how: "Massage onto damp skin for 30 seconds, rinse." }),
  P({ id: "milk-cleanser", name: "Soft Milk Cleanser", cat: "cleanser", step: "cleanse", price: 15, image: "./images/phero2.webp", skin: ["dry", "sensitive", "normal"], concerns: ["dryness", "redness"], ingredients: ["ceramides", "panthenol", "glycerin"], actives: [], rating: 4.8, reviews: 176, sizes: [["150 ml", 15], ["300 ml", 24]], short: "Creamy, low-foam cleanser that leaves the barrier calm.", how: "Morning and evening on dry or damp skin, rinse or tissue off." }),
  P({ id: "green-tea-gel", name: "Green Tea Clarifying Gel", cat: "cleanser", step: "cleanse", price: 14, image: "./images/p11.webp", skin: ["oily", "combination"], concerns: ["acne", "pores"], ingredients: ["green-tea", "bha"], actives: ["bha"], rating: 4.5, reviews: 98, short: "0.5% salicylic gel wash with green tea to keep pores clear.", how: "Evenings, or mornings if very oily. Avoid the eye area." }),
  P({ id: "micellar-trio", name: "Micellar Water", cat: "cleanser", step: "cleanse", price: 11, image: "./images/p16.webp", skin: ["dry", "oily", "combination", "normal", "sensitive"], concerns: ["redness"], ingredients: ["glycerin", "aloe"], actives: [], rating: 4.4, reviews: 141, sizes: [["200 ml", 11], ["400 ml", 18]], short: "First cleanse that melts makeup and SPF with no rubbing.", how: "Hold a soaked pad on the skin for a few seconds, then wipe." }),

  P({ id: "aloe-toner", name: "Aloe Botanical Toner", cat: "toner", step: "tone", price: 13, image: "./images/p9.webp", skin: ["dry", "sensitive", "normal", "combination"], concerns: ["redness", "dryness"], ingredients: ["aloe", "panthenol"], actives: [], rating: 4.6, reviews: 120, short: "Alcohol-free, soothing first layer of hydration.", how: "Pat into skin after cleansing." }),
  P({ id: "aha-toner", name: "AHA 7% Exfoliating Toner", cat: "toner", step: "tone", price: 19, time: "pm", image: "./images/p22.webp", skin: ["normal", "combination", "oily", "dry"], concerns: ["dullness", "pigmentation", "pores"], ingredients: ["aha", "aloe"], actives: ["aha"], rating: 4.7, reviews: 233, bestseller: true, sizes: [["100 ml", 19], ["200 ml", 30]], short: "Glycolic acid toner for smoother, brighter skin overnight.", how: "Evenings, 2–3 times a week on a cotton pad. Use SPF the next day." }),
  P({ id: "hydra-mist", name: "Hydrating Essence Mist", cat: "toner", step: "tone", price: 15, image: "./images/p30.webp", skin: ["dry", "normal", "combination", "sensitive", "oily"], concerns: ["dryness", "dullness"], ingredients: ["hyaluronic", "glycerin"], actives: [], rating: 4.5, reviews: 87, isNew: true, short: "A fine mist of hyaluronic acid. Over makeup or before serum.", how: "Mist from 20 cm, any time of day." }),

  P({ id: "hydra-serum", name: "Hyaluronic Hydra Serum", cat: "serum", step: "serum", price: 22, image: "./images/p2.webp", skin: ["dry", "normal", "combination", "oily", "sensitive"], concerns: ["dryness", "ageing"], ingredients: ["hyaluronic", "panthenol"], actives: [], rating: 4.8, reviews: 402, bestseller: true, sizes: [["30 ml", 22], ["60 ml", 36]], short: "Five weights of hyaluronic acid for plump, bouncy skin.", how: "2–3 drops on damp skin, morning and evening." }),
  P({ id: "vitamin-c", name: "Vitamin C Glow Ampoules", cat: "serum", step: "serum", price: 26, time: "am", image: "./images/p6.webp", skin: ["normal", "combination", "oily", "dry"], concerns: ["pigmentation", "dullness", "ageing"], ingredients: ["vitamin-c"], actives: ["vitamin-c"], rating: 4.6, reviews: 188, sizes: [["10 × 2 ml", 26]], short: "Fresh 15% vitamin C in single-use ampoules, so it never oxidises.", how: "One ampoule each morning before moisturiser and SPF." }),
  P({ id: "niacinamide", name: "Niacinamide 10% Booster", cat: "serum", step: "serum", price: 18, image: "./images/p13.webp", skin: ["oily", "combination", "normal", "sensitive"], concerns: ["pores", "acne", "redness", "pigmentation"], ingredients: ["niacinamide"], actives: ["niacinamide"], rating: 4.7, reviews: 356, bestseller: true, sizes: [["30 ml", 18], ["60 ml", 29]], short: "Refines pores, balances oil and evens tone. Plays well with everything.", how: "A few drops morning and/or evening." }),
  P({ id: "peptide-serum", name: "Peptide Firming Serum", cat: "serum", step: "serum", price: 29, image: "./images/p14.webp", skin: ["dry", "normal", "combination"], concerns: ["ageing", "dryness"], ingredients: ["peptides", "hyaluronic"], actives: ["peptides"], rating: 4.5, reviews: 74, short: "Copper and signal peptides for firmer-looking skin.", how: "Morning and evening after toner." }),
  P({ id: "retinol", name: "Retinol 0.3% Night Serum", cat: "serum", step: "serum", price: 28, time: "pm", image: "./images/p17.webp", skin: ["normal", "combination", "oily", "dry"], concerns: ["ageing", "acne", "pigmentation"], ingredients: ["retinol", "squalane"], actives: ["retinol"], rating: 4.6, reviews: 211, bestseller: true, short: "Encapsulated retinol to start gently: smoother texture, fewer breakouts.", how: "Evenings, 2–3 nights a week to start. Always SPF in the morning." }),
  P({ id: "rosehip-serum", name: "Rosehip Brightening Serum", cat: "serum", step: "serum", price: 24, image: "./images/p21.webp", skin: ["dry", "normal", "sensitive"], concerns: ["pigmentation", "dullness"], ingredients: ["rosehip", "niacinamide"], actives: ["niacinamide"], rating: 4.4, reviews: 65, isNew: true, short: "Rosehip and niacinamide to fade marks and bring back radiance.", how: "Morning and evening, 3–4 drops." }),
  P({ id: "bha-serum", name: "Salicylic 2% Clear Serum", cat: "serum", step: "serum", price: 17, time: "pm", image: "./images/p25.webp", skin: ["oily", "combination"], concerns: ["acne", "pores"], ingredients: ["bha", "niacinamide"], actives: ["bha"], rating: 4.6, reviews: 289, short: "Oil-soluble BHA that clears inside the pore.", how: "Evenings on breakout-prone areas, 3–4 times a week." }),

  P({ id: "barrier-lotion", name: "Barrier Repair Lotion", cat: "moisturiser", step: "moisturise", price: 21, image: "./images/phero3.webp", skin: ["dry", "sensitive", "normal"], concerns: ["dryness", "redness"], ingredients: ["ceramides", "panthenol", "glycerin"], actives: [], rating: 4.8, reviews: 198, short: "Ceramide lotion that rebuilds a stressed, tight barrier.", how: "Morning and evening as the last step before SPF or oil." }),
  P({ id: "aqua-gel", name: "Aqua Gel Cream", cat: "moisturiser", step: "moisturise", price: 19, image: "./images/p28.webp", skin: ["oily", "combination", "normal"], concerns: ["pores", "dryness"], ingredients: ["hyaluronic", "green-tea"], actives: [], rating: 4.7, reviews: 245, bestseller: true, short: "Weightless water-gel hydration that never feels greasy.", how: "Morning and evening." }),
  P({ id: "night-cream", name: "Glow Night Cream", cat: "moisturiser", step: "moisturise", price: 27, time: "pm", image: "./images/p10.webp", skin: ["dry", "normal"], concerns: ["ageing", "dryness", "dullness"], ingredients: ["peptides", "squalane", "ceramides"], actives: ["peptides"], rating: 4.6, reviews: 133, short: "Rich peptide cream that repairs while you sleep.", how: "Evenings as the last step." }),
  P({ id: "ceramide-cream", name: "Ceramide Rich Cream", cat: "moisturiser", step: "moisturise", price: 23, image: "./images/p23.webp", skin: ["dry", "sensitive"], concerns: ["dryness", "redness"], ingredients: ["ceramides", "squalane", "centella"], actives: [], rating: 4.7, reviews: 109, short: "A cushiony cream for very dry and reactive skin.", how: "Morning and evening, warm between fingers first." }),

  P({ id: "squalane-oil", name: "Pure Squalane Oil", cat: "oil", step: "oil", price: 18, image: "./images/p18.webp", skin: ["dry", "normal", "combination", "sensitive"], concerns: ["dryness"], ingredients: ["squalane"], actives: [], rating: 4.7, reviews: 156, sizes: [["30 ml", 18]], short: "Non-comedogenic oil that seals in everything underneath.", how: "2 drops pressed over moisturiser, or mixed in." }),
  P({ id: "bakuchiol-oil", name: "Bakuchiol Night Oil", cat: "oil", step: "oil", price: 25, time: "pm", image: "./images/p24.webp", skin: ["dry", "normal", "sensitive"], concerns: ["ageing", "dullness"], ingredients: ["bakuchiol", "rosehip"], actives: ["bakuchiol"], rating: 4.5, reviews: 58, isNew: true, sizes: [["30 ml", 25]], short: "The plant-based retinol alternative, gentle enough for sensitive skin.", how: "Evenings, 3 drops as the last step." }),
  P({ id: "golden-elixir", name: "Golden Nourishing Elixir", cat: "oil", step: "oil", price: 32, image: "./images/p27.webp", skin: ["dry", "normal"], concerns: ["dryness", "dullness"], ingredients: ["rosehip", "squalane"], actives: [], rating: 4.8, reviews: 91, sizes: [["30 ml", 32]], short: "A luxurious blend of seven oils for a candle-lit glow.", how: "Evenings or as a makeup primer." }),

  P({ id: "spf50", name: "Invisible Shield SPF 50", cat: "spf", step: "spf", price: 20, time: "am", image: "./images/p5.webp", skin: ["dry", "oily", "combination", "normal", "sensitive"], concerns: ["pigmentation", "ageing", "redness"], ingredients: ["zinc-oxide", "niacinamide"], actives: [], rating: 4.8, reviews: 512, bestseller: true, short: "Sheer, no-white-cast daily SPF 50 that layers under makeup.", how: "Last step every morning. Reapply every 2 hours outdoors." }),
  P({ id: "eye-duo", name: "Bright Eye Duo", cat: "eye", step: "eye", price: 24, image: "./images/p7.webp", skin: ["dry", "oily", "combination", "normal", "sensitive"], concerns: ["ageing", "dullness"], ingredients: ["caffeine", "peptides"], actives: ["peptides"], rating: 4.4, reviews: 77, sizes: [["2 × 15 ml", 24]], short: "Caffeine gel for the morning, peptide balm for the night.", how: "Tap gently around the orbital bone." }),

  P({ id: "overnight-mask", name: "Overnight Repair Mask", cat: "mask", step: "mask", price: 21, time: "pm", image: "./images/p8.webp", skin: ["dry", "sensitive", "normal"], concerns: ["dryness", "redness"], ingredients: ["centella", "ceramides", "panthenol"], actives: [], rating: 4.6, reviews: 84, short: "Sleep in it, wake up calm and bouncy.", how: "1–2 nights a week instead of moisturiser." }),
  P({ id: "charcoal-mask", name: "Charcoal Detox Mask", cat: "mask", step: "mask", price: 17, image: "./images/p12.webp", skin: ["oily", "combination"], concerns: ["pores", "acne"], ingredients: ["charcoal", "clay"], actives: [], rating: 4.5, reviews: 132, short: "Clay and charcoal draw out oil and grime from pores.", how: "10 minutes, once or twice a week." }),
  P({ id: "pink-clay", name: "Pink Clay Glow Mask", cat: "mask", step: "mask", price: 19, image: "./images/p26.webp", skin: ["normal", "combination", "dry", "sensitive"], concerns: ["dullness", "pores"], ingredients: ["clay", "aha", "aloe"], actives: ["aha"], rating: 4.7, reviews: 167, isNew: true, short: "Gentle pink clay with a touch of lactic acid for an instant glow.", how: "10 minutes before an event, or weekly." }),

  P({ id: "cica-balm", name: "Cica Repair Balm", cat: "treatment", step: "treat", price: 14, image: "./images/p15.webp", skin: ["sensitive", "dry", "normal"], concerns: ["redness", "dryness"], ingredients: ["centella", "panthenol"], actives: [], rating: 4.7, reviews: 143, sizes: [["30 ml", 14]], short: "SOS balm for irritated patches, peeling and windburn.", how: "Apply to dry or irritated spots as needed." }),
  P({ id: "spot-rollon", name: "Tea Tree Spot Roll-on", cat: "treatment", step: "treat", price: 12, time: "pm", image: "./images/p19.webp", skin: ["oily", "combination", "normal"], concerns: ["acne"], ingredients: ["tea-tree", "bha"], actives: ["bha"], rating: 4.3, reviews: 96, sizes: [["10 ml", 12]], short: "Targeted overnight treatment for single breakouts.", how: "Roll onto spots at night." }),

  P({ id: "quartz-set", name: "Rose Quartz Ritual Set", cat: "set", step: "mask", price: 34, image: "./images/p20.webp", skin: ["dry", "oily", "combination", "normal", "sensitive"], concerns: ["redness", "ageing"], ingredients: ["squalane"], actives: [], rating: 4.6, reviews: 62, sizes: [["Roller + gua sha + mini oil", 34]], short: "Rose quartz roller and gua sha with a mini squalane oil.", how: "Glide outwards over oil for 3–5 minutes." }),
  P({ id: "discovery-set", name: "Discovery Set", cat: "set", step: "serum", price: 29, image: "./images/p29.webp", skin: ["dry", "oily", "combination", "normal", "sensitive"], concerns: ["dryness", "dullness", "pores"], ingredients: ["hyaluronic", "niacinamide", "vitamin-c"], actives: ["niacinamide", "vitamin-c"], rating: 4.8, reviews: 104, sizes: [["5 minis", 29]], short: "Five bestseller serums in travel sizes. Find your favourite.", how: "Try one serum a week to learn what your skin loves." }),
];

export const samples = [
  { id: "s-hydra", name: "Hyaluronic Hydra Serum · 5 ml" },
  { id: "s-niacin", name: "Niacinamide Booster · 5 ml" },
  { id: "s-spf", name: "Invisible Shield SPF 50 · 7 ml" },
  { id: "s-aqua", name: "Aqua Gel Cream · 5 ml" },
  { id: "s-elixir", name: "Golden Nourishing Elixir · 3 ml" },
];

export const ingredients = [
  { id: "hyaluronic", name: "Hyaluronic acid", type: "Humectant", what: "Holds up to 1000× its weight in water, drawing moisture into the skin for an instantly plumper look.", good: ["dryness", "ageing"], pairs: ["niacinamide", "vitamin-c", "retinol", "peptides"], avoid: [], tip: "Apply to damp skin and seal with moisturiser, or it can pull water out in dry air." },
  { id: "niacinamide", name: "Niacinamide", type: "Vitamin B3", what: "Strengthens the barrier, regulates oil, shrinks the look of pores and fades marks.", good: ["pores", "acne", "redness", "pigmentation"], pairs: ["hyaluronic", "retinol", "bha", "ceramides"], avoid: [], tip: "Works with almost everything. 5–10% is plenty." },
  { id: "vitamin-c", name: "Vitamin C", type: "Antioxidant", what: "Brightens, fades dark spots and boosts your SPF's defence against pollution.", good: ["pigmentation", "dullness", "ageing"], pairs: ["hyaluronic", "zinc-oxide", "peptides"], avoid: ["aha", "bha", "retinol"], tip: "Use in the morning under SPF. Keep away from light and air." },
  { id: "retinol", name: "Retinol", type: "Vitamin A", what: "Speeds up cell turnover: smoother texture, fewer breakouts and fewer fine lines over time.", good: ["ageing", "acne", "pigmentation"], pairs: ["hyaluronic", "niacinamide", "ceramides", "squalane"], avoid: ["aha", "bha", "vitamin-c"], tip: "Evenings only, start 2–3 nights a week. SPF every morning." },
  { id: "bakuchiol", name: "Bakuchiol", type: "Plant active", what: "A plant extract with retinol-like results and far less irritation.", good: ["ageing", "dullness"], pairs: ["hyaluronic", "squalane", "niacinamide"], avoid: [], tip: "Safe for sensitive skin and during pregnancy." },
  { id: "aha", name: "AHA (glycolic, lactic)", type: "Exfoliating acid", what: "Dissolves the glue between dead cells on the surface for brighter, smoother skin.", good: ["dullness", "pigmentation", "pores"], pairs: ["hyaluronic", "ceramides"], avoid: ["retinol", "vitamin-c", "bha"], tip: "2–3 evenings a week is enough. Makes skin more sun-sensitive." },
  { id: "bha", name: "BHA (salicylic acid)", type: "Exfoliating acid", what: "Oil-soluble, so it clears inside the pore. The go-to for blackheads and breakouts.", good: ["acne", "pores"], pairs: ["niacinamide", "hyaluronic"], avoid: ["retinol", "vitamin-c", "aha"], tip: "Start every other evening. Not for very dry skin." },
  { id: "ceramides", name: "Ceramides", type: "Barrier lipid", what: "Make up half of your skin barrier. Topping them up stops water loss and irritation.", good: ["dryness", "redness"], pairs: ["retinol", "niacinamide", "hyaluronic"], avoid: [], tip: "Great buffer when starting retinol or acids." },
  { id: "peptides", name: "Peptides", type: "Signal molecule", what: "Short chains of amino acids that tell skin to make more collagen.", good: ["ageing"], pairs: ["hyaluronic", "niacinamide", "vitamin-c"], avoid: [], tip: "Results build over 8–12 weeks of daily use." },
  { id: "squalane", name: "Squalane", type: "Emollient", what: "A lightweight, skin-identical oil that softens without clogging pores.", good: ["dryness"], pairs: ["retinol", "bakuchiol", "ceramides"], avoid: [], tip: "Mix a drop into your moisturiser in winter." },
  { id: "centella", name: "Centella asiatica (cica)", type: "Soothing extract", what: "Calms redness and helps irritated skin repair faster.", good: ["redness", "acne"], pairs: ["niacinamide", "ceramides"], avoid: [], tip: "Ideal after exfoliating or sun." },
  { id: "aloe", name: "Aloe vera", type: "Soothing extract", what: "Cooling, hydrating and calming for every skin type.", good: ["redness", "dryness"], pairs: ["hyaluronic", "niacinamide"], avoid: [], tip: "Keep toners with aloe in the fridge for a de-puffing boost." },
  { id: "green-tea", name: "Green tea", type: "Antioxidant", what: "Calms inflammation and helps control excess oil.", good: ["acne", "redness", "pores"], pairs: ["niacinamide", "bha"], avoid: [], tip: "A good partner for oily, reactive skin." },
  { id: "tea-tree", name: "Tea tree oil", type: "Antibacterial", what: "Natural antibacterial that helps calm single breakouts.", good: ["acne"], pairs: ["niacinamide"], avoid: [], tip: "Spot use only: it can irritate in large amounts." },
  { id: "zinc-oxide", name: "Zinc oxide", type: "Mineral UV filter", what: "Reflects UVA and UVB. Gentle on sensitive and post-treatment skin.", good: ["redness", "pigmentation"], pairs: ["vitamin-c", "niacinamide"], avoid: [], tip: "Use a generous two-finger amount for face and neck." },
  { id: "charcoal", name: "Charcoal", type: "Absorbent", what: "Binds excess oil and grime on the surface.", good: ["pores", "acne"], pairs: ["bha"], avoid: [], tip: "Weekly is enough; follow with hydration." },
  { id: "clay", name: "Clay (kaolin)", type: "Absorbent", what: "Gently soaks up oil and refines the look of pores.", good: ["pores"], pairs: ["hyaluronic"], avoid: [], tip: "Rinse before it dries completely." },
  { id: "rosehip", name: "Rosehip oil", type: "Plant oil", what: "Rich in natural vitamin A and fatty acids, fades marks and nourishes.", good: ["pigmentation", "dryness"], pairs: ["squalane", "bakuchiol"], avoid: [], tip: "Store in a cool place; it's a fresh oil." },
  { id: "caffeine", name: "Caffeine", type: "Stimulant", what: "Constricts tiny vessels to reduce puffiness and dark circles.", good: ["dullness"], pairs: ["peptides", "hyaluronic"], avoid: [], tip: "Keep your eye gel in the fridge for an extra effect." },
  { id: "panthenol", name: "Panthenol", type: "Pro-vitamin B5", what: "Hydrates and speeds up skin repair.", good: ["dryness", "redness"], pairs: ["niacinamide", "ceramides", "hyaluronic"], avoid: [], tip: "Look for it in anything you use after acids." },
  { id: "glycerin", name: "Glycerin", type: "Humectant", what: "The quiet hero of hydration: cheap, safe and very effective.", good: ["dryness"], pairs: ["hyaluronic", "ceramides"], avoid: [], tip: "Found in almost every good moisturiser." },
];

export const quiz = [
  { id: "type", q: "A few hours after washing, your skin is…", options: [["dry", "Tight, sometimes flaky"], ["oily", "Shiny all over"], ["combination", "Shiny in the T-zone only"], ["normal", "Comfortable"]] },
  { id: "sensitive", q: "Does your skin sting or go red easily?", options: [["yes", "Yes, often"], ["no", "Rarely"]] },
  { id: "concerns", q: "Pick up to two things to work on", multi: 2, options: concerns.map((c) => [c.id, c.label]) },
  { id: "effort", q: "How many steps do you want?", options: [["3", "The essentials (3 steps)"], ["5", "A full routine (5 steps)"]] },
];

export const faqs = [
  { q: "How long does delivery take?", a: `Standard delivery across Kosovo takes 2–3 working days, express arrives the next working day, and pickup in Prishtinë is ready within 2 hours. Free standard delivery over €${FREE_SHIPPING_OVER}.` },
  { q: "How does subscribe & save work?", a: `Choose "Subscribe" on a product to get ${SUB_DISCOUNT}% off and automatic refills every 4–12 weeks. Skip, pause, change the frequency or cancel any time in your account.` },
  { q: "What are Glow points?", a: "You earn 1 point for every euro you spend. 100 points are worth €5 off at checkout." },
  { q: "Can I return a product?", a: "Unopened products can be returned within 30 days. If something doesn't suit your skin, contact us and we'll help you find an alternative." },
  { q: "Are your products cruelty-free?", a: "Yes. Every product is cruelty-free and most are vegan; check the ingredients on each product page." },
];
