import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../assets/styles/VirtualCloset.css';

// These are frontend-only sample pieces for the ReWear wardrobe preview.
// They are deliberately NOT sent to the backend or saved as user listings.
// Sizes and condition are illustrative demo values, not verified garment labels.
const SAMPLE_WARDROBE_ITEMS = [
  {
    "_id": "sample-black_leather_buckle_ankle_boots",
    "name": "Black Buckle Ankle Boots",
    "nameTranslations": {
      "ar": "بوت أسود بإبزيم"
    },
    "category": "Shoes",
    "size": "EU 39",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/black_leather_buckle_ankle_boots.png",
    "description": "Black leather ankle boots with a sturdy sole and understated buckle detailing.",
    "descriptionTranslations": {
      "ar": "بوت أسود من الجلد بطول الكاحل ونعل متين وتفاصيل إبزيم بسيطة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-black_strappy_stiletto_sandals",
    "name": "Black Strappy Stiletto Heels",
    "nameTranslations": {
      "ar": "كعب أسود بأشرطة رفيعة"
    },
    "category": "Shoes",
    "size": "EU 38",
    "style": "elegant",
    "condition": "Like New",
    "image": "/images/wardrobe/black_strappy_stiletto_sandals.png",
    "description": "Minimal black strappy heels with a slim ankle fastening and an elegant open-toe shape.",
    "descriptionTranslations": {
      "ar": "كعب أسود مفتوح بأشرطة رفيعة ورباط حول الكاحل وتصميم أنيق."
    },
    "isDemo": true
  },
  {
    "_id": "sample-blush_satin_cowl_neck_camisole",
    "name": "Blush Satin Cowl-Neck Top",
    "nameTranslations": {
      "ar": "توب ساتان وردي بياقة منسدلة"
    },
    "category": "Tops",
    "size": "S",
    "style": "elegant",
    "condition": "Like New",
    "image": "/images/wardrobe/blush_satin_cowl_neck_camisole.png",
    "description": "A blush satin top with a fluid drape, slim straps and a softly folded neckline.",
    "descriptionTranslations": {
      "ar": "توب ساتان وردي بحمالات رفيعة وانسدال ناعم وياقة مطوية برقة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-brown_leather_slingback_kitten_heels",
    "name": "Brown Leather Slingback Kitten Heels",
    "nameTranslations": {
      "ar": "كعب بني قصير من الخلف المفتوح"
    },
    "category": "Shoes",
    "size": "EU 38",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/brown_leather_slingback_kitten_heels.png",
    "description": "Brown pointed-toe slingbacks with a low kitten heel and a delicate buckle strap.",
    "descriptionTranslations": {
      "ar": "حذاء بني مدبب من الخلف المفتوح بكعب قصير وحزام بإبزيم رقيق."
    },
    "isDemo": true
  },
  {
    "_id": "sample-burgundy_pleated_chiffon_midi_skirt",
    "name": "Burgundy Pleated Chiffon Midi Skirt",
    "nameTranslations": {
      "ar": "تنورة شيفون ميدي نبيذية"
    },
    "category": "Bottoms",
    "size": "S",
    "style": "elegant",
    "condition": "Like New",
    "image": "/images/wardrobe/burgundy_pleated_chiffon_midi_skirt.png",
    "description": "A flowing burgundy chiffon midi skirt with fine pleats and a clean waistband.",
    "descriptionTranslations": {
      "ar": "تنورة ميدي بلون نبيذي من الشيفون بثنيات ناعمة وحزام خصر بسيط."
    },
    "isDemo": true
  },
  {
    "_id": "sample-classic_beige_trench_coat_product_image",
    "name": "Classic Beige Trench Coat",
    "nameTranslations": {
      "ar": "معطف ترنش بيج كلاسيكي"
    },
    "category": "Outerwear",
    "size": "M",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/classic_beige_trench_coat_product_image.png",
    "description": "A classic double-breasted beige trench with a structured collar, belt and practical pockets.",
    "descriptionTranslations": {
      "ar": "ترنش بيج كلاسيكي بأزرار مزدوجة وياقة محددة وحزام وجيوب عملية."
    },
    "isDemo": true
  },
  {
    "_id": "sample-classic_brown_leather_moto_jacket",
    "name": "Brown Leather Moto Jacket",
    "nameTranslations": {
      "ar": "جاكيت جلد بني مستوحى من أزياء الدراجات"
    },
    "category": "Outerwear",
    "size": "M",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/classic_brown_leather_moto_jacket.png",
    "description": "A brown leather moto jacket with an angled zip, lapels and subtle metal hardware.",
    "descriptionTranslations": {
      "ar": "جاكيت جلد بني مستوحى من أزياء الدراجات بسحاب مائل وياقة وتفاصيل معدنية."
    },
    "isDemo": true
  },
  {
    "_id": "sample-dark_indigo_wide_leg_jeans",
    "name": "Dark Indigo Wide-Leg Jeans",
    "nameTranslations": {
      "ar": "جينز واسع بلون نيلي داكن"
    },
    "category": "Bottoms",
    "size": "M",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/dark_indigo_wide_leg_jeans.png",
    "description": "Dark indigo denim jeans with a high-rise waist and relaxed wide-leg cut.",
    "descriptionTranslations": {
      "ar": "جينز دنيم بلون نيلي داكن بخصر مرتفع وقصة واسعة ومريحة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-glossy_black_oval_sunglasses",
    "name": "Black Oval Sunglasses",
    "nameTranslations": {
      "ar": "نظارة شمسية سوداء بيضاوية"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/glossy_black_oval_sunglasses.png",
    "description": "Slim glossy black oval sunglasses with dark lenses and a clean retro shape.",
    "descriptionTranslations": {
      "ar": "نظارة شمسية سوداء بيضاوية بإطار لامع وعدسات داكنة بطابع ريترو."
    },
    "isDemo": true
  },
  {
    "_id": "sample-glossy_brown_crocodile_leather_handbag",
    "name": "Brown Croc-Embossed Shoulder Bag",
    "nameTranslations": {
      "ar": "حقيبة كتف بنية بنقشة جلد التمساح"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/glossy_brown_crocodile_leather_handbag.png",
    "description": "A compact brown shoulder bag with crocodile-effect texture, a curved strap and gold-tone clasp.",
    "descriptionTranslations": {
      "ar": "حقيبة كتف بنية صغيرة بملمس يشبه جلد التمساح وحزام منحني وقفل ذهبي."
    },
    "isDemo": true
  },
  {
    "_id": "sample-glossy_gold_hoop_earrings_pair",
    "name": "Gold Hoop Earrings",
    "nameTranslations": {
      "ar": "أقراط حلقية ذهبية"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/glossy_gold_hoop_earrings_pair.png",
    "description": "A pair of polished gold-tone hoop earrings with a bold, rounded profile.",
    "descriptionTranslations": {
      "ar": "زوج من الأقراط الحلقية الذهبية اللامعة بتصميم دائري بارز."
    },
    "isDemo": true
  },
  {
    "_id": "sample-glossy_tortoiseshell_cat_eye_sunglasses",
    "name": "Tortoiseshell Cat-Eye Sunglasses",
    "nameTranslations": {
      "ar": "نظارة عين القطة بنقشة صدفيّة"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/glossy_tortoiseshell_cat_eye_sunglasses.png",
    "description": "Vintage-inspired cat-eye sunglasses in warm tortoiseshell acetate with tinted lenses.",
    "descriptionTranslations": {
      "ar": "نظارة شمسية بطابع فينتج بإطار عين القطة بلون صدفي بني وعدسات ملونة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-ivory_cable_knit_shawl_cardigan",
    "name": "Ivory Shawl-Collar Cardigan",
    "nameTranslations": {
      "ar": "كارديجان عاجي بياقة شال"
    },
    "category": "Tops",
    "size": "M",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/ivory_cable_knit_shawl_cardigan.png",
    "description": "A relaxed ivory knit cardigan with a soft shawl collar and cozy cable texture.",
    "descriptionTranslations": {
      "ar": "كارديجان محبوك بلون عاجي وياقة شال ناعمة وملمس دافئ."
    },
    "isDemo": true
  },
  {
    "_id": "sample-ivory_leather_shoulder_bag_with_gold_hardware",
    "name": "Ivory Leather Shoulder Bag",
    "nameTranslations": {
      "ar": "حقيبة كتف جلد عاجية"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/ivory_leather_shoulder_bag_with_gold_hardware.png",
    "description": "An ivory leather shoulder bag with a simple curved silhouette and gold-tone hardware.",
    "descriptionTranslations": {
      "ar": "حقيبة كتف من الجلد العاجي بقصة منحنية بسيطة وتفاصيل معدنية ذهبية."
    },
    "isDemo": true
  },
  {
    "_id": "sample-layered_gold_pearl_and_coin_necklace",
    "name": "Layered Gold Necklace",
    "nameTranslations": {
      "ar": "سلسلة ذهبية متعددة الطبقات"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "elegant",
    "condition": "Like New",
    "image": "/images/wardrobe/layered_gold_pearl_and_coin_necklace.png",
    "description": "A delicate layered gold-tone necklace finished with coin and pearl-inspired charms.",
    "descriptionTranslations": {
      "ar": "سلسلة ذهبية متعددة الطبقات مزينة بتعليقة دائرية وتفاصيل مستوحاة من اللؤلؤ."
    },
    "isDemo": true
  },
  {
    "_id": "sample-nude_beige_stiletto_pumps",
    "name": "Nude Pointed-Toe Stiletto Pumps",
    "nameTranslations": {
      "ar": "حذاء كعب نيود مدبب"
    },
    "category": "Shoes",
    "size": "EU 38",
    "style": "formal",
    "condition": "Like New",
    "image": "/images/wardrobe/nude_beige_stiletto_pumps.png",
    "description": "Nude beige pointed-toe pumps with a slim stiletto heel and a timeless finish.",
    "descriptionTranslations": {
      "ar": "حذاء بكعب رفيع بلون بيج نيود ومقدمة مدببة وتصميم كلاسيكي."
    },
    "isDemo": true
  },
  {
    "_id": "sample-olive_green_cargo_pants_cutout",
    "name": "Olive Cargo Trousers",
    "nameTranslations": {
      "ar": "بنطلون كارغو زيتي"
    },
    "category": "Bottoms",
    "size": "M",
    "style": "streetwear",
    "condition": "Like New",
    "image": "/images/wardrobe/olive_green_cargo_pants_cutout.png",
    "description": "Olive cotton cargo trousers with utility pockets, a relaxed fit and tapered details.",
    "descriptionTranslations": {
      "ar": "بنطلون كارغو قطني بلون زيتي بجيوب عملية وقصة مريحة وتفاصيل مدببة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-tan_leather_belt_with_gold_buckle",
    "name": "Tan Leather Belt",
    "nameTranslations": {
      "ar": "حزام جلد جملي بإبزيم ذهبي"
    },
    "category": "Accessories",
    "size": "Adjustable",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/tan_leather_belt_with_gold_buckle.png",
    "description": "A tan leather belt with stitched edges, punched holes and a polished gold-tone buckle.",
    "descriptionTranslations": {
      "ar": "حزام جلد بلون جملي بحواف مخيطة وثقوب وإبزيم ذهبي لامع."
    },
    "isDemo": true
  },
  {
    "_id": "sample-vintage_burgundy_slingback_kitten_heels",
    "name": "Burgundy Vintage Slingback Heels",
    "nameTranslations": {
      "ar": "كعب نبيذي قصير بطابع فينتج"
    },
    "category": "Shoes",
    "size": "EU 38",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/vintage_burgundy_slingback_kitten_heels.png",
    "description": "Burgundy pointed slingback heels with a low kitten heel and a vintage-inspired buckle.",
    "descriptionTranslations": {
      "ar": "حذاء نبيذي مدبب من الخلف المفتوح بكعب قصير وإبزيم بطابع فينتج."
    },
    "isDemo": true
  },
  {
    "_id": "sample-vintage_white_lace_trimmed_blouse",
    "name": "Vintage Lace-Trim Blouse",
    "nameTranslations": {
      "ar": "بلوزة بيضاء بدانتيل فينتج"
    },
    "category": "Tops",
    "size": "S",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/vintage_white_lace_trimmed_blouse.png",
    "description": "A white blouse with delicate lace trim, soft fabric and a romantic vintage feel.",
    "descriptionTranslations": {
      "ar": "بلوزة بيضاء بحواف دانتيل رقيقة وقماش ناعم وطابع فينتج رومانسي."
    },
    "isDemo": true
  },
  {
    "_id": "sample-white_tailored_bishop_sleeve_blouse",
    "name": "White Bishop-Sleeve Blouse",
    "nameTranslations": {
      "ar": "بلوزة بيضاء بأكمام واسعة"
    },
    "category": "Tops",
    "size": "M",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/white_tailored_bishop_sleeve_blouse.png",
    "description": "A crisp white button-up blouse with a neat collar and softly gathered bishop sleeves.",
    "descriptionTranslations": {
      "ar": "بلوزة بيضاء بأزرار وياقة مرتبة وأكمام واسعة مجمعة بنعومة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-black_satin_cowl_neck_slip_dress",
    "name": "Black Satin Slip Dress",
    "nameTranslations": {
      "ar": "فستان ساتان أسود بياقة منسدلة"
    },
    "category": "Dresses",
    "size": "S",
    "style": "elegant",
    "condition": "Like New",
    "image": "/images/wardrobe/black_satin_cowl_neck_slip_dress.png",
    "description": "A black satin slip dress with a draped cowl neckline and delicate shoulder straps.",
    "descriptionTranslations": {
      "ar": "فستان ساتان أسود بحمالات رفيعة وياقة منسدلة ناعمة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-black_tailored_blazer_product_image",
    "name": "Black Tailored Blazer",
    "nameTranslations": {
      "ar": "بليزر أسود مفصل"
    },
    "category": "Outerwear",
    "size": "M",
    "style": "formal",
    "condition": "Like New",
    "image": "/images/wardrobe/black_tailored_blazer_product_image.png",
    "description": "A sharp black tailored blazer with a single-button front, notch lapels and clean lines.",
    "descriptionTranslations": {
      "ar": "بليزر أسود مفصل بأزرار أمامية وياقة كلاسيكية وخطوط أنيقة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-boho_embroidered_rust_maxi_dress",
    "name": "Rust Embroidered Boho Maxi Dress",
    "nameTranslations": {
      "ar": "فستان ماكسي مطرز بلون الصدأ"
    },
    "category": "Dresses",
    "size": "M",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/boho_embroidered_rust_maxi_dress.png",
    "description": "A rust-coloured maxi dress with embroidered details, flowing sleeves and a bohemian silhouette.",
    "descriptionTranslations": {
      "ar": "فستان ماكسي بلون الصدأ بتطريزات وأكمام منسدلة وقصة بوهيمية."
    },
    "isDemo": true
  },
  {
    "_id": "sample-burgundy_leather_handbag_with_gold_clasp",
    "name": "Burgundy Leather Handbag",
    "nameTranslations": {
      "ar": "حقيبة يد جلد نبيذية"
    },
    "category": "Accessories",
    "size": "One Size",
    "style": "classic",
    "condition": "Like New",
    "image": "/images/wardrobe/burgundy_leather_handbag_with_gold_clasp.png",
    "description": "A structured burgundy leather handbag with a top handle and polished gold clasp.",
    "descriptionTranslations": {
      "ar": "حقيبة يد منظمة من الجلد النبيذي بمقبض علوي وقفل ذهبي لامع."
    },
    "isDemo": true
  },
  {
    "_id": "sample-classic_blue_denim_trucker_jacket",
    "name": "Blue Denim Trucker Jacket",
    "nameTranslations": {
      "ar": "جاكيت دنيم أزرق كلاسيكي"
    },
    "category": "Outerwear",
    "size": "M",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/classic_blue_denim_trucker_jacket.png",
    "description": "A classic blue denim trucker jacket with button closure, chest pockets and contrast stitching.",
    "descriptionTranslations": {
      "ar": "جاكيت دنيم أزرق كلاسيكي بأزرار وجيوب صدر وخياطة متباينة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-cropped_white_hoodie_product_shot",
    "name": "Cropped White Hoodie",
    "nameTranslations": {
      "ar": "هودي أبيض قصير"
    },
    "category": "Tops",
    "size": "M",
    "style": "streetwear",
    "condition": "Like New",
    "image": "/images/wardrobe/cropped_white_hoodie_product_shot.png",
    "description": "A cropped white hoodie with a relaxed fit, drawstring hood and ribbed cuffs.",
    "descriptionTranslations": {
      "ar": "هودي أبيض قصير بقصة مريحة وغطاء برباط وأساور مضلعة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-embroidered_boho_peasant_blouse",
    "name": "Embroidered Boho Blouse",
    "nameTranslations": {
      "ar": "بلوزة بوهيمية مطرزة"
    },
    "category": "Tops",
    "size": "S",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/embroidered_boho_peasant_blouse.png",
    "description": "An ivory bohemian blouse with colourful embroidery, a relaxed neckline and gathered sleeves.",
    "descriptionTranslations": {
      "ar": "بلوزة بوهيمية عاجية بتطريز ملون وياقة مريحة وأكمام مجمعة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-mustard_knit_sweater_isolated",
    "name": "Mustard Knit Sweater",
    "nameTranslations": {
      "ar": "كنزة محبوكة بلون الخردل"
    },
    "category": "Tops",
    "size": "M",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/mustard_knit_sweater_isolated.png",
    "description": "A mustard-yellow knit sweater with a classic crew neckline and relaxed sleeves.",
    "descriptionTranslations": {
      "ar": "كنزة محبوكة بلون الخردل بياقة دائرية كلاسيكية وأكمام مريحة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-royal_blue_tailored_blazer",
    "name": "Royal Blue Tailored Blazer",
    "nameTranslations": {
      "ar": "بليزر أزرق ملكي"
    },
    "category": "Outerwear",
    "size": "S",
    "style": "formal",
    "condition": "Like New",
    "image": "/images/wardrobe/royal_blue_tailored_blazer.png",
    "description": "A royal-blue tailored blazer with structured shoulders, notch lapels and a clean fit.",
    "descriptionTranslations": {
      "ar": "بليزر أزرق ملكي بأكتاف محددة وياقة كلاسيكية وقصة مرتبة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-rust_corduroy_trucker_jacket",
    "name": "Rust Corduroy Trucker Jacket",
    "nameTranslations": {
      "ar": "جاكيت كوردروي بلون الصدأ"
    },
    "category": "Outerwear",
    "size": "M",
    "style": "vintage",
    "condition": "Like New",
    "image": "/images/wardrobe/rust_corduroy_trucker_jacket.png",
    "description": "A rust corduroy jacket with a button front, chest pockets and a soft textured finish.",
    "descriptionTranslations": {
      "ar": "جاكيت من قماش الكوردروي بلون الصدأ بأزرار وجيوب صدر وملمس ناعم."
    },
    "isDemo": true
  },
  {
    "_id": "sample-sage_green_chunky_knit_sweater",
    "name": "Sage Green Chunky Knit Sweater",
    "nameTranslations": {
      "ar": "كنزة محبوكة أخضر مريمي"
    },
    "category": "Tops",
    "size": "M",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/sage_green_chunky_knit_sweater.png",
    "description": "A sage-green chunky knit sweater with a relaxed silhouette and a cozy ribbed neckline.",
    "descriptionTranslations": {
      "ar": "كنزة محبوكة سميكة بلون أخضر مريمي بقصة مريحة وياقة مضلعة."
    },
    "isDemo": true
  },
  {
    "_id": "sample-white_platform_sneakers_pair",
    "name": "White Platform Sneakers",
    "nameTranslations": {
      "ar": "حذاء رياضي أبيض بنعل مرتفع"
    },
    "category": "Shoes",
    "size": "EU 39",
    "style": "casual",
    "condition": "Like New",
    "image": "/images/wardrobe/white_platform_sneakers_pair.png",
    "description": "A pair of clean white platform sneakers with lace-up fronts and a cushioned sole.",
    "descriptionTranslations": {
      "ar": "زوج من الأحذية الرياضية البيضاء بنعل مرتفع مبطن ورباط أمامي."
    },
    "isDemo": true
  }
];

const words = {
  en: {
    all: 'All pieces',
    listed: 'Listed',
    private: 'Private',
    reserved: 'Reserved',
    unavailable: 'Unavailable',
    pending: 'Request pending',
    demo: 'Sample',
    categories: 'All categories',
    search: 'Search your closet',
    count: 'pieces',
    rail: 'Hanging rail',
    tops: 'Tops',
    bottoms: 'Bottoms',
    outerwear: 'Outerwear',
    dresses: 'Dresses',
    other: 'Other clothing',
    clearSearch: 'Clear search',
    shoes: 'Shoe shelf',
    accessories: 'Accessories shelf',
    empty: 'No pieces here yet.',
    add: 'Add a piece',
    none: 'No matching pieces',
    clear: 'Clear filters',
    close: 'Close',
    category: 'Category',
    size: 'Size',
    style: 'Style',
    condition: 'Condition',
    edit: 'Edit',
    remove: 'Delete',
    list: 'List piece',
    unlist: 'Make private',
    busy: 'Saving…',
    locked: 'This piece cannot be changed while unavailable or involved in an active request.',
    confirm: 'Make this piece private? It will disappear from Explore and public profiles, and existing saves and swipe interests will be removed.',
    error: 'Could not update this piece. Refresh and try again.',
    privateHint: 'Only you can see this piece in your closet. You can still offer it in a swap.',
    publicHint: 'Other members can discover this piece and request a swap.',
    sampleHint: 'This is a sample wardrobe item for display only. Its size and condition are illustrative; it is not a real listing and cannot be swapped, edited or deleted.',
    sampleNote: 'Sample pieces appear under All pieces only. Their sizes and conditions are examples, not real user listings.',
    noImage: 'Photo unavailable',
    login: 'Log in to open your wardrobe',
    original: 'Show original',
    translated: 'Show translation'
  },
  ar: {
    all: 'كل القطع',
    listed: 'معروضة',
    private: 'خاصة',
    reserved: 'محجوزة',
    unavailable: 'غير متاحة',
    pending: 'طلب قيد الانتظار',
    demo: 'عينة',
    categories: 'كل الفئات',
    search: 'ابحث في خزانتك',
    count: 'قطعة',
    rail: 'الملابس المعلقة',
    tops: 'الملابس العلوية',
    bottoms: 'الملابس السفلية',
    outerwear: 'الملابس الخارجية',
    dresses: 'الفساتين',
    other: 'ملابس أخرى',
    clearSearch: 'مسح البحث',
    shoes: 'رف الأحذية',
    accessories: 'رف الإكسسوارات',
    empty: 'لا توجد قطع هنا بعد.',
    add: 'أضف قطعة',
    none: 'لا توجد قطع مطابقة',
    clear: 'مسح الفلاتر',
    close: 'إغلاق',
    category: 'الفئة',
    size: 'المقاس',
    style: 'الستايل',
    condition: 'الحالة',
    edit: 'تعديل',
    remove: 'حذف',
    list: 'عرض القطعة',
    unlist: 'جعلها خاصة',
    busy: 'جارٍ الحفظ…',
    locked: 'لا يمكن تعديل هذه القطعة أثناء عدم توفرها أو وجود طلب نشط.',
    confirm: 'هل تريد جعل هذه القطعة خاصة؟ ستختفي من الاكتشاف والملفات العامة وستُزال من قوائم الحفظ والإعجابات الحالية.',
    error: 'تعذر تحديث القطعة. حدّث الصفحة وحاول مجددًا.',
    privateHint: 'تظهر هذه القطعة لك فقط في خزانتك، ويمكنك عرضها ضمن طلب تبادل.',
    publicHint: 'يمكن للأعضاء اكتشاف هذه القطعة وطلب تبادلها.',
    sampleHint: 'هذه قطعة تجريبية للعرض فقط. المقاس والحالة أمثلة توضيحية وليست إعلانًا حقيقيًا، ولا يمكن تبديلها أو تعديلها أو حذفها.',
    sampleNote: 'تظهر القطع التجريبية ضمن كل القطع فقط. المقاسات والحالات أمثلة وليست إعلانات حقيقية للمستخدمين.',
    noImage: 'الصورة غير متاحة',
    login: 'سجّل الدخول لفتح خزانتك',
    original: 'عرض النص الأصلي',
    translated: 'عرض الترجمة'
  }
};

export const closetStatus = i =>
  i.wardrobeRequestStatus === 'accepted'
    ? 'reserved'
    : i.availability !== true
      ? 'unavailable'
      : i.privateOffer === true
        ? 'private'
        : 'listed';

const isLocked = i => i.availability !== true || Boolean(i.wardrobeRequestStatus);

function Photo({ item, t }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [item.image]);

  return failed || !item.image
    ? <span className="rw-closet-placeholder">{t.noImage}</span>
    : <img src={item.image} alt={item.name || item.description} loading="lazy" onError={() => setFailed(true)} />;
}

function Hanger() {
  return (
    <svg className="rw-closet-hanger" viewBox="0 0 120 48" aria-hidden="true">
      <path d="M60 19v-5c0-4 9-5 9-10a7 7 0 0 0-14 0" fill="none" stroke="#9b824f" strokeWidth="3" strokeLinecap="round"/>
      <path d="M60 18 7 41q-4 3 2 4h102q6-1 2-4Z" fill="#b58b60" stroke="#805d3c" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M14 41 60 22l46 19" stroke="#e1c4a0" fill="none" strokeWidth="2"/>
    </svg>
  );
}

function Description({ item, lang, token, translate, t }) {
  const [result, setResult] = useState('');
  const [original, setOriginal] = useState(false);

  useEffect(() => {
    let active = true;
    setResult('');
    setOriginal(false);

    const text = item.description || '';
    const saved = item.descriptionTranslations?.[lang];

    if (saved) {
      setResult(saved);
      return () => { active = false; };
    }

    const sourceLang = /[\u0600-\u06ff]/.test(text) ? 'ar' : 'en';
    if (token && typeof translate === 'function' && text && sourceLang !== lang) {
      Promise.resolve()
        .then(() => translate(text, lang, token))
        .then(value => {
          if (active && typeof value === 'string') setResult(value);
        })
        .catch(() => {});
    }

    return () => { active = false; };
  }, [item._id, item.description, item.descriptionTranslations, lang, token, translate]);

  const translatedText = item.descriptionTranslations?.[lang] || result;

  return (
    <>
      <p dir="auto" className="rw-closet-description">
        {!original && translatedText ? translatedText : item.description}
      </p>
      {translatedText && translatedText !== item.description && (
        <button type="button" className="rw-closet-textbtn" onClick={() => setOriginal(value => !value)}>
          {original ? t.translated : t.original}
        </button>
      )}
    </>
  );
}

export default function VirtualCloset({
  items = [],
  isArabic,
  token,
  categories,
  categoryLabel,
  sizeLabel,
  conditionLabel,
  styleLabel,
  onEdit,
  onDelete,
  onAdd,
  onRefresh,
  api,
  translate
}) {
  const lang = isArabic ? 'ar' : 'en';
  const t = words[lang];

  // Keep the sample pieces separate from API data. They are never posted to the server.
  const wardrobeItems = useMemo(
    () => [...(Array.isArray(items) ? items : []), ...SAMPLE_WARDROBE_ITEMS],
    [items]
  );

  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const dialog = useRef(null);
  const item = wardrobeItems.find(i => String(i._id) === selected);
  const number = n => new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-GB').format(n);
  const localized = s => isArabic
    ? String(s ?? '').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)])
    : s;

  useEffect(() => {
    const d = dialog.current;
    if (item && d && !d.open) d.showModal();
    else if (!item && d?.open) d.close();
  }, [item]);

  const close = () => {
    setSelected(null);
    setError('');
  };

  // Translate real user item names when needed. Sample names/descriptions already
  // include English and Arabic copy, so they do not trigger translation requests.
  const [translatedNames, setTranslatedNames] = useState({});
  const translationKey = text => JSON.stringify([lang, text]);

  useEffect(() => {
    if (!token || typeof translate !== 'function') return;
    let active = true;
    const pending = new Set();

    for (const i of wardrobeItems) {
      const text = String(i.name || i.description || '').trim();
      if (
        !text ||
        i.nameTranslations?.[lang] ||
        (!i.name && i.descriptionTranslations?.[lang]) ||
        (/[\u0600-\u06ff]/.test(text) ? 'ar' : 'en') === lang ||
        pending.has(text)
      ) continue;

      pending.add(text);
      const key = JSON.stringify([lang, text]);

      Promise.resolve()
        .then(() => translate(text, lang, token))
        .then(value => {
          if (active && typeof value === 'string' && value.trim()) {
            setTranslatedNames(prev => prev[key] === value ? prev : { ...prev, [key]: value });
          }
        })
        .catch(() => {});
    }

    return () => { active = false; };
  }, [wardrobeItems, lang, token, translate]);

  const itemName = i => {
    const raw = String(i.name || i.description || '').trim();
    return i.nameTranslations?.[lang] || (!i.name && i.descriptionTranslations?.[lang]) || translatedNames[translationKey(raw)] || raw;
  };

  const displayStatus = i => i.isDemo ? 'demo' : closetStatus(i);

  const filtered = wardrobeItems.filter(i =>
    (filter === 'all' || (!i.isDemo && closetStatus(i) === filter)) &&
    (!category || i.category === category) &&
    [i.name, itemName(i), i.nameTranslations?.ar, i.description, i.descriptionTranslations?.ar, i.category, categoryLabel(i.category), i.style, styleLabel(i.style), i.size]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const groups = [
    { key: 'tops', category: 'Tops', hang: true },
    { key: 'bottoms', category: 'Bottoms', hang: true },
    { key: 'outerwear', category: 'Outerwear', hang: true },
    { key: 'dresses', category: 'Dresses', hang: true },
    { key: 'shoes', category: 'Shoes', hang: false },
    { key: 'accessories', category: 'Accessories', hang: false }
  ];
  const knownCategories = new Set(groups.map(g => g.category));
  const otherPieces = filtered.filter(i => !knownCategories.has(i.category));
  const hasActiveFilter = Boolean(category || search.trim() || filter !== 'all');
  const visibleGroups = groups
    .map(g => ({ ...g, pieces: filtered.filter(i => i.category === g.category) }))
    .filter(g => !hasActiveFilter || g.pieces.length > 0);
  if (otherPieces.length) visibleGroups.push({ key: 'other', hang: true, pieces: otherPieces });

  async function changeVisibility() {
    if (!item || item.isDemo || busy || isLocked(item)) return;

    const listed = closetStatus(item) === 'private';
    if (!listed && !window.confirm(t.confirm)) return;

    setBusy(true);
    setError('');

    try {
      const response = await fetch(`${api}/${item._id}/visibility`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ listed })
      });

      if (!response.ok) throw new Error('visibility');
      await onRefresh();
    } catch {
      setError(t.error);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  function section(key, list, hang) {
    return (
      <section className={`rw-closet-compartment rw-closet-group-${key} ${hang ? 'rw-closet-rail' : 'rw-closet-shelf'}`} key={key}>
        <h3>{t[key]} <span>{number(list.length)}</span></h3>
        <div className="rw-closet-items">
          {list.length ? list.map(i => {
            const status = displayStatus(i);
            return (
              <button
                type="button"
                className={`rw-closet-piece${i.isDemo ? ' rw-closet-demo-piece' : ''}`}
                key={i._id}
                onClick={() => { setError(''); setSelected(String(i._id)); }}
              >
                {hang && <Hanger/>}
                <div className="rw-closet-photo"><Photo key={i.image} item={i} t={t}/></div>
                <span className="rw-closet-name" dir="auto">{itemName(i)}</span>
                <span className={`rw-closet-status ${status}`}>{t[status]}</span>
                {i.wardrobeRequestStatus === 'pending' && <small>{t.pending}</small>}
              </button>
            );
          }) : <p className="rw-closet-empty">{t.empty}</p>}
        </div>
      </section>
    );
  }

  if (!token) return <p className="rw-closet-login"><Link to="/login">{t.login}</Link></p>;

  return (
    <div className="rw-closet" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="rw-closet-toolbar">
        <div className="rw-closet-tabs" role="group" aria-label={t.all}>
          {['all', 'listed', 'private', 'reserved', 'unavailable'].map(f => {
            const count = f === 'all'
              ? wardrobeItems.length
              : wardrobeItems.filter(i => !i.isDemo && closetStatus(i) === f).length;

            return (
              <button type="button" key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {t[f]} <span>{number(count)}</span>
              </button>
            );
          })}
        </div>

        <div className="rw-closet-filters">
          <div className="rw-closet-search-field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></svg>
            <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} aria-label={t.search}/>
            {search && <button type="button" className="rw-closet-search-clear" onClick={() => setSearch('')} aria-label={t.clearSearch}>×</button>}
          </div>
          <div className="rw-closet-category-field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="#fbf5e9"/><circle cx="16" cy="12" r="2" fill="#fbf5e9"/><circle cx="10" cy="17" r="2" fill="#fbf5e9"/></svg>
            <select value={category} onChange={e => setCategory(e.target.value)} aria-label={t.categories}>
              <option value="">{t.categories}</option>
              {categories.map(c => <option key={c} value={c}>{categoryLabel(c)}</option>)}
            </select>
            <svg className="rw-closet-category-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
          </div>
        </div>
      </div>

      <p className="rw-closet-demo-note">{t.sampleNote}</p>

      <div className="rw-closet-cabinet">
        <div className="rw-closet-crown" aria-hidden="true"/>
        <div className={`rw-closet-interior rw-closet-organized${visibleGroups.length === 1 ? ' rw-closet-single-group' : ''}`}>
          {visibleGroups.map(g => section(g.key, g.pieces, g.hang))}
        </div>
        <div className="rw-closet-base" aria-hidden="true"/>
      </div>

      {!filtered.length && wardrobeItems.length > 0 && (
        <p className="rw-closet-no-results">
          {t.none}{' '}
          <button type="button" onClick={() => { setFilter('all'); setCategory(''); setSearch(''); }}>
            {t.clear}
          </button>
        </p>
      )}

      <button className="rw-closet-add" type="button" onClick={onAdd}>＋ {t.add}</button>

      <dialog
        ref={dialog}
        className="rw-closet-dialog"
        onClose={close}
        onCancel={e => { if (busy) e.preventDefault(); }}
        onClick={e => { if (e.target === dialog.current && !busy) close(); }}
        aria-labelledby="rw-closet-dialog-title"
      >
        {item && (
          <div className="rw-closet-detail">
            <button type="button" className="rw-closet-x" aria-label={t.close} onClick={close} disabled={busy}>×</button>
            <div className="rw-closet-detail-image"><Photo item={item} t={t}/></div>

            <div className="rw-closet-detail-info">
              <h2 id="rw-closet-dialog-title">{item.isDemo ? itemName(item) : t.all}</h2>
              <span className={`rw-closet-status ${displayStatus(item)}`}>
                {t[displayStatus(item)]}
              </span>
              {item.wardrobeRequestStatus === 'pending' && <small>{t.pending}</small>}

              <Description key={`${item._id}:${lang}`} item={item} lang={lang} token={token} translate={translate} t={t}/>

              <dl>
                {[
                  [t.category, categoryLabel(item.category)],
                  [t.size, localized(sizeLabel(item.size))],
                  [t.condition, conditionLabel(item.condition)],
                  [t.style, styleLabel(item.style)]
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd dir="auto">{value || '—'}</dd>
                  </div>
                ))}
              </dl>

              <p className="rw-closet-hint">
                {item.isDemo
                  ? t.sampleHint
                  : isLocked(item)
                    ? t.locked
                    : closetStatus(item) === 'private'
                      ? t.privateHint
                      : t.publicHint}
              </p>

              {error && <p role="alert" className="rw-closet-error">{error}</p>}

              {!item.isDemo && (
                <>
                  <button
                    type="button"
                    className="rw-closet-primary"
                    disabled={busy || isLocked(item)}
                    onClick={changeVisibility}
                  >
                    {busy ? t.busy : closetStatus(item) === 'private' ? t.list : t.unlist}
                  </button>

                  <div className="rw-closet-detail-actions">
                    <button type="button" disabled={busy || isLocked(item)} onClick={() => { close(); onEdit(item); }}>
                      {t.edit}
                    </button>
                    <button type="button" disabled={busy || isLocked(item)} onClick={() => { close(); onDelete(item._id); }}>
                      {t.remove}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
