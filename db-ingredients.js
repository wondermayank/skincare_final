/* ===========================================================
   DATABASE: Skincare Ingredient Science
   Ported & expanded from the SkinCare Ritual ingredient guide.
   badge type: "good" | "info" | "warn" — drives badge color in ingredients.html
   =========================================================== */
const DB_INGREDIENTS = [
  {
    id: "niacinamide",
    name: "Niacinamide",
    also: "Vitamin B3, Nicotinamide",
    letter: "N",
    badges: [{ label: "Well Tolerated", type: "good" }, { label: "Multi-Benefit", type: "good" }],
    desc: "A versatile water-soluble vitamin that regulates sebum, minimises pore appearance, reduces post-acne marks, and strengthens the skin barrier. One of the best-researched, most universally applicable actives.",
    bestFor: ["Oily", "Combination", "Sensitive", "All Types"]
  },
  {
    id: "hyaluronic-acid",
    name: "Hyaluronic Acid",
    also: "HA, Sodium Hyaluronate",
    letter: "H",
    badges: [{ label: "Hydrating", type: "good" }, { label: "All Skin Types", type: "info" }],
    desc: "A humectant naturally found in skin that attracts and holds up to 1000x its weight in water. Apply on damp skin and seal with a moisturiser, or it can pull moisture from deeper layers in dry air.",
    bestFor: ["All Skin Types", "Dehydrated", "Dry", "Mature"]
  },
  {
    id: "retinol",
    name: "Retinol",
    also: "Vitamin A, Tretinoin (Rx)",
    letter: "R",
    badges: [{ label: "Build Slowly", type: "warn" }, { label: "Anti-Ageing", type: "info" }],
    desc: "The most clinically studied anti-ageing active. Increases cell turnover, stimulates collagen, and reduces hyperpigmentation. Start at 0.025%, build over months — a purging period in weeks 2-6 is normal.",
    bestFor: ["Normal", "Oily", "Combination", "Ageing Skin"]
  },
  {
    id: "vitamin-c",
    name: "Vitamin C (L-AA)",
    also: "L-Ascorbic Acid, Ascorbyl Glucoside",
    letter: "C",
    badges: [{ label: "Brightening", type: "info" }, { label: "Antioxidant", type: "good" }],
    desc: "Inhibits tyrosinase to reduce melanin production, boosts collagen synthesis, and neutralises free-radical damage from UV and pollution. L-Ascorbic Acid is most effective but unstable — store cool and dark.",
    bestFor: ["Dull Skin", "Hyperpigmentation", "Normal", "Combination"]
  },
  {
    id: "ceramides",
    name: "Ceramides",
    also: "Ceramide NP, AP, EOP",
    letter: "Ce",
    badges: [{ label: "Barrier Repair", type: "good" }, { label: "Well Tolerated", type: "good" }],
    desc: "Lipids that make up roughly half of the skin barrier. Depleted by harsh cleansers, dry weather, and ageing. Topical ceramides — ideally with cholesterol and fatty acids — directly restore the skin's protective function.",
    bestFor: ["Dry", "Sensitive", "Damaged Barrier", "All Types"]
  },
  {
    id: "salicylic-acid",
    name: "Salicylic Acid",
    also: "BHA, Beta-Hydroxy Acid",
    letter: "S",
    badges: [{ label: "Pore Clearing", type: "info" }, { label: "Patch Test", type: "warn" }],
    desc: "An oil-soluble exfoliant that penetrates inside pores to dissolve the sebum and dead-cell mixture causing blackheads and acne. Use 2-3x weekly — daily use can compromise the barrier.",
    bestFor: ["Oily", "Acne-Prone", "Congested", "Combination"]
  },
  {
    id: "aha",
    name: "AHA (Glycolic / Lactic)",
    also: "Alpha-Hydroxy Acids",
    letter: "A",
    badges: [{ label: "Exfoliating", type: "info" }, { label: "Evening Only", type: "warn" }],
    desc: "Water-soluble exfoliants that loosen bonds between dead skin cells. Glycolic acid penetrates deepest; lactic acid is gentler with added hydrating properties. Increases photosensitivity — daily SPF is essential.",
    bestFor: ["Dull Skin", "Uneven Texture", "Dry", "Normal"]
  },
  {
    id: "centella-asiatica",
    name: "Centella Asiatica",
    also: "Cica, Gotu Kola, TECA",
    letter: "Ca",
    badges: [{ label: "Soothing", type: "good" }, { label: "Barrier Support", type: "good" }],
    desc: "A plant extract with strong anti-inflammatory and documented wound-healing effects. Particularly effective for redness, post-acne marks, and post-procedure recovery, and very well tolerated by sensitive skin.",
    bestFor: ["Sensitive", "Redness", "Acne-Prone", "Compromised Barrier"]
  },
  {
    id: "azelaic-acid",
    name: "Azelaic Acid",
    also: "Dicarboxylic Acid",
    letter: "Az",
    badges: [{ label: "Brightening", type: "info" }, { label: "Anti-Acne", type: "good" }],
    desc: "Naturally found in wheat and barley, azelaic acid addresses acne, rosacea, and hyperpigmentation through several mechanisms at once. Gentler than most strong actives and considered pregnancy-safe.",
    bestFor: ["Sensitive", "Rosacea", "Acne-Prone", "Hyperpigmentation"]
  },
  {
    id: "peptides",
    name: "Peptides",
    also: "Matrixyl, Argireline, Copper Peptides",
    letter: "P",
    badges: [{ label: "Anti-Ageing", type: "info" }, { label: "Collagen Support", type: "info" }],
    desc: "Short amino-acid chains that signal skin cells to produce more collagen and elastin. Lower irritation profile than retinol, making them suitable for daytime use. Results are gradual — allow about 12 weeks.",
    bestFor: ["Mature Skin", "Fine Lines", "Sensitive", "Normal"]
  },
  {
    id: "zinc-oxide",
    name: "Zinc Oxide",
    also: "Physical / Mineral UV Filter",
    letter: "Z",
    badges: [{ label: "SPF", type: "good" }, { label: "Sensitive-Safe", type: "good" }],
    desc: "A physical UV filter that sits on top of skin and reflects both UVA and UVB. Works immediately upon application, unlike chemical filters that need roughly 20 minutes. Ideal for sensitive, acne-prone, and rosacea-affected skin.",
    bestFor: ["Sensitive", "Acne-Prone", "All Types", "Children"]
  },
  {
    id: "beta-glucan",
    name: "Beta-Glucan",
    also: "Oat Beta-Glucan",
    letter: "B",
    badges: [{ label: "Soothing", type: "good" }, { label: "Deeply Hydrating", type: "good" }],
    desc: "A polysaccharide derived from oats or yeast that activates the skin's own repair mechanisms. Comparable to hyaluronic acid for hydration, with extra anti-inflammatory and wound-healing properties.",
    bestFor: ["Sensitive", "Dry", "Barrier-Damaged", "Post-Treatment"]
  },
  {
    id: "benzoyl-peroxide",
    name: "Benzoyl Peroxide",
    also: "BPO",
    letter: "BP",
    badges: [{ label: "Anti-Acne", type: "good" }, { label: "Can Bleach Fabric", type: "warn" }],
    desc: "An antibacterial that kills the acne-causing bacteria C. acnes and reduces inflammation directly. Effective at low concentrations (2.5%) with fewer side effects than higher strengths. Use white pillowcases and towels.",
    bestFor: ["Oily", "Acne-Prone", "Combination"]
  },
  {
    id: "squalane",
    name: "Squalane",
    also: "Plant-Derived Squalane",
    letter: "Sq",
    badges: [{ label: "Lightweight", type: "good" }, { label: "Non-Comedogenic", type: "good" }],
    desc: "A stable, lightweight emollient that mimics skin's own sebum, softening and sealing in moisture without feeling greasy. Suits virtually every skin type, including oily and acne-prone skin.",
    bestFor: ["All Types", "Oily", "Dry", "Sensitive"]
  },
  {
    id: "alpha-arbutin",
    name: "Alpha Arbutin",
    also: "Bearberry Extract Derivative",
    letter: "Al",
    badges: [{ label: "Brightening", type: "info" }, { label: "Gentle", type: "good" }],
    desc: "A tyrosinase inhibitor that fades dark spots and hyperpigmentation gradually and gently, with a lower irritation profile than hydroquinone. Pairs well with niacinamide and vitamin C for a brightening stack.",
    bestFor: ["Hyperpigmentation", "Dullness", "Sensitive", "Normal"]
  },
  {
    id: "panthenol",
    name: "Panthenol",
    also: "Pro-Vitamin B5",
    letter: "B5",
    badges: [{ label: "Soothing", type: "good" }, { label: "Well Tolerated", type: "good" }],
    desc: "A humectant and skin-conditioning agent that improves hydration, supports barrier repair, and reduces transepidermal water loss. A common, low-risk addition to nearly any moisturiser or serum.",
    bestFor: ["Sensitive", "Dry", "All Types", "Barrier-Damaged"]
  }
];
