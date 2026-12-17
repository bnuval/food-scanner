import { defineStrings } from '@/i18n';
import type { SearchCategory } from '@/shared/api-schema';

/** Search tab strings. Suggested search terms stay English (sent to the backend). */
export const searchStrings = defineStrings({
  en: {
    title: 'Product search',
    subtitle: 'Search-informed suggestions in {market}',

    categoryLabel: 'Product category',
    categoryFood: 'Food',
    categoryCosmetics: 'Cosmetics',

    placeholderFood: 'Peanut butter, no palm oil, low-sugar ketchup…',
    placeholderCosmetics: 'Mineral sunscreen, fragrance-free face wash…',
    fieldA11yFood: 'Search food products',
    fieldA11yCosmetics: 'Search cosmetics and personal-care products',
    fieldHint: 'Type a product, then press search',
    clearText: 'Clear search text',
    submit: 'Search',

    trending: 'Try',
    trendingA11y: 'Search for {term}',

    recent: 'Recent searches',
    clearRecent: 'Clear',
    clearRecentA11y: 'Clear recent searches',
    recentA11y: 'Search again for {term}',

    introTitle: 'Find better-fit products',
    introBody: 'Search for food or personal-care products to see AI-generated suggestions with links to product pages.',

    loading: 'Searching for relevant products…',
    waiting: 'Waiting for an internet connection…',

    resultsTitle: 'Suggested picks',
    resultsSubtitle: 'Search region: {market} · AI-generated details; verify the current label',
    suggestionCountOne: '1 suggestion',
    suggestionCount: '{n} suggestions',
    resultsA11yOne: '1 product suggestion found',
    resultsA11y: '{n} product suggestions found',

    emptyTitle: 'No supported matches found',
    emptyBody: 'No relevant products with supporting product-page details were found. Try a different query or remove a requirement.',

    updateA11y: 'Update PureBite in the Play Store. Opens outside the app.',

    errorTitle: 'Search didn’t work',

    searchDetails: 'Search-reported details: {list}',
    whyItMayMatch: 'Why this may match',
    verifyDetails: 'Before buying',
    notLabelVerified: 'AI-generated details may be incomplete. Check the current package; this is not label verification or medical advice.',
    openProductPage: 'Open product/source page',
    productPageA11y: 'Open the product/source page for {product}. Opens outside the app.',
    keyIngredients: 'Ingredients stated on source page: {list}',
    reportedHighlights: 'Search-reported highlights',
    highlightsA11y: 'Search-reported highlights: {list}',

  },
  hi: {
    title: 'उत्पाद खोजें',
    subtitle: '{market} के लिए खोज-आधारित सुझाव',

    categoryLabel: 'उत्पाद की श्रेणी',
    categoryFood: 'खाद्य',
    categoryCosmetics: 'कॉस्मेटिक्स',

    placeholderFood: 'पीनट बटर, पाम ऑयल रहित, कम चीनी वाला केचप…',
    placeholderCosmetics: 'मिनरल सनस्क्रीन, बिना खुशबू वाला फ़ेस वॉश…',
    fieldA11yFood: 'खाद्य उत्पाद खोजें',
    fieldA11yCosmetics: 'कॉस्मेटिक्स और पर्सनल-केयर उत्पाद खोजें',
    fieldHint: 'उत्पाद का नाम लिखें, फिर खोजें दबाएँ',
    clearText: 'खोज का टेक्स्ट मिटाएँ',
    submit: 'खोजें',

    trending: 'आज़माएँ',
    trendingA11y: '{term} खोजें',

    recent: 'हाल की खोजें',
    clearRecent: 'मिटाएँ',
    clearRecentA11y: 'हाल की खोजें मिटाएँ',
    recentA11y: '{term} फिर से खोजें',

    introTitle: 'आपके लिए उपयुक्त उत्पाद खोजें',
    introBody: 'खाद्य या पर्सनल-केयर उत्पाद खोजें और उत्पाद पेज के लिंक के साथ AI-जनित सुझाव देखें।',

    loading: 'मिलते-जुलते उत्पाद खोजे जा रहे हैं…',
    waiting: 'इंटरनेट कनेक्शन का इंतज़ार है…',

    resultsTitle: 'सुझाए गए विकल्प',
    resultsSubtitle: 'खोज क्षेत्र: {market} · AI-जनित विवरण; मौजूदा लेबल जाँचें',
    suggestionCountOne: '1 सुझाव',
    suggestionCount: '{n} सुझाव',
    resultsA11yOne: '1 उत्पाद सुझाव मिला',
    resultsA11y: '{n} उत्पाद सुझाव मिले',

    emptyTitle: 'समर्थित मिलान नहीं मिले',
    emptyBody: 'उत्पाद पेज के विवरण से समर्थित कोई प्रासंगिक उत्पाद नहीं मिला। दूसरी खोज या कम शर्तें आज़माएँ।',

    updateA11y: 'Play Store में PureBite अपडेट करें। ऐप के बाहर खुलेगा।',

    errorTitle: 'खोज पूरी नहीं हो सकी',

    searchDetails: 'खोज में बताए गए विवरण: {list}',
    whyItMayMatch: 'यह क्यों मेल खा सकता है',
    verifyDetails: 'खरीदने से पहले',
    notLabelVerified: 'AI-जनित विवरण अधूरे हो सकते हैं। मौजूदा पैकेज जाँचें; यह लेबल सत्यापन या चिकित्सकीय सलाह नहीं है।',
    openProductPage: 'उत्पाद/स्रोत पेज खोलें',
    productPageA11y: '{product} का उत्पाद/स्रोत पेज खोलें। ऐप के बाहर खुलेगा।',
    keyIngredients: 'स्रोत पेज पर बताई सामग्री: {list}',
    reportedHighlights: 'खोज में बताई गई खूबियाँ',
    highlightsA11y: 'खोज में बताई गई खूबियाँ: {list}',

  },
});

export type SearchStrings = (typeof searchStrings)['en'];

/**
 * Suggestion terms per category. Kept in English in every UI language because they are
 * sent to the backend verbatim (mirrors the web app).
 */
export const TRENDING: Record<SearchCategory, readonly string[]> = {
  food: ['Tomato Ketchup', 'Peanut Butter', 'Protein Bar', 'Cold Pressed Oil'],
  cosmetics: ['Mineral Sunscreen', 'Niacinamide', 'Hair Oil', 'Lip Balm'],
};
