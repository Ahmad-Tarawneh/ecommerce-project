#!/usr/bin/env bash
# Lab 7 — REST APIs in practice: call Supabase's auto-generated REST API (PostgREST) directly.
# Run in a Codespace / Linux / macOS terminal:  bash docs/lab7-api-tests.sh
# (On Windows PowerShell use curl.exe instead of curl.)
URL="https://cbvrnabpninsidmeuodx.supabase.co/rest/v1"
KEY="sb_publishable_InuwKZNkuzn2FoS-Mg05pg_27Y4eE81"   # public anon/publishable key (safe to publish)
W='\n--> HTTP %{http_code}\n\n'

echo "== Step 1: GET all products"
curl -s -w "$W" "$URL/product?select=*" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"

echo "== Step 2a: filter price < 1000"
curl -s -w "$W" "$URL/product?select=name,price&price=lt.1000" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"

echo "== Step 2b: price >= 4000, ordered by name"
curl -s -w "$W" "$URL/product?select=name,price&price=gte.4000&order=name.asc" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"

echo "== Step 2c: category_id = 2 (Accessories)"
curl -s -w "$W" "$URL/product?select=name,price&category_id=eq.2" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"

echo "== Step 3: POST a new product (expected to be blocked by RLS)"
curl -s -w "$W" -X POST "$URL/product" -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" \
  -d '{"name": "USB-C Hub", "price": 149, "stock": 20, "category_id": 2}'

echo "== Step 4a: PATCH product 1 stock (no UPDATE policy)"
curl -s -w "$W" -X PATCH "$URL/product?product_id=eq.1" -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" -d '{"stock": 5}'

echo "== Step 4b: DELETE product 21 (no DELETE policy)"
curl -s -w "$W" -X DELETE "$URL/product?product_id=eq.21" -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Prefer: return=representation"

echo "== Extra: a table that does not exist (404)"
curl -s -w "$W" "$URL/products" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"

echo "== Extra: no API key (401)"
curl -s -w "$W" "$URL/product?select=*"
