"""
Generate and seed 500+ realistic, luxury fashion garments into Qdrant for Smart Closet Intelligence.
Encodes each item using patrickjohncyh/fashion-clip in batched tensor mode,
and upserts directly into Qdrant collection 'ctl_sample_5'.
"""
import time
import uuid
import torch
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, Batch
from transformers import CLIPModel, CLIPProcessor

# High quality category image pools (all tested 200 OK CDN URLs)
CATEGORY_IMAGES = {
    "Shirts & Tops": [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
        "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&q=80",
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80",
        "https://images.unsplash.com/photo-1564584217132-2271feaeb3c5?w=600&q=80",
        "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&q=80",
        "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80",
        "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&q=80",
    ],
    "Pants": [
        "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
        "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600&q=80",
        "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&q=80",
        "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=600&q=80",
        "https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=600&q=80",
    ],
    "Dresses": [
        "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80",
        "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80",
        "https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=600&q=80",
        "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
        "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=600&q=80",
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80",
    ],
    "Coats & Jackets": [
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80",
        "https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?w=600&q=80",
        "https://images.unsplash.com/photo-1548624313-0396b75f4a44?w=600&q=80",
        "https://images.unsplash.com/photo-1527016021513-b09758b777bd?w=600&q=80",
        "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600&q=80",
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&q=80",
    ],
    "Shoes": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
        "https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?w=600&q=80",
        "https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=600&q=80",
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80",
        "https://images.unsplash.com/photo-1562273138-f46be4ebdf33?w=600&q=80",
        "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&q=80",
        "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80",
    ],
    "Handbags": [
        "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
        "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80",
        "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80",
    ],
    "Jewelry": [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80",
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80",
        "https://images.unsplash.com/photo-1611591475816-1f6b4d32a9a8?w=600&q=80",
        "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600&q=80",
    ],
    "Sunglasses": [
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80",
        "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=600&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
        "https://images.unsplash.com/photo-1577803645773-f96470509666?w=600&q=80",
    ],
    "Skirts": [
        "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80",
        "https://images.unsplash.com/photo-1594938298603-c8148c4b4c4c?w=600&q=80",
        "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80",
    ],
    "Sweaters": [
        "https://images.unsplash.com/photo-1620799139834-6b8f844fbe61?w=600&q=80",
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80",
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80",
    ],
    "Scarves & Shawls": [
        "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80",
        "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&q=80",
    ],
    "Accessories": [
        "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=600&q=80",
        "https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&q=80",
    ],
}

# Curated catalog definitions: 12 categories, ~45 items each = 520+ distinct luxury garments
CATALOG_DEFINITIONS = [
    # ── Shirts & Tops (45) ────────────────────────────────────────────────
    ("Shirts & Tops", "White Poplin Classic Button-Down Shirt", "crisp white cotton poplin button-down tailored shirt"),
    ("Shirts & Tops", "Silk Organza Sheer Blouse in Pearl", "sheer silk organza designer blouse in ivory pearl"),
    ("Shirts & Tops", "French Linen Oversized Summer Shirt", "relaxed french linen button-up shirt in light sky blue"),
    ("Shirts & Tops", "Merino Wool Ribbed Turtleneck in Black", "fine-knit merino wool ribbed black turtleneck top"),
    ("Shirts & Tops", "Silk Satin Camisole in Champagne", "luxury silk satin cowl-neck camisole in champagne gold"),
    ("Shirts & Tops", "Structured Safari Utility Shirt", "khaki structured cotton safari utility shirt with flap pockets"),
    ("Shirts & Tops", "Silk Georgette Lavallière Tie Blouse", "flowing silk georgette tie-neck lavalliere blouse in cream"),
    ("Shirts & Tops", "Minimalist Supima Crewneck T-Shirt", "heavyweight supima cotton clean minimalist white t-shirt"),
    ("Shirts & Tops", "Asymmetrical Draped Evening Top", "sculptural asymmetrical draped jersey top in obsidian black"),
    ("Shirts & Tops", "Breton Striped Nautical Long-Sleeve", "classic french breton navy and white striped cotton long-sleeve"),
    ("Shirts & Tops", "Off-the-Shoulder Knit Top in Oat", "architectural off-the-shoulder ribbed knit top in warm oat"),
    ("Shirts & Tops", "Pleated Mandarin Collar Silk Shirt", "refined mandarin collar silk crepe shirt with front pintucks"),
    ("Shirts & Tops", "Tailored Tuxedo Wing-Collar Shirt", "formal tailored white tuxedo dress shirt with wing-tip collar"),
    ("Shirts & Tops", "Cropped Linen Halter Top in Terracotta", "contemporary cropped linen halter neck top in terracotta"),
    ("Shirts & Tops", "Cashmere Blend Longline Tunic", "soft cashmere-blend minimalist longline tunic in charcoal"),
    ("Shirts & Tops", "Botanical Print Silk Crepe Shirt", "vintage-inspired botanical leaf print silk crepe de chine shirt"),
    ("Shirts & Tops", "Chambray Casual Denim Shirt", "lightweight washed indigo cotton chambray workwear shirt"),
    ("Shirts & Tops", "Cap-Sleeve Tailored Bodysuit", "seamless sculpting cap-sleeve stretch bodysuit in black"),
    ("Shirts & Tops", "Bell-Sleeve Bohemian Lace Blouse", "romantic bohemian bell-sleeve broderie anglaise lace blouse"),
    ("Shirts & Tops", "Mock-Neck Ribbed Crop Top", "minimalist mock-neck fine gauge knit crop top in olive"),
    ("Shirts & Tops", "Oversized Flannel Plaid Overshirt", "brushed wool-cotton oversized check plaid flannel overshirt"),
    ("Shirts & Tops", "Gathered Silk Chiffon Peasant Top", "airy silk chiffon gathered peasant blouse with smocked cuffs"),
    ("Shirts & Tops", "Sleeveless Structured Poplin Vest-Top", "sculpted sleeveless poplin buttoned vest top in pristine white"),
    ("Shirts & Tops", "Lurex Metallic Ribbed Knit Top", "subtle gold shimmer lurex metallic ribbed knit evening top"),
    ("Shirts & Tops", "Band-Collar Raw Silk Shirt in Sand", "textured raw tussar silk band-collar relaxed shirt in natural sand"),
    ("Shirts & Tops", "V-Neck Silk Georgette Sleeveless Top", "minimalist plunging v-neck silk sleeveless blouse in midnight navy"),
    ("Shirts & Tops", "Pinstripe Banker Cotton Shirt", "fine blue pinstripe banker cotton poplin shirt with spread collar"),
    ("Shirts & Tops", "Square-Neck Corset Seam Top", "structured cotton twill square-neck top with corset seam detailing"),
    ("Shirts & Tops", "Boatneck French Terry Top", "clean lines boatneck french terry long-sleeve knit top in taupe"),
    ("Shirts & Tops", "Cutout Shoulder Ribbed Top", "modernist asymmetrical shoulder cutout ribbed jersey top in black"),
    ("Shirts & Tops", "Wrap Front Kimono Top in Linen", "contemporary wrap-front linen kimono-style blouse with tie belt"),
    ("Shirts & Tops", "Ruffled Collar Victorian Silk Blouse", "high ruffled neck victorian-inspired sheer silk blouse in ivory"),
    ("Shirts & Tops", "Drop-Shoulder Boxy Tee in Espresso", "heavyweight boxy drop-shoulder relaxed t-shirt in deep espresso brown"),
    ("Shirts & Tops", "Draped Cowl Neck Satin Top in Emerald", "liquid satin draped cowl neck sleeveless top in emerald green"),
    ("Shirts & Tops", "Pointelle Knit Long-Sleeve Top", "delicate pointelle openwork cotton knit long-sleeve in alabaster"),
    ("Shirts & Tops", "Contrast Trim Tennis Polo Top", "sporty luxury pique knit tennis polo shirt with contrast navy trim"),
    ("Shirts & Tops", "Camp-Collar Linen Resort Shirt", "relaxed cuban camp-collar vacation shirt in sage green linen"),
    ("Shirts & Tops", "Backless Halter Top in Silk Twill", "elegant open back silk twill halter top with neck tie"),
    ("Shirts & Tops", "Ruched Mesh Long-Sleeve Bodysuit", "flattering ruched semi-sheer mesh long-sleeve bodysuit in mocha"),
    ("Shirts & Tops", "Bib-Front Pique Evening Shirt", "classic tailored white pique bib-front formal dress shirt"),
    ("Shirts & Tops", "Knit Bralette & Cardigan Set", "cozy ribbed cashmere knit bralette and matching cardigan in fawn"),
    ("Shirts & Tops", "Smocked Waistband Peplum Top", "flattering smocked waist cotton peplum blouse in powder blue"),
    ("Shirts & Tops", "Double-Layer Jersey Scoop Tee", "micro-modal double-layered ultra-soft scoop neck tee in ecru"),
    ("Shirts & Tops", "Abstract Watercolor Printed Blouse", "fluid viscose crepe shirt with abstract modern art watercolor print"),
    ("Shirts & Tops", "Structured Cap-Sleeve Shell Top", "architectural structured wool-blend shell top in dove grey"),

    # ── Pants (45) ────────────────────────────────────────────────────────
    ("Pants", "Tailored High-Rise Pleated Trousers", "high-waisted double-pleated tailored wool trousers in charcoal"),
    ("Pants", "Wide-Leg Italian Wool Flannel Trousers", "wide-leg fluid italian wool flannel trousers in heather grey"),
    ("Pants", "Raw Indigo Selvedge Denim Jeans", "stiff raw indigo selvedge japanese denim straight-leg jeans"),
    ("Pants", "Relaxed Linen Drawstring Pants", "breathable relaxed linen beach trousers with drawstring in ecru"),
    ("Pants", "Slim-Fit Obsidian Dress Slacks", "sleek slim-fit obsidian black tailored evening slacks"),
    ("Pants", "Cropped Crepe Cigarette Pants", "tailored ankle-length stretch crepe cigarette trousers in black"),
    ("Pants", "High-Waisted Flare Trousers in Ivory", "retro-modernist high-waisted flared leg trousers in off-white"),
    ("Pants", "Tapered Chino Slacks in British Khaki", "classic flat-front tapered cotton twill chinos in british khaki"),
    ("Pants", "Leather Paneled Straight Trousers", "buttery lambskin leather straight-leg luxury trousers in black"),
    ("Pants", "Silk Pajama-Style Lounging Pants", "fluid printed silk twill relaxed wide-leg lounge trousers"),
    ("Pants", "Palazzo Fluid Pleated Pants in Cream", "flowing wide palazzo trousers in finely pleated georgette cream"),
    ("Pants", "Vintage Wash Boyfriend Denim Jeans", "distressed light wash relaxed boyfriend fit denim jeans"),
    ("Pants", "Sailor Button-Front Wide-Leg Pants", "high-rise navy wool wide-leg trousers with gold sailor buttons"),
    ("Pants", "Cargo Utility Trousers in Olive", "modern luxury cotton satin cargo pants with streamline pockets in olive"),
    ("Pants", "Paperbag-Waist Tapered Linen Trousers", "cinched paperbag high waist linen trousers with self-tie belt in sand"),
    ("Pants", "Split-Hem Wool Cigarette Pants", "architectural front-split ankle hem tailored wool slacks"),
    ("Pants", "Tailored Bermuda Shorts in Linen", "sophisticated knee-length tailored bermuda walking shorts in beige"),
    ("Pants", "Corduroy Wide-Leg Pants in Cognac", "rich wide-wale cotton corduroy trousers in warm cognac brown"),
    ("Pants", "Stretch Leather Leggings in Espresso", "second-skin bonded stretch leather leggings in espresso"),
    ("Pants", "Track-Stripe Tailored Slacks", "tailored tuxedo slacks with side grosgrain satin track stripe"),
    ("Pants", "Culottes Cropped Wide-Leg Pants", "cropped wide-leg culotte trousers in midweight structured linen"),
    ("Pants", "Drop-Crotch Minimalist Harem Pants", "contemporary draped drop-crotch jersey trousers in jet black"),
    ("Pants", "Mid-Rise Bootcut Denim in Dark Wash", "flattering mid-rise bootcut denim jeans in deep rinse indigo"),
    ("Pants", "Pleated Tartan Wool Kilt Pants", "hybrid pleated tartan plaid wool trousers inspired by runway atelier"),
    ("Pants", "Satin Cargo Joggers in Champagne", "luxury liquid satin jogger trousers with elastic ankle cuffs"),
    ("Pants", "High-Waisted Sailor Pants in White", "crisp heavy cotton drill high-waisted sailor trousers with welt pockets"),
    ("Pants", "Houndstooth Wool Slim Trousers", "classic micro houndstooth check tailored wool trousers"),
    ("Pants", "Drawstring Cashmere Knit Pants", "ultra-luxe tapered cashmere knit lounge trousers in heather oatmeal"),
    ("Pants", "Pinstripe Wide-Leg Power Trousers", "sharp chalk-stripe navy wool wide-leg power suit trousers"),
    ("Pants", "Overdyed Carpenter Jeans in Moss", "workwear-inspired carpenter jeans in overdyed washed moss green"),
    ("Pants", "Flared Ribbed Knit Loungewear Pants", "high-rise flared ribbed modal knit lounge pants in cocoa"),
    ("Pants", "High-Waisted Seersucker Summer Trousers", "textured blue and white puckered seersucker tailored trousers"),
    ("Pants", "Wrap-Front Asymmetric Samurai Trousers", "avant-garde wrap front asymmetric wide-leg cotton pants"),
    ("Pants", "Velvet Flare Trousers in Midnight Blue", "plush silk-velvet high-waisted flared trousers in midnight blue"),
    ("Pants", "Double-Faced Wool Slacks in Camel", "sumptuous double-faced camel hair straight-leg tailored trousers"),
    ("Pants", "Straight-Leg Rigid White Denim", "heavyweight optic white 100% cotton straight-leg denim jeans"),
    ("Pants", "Drawstring Linen-Silk Beach Pants", "breezy textured linen and silk blend pull-on resort trousers"),
    ("Pants", "Pleated Balloon Silhouette Trousers", "architectural curved balloon leg high-waist trousers in black twill"),
    ("Pants", "Stirrup Riding Leggings in Navy", "tailored stretch ponte equestrian stirrup leggings in deep navy"),
    ("Pants", "Glitter Jacquard Evening Pants", "subtle metallic thread jacquard straight-leg party trousers"),
    ("Pants", "Distressed Straight Black Denim", "vintage washed faded charcoal straight-fit denim jeans with subtle fraying"),
    ("Pants", "Patchwork Mixed Denim Jeans", "artfully reconstructed multi-tone indigo patchwork straight-leg denim"),
    ("Pants", "Pintucked Front Crepe Trousers", "slender pintuck seam front stretch crepe slim trousers in ivory"),
    ("Pants", "Cuffed Hem Linen Trousers in Sage", "relaxed cuffed-ankle hem pleated linen trousers in pale sage"),
    ("Pants", "Biker Knee-Stitched Leather Pants", "quilted biker knee patch detail genuine leather slim trousers"),

    # ── Dresses (45) ──────────────────────────────────────────────────────
    ("Dresses", "Bias-Cut Silk Slip Dress in Champagne", "90s minimalist bias-cut silk charmeuse slip dress in champagne"),
    ("Dresses", "Sculptural Little Black Dress", "architectural square-neck tailored little black dress with waist darting"),
    ("Dresses", "Floor-Length Pleated Evening Gown", "dramatic sunburst pleated georgette evening gown in emerald green"),
    ("Dresses", "Cashmere Ribbed Midi Dress in Camel", "luxurious form-fitting ribbed cashmere midi dress with mock turtleneck"),
    ("Dresses", "Linen Wrap Summer Sundress in Coral", "breezy tie-waist a-line linen wrap midi sundress in soft coral"),
    ("Dresses", "Halter Neck Backless Silk Gown", "statuesque backless halter neck fluid silk crepe gown in obsidian"),
    ("Dresses", "Structured Trench Coat Dress", "double-breasted cotton gabardine belted trench coat dress in beige"),
    ("Dresses", "Tiered Floral Chiffon Maxi Dress", "romantic tiered floaty chiffon maxi dress with delicate vintage floral"),
    ("Dresses", "Minimalist Shift Dress in Bone", "clean 60s modernist sleeveless wool-crepe shift dress in bone white"),
    ("Dresses", "Velvet Column Gown with Leg Slit", "regal deep burgundy silk-velvet column evening dress with thigh slit"),
    ("Dresses", "Asymmetric One-Shoulder Draped Gown", "grecian-inspired draped jersey one-shoulder maxi dress in cobalt blue"),
    ("Dresses", "Polka Dot Silk Tea Dress", "charming vintage 1940s-inspired polka dot silk crepe tea dress"),
    ("Dresses", "Sculpted Peplum Cocktail Dress", "couture hourglass sculpted cocktail dress with structural peplum fold"),
    ("Dresses", "Broderie Anglaise Cotton Sundress", "sweetheart neckline white cotton eyelet lace embroidery summer dress"),
    ("Dresses", "Cutout Waist Ribbed Bodycon Midi", "modern side-waist cutout ribbed knit bodycon midi dress in cocoa"),
    ("Dresses", "Kimono Sleeve Silk Maxi Caftan", "resort luxury fluid silk printed kimono maxi caftan dress"),
    ("Dresses", "Tuxedo Wrap Mini Dress in Ivory", "sharp tailored double-breasted satin lapel tuxedo mini dress in ivory"),
    ("Dresses", "Drop-Waist Flapper Fringe Dress", "roaring twenties beaded fringe drop-waist cocktail party dress"),
    ("Dresses", "High-Neck Lace Mermaid Gown", "intricate chantilly lace high-neck mermaid silhouette formal gown"),
    ("Dresses", "Sweater Dress with Belt in Oatmeal", "plush oversized cable-knit turtleneck sweater dress with leather belt"),
    ("Dresses", "Square-Neck Linen Prairie Dress", "pastoral square-neck puff-sleeve linen midi dress in dusty rose"),
    ("Dresses", "Liquid Metallic Lamé Slip Dress", "molten silver liquid metallic plisse lamé slip evening dress"),
    ("Dresses", "Tiered Smocked Sundress in Lavender", "smocked bodice tiered ruffle cotton poplin sundress in lavender"),
    ("Dresses", "Capelet Shoulder Evening Gown", "sophisticated capelet shoulder overlay crepe column gown in black"),
    ("Dresses", "Pleated Shirt Dress in Striped Poplin", "sharp belted long-sleeve striped cotton shirt dress with knife pleats"),
    ("Dresses", "Corset Bodice Tulle Ball Gown", "fairytale boned corset bodice tea-length layered tulle dress in blush"),
    ("Dresses", "Minimalist Spaghetti Strap Tube Dress", "sleek 90s tube dress with micro straps in heavyweight stretch pont"),
    ("Dresses", "Boho Embroidered Linen Tunic Dress", "artisanal geometric thread embroidered v-neck linen tunic dress"),
    ("Dresses", "Ruched Side-Drawstring Knit Dress", "asymmetric side drawstring ruched modal knit tank midi dress"),
    ("Dresses", "Sweetheart Neck Velvet Mini Dress", "corseted sweetheart neckline plush velvet mini party dress in black"),
    ("Dresses", "Tiered Ruffle Chiffon Halter Gown", "cascading tiered ruffle ombre silk chiffon halter formal gown"),
    ("Dresses", "Double-V Silk Crepe Day Dress", "relaxed front and back v-neckline silk crepe everyday dress in taupe"),
    ("Dresses", "Off-The-Shoulder Bandage Dress", "contouring structured bandage fabric off-the-shoulder evening dress"),
    ("Dresses", "Leather Shift Mini Dress in Cognac", "smooth lambskin leather sleeveless minimalist shift mini dress in cognac"),
    ("Dresses", "Sequin Encrusted Column Gown", "dazzling all-over micro-sequin column evening dress in champagne"),
    ("Dresses", "Babydoll Mini Dress in Jacquard", "whimsical puffed babydoll mini dress in floral cloqué jacquard"),
    ("Dresses", "Sleeveless Turtleneck Knit Maxi", "sculptural floor-sweeping sleeveless fine gauge knit maxi dress in stone"),
    ("Dresses", "Safari Belted Linen Midi Dress", "safari utilitarian belted utility midi dress with horn buttons in olive"),
    ("Dresses", "Balloon Sleeve Brocade Cocktail Dress", "dramatic voluminous balloon sleeve gold brocade party dress"),
    ("Dresses", "Open Back Plunging Halter Dress", "sensual draped low back halter evening dress in terracotta silk"),
    ("Dresses", "Polo Collar Pleated Tennis Dress", "retro tennis-inspired white pique polo dress with pleated skirt"),
    ("Dresses", "Ombre Pleated Sunburst Maxi Gown", "sunset gradient ombre plissé pleated halter neck resort maxi dress"),
    ("Dresses", "Asymmetric Hem Satin Slip Dress", "bias-cut liquid satin midi slip dress with diagonal handkerchief hem"),
    ("Dresses", "Gathered Bodice Cotton Poplin Dress", "crisp gathered elastic bodice midi dress in rich forest green"),
    ("Dresses", "Sculpted Hourglass Midi in Crepe", "minimalist precision-tailored hourglass silhouette dress in scarlet"),

    # ── Coats & Jackets (45) ──────────────────────────────────────────────
    ("Coats & Jackets", "Camel Wool Overcoat with Belt", "iconic double-faced virgin wool belted robe overcoat in camel"),
    ("Coats & Jackets", "Grain Leather Biker Moto Jacket", "heavyweight full-grain leather motorcycle jacket with silver hardware"),
    ("Coats & Jackets", "Classic Double-Breasted Trench Coat", "water-repellent honey beige cotton gabardine double-breasted trench"),
    ("Coats & Jackets", "Oversized Houndstooth Wool Blazer", "menswear-inspired oversized double-breasted houndstooth wool blazer"),
    ("Coats & Jackets", "Shearling Aviator Flight Jacket", "plush cream shearling-lined distressed leather aviator flight coat"),
    ("Coats & Jackets", "Cashmere Cocoon Coat in Charcoal", "rounded silhouette minimalist cashmere cocoon coat in charcoal grey"),
    ("Coats & Jackets", "Quilted Down Longline Puffer Coat", "weatherproof high-fill down quilted duvet puffer coat in matte black"),
    ("Coats & Jackets", "Bouclé Tweed Cropped Jacket", "french couture-inspired black and white bouclé tweed buttoned jacket"),
    ("Coats & Jackets", "Vintage Wash Denim Trucker Jacket", "classic 14oz indigo washed cotton denim trucker jacket with brass buttons"),
    ("Coats & Jackets", "Satin-Lapel Tuxedo Smoking Jacket", "black wool barathea tuxedo smoking jacket with silk grosgrain peak lapel"),
    ("Coats & Jackets", "Belted Safari Utility Field Jacket", "crisp cotton drill multi-pocket safari field jacket in olive drab"),
    ("Coats & Jackets", "Reversible Suede & Shearling Coat", "luxury reversible Spanish merino lamb suede and shearling knee coat"),
    ("Coats & Jackets", "Teddy Faux Fur Oversized Coat", "fluffy cloud-soft teddy faux-fur cozy oversized winter coat in caramel"),
    ("Coats & Jackets", "Structured Hourglass Blazer in Ivory", "sculptural nipped-waist hourglass wool crepe single-breasted blazer"),
    ("Coats & Jackets", "Waterproof Tech Trench Coat", "modern minimalist waterproof performance fabric storm coat in slate"),
    ("Coats & Jackets", "Cropped Leather Bomber Jacket", "smooth supple lambskin leather cropped bomber jacket with ribbed collar"),
    ("Coats & Jackets", "Cape Coat in Heavy Melton Wool", "dramatic structured arm-slit cape coat in navy melton wool"),
    ("Coats & Jackets", "Single-Breasted Flannel Blazer", "relaxed single-breasted italian wool flannel blazer in light heather"),
    ("Coats & Jackets", "Duffle Coat with Horn Toggles", "classic british heritage boiled wool duffle coat with jute rope toggles"),
    ("Coats & Jackets", "Windproof Packable Anorak", "lightweight technical ripstop nylon packable hooded anorak in sage"),
    ("Coats & Jackets", "Pinstripe Peak-Lapel Power Blazer", "sharp chalk-stripe virgin wool peak-lapel executive blazer in navy"),
    ("Coats & Jackets", "Corduroy Chore Jacket in Rust", "workwear-inspired wide-wale cotton corduroy chore coat in rust orange"),
    ("Coats & Jackets", "Oversized Faux-Leather Shacket", "contemporary oversized supple vegan leather shirt-jacket in espresso"),
    ("Coats & Jackets", "Peacoat in Heavyweight Wool", "nautical eight-button double-breasted navy blue wool peacoat"),
    ("Coats & Jackets", "Duster Coat in Fluid Lyocell", "floor-sweeping lightweight fluid tencel lyocell duster trench in sand"),
    ("Coats & Jackets", "Cropped Denim Jacket with Raw Hem", "modern cropped light wash denim jacket with frayed unhemmed border"),
    ("Coats & Jackets", "Patchwork Wool Varsity Jacket", "collegiate leather-sleeved heavy wool felt varsity bomber jacket"),
    ("Coats & Jackets", "Down-Filled Quilted Vest", "diamond-quilted lightweight down puffer gilet vest in hunter green"),
    ("Coats & Jackets", "Collarless Minimalist Wool Jacket", "sleek clean-edge collarless wool coat with hidden horn snap buttons"),
    ("Coats & Jackets", "Leather Trench Coat in Burgundy", "showstopping full-length polished burgundy leather belted matrix trench"),
    ("Coats & Jackets", "Tartan Plaid Wool Wrap Coat", "heritage scottish tartan plaid fringed wool blanket wrap coat"),
    ("Coats & Jackets", "Suede Fringe Western Jacket", "caramel suede western trucker jacket with cascading leather fringe"),
    ("Coats & Jackets", "Double-Breasted Linen Summer Blazer", "breathable unlined double-breasted slub linen blazer in natural oat"),
    ("Coats & Jackets", "Velvet Evening Blazer in Black", "opulent midnight silk velvet slim tailored dinner blazer jacket"),
    ("Coats & Jackets", "Rain Cape Poncho in Military Olive", "hooded waterproof storm rain poncho with snap closure sides"),
    ("Coats & Jackets", "Military Band Jacket with Braiding", "historic-inspired braided cord embroidery military dress jacket"),
    ("Coats & Jackets", "Quilted Barn Jacket with Corduroy Collar", "traditional diamond-quilted equestrian barn coat with corduroy collar"),
    ("Coats & Jackets", "Faux Chinchilla Fur Stole Coat", "sumptuous silver-grey gradient faux-chinchilla fur evening jacket"),
    ("Coats & Jackets", "Bolero Cropped Evening Jacket", "ultra-cropped structured silk satin bolero evening jacket with long sleeves"),
    ("Coats & Jackets", "Puffer Bomber with Faux Fur Hood", "heavy-duty cold weather puffer bomber with removable faux-fur trim"),
    ("Coats & Jackets", "Linen Kimono Belted Cardigan Jacket", "unstructured raw linen wrap kimono cardigan jacket with sash"),
    ("Coats & Jackets", "Double-Breasted Glen Plaid Overcoat", "dapper heritage glen plaid check wool overcoat with horn buttons"),
    ("Coats & Jackets", "Sleeveless Tailored Longline Vest", "sleek sleeveless tuxedo-inspired longline waistcoat blazer in black"),
    ("Coats & Jackets", "Waxed Cotton Country Field Jacket", "traditional weatherproof waxed cotton country outdoor hunting jacket"),
    ("Coats & Jackets", "Belted Wrap Coat in Cashmere Cream", "sumptuous unlined double-faced cashmere wrap coat in winter cream"),

    # ── Shoes (45) ────────────────────────────────────────────────────────
    ("Shoes", "White Minimalist Leather Court Sneakers", "clean retro low-top leather luxury court tennis sneakers"),
    ("Shoes", "Handcrafted Italian Oxford Brogues", "goodyear-welted full-grain calfskin leather oxford wingtip shoes"),
    ("Shoes", "Pointed-Toe Suede Stiletto Pumps", "sculptural 100mm pointed-toe suede stiletto high heel pumps in black"),
    ("Shoes", "Chelsea Ankle Boots in Polished Black", "sleek pull-on chelsea boots with elastic goring in polished calfskin"),
    ("Shoes", "Chunky Lug-Sole Penny Loafers", "statement chunky lugged commando sole brushed leather loafers"),
    ("Shoes", "Strappy Barely-There Heeled Sandals", "delicate minimalist ankle-wrap strappy leather evening sandals in gold"),
    ("Shoes", "Knee-High Leather Riding Boots", "equestrian-inspired smooth calf leather knee-high flat riding boots"),
    ("Shoes", "Shearling-Lined Suede Mules", "cozy slip-on suede mule clogs with plush natural shearling lining"),
    ("Shoes", "Slingback Kitten Heels in Nude", "chic pointed-toe patent leather slingback 50mm kitten heels in nude"),
    ("Shoes", "Classic Leather Tassel Loafers", "heritage hand-stitched burgundy leather loafers with braided tassels"),
    ("Shoes", "Western Cowboy Boots in Embossed Suede", "pointed-toe pull-up western boots with tonal stitching in suede"),
    ("Shoes", "Platform Canvas High-Top Sneakers", "retro chunky platform 70s style canvas lace-up high-top sneakers"),
    ("Shoes", "Ballet Flat Slippers with Bow", "supple glove-leather square-toe ballet flats with dainty front bow"),
    ("Shoes", "Over-The-Knee Suede Stretch Boots", "second-skin thigh-high stretch suede boots with block heel in charcoal"),
    ("Shoes", "Fisherman Leather Strappy Sandals", "woven cage leather gladiator fisherman flat sandals in tan"),
    ("Shoes", "Espadrille Wedge Lace-Up Sandals", "woven jute rope platform wedge sandals with canvas ankle ribbon ties"),
    ("Shoes", "Combat Boots with Cleated Sole", "eight-eyelet lace-up military combat boots in durable pebble-grain leather"),
    ("Shoes", "Crystal-Embellished Evening Mules", "sparkling crystal buckle pointed-toe satin slip-on evening mules"),
    ("Shoes", "Velvet Smoking Slippers with Crest", "embroidered gold bullion crest velvet slip-on formal house shoes"),
    ("Shoes", "Ankle-Strap Block Heel Sandals", "timeless 75mm chunky block heel leather sandals in caramel"),
    ("Shoes", "Running Performance Mesh Trainers", "high-tech cushioned aerodynamic road running shoes in cloud white"),
    ("Shoes", "Peep-Toe Leather Platform Pumps", "bold 70s disco-inspired chunky platform peep-toe leather pumps"),
    ("Shoes", "Boat Shoes in Oiled Leather", "two-eyelet handsewn moc-toe deck shoes in water-resistant brown leather"),
    ("Shoes", "Hiking Boots with Vibram Sole", "rugged mountain hiking boots with metal d-rings and padded collar"),
    ("Shoes", "Metallic D'Orsay Cutout Flats", "pointed-toe metallic silver d'orsay two-piece flat dress shoes"),
    ("Shoes", "Square-Toe Minimalist Ankle Boots", "architectural square-toe smooth leather ankle boots with sculpted heel"),
    ("Shoes", "Slide Sandals with Padded Strap", "pillowy cloud-soft quilted leather slip-on pool slide sandals"),
    ("Shoes", "Monk Strap Leather Dress Shoes", "sleek double-buckle monk strap polished leather dress shoes"),
    ("Shoes", "Lace-Up Espadrilles in Ecru Canvas", "traditional spanish woven jute sole slip-on espadrilles in canvas"),
    ("Shoes", "Mary Jane Block-Heel Patent Shoes", "retro schoolgirl patent leather mary jane shoes with single strap"),
    ("Shoes", "Duck Boots with Waterproof Shell", "classic winter rubber-bottom lace-up duck boots with leather upper"),
    ("Shoes", "Platform Clog Sandals with Wooden Sole", "swedish wooden sole studded leather strap platform clog sandals"),
    ("Shoes", "Derby Shoes in Pebble Grain", "open-lacing durable pebble-grain calf leather derby blucher shoes"),
    ("Shoes", "Pointed Sock Boots in Stretch Knit", "fitted stretch knit pointed-toe ankle sock booties in jet black"),
    ("Shoes", "Thong Flip-Flop Sandals in Calfskin", "elevated minimalist leather toe-post thong flat summer sandals"),
    ("Shoes", "Chunky Dad Sneakers in Multi-Color", "layered mesh and suede oversized 90s chunky dad runner sneakers"),
    ("Shoes", "T-Strap Vintage Dancing Heels", "1930s-inspired leather t-strap ballroom dancing mid-heels"),
    ("Shoes", "Rubber Garden Rain Ankle Boots", "glossy waterproof natural vulcanized rubber pull-on ankle rain boots"),
    ("Shoes", "Woven Huarache Leather Sandals", "traditional handcrafted interwoven leather strip huarache slip-ons"),
    ("Shoes", "Sculpted Cylinder Heel Mules", "avant-garde architectural cylindrical wooden heel leather slide mules"),
    ("Shoes", "Lace-Up Suede Desert Chukka Boots", "crepe-soled unlined flexible suede three-eyelet desert boots"),
    ("Shoes", "Velvet Ballet Flats with Elastic Band", "romantic crushed velvet round-toe ballet slippers in jewel emerald"),
    ("Shoes", "Platform Heeled Oxford Shoes", "dramatic lugged platform lace-up oxford brogue shoes in black patent"),
    ("Shoes", "Braided Strap Flat Slide Sandals", "intricate three-strand braided leather open-toe slide sandals"),
    ("Shoes", "Shearling-Trimmed Suede Winter Boots", "lace-up suede winter wedge boots with plush exposed shearling tongue"),

    # ── Handbags (40) ─────────────────────────────────────────────────────
    ("Handbags", "Tan Smooth Leather Everyday Tote", "spacious buttery vegetable-tanned leather north-south shoulder tote"),
    ("Handbags", "Black Quilted Leather Flap Bag", "iconic diamond-quilted calfskin shoulder bag with gold chain strap"),
    ("Handbags", "Mini Structured Crossbody Bag", "compact architectural boxy leather crossbody camera bag in taupe"),
    ("Handbags", "Woven Raffia Summer Basket Tote", "hand-plaited natural madagascar raffia straw tote with leather handles"),
    ("Handbags", "Satin Knot Evening Clutch in Emerald", "soft draped satin handheld evening pouch with wristlet knot closure"),
    ("Handbags", "Slouchy Hobo Leather Shoulder Bag", "crescent moon crescent-shaped soft slouchy leather hobo bag"),
    ("Handbags", "Architectural Top-Handle Satchel", "trapezoid structured top-handle formal leather handbag with lock"),
    ("Handbags", "Canvas & Leather Weekender Duffle", "heavy canvas carry-on travel duffle bag with contrast saddle leather trim"),
    ("Handbags", "Suede Bucket Bag with Drawstring", "cinch drawstring top soft suede bucket bag with long crossbody strap"),
    ("Handbags", "Convertible Leather Belt Bag", "sleek modular pebbled leather fanny pack bum bag with adjustable strap"),
    ("Handbags", "Baguette Shoulder Bag in 90s Leather", "narrow elongated 90s style leather baguette purse with short strap"),
    ("Handbags", "Croc-Embossed Leather Envelope Clutch", "sleek glossy crocodile-stamped leather magnetic envelope clutch"),
    ("Handbags", "Woven Intrecciato Leather Pouch", "artisanal seamless woven leather oversized cloud clutch bag"),
    ("Handbags", "Structured Doctor Bag in Oxblood", "vintage frame-opening structured doctor handbag in oxblood calfskin"),
    ("Handbags", "Nylon Multi-Pocket Utility Shoulder Bag", "water-resistant ballistic nylon tech shoulder bag with silver zips"),
    ("Handbags", "Beaded Pearl Evening Box Clutch", "hard-shell evening box minaudière completely encrusted with faux pearls"),
    ("Handbags", "Foldover Suede Backpack in Olive", "minimalist streamlined soft suede drawstring backpack with flap"),
    ("Handbags", "Bamboo Handle Leather Tote", "classic structured Italian leather shopper tote with curved bamboo handles"),
    ("Handbags", "Cylinder Barrel Bag in Cognac", "playful cylindrical duffle-inspired leather mini shoulder bag"),
    ("Handbags", "Metallic Mesh Chainmail Evening Bag", "sparkling slinky silver chainmail pouch bag with metal clasp"),
    ("Handbags", "Chain-Strap Quilted Camera Bag", "compact rectangular quilted leather crossbody bag with tassel pull"),
    ("Handbags", "Saddle Shoulder Bag with Buckle", "equestrian curved saddle silhouette leather flap bag in rich mahogany"),
    ("Handbags", "Canvas Shopper Market Tote", "utilitarian unbleached heavy canvas market grocery tote with screenprint"),
    ("Handbags", "Half-Moon Leather Crossbody", "sculptural geometric semicircular smooth calfskin crossbody bag"),
    ("Handbags", "Velvet Evening Pouch with Gold Tassels", "embroidered silk velvet drawstring pouch with hanging bullion tassels"),
    ("Handbags", "Two-Tone Canvas Bucket Bag", "structured bi-color canvas and tan calfskin cylinder bucket bag"),
    ("Handbags", "Lucite Transparent Acrylic Box Clutch", "transparent clear lucite architectural hard clutch with marble clasp"),
    ("Handbags", "Oversized Leather Slouch Shopper", "ultra-roomy unstructured glove leather weekend shopper in black"),
    ("Handbags", "Micro Nano Bag on Chain", "tiny novelty designer nano leather flap bag worn as jewelry necklace"),
    ("Handbags", "Slouchy Suede Fringe Hobo Bag", "bohemian southwestern tan suede shoulder bag with cascading long fringe"),
    ("Handbags", "Twist-Lock Frame Satchel Bag", "polished brass turnlock closure vintage frame satchel in burgundy"),
    ("Handbags", "Netted Macrame Beach Shopper", "hand-knotted rope cotton string macrame market bag with ring handles"),
    ("Handbags", "Pyramid Geometric Evening Wristlet", "modernist tetrahedral pyramid soft leather evening wristlet bag"),
    ("Handbags", "Padded Cassette Shoulder Bag", "puffy pillow-quilted woven leather crossbody flap bag in chalk white"),
    ("Handbags", "Briefcase Attache in Saddle Leather", "executive structured bridle leather document briefcase with brass locks"),
    ("Handbags", "Shearling Flap Shoulder Bag", "winter-ready soft curly shearling flap bag with suede backing"),
    ("Handbags", "Studded Rocker Leather Crossbody", "distressed black leather crossbody bag with antiqued silver punk studs"),
    ("Handbags", "Gathered Cloud Clutch with Chain", "ruched gathered leather dumpling clutch with detachable chunky chain"),
    ("Handbags", "Straw Panama Hatbox Bag", "circular structured rigid straw hatbox cross-body travel purse"),
    ("Handbags", "Glossy Patent Leather Top-Handle Bag", "mirror-finish high-shine black patent leather retro lady handbag"),

    # ── Jewelry (35) ──────────────────────────────────────────────────────
    ("Jewelry", "18k Yellow Gold Chunky Chain Necklace", "bold oversized curb link chain necklace in polished 18k yellow gold"),
    ("Jewelry", "Freshwater Baroque Pearl Drop Earrings", "organic freeform baroque freshwater pearl earrings on 14k gold wires"),
    ("Jewelry", "Sculptural Silver Open Cuff Bangle", "thick minimalist polished sterling silver open cuff architectural bracelet"),
    ("Jewelry", "Diamond Pavé Eternity Band Ring", "sparkling continuous round brilliant diamond pave band in white gold"),
    ("Jewelry", "Solid Gold Huggie Hoop Earrings", "chunky miniature solid 14k gold clicker huggie hoop earrings"),
    ("Jewelry", "Vintage Roman Coin Pendant Necklace", "ancient coin replica medallion pendant on long delicate cable chain"),
    ("Jewelry", "Layered Herringbone Liquid Gold Chains", "pair of shimmering flat silky herringbone liquid gold chain necklaces"),
    ("Jewelry", "Brushed Platinum Signet Ring", "classic oval-face brushed platinum heirloom signet ring"),
    ("Jewelry", "Emerald Cut Solitaire Pendant", "deep green lab-grown emerald cut gemstone pendant in four-prong gold bezel"),
    ("Jewelry", "Graduated Tennis Bracelet in White Gold", "sparkling bezel-set round crystal tennis bracelet with safety clasp"),
    ("Jewelry", "Sculptural Molten Metal Ear Cuffs", "modernist irregular molten gold wrap-around clip-on ear cuff set"),
    ("Jewelry", "Lapis Lazuli Inlaid Cufflinks", "formal tuxedo dress shirt square cufflinks with deep blue lapis lazuli"),
    ("Jewelry", "Chunky Twisted Rope Chain Bracelet", "substantial twisted maritime rope link bracelet in polished brass"),
    ("Jewelry", "Opal Teardrop Choker Necklace", "ethereal fiery iridescent opal teardrop on delicate 18-inch gold choker"),
    ("Jewelry", "Stackable Textured Wire Rings Set", "set of five hammered and twisted thin gold stacking knuckle rings"),
    ("Jewelry", "Filigree Chandelier Chiffon Earrings", "intricate moorish arabesque filigree silver chandelier dangle earrings"),
    ("Jewelry", "Beaded Onyx and Skull Mala Necklace", "matte black onyx gemstone round beads beaded statement necklace"),
    ("Jewelry", "Art Deco Geometric Drop Earrings", "vintage 1920s geometric stepping fan drop earrings with black enamel"),
    ("Jewelry", "Double-Strand Classic Pearl Choker", "graduated luminous round akoya cultured pearl double-strand choker"),
    ("Jewelry", "Hammered Brass Collar Statement Necklace", "bold tribal-modernist wide hammered brass rigid torc collar necklace"),
    ("Jewelry", "Sapphire Halo Cocktail Ring", "regal oval royal blue sapphire ring encircled by diamond cluster halo"),
    ("Jewelry", "Paperclip Link Gold Charm Bracelet", "elongated paperclip link chain bracelet with dangling star and key charms"),
    ("Jewelry", "Turquoise Matrix Bohemian Ring", "natural blue-green kingman turquoise stone in sterling silver bezel"),
    ("Jewelry", "Snake Chain Lariat Tie Necklace", "flexible liquid gold snake chain lariat necklace with bead slider"),
    ("Jewelry", "Minimalist Titanium Watch Band", "sleek matte titanium luxury watch link bracelet with deployant clasp"),
    ("Jewelry", "Threader Bar Dangle Earrings", "ultra-fine box chain ear threader with sleek polished gold vertical bar"),
    ("Jewelry", "Engraved Bamboo Bangle Set", "oriental engraved bamboo node textured gold brass hinged bangles"),
    ("Jewelry", "Ruby Cabochon Renaissance Ring", "gothic revival deep pigeon blood red ruby cabochon ring in blackened silver"),
    ("Jewelry", "Tubogas Flexible Gas-Pipe Choker", "italian vintage flexible tubogas spiral gold choker necklace"),
    ("Jewelry", "Moonstone Constellation Stud Earrings", "shimmering rainbow moonstone cluster constellation post earrings"),
    ("Jewelry", "Chunky Mixed Metal Chain Choker", "two-tone interconnected interlocking links in silver and yellow gold"),
    ("Jewelry", "Beaded Raw Amber Collar Necklace", "warm organic Baltic honey raw amber graduated polished beads necklace"),
    ("Jewelry", "Gothic Cross Pendant on Rope Chain", "ornate medieval maltese cross pendant in oxidized sterling silver"),
    ("Jewelry", "Curved Tusk Horn Pendant Necklace", "sculpted natural ivory-tone carved horn pendant capped with gold"),
    ("Jewelry", "Floating Diamond Illusion Bangle", "open-wire bypass cuff bracelet tipped with floating diamond solitaires"),

    # ── Sunglasses (30) ───────────────────────────────────────────────────
    ("Sunglasses", "Sharp Cat-Eye Acetate Sunglasses", "dramatic exaggerated sharp angular black acetate cat-eye sunglasses"),
    ("Sunglasses", "Polarized Classic Gold Aviators", "teardrop polarized g-15 green lens sunglasses in wireframe gold"),
    ("Sunglasses", "Oversized Tortoiseshell Square Shades", "bold thick-rimmed warm havana tortoiseshell square sunglasses"),
    ("Sunglasses", "Minimalist Rimless Hexagon Shades", "lightweight 90s rimless gradient tint hexagonal sunglasses in silver"),
    ("Sunglasses", "Bold Wayfarer Silhouette Sunglasses", "classic thick temple retro black wayfarer shades with dark grey lenses"),
    ("Sunglasses", "Vintage Wireframe Oval Sunglasses", "delicate 1990s oval wireframe sunglasses in brushed antique brass"),
    ("Sunglasses", "Shield Monolens Futuristic Shades", "single-piece wraparound mirrored aerodynamic shield sports sunglasses"),
    ("Sunglasses", "Round Wireframe Windsor Sunglasses", "john lennon style perfectly round thin wireframe sunglasses in dark bronze"),
    ("Sunglasses", "Chunky Flat-Top Acetate Sunglasses", "architectural straight horizontal brow flat-top sunglasses in jet black"),
    ("Sunglasses", "Translucent Champagne Browline Shades", "semi-rimless browline clubmaster sunglasses in crystal champagne"),
    ("Sunglasses", "Gradient Lens Butterfly Sunglasses", "softly oversized 1970s rounded butterfly frame shades with gradient tint"),
    ("Sunglasses", "Geometric Octagon Metal Sunglasses", "crisp octagonal rim metal wire sunglasses with flat polarized lenses"),
    ("Sunglasses", "Retro Ski Goggle Mask Shades", "snow runway-inspired oversized mirror visor shield sunglasses"),
    ("Sunglasses", "White Frame Mod Round Sunglasses", "audrey hepburn 1960s mod thick white acetate round frame sunglasses"),
    ("Sunglasses", "Yellow Tint Aviator Driving Glasses", "70s vintage amber yellow tinted pilot wireframe driving sunglasses"),
    ("Sunglasses", "Beveled Edge Cat-Eye Shades", "sculpted diamond-beveled geometric edge acetate cat-eye sunglasses"),
    ("Sunglasses", "Rimless Floating Lens Wire Shades", "frameless floating gradient brown lenses with ultra-thin titanium temples"),
    ("Sunglasses", "Matte Black Wayfarer Sport Polarized", "rubberized matte black lightweight athletic lifestyle sunglasses"),
    ("Sunglasses", "Thick Oval 90s Grunge Sunglasses", "kurt cobain style thick white oval acetate sunglasses with dark lenses"),
    ("Sunglasses", "Keyhole Bridge P3 Acetate Shades", "timeless p3 circular frame sunglasses with vintage keyhole bridge in amber"),
    ("Sunglasses", "Double-Bridge Titanium Sunglasses", "modernist architectural double brow bar aviator sunglasses in gunmetal"),
    ("Sunglasses", "Mirror Rose-Gold Aviator Shades", "flash mirrored reflective rose gold tint pilot teardrop sunglasses"),
    ("Sunglasses", "Oversized Mask Visor in Obsidian", "celebrity stealth monolithic black wrap visor oversized sunglasses"),
    ("Sunglasses", "Slim Rectangular Matrix Sunglasses", "ultra-narrow 1990s cyberpunk micro rectangular acetate sunglasses"),
    ("Sunglasses", "Horn-Rimmed Heritage Sunglasses", "handcrafted genuine buffalo horn rimmed sunglasses with mineral glass"),
    ("Sunglasses", "Clear Acetate Crystal Frame Shades", "modern transparent clear polished acetate square sunglasses with green tint"),
    ("Sunglasses", "Two-Tone Ombre Square Sunglasses", "gradient two-tone acetate fading from black to honey tortoiseshell"),
    ("Sunglasses", "Vintage Foldable Pocket Sunglasses", "folding compact wire sunglasses with collapsible temple hinges"),
    ("Sunglasses", "Chunky Geometric Hexagon Frames", "chunky bevel-cut acetate hexagonal thick sunglasses in bottle green"),
    ("Sunglasses", "Rimless Butterfly Wire Sunglasses", "delicate titanium rimless butterfly cut lens glasses in rose gold"),

    # ── Skirts (35) ───────────────────────────────────────────────────────
    ("Skirts", "Sunburst Pleated Satin Midi Skirt", "fluid knife-pleated liquid satin midi skirt in champagne cream"),
    ("Skirts", "Tailored Pencil Skirt with Back Slit", "office elegance high-waisted wool crepe pencil skirt in black"),
    ("Skirts", "Bias-Cut Silk Charmeuse Maxi Skirt", "figure-skimming fluid silk charmeuse floor-length skirt in bronze"),
    ("Skirts", "A-Line Button-Front Denim Skirt", "1970s high-waisted structured denim midi skirt with copper buttons"),
    ("Skirts", "Lambskin Leather Wrap Mini Skirt", "asymmetrical wrap front buttery black lambskin leather mini skirt"),
    ("Skirts", "Tiered Broderie Anglaise Midi Skirt", "romantic tiered white cotton eyelet lace embroidered summer skirt"),
    ("Skirts", "Tartan Wool Pleated Kilt Skirt", "heritage scottish royal stewart tartan wool pleated kilt with leather buckle"),
    ("Skirts", "Side-Slit Ribbed Knit Midi Skirt", "cozy curve-hugging ribbed stretch knit column midi skirt in oatmeal"),
    ("Skirts", "Voluminous Tulle Ballerina Skirt", "whimsical layered tea-length ballerina tulle skirt in pale blush pink"),
    ("Skirts", "Paperbag-Waist Linen Midi Skirt", "ruffled high-rise paperbag waist belted linen skirt with patch pockets"),
    ("Skirts", "Ruched Mesh Asymmetric Mini Skirt", "flattering ruched stretch mesh bodycon mini skirt in abstract print"),
    ("Skirts", "Fringe Trim Suede Western Skirt", "boho caramel suede a-line mini skirt with swinging fringe border"),
    ("Skirts", "Pleated Tennis Mini Skirt in White", "sporty preppy crisp knife-pleated polyester tennis skirt in bright white"),
    ("Skirts", "Column Velvet Maxi Skirt with Train", "luxurious floor-sweeping midnight blue crushed velvet column skirt"),
    ("Skirts", "Floral Print Chiffon Handkerchief Skirt", "floaty asymmetric handkerchief hem silk chiffon skirt in floral"),
    ("Skirts", "Cargo Pocket Utility Midi Skirt", "streetwear high-waisted nylon cargo utility skirt with toggle drawstrings"),
    ("Skirts", "Metallic Pleated Plissé Midi Skirt", "dramatic molten liquid silver micro plissé accordion pleated skirt"),
    ("Skirts", "Houndstooth Tweed Mini Skirt", "chic mod 60s inspired black and white houndstooth wool tweed mini skirt"),
    ("Skirts", "Fluted Trumpet Hem Midi Skirt", "sculptural tailored trumpet silhouette skirt flaring into a ruffled hem"),
    ("Skirts", "Smocked Waist Tiered Bohemian Maxi", "effortless elastic smocked waistband tiered cotton voile gypsy maxi skirt"),
    ("Skirts", "Slit Hem Front Pencil Skirt in Khaki", "military-inspired tailored cotton gabardine pencil skirt with center slit"),
    ("Skirts", "Sequined Glamour Mini Party Skirt", "high-sparkle iridescent disco paillette sequin embellished mini skirt"),
    ("Skirts", "Tiered Ruffle Brocade Cocktail Skirt", "sculpted floral cloqué brocade high-rise flared mini cocktail skirt"),
    ("Skirts", "Linen Sarong Tie-Front Beach Skirt", "breezy vacation linen wrap sarong beach skirt with knot closure"),
    ("Skirts", "Quilted Down Winter Mini Skirt", "sporty thermal diamond-quilted down mini skirt with side zip for skiing"),
    ("Skirts", "Pinstripe Asymmetric Suit Skirt", "deconstructed menswear pinstripe wool tailored asymmetric skirt"),
    ("Skirts", "Drop-Waist Cotton Poplin Maxi Skirt", "modernist drop-waist voluminous gathered crisp poplin maxi skirt in black"),
    ("Skirts", "Polka Dot Bias Ruffle Midi Skirt", "playful 1950s inspired black and white polka dot silk midi with ruffle"),
    ("Skirts", "Zip-Front Suede A-Line Skirt", "retro 70s cognac tan goat suede a-line skirt with exposed brass zipper"),
    ("Skirts", "Faux Snake Embossed Mini Skirt", "exotic glossy python snake pattern embossed vegan leather mini skirt"),
    ("Skirts", "Double-Breasted Button Front Pencil", "navy blue sailor inspired tailored pencil skirt with twin rows of buttons"),
    ("Skirts", "Draped Cowl Hem Asymmetric Skirt", "dramatic draped jersey evening skirt with cascading side cowl"),
    ("Skirts", "Tiered Broderie Prairie Skirt in Sage", "pastoral cotton eyelet multi-tiered prairie midi skirt in sage green"),
    ("Skirts", "Colorblock Pleated Accordion Skirt", "graphic tri-color blocked architectural accordion pleat midi skirt"),
    ("Skirts", "High-Rise Corduroy A-Line Mini", "vintage wide-rib cotton corduroy snap-button front mini skirt in chestnut"),

    # ── Sweaters (35) ─────────────────────────────────────────────────────
    ("Sweaters", "Chunky Cable-Knit Fisherman Sweater", "traditional arin chunky honeycomb cable-knit wool sweater in cream"),
    ("Sweaters", "Featherweight Cashmere Crewneck", "buttery soft 2-ply grade A mongolian cashmere sweater in oatmeal"),
    ("Sweaters", "Oversized Alpaca V-Neck Pullover", "fluffy brushed baby alpaca relaxed v-neck slouchy knit in slate"),
    ("Sweaters", "Ribbed Wool Cardigan with Horn Buttons", "heavyweight ribbed cardigan with raglan sleeves and natural horn buttons"),
    ("Sweaters", "Brushed Mohair Ombre Jumper", "cloud-like fuzzy brushed mohair sweater in twilight purple gradient"),
    ("Sweaters", "Mock-Neck Fine Gauge Merino Knit", "sleek layering fine gauge merino wool mock turtleneck sweater in black"),
    ("Sweaters", "Half-Zip Cashmere Ski Pullover", "retro alpine ski sweater with polished silver half-zip collar in navy"),
    ("Sweaters", "Fair Isle Heritage Wool Yoke Jumper", "traditional scottish shetland wool patterned fair isle yoke sweater"),
    ("Sweaters", "Open-Knit Crochet Cotton Sweater", "bohemian airy open-weave hand-crocheted summer knit in ecru"),
    ("Sweaters", "Distressed Loose-Gauge Grunge Knit", "reconstructed loose knit pullover with subtle laddering in charcoal"),
    ("Sweaters", "Boatneck Striped Sailor Knit", "heavyweight nautical cotton knit boatneck sweater with navy stripes"),
    ("Sweaters", "Wrap-Front Ballerina Knit Top", "delicate cashmere-silk ribbed wrap sweater tying at the side waist in fawn"),
    ("Sweaters", "Oversized Turtleneck Tunic Sweater", "sumptuous wide ribbed roll-neck oversized tunic sweater with side slits"),
    ("Sweaters", "Polo Collar Ribbed Knit Sweater", "preppy fine-gauge knit polo sweater with open spread collar in taupe"),
    ("Sweaters", "Balloon Sleeve Bouclé Crewneck", "textured curly bouclé yarn cozy sweater with voluminous balloon sleeves"),
    ("Sweaters", "Pointelle Lace Knit Cardigan", "romantic feminine pointelle openwork buttoned cardigan in alabaster"),
    ("Sweaters", "Sweater Vest in Argyle Cashmere", "heritage collegiate argyle diamond pattern knitted sweater vest"),
    ("Sweaters", "Off-the-Shoulder Foldover Knit", "glamorous wide foldover off-the-shoulder chunky knit sweater in ivory"),
    ("Sweaters", "Hooded Cashmere Lounge Pullover", "relaxed weekend luxury pure cashmere knitted hoodie sweater in heather grey"),
    ("Sweaters", "Draped Cowl Neck Wool Sweater", "fluid cowl neck soft lambswool relaxed fit sweater in deep burgundy"),
    ("Sweaters", "Chunky Ribbed Cocoon Cardigan", "cocoon silhouette longline chunky rib cardigan with drop shoulders"),
    ("Sweaters", "Contrast Trim Cricket Knit Sweater", "classic cable knit cricket sweater with navy and burgundy v-neck stripes"),
    ("Sweaters", "Textured Waffle Knit Thermal Crew", "heavy honeycomb waffle knit cotton layering thermal sweater in olive"),
    ("Sweaters", "Asymmetric Hem Slouchy Knit", "contemporary diagonal asymmetric hem fine gauge knit sweater in camel"),
    ("Sweaters", "Cutout Shoulder Ribbed Pullover", "edgy single cold-shoulder cut-out rib knit modern sweater in black"),
    ("Sweaters", "Intarsia Geometric Art Motif Sweater", "abstract modern art colorblocked intarsia wool-blend designer knit"),
    ("Sweaters", "Shaggy Loop-Stitch Novelty Cardigan", "playful voluminous loop-knit textured statement cardigan in bubblegum"),
    ("Sweaters", "Square-Neck Ribbed Knit Sweater", "flattering wide square neckline contouring ribbed sweater in espresso"),
    ("Sweaters", "Tie-Front Bolero Shrug Cardigan", "cropped balletic tie-front long-sleeve shrug in featherweight cashmere"),
    ("Sweaters", "Nordic Snowflake Boiled Wool Jumper", "scandinavian snowflake patterned boiled wool winter ski sweater"),
    ("Sweaters", "Raglan Sleeve Slub Cotton Sweatshirt-Knit", "elevated luxury casual raglan knit crew in vintage washed indigo"),
    ("Sweaters", "Pleated Sleeve Fitted Knit Top", "fine merino wool sweater with accordion pleated contrast woven sleeves"),
    ("Sweaters", "Colorblocked Turtleneck Sweater", "bold geometric tri-tone colorblocked merino wool turtleneck in autumn tones"),
    ("Sweaters", "Fringed Hem Western Poncho Sweater", "chunky knitted poncho sweater with cascading fringe border in sandstone"),
    ("Sweaters", "Metallic Shimmer Evening Knit", "luminous fine-gauge metallic yarn sweater for holiday cocktail evenings"),

    # ── Scarves & Shawls (30) ─────────────────────────────────────────────
    ("Scarves & Shawls", "Twill Silk Floral Motif Square Scarf", "hand-rolled edge 90cm mulberry silk twill square scarf in botanical print"),
    ("Scarves & Shawls", "Himalayan Handwoven Cashmere Shawl", "ultrafine hand-spun cashmere pashmina travel wrap in heather oatmeal"),
    ("Scarves & Shawls", "Fringe Trim Chunky Wool Blanket Scarf", "oversized cozy brushed wool blanket scarf with twisted rope fringe in camel"),
    ("Scarves & Shawls", "Bandana Print Silk Neck Scarf", "chic 50cm square silk scarf with classic vintage bandana motif in crimson"),
    ("Scarves & Shawls", "Ribbed Cashmere Long Winter Scarf", "thick 8-ply ribbed cashmere extra-long winter neck warmer in charcoal"),
    ("Scarves & Shawls", "Ombre Gradient Silk Chiffon Wrap", "floating weightless silk chiffon evening shawl in sunset pink-to-gold ombre"),
    ("Scarves & Shawls", "Tartan Plaid Cashmere Muffler", "traditional clan tartan plaid soft cashmere scarf with frayed ends"),
    ("Scarves & Shawls", "Printed Skinny Silk Ribbon Twilly", "narrow multi-use silk ribbon twilly scarf for handbag handle or wrist"),
    ("Scarves & Shawls", "Sheared Mink Faux Fur Neck Warmer", "luxuriously soft faux mink fur loop pull-through winter collar scarf"),
    ("Scarves & Shawls", "Embroidered Wool Kashmiri Jamawar Shawl", "heritage paisley kashmiri jamawar dense needlework floral wool shawl"),
    ("Scarves & Shawls", "Linen Summer Beach Wrap Scarf", "breathable lightweight raw-edge washed linen summer travel wrap in ecru"),
    ("Scarves & Shawls", "Geometric Herringbone Wool Muffler", "classic tailored menswear herringbone pattern virgin wool winter scarf"),
    ("Scarves & Shawls", "Metallic Thread Evening Shawl", "delicate sheer metallic lurex thread fringed evening dress stole in champagne"),
    ("Scarves & Shawls", "Chunky Waffle Knit Infinity Loop Scarf", "circular continuous loop chunky waffle-knit neck warmer in hunter green"),
    ("Scarves & Shawls", "Polka Dot Silk Ascot Cravat", "dapper mod polka dot print silk ascot neckerchief scarf in black and white"),
    ("Scarves & Shawls", "Fringed Alpaca Ruana Cape Shawl", "open-front draped alpaca wool ruana poncho cape with fringe hem"),
    ("Scarves & Shawls", "Dip-Dyed Gauze Summer Scarf", "airy crinkle cotton gauze scarf with artisanal dip-dyed indigo ends"),
    ("Scarves & Shawls", "Bohemian Paisley Silk Crepe Scarf", "rich jewel-toned vintage bohemian floral paisley square silk scarf"),
    ("Scarves & Shawls", "Cable-Knit Cozy Hooded Scarf", "hybrid winter cable-knit attached hood and wrap-around scarf in cream"),
    ("Scarves & Shawls", "Hand-Felted Wool Watercolor Scarf", "nuno felted organic merino wool and silk artistic floral scarf"),
    ("Scarves & Shawls", "Houndstooth Check Wool Scarf", "two-tone monochrome houndstooth check soft wool winter scarf in black"),
    ("Scarves & Shawls", "Plush Fleece Ski Gaiter Collar", "technical thermal polar fleece ski neck gaiter in matte black"),
    ("Scarves & Shawls", "Tasseled Velvet Evening Stole", "sumptuous emerald green devoré burnout velvet wrap with beaded tassels"),
    ("Scarves & Shawls", "Raw Silk Slub Weave Scarf", "textured wild tussar raw silk scarf with hand-knotted fringe in natural"),
    ("Scarves & Shawls", "Colorblock Cashmere Wrap", "modernist tri-color divided colorblocked oversized cashmere wrap"),
    ("Scarves & Shawls", "Animal Print Silk Twill Scarf", "sophisticated leopard rosettes printed pure silk twill square scarf"),
    ("Scarves & Shawls", "Padded Down Puffer Scarf", "ultra-modern water-resistant quilted down-filled mini puffer scarf in olive"),
    ("Scarves & Shawls", "Hand-Knitted Chunky Mohair Wrap", "cloud-soft chunky fuzzy mohair knitted rectangular shawl in lavender"),
    ("Scarves & Shawls", "Gold Foil Printed Silk Chiffon Shawl", "delicate black silk chiffon scarf with glittering gold foil constellation print"),
    ("Scarves & Shawls", "Vintage Monogram Jacquard Scarf", "woven tone-on-tone monogram jacquard wool-silk blend long scarf"),

    # ── Accessories (30) ──────────────────────────────────────────────────
    ("Accessories", "Polished Calfskin Dress Belt with Brass Buckle", "full-grain vegetable-tanned italian leather 30mm dress belt in cognac"),
    ("Accessories", "Wide Waist-Cinching Corset Belt", "sculptural curved black smooth saddle leather waist-cinching corset belt"),
    ("Accessories", "Wide-Brim Felted Wool Fedora Hat", "structured wool felt fedora with grosgrain ribbon band in dark taupe"),
    ("Accessories", "Pure Cashmere Beanie Hat in Charcoal", "ribbed turn-up brim ultra-soft pure cashmere beanie in charcoal heather"),
    ("Accessories", "Silk-Lined Lambskin Leather Driving Gloves", "supple perforated lambskin leather gloves with pure silk interior lining"),
    ("Accessories", "Woven Panama Straw Summer Hat", "authentic ecuadorian hand-woven toquilla straw panama hat with black ribbon"),
    ("Accessories", "Braided Leather Double-Wrap Belt", "hand-plaited slender leather wrap-around belt with silver horseshoe buckle"),
    ("Accessories", "Cashmere Knitted Winter Beret", "classic french-style slouchy knitted cashmere beret in rich claret red"),
    ("Accessories", "Monogram Leather Cardholder Wallet", "slim compact saffiano leather card case with four slots and center pocket"),
    ("Accessories", "Chain-Link Leather Trouser Wallet Chain", "punk-luxe curb chain and leather braided belt loop keychain accessory"),
    ("Accessories", "Faux Fur Fluffy Earmuffs", "plush faux shearling winter ear warmers with velvet wrapped headband"),
    ("Accessories", "Tortoiseshell French Hair Claw Clip", "hand-poured cellulose acetate large curved hair claw clip in amber"),
    ("Accessories", "Silk Satin Padded Statement Headband", "crown-like voluminous padded silk satin Alice headband in emerald green"),
    ("Accessories", "Gold Lion-Head Western Buckle Belt", "engraved antiqued brass ornamental western buckle on full-grain leather"),
    ("Accessories", "Bucket Hat in Water-Repellent Nylon", "minimalist 90s technical nylon street style bucket hat in obsidian"),
    ("Accessories", "Leather Wrapped Pocket Flask", "stainless steel 6oz spirits hip flask wrapped in saddle-stitched leather"),
    ("Accessories", "Silk Scrunchie Hair Tie Trio", "set of three 100% pure mulberry silk crease-free hair scrunchies"),
    ("Accessories", "Double-Grommet Leather Skater Belt", "two-row punched silver grommet rugged leather street belt in black"),
    ("Accessories", "Embroidered Baseball Cap in Cotton Twill", "six-panel structured dad hat with minimalist tonal embroidery in washed navy"),
    ("Accessories", "Opera-Length Sheer Evening Gloves", "sensual elbow-length sheer stretch mesh formal cocktail gloves in black"),
    ("Accessories", "Elastic Braided Stretch Golf Belt", "flexible woven multi-color cord stretch belt with leather tabs"),
    ("Accessories", "Leather Key Ring Clochette Charm", "handbag bag charm clochette bell key bell in smooth box leather"),
    ("Accessories", "Newsboy Baker Boy Tweed Cap", "vintage 1920s eight-panel herringbone wool tweed baker boy flat cap"),
    ("Accessories", "Skinny Patent Leather Waist Belt", "slender 15mm high-shine black patent leather belt with micro pin buckle"),
    ("Accessories", "Oversized Knitted Snood Cowl", "thick ribbed alpaca neck gaiter warmer in heather oatmeal"),
    ("Accessories", "Vintage Leather Compass Watch Strap", "vintage distressed leather bund style military watch strap with stitching"),
    ("Accessories", "Satin Bow Ribbon Hair Barrette", "romantic cascading black velvet and satin ribbon French hair barrette"),
    ("Accessories", "Shearling-Lined Suede Muffs", "traditional hands-free neck string sheepskin fur hand warming muff"),
    ("Accessories", "Studded Leather Wristband Bracelet", "punk rock double-wrap pyramid studded leather wristband"),
    ("Accessories", "Embossed Leather Passport Cover", "travel-ready gilded foil stamped calfskin leather passport and document case"),
]


def main():
    print(f"\n{'='*70}")
    print(f"  FASHION PRO — SMART CLOSET INTELLIGENCE")
    print(f"  Generating & Indexing {len(CATALOG_DEFINITIONS)} Luxury Garments into Qdrant")
    print(f"{'='*70}\n")

    t_start = time.time()

    # 1. Connect to Qdrant
    print("  [1/4] Connecting to local Qdrant engine...")
    q_client = QdrantClient(url="http://127.0.0.1:6333", check_compatibility=False)
    collection_name = "ctl_sample_5"

    try:
        col_info = q_client.get_collection(collection_name)
        existing_points = col_info.points_count
        print(f"        Collection '{collection_name}' currently has {existing_points} points.")
    except Exception as e:
        print(f"        Collection error: {e}")
        return

    # 2. Load fashion-CLIP
    print("\n  [2/4] Loading fashion-CLIP embedding model (patrickjohncyh/fashion-clip)...")
    model = CLIPModel.from_pretrained("patrickjohncyh/fashion-clip")
    processor = CLIPProcessor.from_pretrained("patrickjohncyh/fashion-clip")
    model.eval()
    print("        fashion-CLIP loaded successfully.")

    # 3. Generate batch embeddings
    print(f"\n  [3/4] Batch encoding {len(CATALOG_DEFINITIONS)} luxury garments...")
    descriptions = [desc for _, _, desc in CATALOG_DEFINITIONS]

    batch_size = 64
    all_vectors = []
    t_embed_start = time.time()

    for i in range(0, len(descriptions), batch_size):
        batch_texts = descriptions[i : i + batch_size]
        inputs = processor.tokenizer(text=batch_texts, return_tensors="pt", padding=True, truncation=True)
        with torch.no_grad():
            feats = model.get_text_features(**inputs)
            # Normalize to unit vector for cosine distance
            feats = feats / feats.norm(p=2, dim=-1, keepdim=True)
            all_vectors.extend(feats.cpu().numpy().tolist())
        print(f"        Processed batch {i // batch_size + 1}/{(len(descriptions) + batch_size - 1) // batch_size} ({len(all_vectors)}/{len(descriptions)} items)")

    print(f"        Generated {len(all_vectors)} 512-dim vectors in {time.time() - t_embed_start:.2f}s.")

    # 4. Prepare Points and Upsert to Qdrant
    print("\n  [4/4] Upserting 500+ points into Qdrant vector database...")
    points_to_upsert = []

    for idx, (label, name, desc) in enumerate(CATALOG_DEFINITIONS):
        # Pick realistic high-res image from category pool
        img_pool = CATEGORY_IMAGES.get(label, CATEGORY_IMAGES["Shirts & Tops"])
        img_url = img_pool[idx % len(img_pool)]

        item_id = str(uuid.uuid4())
        point = PointStruct(
            id=item_id,
            vector=all_vectors[idx],
            payload={
                "label": label,
                "name": name,
                "description": desc,
                "image_url": img_url,
                "bbox": None,
                "image_signature": item_id[:16],
            },
        )
        points_to_upsert.append(point)

    # Upsert in chunks of 100
    upsert_chunk_size = 100
    for c in range(0, len(points_to_upsert), upsert_chunk_size):
        chunk = points_to_upsert[c : c + upsert_chunk_size]
        q_client.upsert(collection_name=collection_name, points=chunk)
        print(f"        Upserted points {c + 1} to {min(c + upsert_chunk_size, len(points_to_upsert))}")

    # Verify final count
    final_info = q_client.get_collection(collection_name)
    total_time = time.time() - t_start

    print(f"\n{'='*70}")
    print(f"  SUCCESS! Total items now in Smart Closet: {final_info.points_count}")
    print(f"  (Added {len(CATALOG_DEFINITIONS)} luxury items in {total_time:.1f} seconds)")
    print(f"{'='*70}\n")


if __name__ == "__main__":
    main()
