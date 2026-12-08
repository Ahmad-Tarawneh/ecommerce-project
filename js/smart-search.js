// Lab 9 — Smart product search (rule-based, fully client-side, no API key needed).
// Idea: score every product against the words in the query and return the best matches.

// Step 1 — keyword-matching scorer
function scoreProduct(product, queryWords) {
  const text = `${product.name} ${product.description || ""} ${product.category || ""}`.toLowerCase();
  let score = 0;
  queryWords.forEach(word => {
    if (text.includes(word)) score += 1;
  });
  return score;
}

// Step 2 — price-range understanding: "under 500" / "below 500"
function extractMaxPrice(query) {
  const match = query.match(/under\s+(\d+)|below\s+(\d+)/i);
  if (!match) return null;
  return Number(match[1] || match[2]);
}

function smartSearch(query, products) {
  const maxPrice = extractMaxPrice(query);
  let candidates = maxPrice ? products.filter(p => p.price <= maxPrice) : products;

  // Remove the price phrase itself, then drop short filler words ("a", "to", "is")
  // — a simplified version of "stopword removal".
  const queryWords = query
    .toLowerCase()
    .replace(/(under|below)\s+\d+/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2);

  const scored = candidates.map(p => ({ product: p, score: scoreProduct(p, queryWords) }));

  // If the query still has keywords, only keep products that matched at least one of them.
  // If it was ONLY a price ("under 200"), every product in the price range counts.
  const relevant = queryWords.length ? scored.filter(r => r.score > 0) : scored;

  return relevant
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, 5)
    .map(r => r.product);
}

// Step 3 — wire it to the smart-search box on products.html
const smartBox = document.getElementById("smart-search");
if (smartBox) {
  smartBox.addEventListener("input", async e => {
    const query = e.target.value;
    const resultsDiv = document.getElementById("smart-results");
    if (query.length < 3) { resultsDiv.innerHTML = ""; return; }

    // Reuse the catalogue already loaded by app.js instead of re-downloading it on every key press.
    const products = allProducts.length ? allProducts : await loadProducts();
    const matches = smartSearch(query, products);
    resultsDiv.innerHTML = matches.length
      ? matches.map(p => `
          <p>
            <a href="product-detail.html?id=${p.product_id}">${escapeHTML(p.name)}</a>
            — ${formatAED(p.price)} <small>(${escapeHTML(p.category)})</small>
          </p>`).join("")
      : "<p>No matches. Try different words.</p>";
  });
}
