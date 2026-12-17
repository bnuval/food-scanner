import { describe, expect, it } from '@jest/globals';

import {
  AnalysisResultSchema,
  AnalyzeRequestSchema,
  BUY_THRESHOLD,
  healthVerdictForScore,
  scoreBand,
  SearchRequestSchema,
  SearchResponseSchema,
} from '../api-schema';

const goodResult = {
  isReadable: true,
  productName: 'Tomato Ketchup',
  brandName: 'TastyCo',
  category: 'Condiments',
  healthScore: 38,
  scoreBreakdown: { nutrition: 28, additives: 5, organic: 5 },
  verdict: 'AVOID',
  primaryReason: 'High added sugar.',
  primaryReasonHindi: 'अतिरिक्त चीनी अधिक है।',
  complianceNotes: 'FSSAI ok.',
  complianceNotesHindi: '',
  flaggedIngredients: [{ name: 'Sugar', concern: 'High', concernHindi: 'अधिक' }],
  positiveHighlights: ['Real tomatoes'],
  alternatives: [
    {
      brand: 'Organic Tattva',
      productName: 'Organic Ketchup',
      estimatedScore: 72,
      whyBetter: 'Less sugar',
      purchaseUrl: 'https://www.amazon.in/s?k=Organic%20Tattva',
    },
  ],
};

describe('AnalysisResultSchema', () => {
  it('parses a well-formed backend response', () => {
    const r = AnalysisResultSchema.parse(goodResult);
    expect(r.healthScore).toBe(38);
    expect(r.verdict).toBe('AVOID');
    expect(r.isReadable).toBe(true);
    expect(r.scoreBreakdown).toEqual({ nutrition: 28, additives: 5, organic: 5 });
    expect(r.alternatives[0].purchaseUrl).toBe('https://www.amazon.in/s?k=Organic%20Tattva');
  });

  it('adapts the strict four-tier API response for mobile screens', () => {
    const response = {
      productName: 'Oat Cereal',
      category: 'Food',
      score: 74,
      verdict: 'Recommended Buy',
      harmfulIngredients: [{ name: 'Added sugar', risk: 'Frequent intake can add excess sugar.' }],
      positives: ['Whole oats'],
      summary: 'Okay occasionally; check the added sugar per serving.',
    };
    const r = AnalysisResultSchema.parse(response);

    expect(r.healthScore).toBe(74);
    expect(r.tierVerdict).toBe('Okay to Buy');
    expect(r.verdict).toBe('BUY');
    expect(r.primaryReason).toContain('Okay occasionally');
    expect(r.flaggedIngredients[0]).toMatchObject({ name: 'Added sugar', concern: 'Frequent intake can add excess sugar.' });
    expect(r.positiveHighlights).toEqual(['Whole oats']);
    expect(AnalysisResultSchema.safeParse({ ...response, unexpected: true }).success).toBe(false);
  });

  it('derives the verdict from the score when the model contradicts itself', () => {
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: 90, verdict: 'AVOID' }).verdict).toBe('BUY');
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: 10, verdict: 'BUY' }).verdict).toBe('AVOID');
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: BUY_THRESHOLD }).verdict).toBe('BUY');
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: BUY_THRESHOLD - 1 }).verdict).toBe('AVOID');
  });

  it('clamps and rounds scores, accepting numeric strings', () => {
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: 140 }).healthScore).toBe(100);
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: -5 }).healthScore).toBe(0);
    expect(AnalysisResultSchema.parse({ ...goodResult, healthScore: '71.6' }).healthScore).toBe(72);
  });

  it('treats a missing score as unreadable rather than inventing one', () => {
    const r = AnalysisResultSchema.parse({ ...goodResult, healthScore: undefined });
    expect(r.isReadable).toBe(false);
  });

  it('drops unsafe purchase URLs but keeps the alternative', () => {
    const r = AnalysisResultSchema.parse({
      ...goodResult,
      alternatives: [{ ...goodResult.alternatives[0], purchaseUrl: 'javascript:alert(1)' }],
    });
    expect(r.alternatives).toHaveLength(1);
    expect(r.alternatives[0].purchaseUrl).toBeNull();
  });

  it('caps string lengths and list sizes from untrusted AI output', () => {
    const r = AnalysisResultSchema.parse({
      ...goodResult,
      primaryReason: 'x'.repeat(10_000),
      positiveHighlights: Array.from({ length: 50 }, (_, i) => `h${i}`),
      flaggedIngredients: Array.from({ length: 50 }, (_, i) => ({ name: `i${i}`, concern: 'c' })),
    });
    expect(r.primaryReason.length).toBe(600);
    expect(r.positiveHighlights).toHaveLength(10);
    expect(r.flaggedIngredients).toHaveLength(15);
  });

  it('skips malformed list entries instead of failing the whole result', () => {
    const r = AnalysisResultSchema.parse({
      ...goodResult,
      flaggedIngredients: [null, 'Sugar', { concern: 'no name' }, { name: 'Salt', concern: 'High' }],
      positiveHighlights: ['', 42, 'Fibre'],
    });
    expect(r.flaggedIngredients.map((f) => f.name)).toEqual(['Salt']);
    expect(r.positiveHighlights).toEqual(['Fibre']);
  });

  it('defaults missing optional text to empty strings', () => {
    const r = AnalysisResultSchema.parse({ isReadable: true, healthScore: 70, verdict: 'BUY' });
    expect(r.primaryReasonHindi).toBe('');
    expect(r.complianceNotes).toBe('');
    expect(r.alternatives).toEqual([]);
    expect(r.scoreBreakdown).toBeNull();
  });

  it('clamps score breakdown components to their pillar maximums', () => {
    const r = AnalysisResultSchema.parse({
      ...goodResult,
      scoreBreakdown: { nutrition: 80, additives: -1, organic: 12 },
    });
    expect(r.scoreBreakdown).toEqual({ nutrition: 60, additives: 0, organic: 10 });
  });

  it('honours an explicit unreadable flag', () => {
    expect(AnalysisResultSchema.parse({ ...goodResult, isReadable: false }).isReadable).toBe(false);
  });

  it('rejects non-object payloads', () => {
    expect(AnalysisResultSchema.safeParse('oops').success).toBe(false);
    expect(AnalysisResultSchema.safeParse(null).success).toBe(false);
  });
});

describe('SearchResponseSchema', () => {
  it('keeps a safe source URL and supporting search details', () => {
    const r = SearchResponseSchema.parse({
      products: [
        {
          brand: 'Pintola',
          productName: '  Peanut Butter  ',
          productUrl: 'https://www.pintola.in/products/peanut-butter',
          healthScore: 91,
          verdictReason: 'Made with peanuts.',
          requirementsEvidence: ['  Peanuts listed as the main ingredient.  '],
          keyIngredients: ['Peanuts'],
        },
      ],
    });
    expect(r.products[0]).toMatchObject({
      productName: 'Peanut Butter',
      productUrl: 'https://www.pintola.in/products/peanut-butter',
      requirementsEvidence: ['Peanuts listed as the main ingredient.'],
      keyIngredients: ['Peanuts'],
    });
    expect(r.products[0]).not.toHaveProperty('healthScore');
  });

  it('drops products without a name, safe source URL, or supporting details', () => {
    expect(SearchResponseSchema.parse({
      products: [
        { productName: 'Missing source', requirementsEvidence: ['Details'] },
        { productName: 'Unsafe source', productUrl: 'http://example.com/item', requirementsEvidence: ['Details'] },
        { productName: 'Unsubstantiated', productUrl: 'https://example.com/item' },
        { productName: '', productUrl: 'https://example.com/item', requirementsEvidence: ['Details'] },
      ],
    }).products).toEqual([]);
    expect(SearchResponseSchema.parse({}).products).toEqual([]);
  });

  it('rejects local hosts, IP addresses, and custom ports for product pages', () => {
    const products = [
      'https://localhost/item',
      'https://127.0.0.1/item',
      'https://example.com:8443/item',
      'https://example.com.local/item',
    ].map((productUrl) => ({
      productName: 'Product',
      productUrl,
      requirementsEvidence: ['Details'],
    }));
    expect(SearchResponseSchema.parse({ products }).products).toEqual([]);
  });

  it('caps the product list and per-product detail lists', () => {
    const r = SearchResponseSchema.parse({
      products: Array.from({ length: 20 }, (_, i) => ({
        productName: `P${i}`,
        productUrl: `https://example.com/product/${i}`,
        requirementsEvidence: Array.from({ length: 20 }, (_, j) => `d${j}`),
        highlights: Array.from({ length: 20 }, (_, j) => `h${j}`),
      })),
    });
    expect(r.products).toHaveLength(8);
    expect(r.products[0].requirementsEvidence).toHaveLength(6);
    expect(r.products[0].highlights).toHaveLength(8);
  });
});

describe('request schemas', () => {
  it('validates analyze requests', () => {
    const ok = {
      imagesBase64: ['data:image/jpeg;base64,AAAA'],
      userCountry: 'India',
      userTimezone: 'Asia/Kolkata',
    };
    expect(AnalyzeRequestSchema.safeParse(ok).success).toBe(true);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, imagesBase64: [] }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, imagesBase64: Array(4).fill(ok.imagesBase64[0]) }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, imagesBase64: ['data:image/png;base64,AAAA'] }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, userCountry: 'Mars' }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, barcode: '8901234567890' }).success).toBe(true);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, barcode: '12ab' }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, imagesBase64: [], ingredients: 'Sugar, salt, and oil' }).success).toBe(true);
    expect(AnalyzeRequestSchema.safeParse({ ...ok, imagesBase64: [], query: '   ' }).success).toBe(false);
    expect(
      AnalyzeRequestSchema.safeParse({
        ...ok,
        imagesBase64: [],
        query: 'x'.repeat(3000),
        ingredients: 'y'.repeat(2001),
      }).success,
    ).toBe(false);
  });

  it('validates search requests', () => {
    expect(SearchRequestSchema.safeParse({ query: ' oats ', categoryType: 'food', userCountry: 'India' }).success).toBe(true);
    expect(SearchRequestSchema.safeParse({ query: '   ', categoryType: 'food', userCountry: 'India' }).success).toBe(false);
    expect(SearchRequestSchema.safeParse({ query: 'x'.repeat(101), categoryType: 'food', userCountry: 'India' }).success).toBe(false);
    expect(SearchRequestSchema.safeParse({ query: 'oats', categoryType: 'drugs', userCountry: 'India' }).success).toBe(false);
  });
});

describe('scoreBand', () => {
  it('maps scores to the health-calibrated verdict bands', () => {
    expect(scoreBand(100)).toBe('excellent');
    expect(scoreBand(85)).toBe('excellent');
    expect(scoreBand(84)).toBe('good');
    expect(scoreBand(75)).toBe('good');
    expect(scoreBand(74)).toBe('okay');
    expect(scoreBand(BUY_THRESHOLD)).toBe('okay');
    expect(scoreBand(BUY_THRESHOLD - 1)).toBe('bad');
    expect(scoreBand(0)).toBe('bad');
  });

  it('assigns exact verdict labels at all threshold boundaries', () => {
    expect(healthVerdictForScore(85)).toBe('Must Buy');
    expect(healthVerdictForScore(84)).toBe('Recommended Buy');
    expect(healthVerdictForScore(75)).toBe('Recommended Buy');
    expect(healthVerdictForScore(74)).toBe('Okay to Buy');
    expect(healthVerdictForScore(60)).toBe('Okay to Buy');
    expect(healthVerdictForScore(59)).toBe('Avoid Frequent Use');
  });
});
