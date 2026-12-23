/**
 * INS/E-number knowledge base for common additives in Indian packaged foods.
 * risk: 'ok' (common & well-tolerated) | 'caution' (worth knowing) | 'high' (best limited)
 */

const DB = {
  // Colours
  E100: { en: 'Curcumin', hi: 'करक्यूमिन', group: 'Colour', risk: 'ok', why_en: 'Natural yellow colour from turmeric.', why_hi: 'हल्दी से पीला प्राकृतिक रंग।' },
  E101: { en: 'Riboflavin (B2)', hi: 'राइबोफ्लेविन (B2)', group: 'Colour', risk: 'ok', why_en: 'Vitamin B2, also used as a yellow colour.', why_hi: 'विटामिन B2, पीले रंग के काम भी आता है।' },
  E102: { en: 'Tartrazine', hi: 'टार्ट्राज़ीन', group: 'Colour', risk: 'caution', why_en: 'Synthetic yellow dye; may affect hyperactive children.', why_hi: 'सिंथेटिक पीला रंग; सक्रियता वाले बच्चों पर असर डाल सकता है।' },
  E110: { en: 'Sunset Yellow', hi: 'सनसेट येलो', group: 'Colour', risk: 'caution', why_en: 'Synthetic orange-yellow dye; sensitivity reported in some.', why_hi: 'सिंथेटिक नारंगी-पीला रंग; कुछ लोगों में संवेदनशीलता।' },
  E122: { en: 'Azorubine', hi: 'एज़ोरुबिन', group: 'Colour', risk: 'caution', why_en: 'Synthetic red dye; avoid if sensitive to azo compounds.', why_hi: 'सिंथेटिक लाल रंग; एज़ो यौगिकों से संवेदनशीलता में न लें।' },
  E124: { en: 'Ponceau 4R', hi: 'पोन्सो4R', group: 'Colour', risk: 'caution', why_en: 'Synthetic red dye; linked to hyperactivity in children.', why_hi: 'सिंथेटिक लाल रंग; बच्चों में सक्रियता से जोड़ा गया है।' },
  E129: { en: 'Allura Red', hi: 'अलुरा रेड', group: 'Colour', risk: 'caution', why_en: 'Synthetic red dye; avoid for sensitive kids.', why_hi: 'सिंथेटिक लाल रंग; संवेदनशील बच्चों में न दें।' },
  E150d: { en: 'Caramel colour (sulphite ammonia)', hi: 'कैरामल रंग', group: 'Colour', risk: 'caution', why_en: 'Dark colour in colas and sauces; sulphite process.', why_hi: 'कोला और सॉस में गहरा रंग; सल्फ़ाइट प्रक्रिया से बना।' },
  E160b: { en: 'Annatto', hi: 'अन्नाटो', group: 'Colour', risk: 'ok', why_en: 'Natural colour from annatto seeds.', why_hi: 'अन्नाटो बीज से प्राकृतिक रंग।' },

  // Preservatives
  E200: { en: 'Sorbic acid', hi: 'सॉर्बिक एसिड', group: 'Preservative', risk: 'ok', why_en: 'Mould inhibitor, well tolerated.', why_hi: 'फफूँद रोधी, आमतौर पर सुरक्षित।' },
  E202: { en: 'Potassium sorbate', hi: 'पोटैशियम सॉर्बेट', group: 'Preservative', risk: 'ok', why_en: 'Common preservative in jams and juices.', why_hi: 'जैम और जूस में सामान्य संरक्षक।' },
  E211: { en: 'Sodium benzoate', hi: 'सोडियम बेंज़ोएट', group: 'Preservative', risk: 'caution', why_en: 'Preservative in soft drinks; avoid mixing with vitamin C.', why_hi: 'सॉफ्ट ड्रिंक में संरक्षक; विटामिन C के साथ न मिलाएँ।' },
  E220: { en: 'Sulphur dioxide', hi: 'सल्फ़र डाइऑक्साइड', group: 'Preservative', risk: 'caution', why_en: 'Sulphite in dried fruit & juice; asthmatics careful.', why_hi: 'सूखे फल व जूस में सल्फ़ाइट; दमा रोगी सावधान।' },
  E223: { en: 'Sodium metabisulphite', hi: 'सोडियम मेटाबिसल्फ़ाइट', group: 'Preservative', risk: 'caution', why_en: 'Sulphite preservative; may trigger sensitivity.', why_hi: 'सल्फ़ाइट संरक्षक; संवेदनशीलता बढ़ा सकता है।' },
  E249: { en: 'Potassium nitrite', hi: 'पोटैशियम नाइट्राइट', group: 'Preservative', risk: 'high', why_en: 'Curing salt in processed meat; limit intake.', why_hi: 'प्रोसेस्ड मांस में नाइट्राइट; मात्रा सीमित रखें।' },
  E250: { en: 'Sodium nitrite', hi: 'सोडियम नाइट्राइट', group: 'Preservative', risk: 'high', why_en: 'Common in processed meats; best limited.', why_hi: 'प्रोसेस्ड मांस में आम; सीमित रखना बेहतर।' },
  E251: { en: 'Sodium nitrate', hi: 'सोडियम नाइट्रेट', group: 'Preservative', risk: 'high', why_en: 'Curing agent; best limited.', why_hi: 'क्योरिंग एजेंट; सीमित रखना बेहतर।' },

  // Antioxidants
  E300: { en: 'Vitamin C (ascorbic acid)', hi: 'विटामिन C', group: 'Antioxidant', risk: 'ok', why_en: 'Vitamin C, also keeps food fresh.', why_hi: 'विटामिन C, खाने को ताज़ा रखने में भी मदद।' },
  E320: { en: 'BHA', hi: 'BHA', group: 'Antioxidant', risk: 'caution', why_en: 'Fat preservative in snacks & cereals; restricted in some countries.', why_hi: 'स्नैक्स में वसा संरक्षक; कुछ देशों में प्रतिबंधित।' },
  E321: { en: 'BHT', hi: 'BHT', group: 'Antioxidant', risk: 'caution', why_en: 'Fat preservative; use is debated.', why_hi: 'वसा संरक्षक; इस्तेमाल विवादित है।' },

  // Acids & regulators
  E330: { en: 'Citric acid', hi: 'सिट्रिक एसिड', group: 'Acidity regulator', risk: 'ok', why_en: 'Natural acid; gives tang. Very common and safe.', why_hi: 'प्राकृतिक एसिड, खट्टापन देता है। आम और सुरक्षित।' },
  E500: { en: 'Sodium carbonates', hi: 'सोडियम कार्बोनेट', group: 'Raising agent', risk: 'ok', why_en: 'Baking soda — makes biscuits light.', why_hi: 'बेकिंग सोडा — बिस्कुट हल्के बनते हैं।' },
  E503: { en: 'Ammonium carbonates', hi: 'अमोनियम कार्बोनेट', group: 'Raising agent', risk: 'ok', why_en: 'Raising agent in biscuits and bread.', why_hi: 'बिस्कुट और ब्रेड में फुलाने का काम।' },

  // Emulsifiers & thickeners
  E412: { en: 'Guar gum', hi: 'ग्वार गम', group: 'Thickener', risk: 'ok', why_en: 'Natural fibre thickener; often gut-friendly.', why_hi: 'प्राकृतिक फाइबर गाढ़ा करने वाला; आमतौर पर ठीक।' },
  E415: { en: 'Xanthan gum', hi: 'ज़ैंथन गम', group: 'Thickener', risk: 'ok', why_en: 'Common thickener; small amounts used.', why_hi: 'सामान्य गाढ़ा करने वाला; थोड़ी मात्रा में।' },
  E422: { en: 'Glycerol', hi: 'ग्लिसरॉल', group: 'Humectant', risk: 'ok', why_en: 'Keeps moisture in — common in biscuits.', why_hi: 'नमी बनाए रखता है — बिस्कुट में आम।' },
  E471: { en: 'Mono- & diglycerides', hi: 'मोनो- और डाइग्लिसराइड्स', group: 'Emulsifier', risk: 'caution', why_en: 'Emulsifier; part of ultra-processed formulas.', why_hi: 'इमल्सीफ़ायर; अल्ट्रा-प्रोसेस्ड फ़ॉर्मूला का हिस्सा।' },
  E472: { en: 'Acetic acid esters', hi: 'एसिटिक एसिड एस्टर', group: 'Emulsifier', risk: 'caution', why_en: 'Emulsifier in breads and biscuits.', why_hi: 'ब्रेड और बिस्कुट में इमल्सीफ़ायर।' },
  E1422: { en: 'Modified starch (acetylated)', hi: 'मोडिफ़ाइड स्टार्च', group: 'Thickener', risk: 'ok', why_en: 'Thickener/texture agent; common and mild.', why_hi: 'गाढ़ा करने वाला; आम और हल्का।' },

  // Flavour enhancers
  E621: { en: 'Monosodium glutamate (MSG)', hi: 'मोनोसोडियम ग्लूटामेट (MSG)', group: 'Flavour enhancer', risk: 'caution', why_en: 'Umami boost; some people get headaches.', why_hi: 'स्वाद बढ़ाने वाला; कुछ लोगों में सिरदर्द की शिकायत।' },
  E627: { en: 'Disodium guanylate', hi: 'डाइसोडियम गुआनिलेट', group: 'Flavour enhancer', risk: 'caution', why_en: 'Nucleotide enhancer, often with MSG.', why_hi: 'स्वाद बढ़ाने वाला, अक्सर MSG के साथ।' },
  E631: { en: 'Disodium inosinate', hi: 'डाइसोडियम इनोसिनेट', group: 'Flavour enhancer', risk: 'caution', why_en: 'Nucleotide enhancer in chips & noodles.', why_hi: 'चिप्स और नूडल्स में स्वाद बढ़ाने वाला।' },
  E635: { en: 'Disodium ribonucleotides', hi: 'डाइसोडियम राइबोन्यूक्लिओटाइड्स', group: 'Flavour enhancer', risk: 'caution', why_en: 'Combined flavour enhancer.', why_hi: 'मिला-जुला स्वाद बढ़ाने वाला।' },

  // Sweeteners
  E951: { en: 'Aspartame', hi: 'एस्पार्टेम', group: 'Sweetener', risk: 'caution', why_en: 'Low-calorie sweetener; avoid with PKU.', why_hi: 'कम-कैलोरी मिठास; PKU में न लें।' },
  E952: { en: 'Cyclamate', hi: 'साइक्लामेट', group: 'Sweetener', risk: 'caution', why_en: 'Sweetener banned in some countries.', why_hi: 'कुछ देशों में प्रतिबंधित मिठास।' },
  E954: { en: 'Saccharin', hi: 'सैकेरिन', group: 'Sweetener', risk: 'caution', why_en: 'Old artificial sweetener; bitter aftertaste.', why_hi: 'पुराना कृत्रिम मिठास; कड़वा स्वाद।' },
  E965: { en: 'Maltitol', hi: 'मॉल्टिटोल', group: 'Sweetener', risk: 'caution', why_en: 'Sugar alcohol — can cause bloating in excess.', why_hi: 'शर्करा अल्कोहल; ज़्यादा होने पर पेट फूल सकता है।' },

  // —— Extended coverage ——
  E104: { en: 'Quinoline Yellow', hi: 'क्विनोलीन येलो', group: 'Colour', risk: 'caution', why_en: 'Synthetic yellow dye; restricted in some countries.', why_hi: 'सिंथेटिक पीला रंग; कुछ देशों में सीमित।' },
  E1101: { en: 'Alpha-amylase', hi: 'अल्फा-अमाइलेज़', group: 'Enzyme', risk: 'ok', why_en: 'Natural baking enzyme — makes biscuits rise and stay soft.', why_hi: 'प्राकृतिक बेकिंग एंज़ाइम — बिस्कुट फुलाता व मुलायम रखता है।' },
  E120: { en: 'Cochineal (carminic acid)', hi: 'कोचीनियल (कार्मिनिक एसिड)', group: 'Colour', risk: 'caution', why_en: 'Red colour from insects — not vegetarian.', why_hi: 'कीड़ों से बना लाल रंग — शाकाहारी नहीं।' },
  E133: { en: 'Brilliant Blue', hi: 'ब्रिलिएंट ब्लू', group: 'Colour', risk: 'caution', why_en: 'Synthetic blue dye used in candies & drinks.', why_hi: 'कैंडी व पेय में इस्तेमाल होने वाला सिंथेटिक नीला रंग।' },
  E141: { en: 'Chlorophylls', hi: 'क्लोरोफिल', group: 'Colour', risk: 'ok', why_en: 'Natural green colour from plants.', why_hi: 'पौधों से प्राकृतिक हरा रंग।' },
  E150a: { en: 'Plain caramel colour', hi: 'सादा कैरामल रंग', group: 'Colour', risk: 'ok', why_en: 'Caramel colouring — the sulphite-free kind.', why_hi: 'कैरामल रंग — बिना सल्फ़ाइट वाला।' },
  E160a: { en: 'Carotene', hi: 'कैरोटीन', group: 'Colour', risk: 'ok', why_en: 'Vitamin A precursor; natural orange colour.', why_hi: 'विटामिन A का स्रोत; प्राकृतिक नारंगी रंग।' },
  E160c: { en: 'Paprika extract', hi: 'पेपरिका एक्सट्रैक्ट', group: 'Colour', risk: 'ok', why_en: 'Natural colour from chillies.', why_hi: 'मिर्च से प्राकृतिक रंग।' },
  E163: { en: 'Anthocyanins', hi: 'एंथोसायनिन', group: 'Colour', risk: 'ok', why_en: 'Natural red-purple colours from fruits.', why_hi: 'फलों से प्राकृतिक लाल-बैंगनी रंग।' },
  E170: { en: 'Calcium carbonate', hi: 'कैल्शियम कार्बोनेट', group: 'Colour', risk: 'ok', why_en: 'Chalky mineral; also adds calcium.', why_hi: 'खनिज पदार्थ; कैल्शियम भी देता है।' },
  E210: { en: 'Benzoic acid', hi: 'बेंज़ोइक एसिड', group: 'Preservative', risk: 'caution', why_en: 'Preservative in soft drinks & pickles.', why_hi: 'सॉफ्ट ड्रिंक व अचार में संरक्षक।' },
  E212: { en: 'Potassium benzoate', hi: 'पोटैशियम बेंज़ोएट', group: 'Preservative', risk: 'caution', why_en: 'Preservative; can form benzene with vitamin C.', why_hi: 'संरक्षक; विटामिन C के साथ बेंज़ीन बन सकता है।' },
  E224: { en: 'Potassium metabisulphite', hi: 'पोटैशियम मेटाबिसल्फ़ाइट', group: 'Preservative', risk: 'caution', why_en: 'Sulphite preservative; careful if asthmatic.', why_hi: 'सल्फ़ाइट संरक्षक; दमा होने पर सावधान।' },
  E226: { en: 'Calcium sulphite', hi: 'कैल्शियम सल्फ़ाइट', group: 'Preservative', risk: 'caution', why_en: 'Sulphite in dried fruit & juices.', why_hi: 'सूखे फल व जूस में सल्फ़ाइट।' },
  E227: { en: 'Calcium bisulphite', hi: 'कैल्शियम बाइसल्फ़ाइट', group: 'Preservative', risk: 'caution', why_en: 'Sulphite preservative in wines & syrups.', why_hi: 'वाइन व शरबत में सल्फ़ाइट संरक्षक।' },
  E260: { en: 'Acetic acid', hi: 'एसिटिक एसिड', group: 'Preservative', risk: 'ok', why_en: 'Vinegar — everyday and safe.', why_hi: 'सिरका — रोज़ का इस्तेमाल, सुरक्षित।' },
  E262: { en: 'Sodium acetates', hi: 'सोडियम एसीटेट', group: 'Preservative', risk: 'ok', why_en: 'Vinegar-derived preservative and buffer.', why_hi: 'सिरके से बना संरक्षक।' },
  E280: { en: 'Propionic acid', hi: 'प्रोपियोनिक एसिड', group: 'Preservative', risk: 'ok', why_en: 'Mould inhibitor in bread & biscuits.', why_hi: 'ब्रेड व बिस्कुट में फफूँद रोधी।' },
  E297: { en: 'Fumaric acid', hi: 'फ्यूमारिक एसिड', group: 'Acidity regulator', risk: 'ok', why_en: 'Tart acidulant in drinks & noodles.', why_hi: 'पेय व नूडल्स में खट्टा एसिड।' },
  E301: { en: 'Sodium ascorbate', hi: 'सोडियम एस्कॉर्बेट', group: 'Antioxidant', risk: 'ok', why_en: 'Vitamin C salt; keeps food fresh.', why_hi: 'विटामिन C का नमक; खाना ताज़ा रखता है।' },
  E306: { en: 'Tocopherol (vitamin E)', hi: 'टोकोफेरोल (विटामिन E)', group: 'Antioxidant', risk: 'ok', why_en: 'Vitamin E; stops fats going rancid.', why_hi: 'विटामिन E; वसा खराब नहीं होने देता।' },
  E310: { en: 'Propyl gallate', hi: 'प्रोपिल गैलेट', group: 'Antioxidant', risk: 'caution', why_en: 'Fat antioxidant; sensitivity reported in some.', why_hi: 'वसा एंटीऑक्सीडेंट; कुछ लोगों में संवेदनशीलता।' },
  E316: { en: 'Sodium erythorbate', hi: 'सोडियम एरिथॉर्बेट', group: 'Antioxidant', risk: 'ok', why_en: 'Cure accelerator in processed meats.', why_hi: 'प्रोसेस्ड मांस में क्योरिंग सहायक।' },
  E322: { en: 'Lecithin', hi: 'लेसिथिन', group: 'Emulsifier', risk: 'ok', why_en: 'Soy or egg emulsifier — very common and safe.', why_hi: 'सोया या अंडे का इमल्सीफ़ायर — आम और सुरक्षित।' },
  E331: { en: 'Sodium citrate', hi: 'सोडियम सिट्रेट', group: 'Acidity regulator', risk: 'ok', why_en: 'Citrate salt; balances tartness.', why_hi: 'सिट्रेट नमक; खट्टापन संतुलित करता है।' },
  E333: { en: 'Calcium citrate', hi: 'कैल्शियम सिट्रेट', group: 'Acidity regulator', risk: 'ok', why_en: 'Calcium salt of citric acid.', why_hi: 'सिट्रिक एसिड का कैल्शियम नमक।' },
  E334: { en: 'Tartaric acid', hi: 'टार्टरिक एसिड', group: 'Acidity regulator', risk: 'ok', why_en: 'Sharp acid from grapes; common in candies.', why_hi: 'अंगूर का खट्टा एसिड; कैंडी में आम।' },
  E338: { en: 'Phosphoric acid', hi: 'फॉस्फोरिक एसिड', group: 'Acidity regulator', risk: 'caution', why_en: 'Gives colas their tang; high intake is best avoided.', why_hi: 'कोला को खट्टापन; ज़्यादा मात्रा न लें।' },
  E350: { en: 'Sodium lactate', hi: 'सोडियम लैक्टेट', group: 'Acidity regulator', risk: 'ok', why_en: 'Keeps moisture in processed foods.', why_hi: 'प्रोसेस्ड खाने में नमी बनाए रखता है।' },
  E407: { en: 'Carrageenan', hi: 'कैरेजेनन', group: 'Thickener', risk: 'caution', why_en: 'Seaweed gum in milk drinks; gut debate ongoing.', why_hi: 'दूध के पेय में शैवाल गम; आँत पर बहस जारी।' },
  E410: { en: 'Locust bean gum', hi: 'लोकस्ट बीन गम', group: 'Thickener', risk: 'ok', why_en: 'Natural fibre gum; well tolerated.', why_hi: 'प्राकृतिक फाइबर गम; आमतौर पर ठीक।' },
  E414: { en: 'Acacia gum (gum arabic)', hi: 'एकेशिया गम', group: 'Thickener', risk: 'ok', why_en: 'Natural tree gum; common in soft drinks.', why_hi: 'पेड़ का प्राकृतिक गम; सॉफ्ट ड्रिंक में आम।' },
  E420: { en: 'Sorbitol', hi: 'सॉर्बिटोल', group: 'Sweetener', risk: 'caution', why_en: 'Sugar alcohol — sugar-free gum staple; excess loosens stools.', why_hi: 'शर्करा अल्कोहल; ज़्यादा होने पर पतला पेट।' },
  E440: { en: 'Pectin', hi: 'पेक्टिन', group: 'Gelling agent', risk: 'ok', why_en: 'Fruit fibre that sets jams — completely natural.', why_hi: 'जाम जमाने वाला फल फाइबर — प्राकृतिक।' },
  E450: { en: 'Diphosphates', hi: 'डाइफॉस्फेट', group: 'Raising agent', risk: 'caution', why_en: 'Phosphate in noodles tastemaker & cheese; best limited.', why_hi: 'नूडल्स मसाला व चीज़ में फॉस्फेट; सीमित रखें।' },
  E476: { en: 'PGPR (polyglycerol polyricinoleate)', hi: 'PGPR', group: 'Emulsifier', risk: 'ok', why_en: 'Makes chocolate flow smoothly; tiny amounts used.', why_hi: 'चॉकलेट को आसानी से गलाता है; बहुत कम मात्रा में।' },
  E501: { en: 'Potassium carbonate', hi: 'पोटैशियम कार्बोनेट', group: 'Raising agent', risk: 'ok', why_en: 'Raising agent in breads & noodles.', why_hi: 'ब्रेड व नूडल्स में फुलाने का काम।' },
  E508: { en: 'Potassium chloride', hi: 'पोटैशियम क्लोराइड', group: 'Salt substitute', risk: 'ok', why_en: 'Salt-like mineral; the low-sodium-salt ingredient.', why_hi: 'नमक जैसा खनिज; कम-सोडियम नमक की सामग्री।' },
  E509: { en: 'Calcium chloride', hi: 'कैल्शियम क्लोराइड', group: 'Firming agent', risk: 'ok', why_en: 'Firms pickles and tofu.', why_hi: 'अचार व टोफू को सख्त बनाता है।' },
  E516: { en: 'Calcium sulphate', hi: 'कैल्शियम सल्फेट', group: 'Firming agent', risk: 'ok', why_en: 'Gypsum — sets tofu and bread dough.', why_hi: 'जिप्सम — टोफू व आटा जमाता है।' },
  E535: { en: 'Sodium ferrocyanide', hi: 'सोडियम फेरोसायनाइड', group: 'Anti-caking', risk: 'ok', why_en: 'Anti-caking in iodised salt; passes through unabsorbed.', why_hi: 'आयोडीन नमक में चिपकाव रोधी; शरीर सोखता नहीं।' },
  E551: { en: 'Silicon dioxide', hi: 'सिलिकॉन डाइऑक्साइड', group: 'Anti-caking', risk: 'ok', why_en: 'Keeps spice powders free-flowing.', why_hi: 'मसालों को चिपकने से बचाता है।' },
  E552: { en: 'Calcium silicate', hi: 'कैल्शियम सिलिकेट', group: 'Anti-caking', risk: 'ok', why_en: 'Anti-caking agent in salt & spices.', why_hi: 'नमक व मसालों में चिपकाव रोधी।' },
  E570: { en: 'Magnesium stearate', hi: 'मैग्नीशियम स्टीयरेट', group: 'Flow agent', risk: 'ok', why_en: 'Keeps tablets and powders from sticking.', why_hi: 'गोलियाँ व पाउडर न चिपकें, यह काम करता है।' },
  E620: { en: 'Glutamic acid', hi: 'ग्लूटामिक एसिड', group: 'Flavour enhancer', risk: 'caution', why_en: 'Natural glutamate — the base of umami and MSG.', why_hi: 'प्राकृतिक ग्लूटामेट — उमामी व MSG का आधार।' },
  E950: { en: 'Acesulfame potassium', hi: 'एसेसल्फ़ेम पोटैशियम', group: 'Sweetener', risk: 'caution', why_en: 'Zero-calorie sweetener, often blended with others.', why_hi: 'शून्य-कैलोरी मिठास, अक्सर दूसरों के साथ मिलाई जाती है।' },
  E953: { en: 'Isomalt', hi: 'आइसोमॉल्ट', group: 'Sweetener', risk: 'caution', why_en: 'Sugar alcohol — overdoing it can upset the stomach.', why_hi: 'शर्करा अल्कोहल; ज़्यादा होने पर पेट खराब।' },
  E960: { en: 'Stevia (steviol glycosides)', hi: 'स्टीविया', group: 'Sweetener', risk: 'ok', why_en: 'Plant-based zero-calorie sweetener.', why_hi: 'पौधे से बनी शून्य-कैलोरी मिठास।' },
}

const FALLBACK = {
  en: 'Not in our guide yet',
  hi: 'हमारी सूची में नहीं',
  group: 'Additive',
  risk: 'unknown',
  why_en: 'This code isn’t in our knowledge base yet.',
  why_hi: 'यह कोड अभी हमारे डेटाबेस में नहीं है।',
}

/** 'en:e621' | 'e621' | 'E621' → 'E621' */
export function additiveCode(tag) {
  const m = String(tag || '').match(/e(\d+[a-z]*)\s*$/i)
  if (!m) return null
  return 'E' + m[1]
}

export function getAdditive(code) {
  if (!code) return { ...FALLBACK, known: false }
  // Exact match first, then base number (E472e → E472, E500ii → E500).
  const hit = DB[code] || DB[code.replace(/[a-z]+$/i, '')]
  if (!hit) return { ...FALLBACK, known: false }
  return { ...hit, known: true }
}

export function additiveRisk(tag) {
  return getAdditive(additiveCode(tag)).risk
}

export const RISK_ORDER = { high: 0, caution: 1, unknown: 2, ok: 3 }
