Per-shop, per-language autofill product lists
============================================

Folder structure:
  list/<language>/<shopname>.json   (or .txt / extensionless file)

Supported language folders:
  en, nl, es, fr

Filename matching:
  Matches the shop slug (for example: "Albert Heijn" -> albert-heijn.json,
  "Lidl" -> lidl.json, "My Local Bakery" -> my-local-bakery.json).

Supported formats:
  1. JSON array of objects or strings:
     [
       { "name": "Halfvolle melk", "category": "Dairy", "unit": "L" },
       { "name": "Bananen", "category": "Fruit", "unit": "pcs" }
     ]
  2. Plain text (.txt or no extension), one product per line:
     Halfvolle melk | Dairy | L
     Bananen
