"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { trackAction } from "../../lib/trackAction";

interface ProductResult {
  brand: string;
  productName: string;
  productUrl: string;
  imageUrl: string;
  verdictReason: string;
  requirementsEvidence: string[];
  keyIngredients?: string[];
  highlights?: string[];
}

interface SearchSource {
  title: string;
  url: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [categoryType, setCategoryType] = useState<"food" | "cosmetics">("food");
  const [userCountry, setUserCountry] = useState("India");
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [sources, setSources] = useState<SearchSource[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [hasSearched, setHasSearched] = useState(false);
  const searchInProgress = useRef(false);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
      if (tz.includes("Calcutta") || tz.includes("Kolkata") || tz.includes("Asia/Colombo")) {
        setUserCountry("India");
      } else if (tz.includes("Europe/London")) {
        setUserCountry("United Kingdom");
      } else if (tz.includes("America/") || tz.includes("US/")) {
        setUserCountry("United States");
      } else if (tz.includes("Europe/")) {
        setUserCountry("European Union");
      } else if (tz.includes("Australia/")) {
        setUserCountry("Australia");
      } else if (tz.includes("Asia/Dubai")) {
        setUserCountry("UAE");
      } else {
        setUserCountry("India");
      }
    } catch {
      setUserCountry("India");
    }
  }, []);

  const handleSearch = async (searchTerm?: string) => {
    const finalQuery = searchTerm || query;
    if (!finalQuery.trim() || searchInProgress.current) return;

    searchInProgress.current = true;
    setLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch("/api/search-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: finalQuery,
          categoryType,
          userCountry,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setProducts(data.products || []);
      setSources(data.sources || []);
      trackAction({
        type: "search",
        market: userCountry,
        status: "success",
        product: finalQuery,
        category: categoryType,
      });
    } catch (err: any) {
      const failureReason = err.message || "Failed to find products";
      setProducts([]);
      setSources([]);
      trackAction({
        type: "search",
        market: userCountry,
        status: "failure",
        product: finalQuery,
        category: categoryType,
        failureReason,
      });
      alert(failureReason);
    } finally {
      searchInProgress.current = false;
      setLoading(false);
    }
  };

  const handleQuickTag = (tag: string) => {
    setQuery(tag);
    handleSearch(tag);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center py-6 px-3 sm:px-4">
      <main className="w-full max-w-md flex flex-col gap-4">
        {/* Header */}
        <header className="flex items-center justify-between px-2 pb-2 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h1 className="text-xl font-extrabold tracking-tight text-white">PureBite AI</h1>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Google-grounded Product Finder</p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full">
            <span className="text-[10px] text-slate-400 font-medium">Region (inferred):</span>
            <span className="text-[10px] font-bold text-emerald-400">{userCountry}</span>
          </div>
        </header>

        {/* Tab Bar */}
        <nav className="flex rounded-2xl bg-slate-900/90 p-1 border border-slate-800">
          <Link
            href="/"
            className="flex-1 py-2 text-center text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-all"
          >
            Package Scanner
          </Link>
          <div className="flex-1 py-2 text-center text-xs font-bold text-slate-950 bg-emerald-500 rounded-xl shadow-md">
            Product Search
          </div>
        </nav>

        {/* Search Input Box */}
        <section className="bg-slate-900/90 rounded-3xl p-5 border border-slate-800 shadow-2xl backdrop-blur-md">
          <h2 className="mb-3 text-sm font-bold text-white">
            Search healthy food and cosmetics
          </h2>
          {/* Category Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              disabled={loading}
              onClick={() => {
                setCategoryType("food");
                setProducts([]);
                setSources([]);
                setHasSearched(false);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                categoryType === "food"
                  ? "bg-slate-800 text-emerald-400 border border-emerald-500/30"
                  : "bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              🥗 Food
            </button>
            <button
              disabled={loading}
              onClick={() => {
                setCategoryType("cosmetics");
                setProducts([]);
                setSources([]);
                setHasSearched(false);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                categoryType === "cosmetics"
                  ? "bg-slate-800 text-pink-400 border border-pink-500/30"
                  : "bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              💄 Cosmetics
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="relative"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                categoryType === "food"
                  ? "Try namkeen, no palm oil, no preservatives..."
                  : "Try mineral sunscreen, fragrance-free face wash..."
              }
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-xs text-white rounded-2xl py-3.5 pl-4 pr-24 outline-none transition-all placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl transition-all"
            >
              {loading ? "..." : "Search"}
            </button>
          </form>

          {/* Quick Suggestions */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-[10px] text-slate-500 self-center mr-1">Try:</span>
            {(categoryType === "food"
              ? ["Tomato Ketchup", "Peanut Butter", "Protein Bar", "Cold Pressed Oil"]
              : ["Mineral Sunscreen", "Niacinamide", "Hair Oil", "Lip Balm"]
            ).map((item, i) => (
              <button
                key={i}
                type="button"
                disabled={loading}
                onClick={() => handleQuickTag(item)}
                className="text-[10px] bg-slate-950/80 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 border border-slate-800 px-2.5 py-1 rounded-lg transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Loading Skeleton */}
        {loading && (
          <div className="bg-slate-900/80 rounded-3xl p-5 border border-slate-800 animate-pulse flex flex-col gap-3">
            <div className="h-24 bg-slate-800 rounded-2xl"></div>
            <div className="h-24 bg-slate-800/70 rounded-2xl"></div>
            <div className="h-24 bg-slate-800/40 rounded-2xl"></div>
          </div>
        )}

        {/* Results Section */}
        {!loading && hasSearched && (
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Suggested matches</h2>
                <p className="text-[10px] text-slate-400">
                  Search-informed suggestions for {userCountry}; details are not label-verified.
                </p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-full">
                {products.length} Matches
              </span>
            </div>

            {products.length > 0 ? (
              products.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl space-y-3"
                >
                  {item.imageUrl && !failedImages[item.productUrl] && (
                    <img
                      src={item.imageUrl}
                      alt={`${item.brand} ${item.productName}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        setFailedImages((previous) => ({
                          ...previous,
                          [item.productUrl]: true,
                        }));
                      }}
                      className="w-full h-40 object-contain rounded-2xl bg-slate-950/60"
                    />
                  )}
                  {(!item.imageUrl || failedImages[item.productUrl]) && (
                    <div className="h-28 flex items-center justify-center rounded-2xl bg-slate-950/60 border border-slate-800">
                      <span className="text-[11px] text-slate-500">No product photo available from search</span>
                    </div>
                  )}

                  {/* Brand & Score Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                        {item.brand}
                      </span>
                      <h3 className="text-sm font-bold text-white leading-tight">
                        {item.productName}
                      </h3>
                    </div>
                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold mt-0.5">
                        Search match
                      </span>
                    </div>
                  </div>

                  {/* Search-derived product details are not a label verification. */}
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] text-slate-400 font-medium block mb-1">
                      Why this may match
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.verdictReason}</p>
                  </div>

                  {item.requirementsEvidence.length > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block mb-1.5">
                        Details reported by the linked product page
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.requirementsEvidence.map((evidence, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-emerald-950/50 text-emerald-200 px-2 py-0.5 rounded-md border border-emerald-800/60"
                          >
                            {evidence}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.keyIngredients && item.keyIngredients.length > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block mb-1.5">
                        Ingredients listed on the linked page
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.keyIngredients.map((ingredient, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700"
                          >
                            {ingredient}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Key Highlights / Ingredients */}
                  {item.highlights && item.highlights.length > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block mb-1.5">
                        Search-reported highlights
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.highlights.map((h, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Direct product page */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <a
                      href={item.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full text-xs font-bold px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
                    >
                      Open product/source page
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14v-7h-2v7h-2zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
                      </svg>
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 bg-slate-900/60 rounded-3xl border border-slate-800">
                <p className="text-xs text-slate-400">
                  No product pages with enough supporting details were found for this query. Try a more specific product or remove a requirement.
                </p>
              </div>
            )}
            {sources.length > 0 && (
              <div className="px-1 pt-1">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Google Search sources
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sources.slice(0, 6).map((source, i) => (
                    <a
                      key={`${source.url}-${i}`}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-sky-300 underline underline-offset-2"
                    >
                      {source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Initial Prompt State */}
        {!hasSearched && (
          <div className="text-center py-10 px-4 bg-slate-900/40 rounded-3xl border border-slate-800/80">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">✨</span>
            </div>
            <h3 className="text-sm font-bold text-white">Find Better-Fit Products</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-[280px] mx-auto leading-relaxed">
              Search Google for product photos, details, and direct buy links. Add requirements like &quot;no palm oil&quot; or &quot;fragrance-free&quot; to filter results.
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <footer className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center">
          <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
            <span className="font-semibold text-slate-300">Disclaimer:</span>{" "}
            AI-generated product details may be incomplete and are not label verification or medical advice. Check the linked product page and current packaging before buying.
          </p>
        </footer>
      </main>
    </div>
  );
}
