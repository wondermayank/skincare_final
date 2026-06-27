/* ===========================================================
   DATABASE: Skin Tones & Seasonal Colour Palettes
   Ported from the ToneWise outfit-colour tool.
   =========================================================== */
const DB_SKIN_TONES_COLOR = [
  { id:'T1', hex:'#FDDCCC', label:'Very Fair',   fitz:'I',   season_warm:'Light Spring', season_cool:'Light Summer', season_neutral:'True Spring' },
  { id:'T2', hex:'#F5C5A3', label:'Fair',        fitz:'I-II',season_warm:'Warm Spring',  season_cool:'Cool Summer',  season_neutral:'True Summer' },
  { id:'T3', hex:'#EFAE82', label:'Light',       fitz:'II',  season_warm:'True Spring',  season_cool:'True Summer',  season_neutral:'Warm Spring' },
  { id:'T4', hex:'#DEAF8A', label:'Light-Medium',fitz:'III', season_warm:'True Autumn',  season_cool:'Soft Summer',  season_neutral:'True Autumn' },
  { id:'T5', hex:'#C9906A', label:'Medium',      fitz:'III', season_warm:'Warm Autumn',  season_cool:'Soft Autumn',  season_neutral:'Soft Autumn' },
  { id:'T6', hex:'#B8784A', label:'Medium-Tan',  fitz:'IV',  season_warm:'Deep Autumn',  season_cool:'Dark Winter',  season_neutral:'Deep Autumn' },
  { id:'T7', hex:'#A0623A', label:'Tan',         fitz:'IV',  season_warm:'Deep Autumn',  season_cool:'True Winter',  season_neutral:'Deep Autumn' },
  { id:'T8', hex:'#8B4B2A', label:'Deep Tan',    fitz:'V',   season_warm:'Deep Winter',  season_cool:'True Winter',  season_neutral:'True Winter' },
  { id:'T9', hex:'#6E3318', label:'Brown',       fitz:'V',   season_warm:'Deep Autumn',  season_cool:'Deep Winter',  season_neutral:'Deep Winter' },
  { id:'T10',hex:'#52200F', label:'Deep Brown',  fitz:'VI',  season_warm:'Deep Winter',  season_cool:'Deep Winter',  season_neutral:'Deep Winter' },
  { id:'T11',hex:'#3C1508', label:'Dark Brown',  fitz:'VI',  season_warm:'Deep Autumn',  season_cool:'Deep Winter',  season_neutral:'Deep Winter' },
  { id:'T12',hex:'#280D04', label:'Very Deep',   fitz:'VI',  season_warm:'Deep Winter',  season_cool:'Deep Winter',  season_neutral:'Deep Winter' }
];

const DB_PALETTES = {
  'Light Spring': {
    season: 'Spring', type: 'Light', badge_bg:'#FFF3E0', badge_color:'#E65100',
    flattering: ['#FFD54F','#AED581','#80DEEA','#F48FB1','#E8D5B7','#FFFDE7','#B2EBF2','#DCEDC8'],
    avoid: ['#37474F','#B71C1C','#4A148C','#1A237E'],
    avoid_names: ['Dark charcoal','Deep burgundy','Deep purple','Dark navy'],
    outfits: [
      {name:'Peach & Ivory', desc:'A peach blouse with ivory wide-leg trousers', colors:['#FFCCBC','#FFF9F0']},
      {name:'Golden & Sage', desc:'A golden-yellow top with sage green trousers', colors:['#FFE082','#A5D6A7']},
      {name:'Coral & Cream', desc:'Coral sundress with a cream knit cardigan', colors:['#FFAB91','#FFF8E1']},
      {name:'Sky & White', desc:'Sky blue blouse tucked into white tailored shorts', colors:['#B3E5FC','#FFFFFF']}
    ],
    tips: ['Wear pastels and light, warm tones — they bring a glow to fair complexions.','Avoid heavy black — it can wash out your colouring. Try soft charcoal or camel instead.','Golden jewellery warms your look beautifully.','Light, warm neutrals like ivory and latte are your ideal base wardrobe colours.']
  },
  'Warm Spring': {
    season: 'Spring', type: 'Warm', badge_bg:'#FFF3E0', badge_color:'#E65100',
    flattering: ['#FFB300','#FF7043','#66BB6A','#26C6DA','#FFA726','#FFEE58','#8BC34A','#FF8A65'],
    avoid: ['#880E4F','#4A148C','#263238','#37474F'],
    avoid_names: ['Deep rose','Dark purple','Very dark gray','Slate'],
    outfits: [
      {name:'Rust & Ivory', desc:'A rust blouse with ivory wide-leg trousers', colors:['#BF360C','#FFF8E1']},
      {name:'Warm Gold & Camel', desc:'Golden top with camel tailored trousers', colors:['#F9A825','#C8A06F']},
      {name:'Coral & Olive', desc:'Coral sundress with an olive utility jacket', colors:['#FF7043','#7D8C4F']},
      {name:'Teal & Peach', desc:'A teal blouse paired with soft peach wide-leg pants', colors:['#00838F','#FFCCBC']}
    ],
    tips: ['Warm, saturated colours — rust, amber, coral — are your power shades.','Peach and coral near the face add natural warmth to your complexion.','Try warm olive greens; they complement golden-warm undertones beautifully.','Skip cool, icy tones — they can dull your natural radiance.']
  },
  'True Spring': {
    season: 'Spring', type: 'True', badge_bg:'#FFF3E0', badge_color:'#E65100',
    flattering: ['#FFD740','#FF6D00','#1DE9B6','#76FF03','#FF4081','#FFAB00','#69F0AE','#FFFF00'],
    avoid: ['#212121','#880E4F','#1A237E','#311B92'],
    avoid_names: ['Near-black','Deep fuchsia','Dark navy','Deep violet'],
    outfits: [
      {name:'Bright Coral & White', desc:'Vivid coral blouse with crisp white trousers', colors:['#FF6E40','#FFFFFF']},
      {name:'Lime & Warm Beige', desc:'Lime green blouse with warm beige wide-leg pants', colors:['#C6FF00','#D4B896']},
      {name:'Turquoise & Ivory', desc:'Turquoise wrap dress over ivory basics', colors:['#1DE9B6','#FFFDE7']},
      {name:'Golden & Warm Brown', desc:'Golden-yellow knit with warm chestnut trousers', colors:['#FFD740','#8D6E63']}
    ],
    tips: ['Clear, bright colours in warm tones are your signature — wear them with confidence.','Vivid turquoise and warm greens give you a radiant, fresh look.','Your complexion can handle bright pops of colour that would overwhelm cooler types.','Keep it warm — steer clear of icy blues and muted grays.']
  },
  'Light Summer': {
    season: 'Summer', type: 'Light', badge_bg:'#E8EAF6', badge_color:'#283593',
    flattering: ['#B39DDB','#80CBC4','#EF9A9A','#F8BBD0','#B0BEC5','#E8EAF6','#CFD8DC','#DCEDC8'],
    avoid: ['#E65100','#BF360C','#33691E','#1B5E20'],
    avoid_names: ['Bright orange','Deep rust','Olive green','Forest green'],
    outfits: [
      {name:'Lavender & Dove Gray', desc:'Lavender blouse with dove gray tailored trousers', colors:['#CE93D8','#B0BEC5']},
      {name:'Powder Blue & White', desc:'Powder blue knit with crisp white wide-leg jeans', colors:['#90CAF9','#FAFAFA']},
      {name:'Blush & Soft Gray', desc:'Blush pink wrap dress with soft gray heels', colors:['#F8BBD0','#9E9E9E']},
      {name:'Mint & Ivory', desc:'Mint green blouse with ivory linen trousers', colors:['#C8E6C9','#FFF8E1']}
    ],
    tips: ['Soft, muted tones — powder blue, lavender, blush — are your most flattering shades.','Avoid anything too warm or vivid; cool and dusty tones frame your face best.','Silver jewellery complements your cool undertones beautifully.','Crisp white can look harsh — opt for soft white or off-white instead.']
  },
  'Cool Summer': {
    season: 'Summer', type: 'Cool', badge_bg:'#E8EAF6', badge_color:'#283593',
    flattering: ['#7986CB','#4DB6AC','#EC407A','#AB47BC','#78909C','#B2DFDB','#F8BBD0','#E1BEE7'],
    avoid: ['#E65100','#FF6F00','#8BC34A','#33691E'],
    avoid_names: ['Orange','Deep amber','Lime green','Olive green'],
    outfits: [
      {name:'Rose & Slate', desc:'Rose-pink blouse with slate gray trousers', colors:['#F06292','#607D8B']},
      {name:'Periwinkle & White', desc:'Periwinkle wrap blouse with white tailored trousers', colors:['#7986CB','#FFFFFF']},
      {name:'Orchid & Dove', desc:'Orchid purple top with dove gray linen wide-leg pants', colors:['#BA68C8','#90A4AE']},
      {name:'Teal & Soft Navy', desc:'Teal blouse with soft navy straight-leg jeans', colors:['#4DB6AC','#3F51B5']}
    ],
    tips: ['Cool, medium-depth colours are where your natural colouring shines.','Rose, raspberry, and orchid near your face bring out your best.','Warm yellows and oranges can clash with your undertone — swap for periwinkle or violet.','Silver and platinum jewellery will always look more harmonious than gold.']
  },
  'Soft Summer': {
    season: 'Summer', type: 'Soft', badge_bg:'#E8EAF6', badge_color:'#283593',
    flattering: ['#A1887F','#78909C','#AED581','#F48FB1','#BCAAA4','#B0BEC5','#FFCCBC','#D7CCC8'],
    avoid: ['#F57F17','#BF360C','#1B5E20','#311B92'],
    avoid_names: ['Bright gold','Deep rust','Forest green','Deep violet'],
    outfits: [
      {name:'Dusty Rose & Warm Gray', desc:'Dusty rose knit with warm gray trousers', colors:['#EF9A9A','#9E9E9E']},
      {name:'Mauve & Ivory', desc:'Mauve wrap blouse with ivory wide-leg trousers', colors:['#CE93D8','#FFF8E1']},
      {name:'Soft Teal & Blush', desc:'Soft teal blouse with a blush midi skirt', colors:['#80CBC4','#F8BBD0']},
      {name:'Warm Taupe & Camel', desc:'Warm taupe top with camel straight-leg trousers', colors:['#BCAAA4','#C8A06F']}
    ],
    tips: ['Soft, muted versions of both warm and cool colours work for your blended undertone.','Avoid stark contrasts like black and white — try deep gray with ivory instead.','Dusty rose, mauve, soft teal, and camel are signature Soft Summer shades.','Let your accessories be the statement; keep base colours quietly elegant.']
  },
  'True Summer': {
    season: 'Summer', type: 'True', badge_bg:'#E8EAF6', badge_color:'#283593',
    flattering: ['#7E57C2','#26A69A','#EC407A','#42A5F5','#66BB6A','#EF5350','#AB47BC','#29B6F6'],
    avoid: ['#E65100','#FF8F00','#827717','#BF360C'],
    avoid_names: ['Burnt orange','Amber gold','Olive','Deep rust'],
    outfits: [
      {name:'Royal Blue & White', desc:'Royal blue blouse with crisp white tailored trousers', colors:['#1E88E5','#FFFFFF']},
      {name:'Raspberry & Soft Gray', desc:'Raspberry pink top with soft gray wide-leg trousers', colors:['#E91E63','#9E9E9E']},
      {name:'Violet & Navy', desc:'Violet blouse with deep navy straight jeans', colors:['#7B1FA2','#1A237E']},
      {name:'Emerald & Ivory', desc:'Cool emerald top with ivory linen trousers', colors:['#00897B','#FFF8E1']}
    ],
    tips: ['True, saturated cool colours give your complexion clarity and brightness.','Strong blue-reds and true pinks are your most powerful shades.','Avoid any warm, golden hues — they fight your undertone instead of flattering it.','A monochromatic cool-toned outfit creates an effortlessly polished look.']
  },
  'Warm Autumn': {
    season: 'Autumn', type: 'Warm', badge_bg:'#FBE9E7', badge_color:'#BF360C',
    flattering: ['#BF360C','#E65100','#827717','#558B2F','#4E342E','#FFA000','#6D4C41','#F57F17'],
    avoid: ['#E91E63','#9C27B0','#00BCD4','#B0BEC5'],
    avoid_names: ['Hot pink','Purple','Cyan','Cool gray'],
    outfits: [
      {name:'Rust & Camel', desc:'Rust blouse with camel wide-leg trousers', colors:['#BF360C','#C09060']},
      {name:'Olive & Deep Brown', desc:'Olive green top with deep chocolate trousers', colors:['#827717','#4E342E']},
      {name:'Burnt Sienna & Cream', desc:'Burnt sienna wrap dress with off-white accessories', colors:['#BF5A00','#FFF8E1']},
      {name:'Mustard & Forest', desc:'Mustard yellow blouse with forest green straight jeans', colors:['#F9A825','#2E7D32']}
    ],
    tips: ['Rich, earthy colours are your birthright — embrace rust, amber, and olive.','Wear gold jewellery; it harmonises with your warm undertone.','Deep, warm neutrals like chocolate, camel, and ivory form the ideal wardrobe base.','Cool or icy tones dull your natural warmth — save pastels for accessories only.']
  },
  'True Autumn': {
    season: 'Autumn', type: 'True', badge_bg:'#FBE9E7', badge_color:'#BF360C',
    flattering: ['#E65100','#FF8F00','#33691E','#4E342E','#F57F17','#827717','#5D4037','#A52714'],
    avoid: ['#E91E63','#0D47A1','#880E4F','#B0BEC5'],
    avoid_names: ['Fuchsia','Dark navy blue','Deep rose','Cool gray'],
    outfits: [
      {name:'Terracotta & Warm Khaki', desc:'Terracotta blouse with warm khaki wide-leg trousers', colors:['#C4613A','#B5A080']},
      {name:'Deep Olive & Rust', desc:'Deep olive knit with a rust midi skirt', colors:['#5D6B3A','#BF360C']},
      {name:'Golden & Dark Brown', desc:'Golden-yellow top with dark brown tailored trousers', colors:['#F9A825','#3E2723']},
      {name:'Warm Tan & Burgundy', desc:'Warm tan blouse with a burgundy blazer', colors:['#A1887F','#6D1A36']}
    ],
    tips: ['Earth tones in medium-to-deep values are your most harmonious palette.','A rust or pumpkin orange outfit with gold accessories is your signature statement.','Stay away from cool blues and pinks — they fight your warm-toned features.','Deep forest green and warm olive green work beautifully with your colouring.']
  },
  'Soft Autumn': {
    season: 'Autumn', type: 'Soft', badge_bg:'#FBE9E7', badge_color:'#BF360C',
    flattering: ['#A1887F','#7CB342','#8D6E63','#FFB74D','#90A4AE','#A5D6A7','#FFCC80','#BCAAA4'],
    avoid: ['#1A237E','#880E4F','#4A148C','#00BCD4'],
    avoid_names: ['Dark navy','Deep rose','Purple','Cyan'],
    outfits: [
      {name:'Warm Taupe & Soft Terracotta', desc:'Warm taupe knit with soft terracotta wide-leg trousers', colors:['#BCAAA4','#A0522D']},
      {name:'Camel & Sage', desc:'Camel blouse with sage green trousers', colors:['#C09060','#8A9A5B']},
      {name:'Dusty Peach & Warm Brown', desc:'Dusty peach top with warm brown straight jeans', colors:['#FFAB91','#5D4037']},
      {name:'Warm Olive & Cream', desc:'Warm olive blouse with a cream midi skirt', colors:['#9E9D24','#FFF8E1']}
    ],
    tips: ['Muted, warm tones — dusty peach, soft olive, warm camel — are your sweet spot.','Avoid anything too vivid or cool; the blending in your undertone prefers quieter shades.','Layering warm neutrals creates a sophisticated, cohesive look without effort.','Soft, earthy greens and warm terracotta work as your power neutrals.']
  },
  'Deep Autumn': {
    season: 'Autumn', type: 'Deep', badge_bg:'#FBE9E7', badge_color:'#BF360C',
    flattering: ['#3E2723','#1B5E20','#BF360C','#E65100','#827717','#4E342E','#212121','#4A148C'],
    avoid: ['#F8BBD0','#E1BEE7','#B3E5FC','#DCEDC8'],
    avoid_names: ['Pastel pink','Pastel lavender','Pastel blue','Pastel mint'],
    outfits: [
      {name:'Deep Burgundy & Black', desc:'Burgundy blouse with deep black wide-leg trousers', colors:['#4A0E0E','#212121']},
      {name:'Forest Green & Warm Brown', desc:'Forest green top with warm chocolate trousers', colors:['#1B5E20','#4E342E']},
      {name:'Rust & Charcoal', desc:'Rust blouse with a charcoal blazer and dark jeans', colors:['#BF360C','#37474F']},
      {name:'Deep Olive & Near-Black', desc:'Deep olive wrap top with near-black tailored trousers', colors:['#5D6B3A','#212121']}
    ],
    tips: ['Deep, rich colours are your strongest choice — embrace your ability to wear them.','High-contrast outfits with dark tones and warm accents make a statement.','Pastels wash you out; stay in the deep, saturated end of the colour spectrum.','Deep burgundy, forest green, and warm black form your ideal wardrobe foundation.']
  },
  'True Winter': {
    season: 'Winter', type: 'True', badge_bg:'#E8EAF6', badge_color:'#0D47A1',
    flattering: ['#212121','#FFFFFF','#1565C0','#AD1457','#6A1B9A','#E53935','#00838F','#283593'],
    avoid: ['#FF8F00','#E65100','#F57F17','#827717'],
    avoid_names: ['Warm amber','Burnt orange','Warm gold','Olive'],
    outfits: [
      {name:'Stark Black & White', desc:'Crisp white blouse with jet-black tailored trousers', colors:['#FFFFFF','#212121']},
      {name:'Cobalt & Black', desc:'Cobalt blue top with black straight jeans', colors:['#1565C0','#212121']},
      {name:'Ruby Red & Deep Navy', desc:'Ruby red blouse with deep navy wide-leg trousers', colors:['#C62828','#1A237E']},
      {name:'Emerald & White', desc:'Cool emerald top with crisp white tailored trousers', colors:['#1B5E20','#FFFFFF']}
    ],
    tips: ['True, high-contrast, cool colours are your natural territory — own them.','Stark black and white is your signature combination; it creates dramatic elegance.','Avoid anything warm or muted — your colouring needs cool clarity to shine.','Platinum and silver jewellery amplifies your natural cool luminosity.']
  },
  'Cool Winter': {
    season: 'Winter', type: 'Cool', badge_bg:'#E8EAF6', badge_color:'#0D47A1',
    flattering: ['#37474F','#ECEFF1','#3949AB','#880E4F','#4527A0','#006064','#B71C1C','#263238'],
    avoid: ['#FF6F00','#E65100','#FF8F00','#827717'],
    avoid_names: ['Warm orange','Burnt orange','Amber','Olive'],
    outfits: [
      {name:'Ice Blue & Dark Gray', desc:'Ice blue blouse with dark charcoal wide-leg trousers', colors:['#B3E5FC','#37474F']},
      {name:'Deep Purple & Black', desc:'Deep purple top with jet-black tailored trousers', colors:['#4527A0','#212121']},
      {name:'Cool Fuchsia & Navy', desc:'Cool fuchsia blouse with deep navy straight jeans', colors:['#AD1457','#1A237E']},
      {name:'Silver Gray & White', desc:'Silver gray knit with crisp white wide-leg trousers', colors:['#9E9E9E','#FFFFFF']}
    ],
    tips: ['Cool depth is your strength — lean into dark, cool tones for maximum impact.','Ice blue and silver bring out an ethereal quality in your complexion.','Warm tones in any shade will fight your undertone; keep it cool.','Black is your friend, but pair it with a cool accent to avoid looking drained.']
  },
  'Deep Winter': {
    season: 'Winter', type: 'Deep', badge_bg:'#E8EAF6', badge_color:'#0D47A1',
    flattering: ['#1A237E','#4A148C','#880E4F','#B71C1C','#00695C','#006064','#212121','#0D47A1'],
    avoid: ['#FFEE58','#FFAB91','#A5D6A7','#B3E5FC'],
    avoid_names: ['Bright yellow','Peach','Mint green','Pastel blue'],
    outfits: [
      {name:'Deep Navy & Charcoal', desc:'Deep navy blouse with charcoal wide-leg trousers', colors:['#1A237E','#37474F']},
      {name:'Bordeaux & Black', desc:'Bordeaux top with black tailored trousers', colors:['#560027','#212121']},
      {name:'Deep Teal & Near-Black', desc:'Deep teal blouse with near-black straight jeans', colors:['#004D40','#1C1C1C']},
      {name:'Plum & Dark Charcoal', desc:'Plum knit with dark charcoal wide-leg trousers', colors:['#4A148C','#263238']}
    ],
    tips: ['Intensity is your natural language — deep, cool-to-neutral tones are where you thrive.','Black and deep navy are your most powerful neutrals.','Anything pastel or very light dilutes the natural drama of your colouring.','Dark jewel tones — sapphire, bordeaux, deep emerald — are your statement palette.']
  },
  'Dark Winter': {
    season: 'Winter', type: 'Dark', badge_bg:'#E8EAF6', badge_color:'#0D47A1',
    flattering: ['#1A1A2E','#4A148C','#880E4F','#B71C1C','#004D40','#212121','#0D47A1','#3E2723'],
    avoid: ['#FFF9C4','#FFCCBC','#DCEDC8','#E1F5FE'],
    avoid_names: ['Pale yellow','Pale peach','Pale green','Pale blue'],
    outfits: [
      {name:'Black & Deep Sapphire', desc:'Sapphire blue top with black tailored trousers', colors:['#0D47A1','#212121']},
      {name:'Burgundy & Espresso', desc:'Burgundy blouse with espresso-brown straight jeans', colors:['#4A0E0E','#3E2723']},
      {name:'Deep Emerald & Charcoal', desc:'Deep emerald top with a charcoal blazer', colors:['#004D40','#37474F']},
      {name:'Plum & Black', desc:'Plum wrap dress with black accessories', colors:['#4A148C','#212121']}
    ],
    tips: ['Deep, smoky, cool-leaning colours suit you best — think dark jewel tones.','Avoid anything pale or chalky; it will wash out your natural depth.','Black anchors almost every outfit you wear — use it generously.','A single deep jewel-tone accent against black creates real impact.']
  }
};
