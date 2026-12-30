#!/usr/bin/env python3
"""Finds openly licensed real photos for catalog products.

Sources (both allow reuse with attribution):
  * Open Food Facts / Open Beauty Facts / Open Products Facts - photos of
    real packs, CC BY-SA.
  * Wikimedia Commons - fresh produce and unbranded staples; only files
    with a Creative Commons or public-domain licence are accepted.

Usage:
  fetch_photos.py <products.json> <out-dir>

<products.json> is a raw `aws dynamodb scan` of the products table. For
every product, up to three candidate photos are downloaded to
<out-dir>/cand/<slug>_<n>.jpg and described in <out-dir>/candidates.json
(with page URL, licence and author, for the credits file). Re-running skips
products already present in candidates.json.
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

UA = "grocery-catalog-image-tool/1.0"
FACTS_HOSTS = ["world.openfoodfacts.org", "world.openbeautyfacts.org", "world.openproductsfacts.org"]
FRESH = re.compile(r"fruit|vegetable", re.I)

# Search terms for unbranded items, where the catalog name is a poor query.
COMMONS_QUERY = {
    "Besan (Gram Flour)": "gram flour besan", "Maida (Refined Flour)": "wheat flour bowl",
    "Rava (Semolina)": "semolina", "Dosa Batter": "dosa batter", "Idli Batter": "idli batter",
    "Kabuli Chana": "chickpeas", "Rajma (Kidney Beans)": "kidney beans", "Almonds (Badam)": "almonds",
    "Cashew Nuts (Kaju)": "cashew nuts", "Dates (Khajur)": "dates fruit", "Raisins (Kishmish)": "raisins",
    "Farm Fresh Eggs": "chicken eggs carton", "Avocado": "avocado fruit", "Dragon Fruit": "pitaya fruit",
    "Kiwi": "kiwifruit", "Bell Pepper (Capsicum)": "capsicum bell pepper", "Broccoli": "broccoli",
    "Zucchini": "zucchini", "Apple (Shimla)": "red apples", "Banana": "bananas bunch", "Papaya": "papaya fruit",
    "Pomegranate": "pomegranate fruit", "Watermelon": "watermelon", "Brinjal (Eggplant)": "brinjal eggplant",
    "Carrot": "carrots", "Cauliflower": "cauliflower", "Onion": "red onions", "Potato": "potatoes",
    "Tomato": "tomatoes", "Garbage Bags": "garbage bags roll", "Jaggery Block": "jaggery",
    "Jaggery Powder": "jaggery powder", "Cling Wrap": "plastic wrap roll", "Coriander Leaves": "coriander leaves",
    "Curry Leaves": "curry leaves", "Fenugreek Leaves (Methi)": "fenugreek leaves", "Spinach (Palak)": "spinach leaves",
    "Pistachios (Pista)": "pistachios", "Walnuts (Akhrot)": "walnuts", "Birthday Balloons (Pack of 30)": "balloons",
    "Paper Plates (Pack of 25)": "paper plates", "Camphor (Kapoor)": "camphor tablets", "Kolam Rice": "raw rice grains",
    "Ponni Rice": "white rice grains", "Sona Masoori Rice": "sona masuri rice", "Rock Salt (Sendha Namak)": "rock salt",
    "Chia Seeds": "chia seeds", "Flax Seeds": "flax seeds", "Sugar": "white sugar", "Kaju Katli": "kaju katli",
    "Chana Dal": "chana dal", "Masoor Dal": "masoor dal red lentils", "Moong Dal": "moong dal", "Toor Dal": "toor dal",
    "Urad Dal": "urad dal", "Groundnut Oil": "peanut oil", "Mustard Oil": "mustard oil", "Rice Bran Oil": "rice bran oil",
    "Turmeric Powder": "turmeric powder", "Red Chilli Powder": "chilli powder", "Coriander Powder": "coriander powder",
    "Garam Masala": "garam masala", "Black Pepper Whole": "black peppercorns", "Cinnamon Sticks": "cinnamon sticks",
    "Cumin Seeds (Jeera)": "cumin seeds", "Mustard Seeds": "mustard seeds", "Agarbatti (Incense Sticks)": "incense sticks",
    "Aluminium Foil": "aluminium foil roll", "Ball Point Pens (Pack of 5)": "ballpoint pens",
    "Notebook (200 pages)": "notebook", "Vermicelli (Semiya)": "vermicelli", "Chicken Masala": "masala powder",
    "Sambar Masala": "sambar powder",
}


def get_json(url, tries=4):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as res:
                data = json.load(res)
            if isinstance(data, dict) and "error" in data:
                raise RuntimeError(str(data["error"])[:80])
            return data
        except Exception as err:  # busy search backend / rate limit: back off
            print("   retry:", str(err)[:80], flush=True)
            time.sleep(8 * (attempt + 1))
    return None


def download(url, path):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as res:
            data = res.read()
        if len(data) < 3000:
            return False
        with open(path, "wb") as fh:
            fh.write(data)
        return True
    except Exception as err:
        print("   download failed:", str(err)[:80], flush=True)
        return False


def tokens(text):
    return set(re.findall(r"[a-z0-9]+", (text or "").lower().replace("'", ""))) - {"the", "of", "and", "g", "kg", "ml", "pack"}


def facts_search(name, brand):
    """Pack photos from the Open *Facts databases, best match first."""
    query = name if tokens(brand) <= tokens(name) else f"{brand} {name}"
    query = re.sub(r"\s*\([^)]*\)", "", query)
    want, brand_tokens = tokens(query), tokens(brand)
    found = []
    for host in FACTS_HOSTS:
        fields = "code,product_name,brands,image_front_url,countries_tags"
        if host == FACTS_HOSTS[0]:
            # Food has a dedicated, fast search service.
            url = f"https://search.openfoodfacts.org/search?page_size=24&fields={fields}&q=" + urllib.parse.quote(query)
            data = get_json(url)
            time.sleep(0.7)
            hits = (data or {}).get("hits", [])
        else:
            # Beauty / household: legacy endpoint, slow and rate limited.
            url = (
                f"https://{host}/cgi/search.pl?search_simple=1&action=process&json=1&page_size=24"
                f"&fields={fields}&search_terms=" + urllib.parse.quote(query)
            )
            data = get_json(url, tries=2)
            time.sleep(6.5)
            hits = (data or {}).get("products", [])
        for item in hits:
            image = item.get("image_front_url")
            brands = item.get("brands")
            brands = " ".join(brands) if isinstance(brands, list) else (brands or "")
            have = tokens(f'{item.get("product_name")} {brands}')
            if not image or not brand_tokens & have:
                continue
            score = len(want & have) / max(1, len(want))
            if "en:india" in (item.get("countries_tags") or []):
                score += 0.35
            if score < 0.6:
                continue
            found.append((score, {
                "url": image.replace(".400.jpg", ".full.jpg"),
                "fallback": image,
                "page": f'https://{host}/product/{item.get("code")}',
                "license": "CC BY-SA 3.0",
                "author": f'{host.split(".")[1]} contributors',
                "title": item.get("product_name") or "",
            }))
        if found:
            break
    found.sort(key=lambda pair: -pair[0])
    return [candidate for _, candidate in found[:3]]


def commons_search(query):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 12,
        "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 900,
    })
    data = get_json(url)
    time.sleep(1.2)
    pages = sorted(((data or {}).get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for page in pages:
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        licence = (meta.get("LicenseShortName") or {}).get("value", "")
        if info.get("mime") != "image/jpeg" or info.get("width", 0) < 600:
            continue
        if not re.match(r"(CC|Public domain|PD)", licence, re.I):
            continue
        ratio = info["width"] / max(1, info["height"])
        if ratio < 0.6 or ratio > 2.0:
            continue
        author = re.sub(r"<[^>]+>", "", (meta.get("Artist") or {}).get("value", "")).strip()[:80]
        out.append({
            "url": info.get("thumburl") or info["url"],
            "page": info.get("descriptionurl", ""),
            "license": licence,
            "author": author or "Wikimedia Commons contributor",
            "title": page.get("title", ""),
        })
        if len(out) == 3:
            break
    return out


def main():
    products_path, out = sys.argv[1:3]
    os.makedirs(f"{out}/cand", exist_ok=True)
    store = f"{out}/candidates.json"
    results = json.load(open(store)) if os.path.exists(store) else {}
    items = json.load(open(products_path))["Items"]
    s = lambda item, key: item.get(key, {}).get("S", "")

    for item in sorted(items, key=lambda i: s(i, "productName")):
        slug, name, brand, category = s(item, "slug"), s(item, "productName"), s(item, "brand"), s(item, "categoryName")
        if slug in results:
            continue
        generic = brand in ("", "Local") or FRESH.search(category)
        candidates = [] if generic else facts_search(name, brand)
        if not candidates:
            query = COMMONS_QUERY.get(name) or re.sub(r"\s*\([^)]*\)", "", name)
            candidates = commons_search(query)
        kept = []
        for candidate in candidates:
            path = f"{out}/cand/{slug}_{len(kept)}.jpg"
            if download(candidate["url"], path) or ("fallback" in candidate and download(candidate["fallback"], path)):
                kept.append(candidate)
        results[slug] = {"id": s(item, "productId"), "name": name, "category": category, "candidates": kept}
        json.dump(results, open(store, "w"), indent=1)
        print(f"{len(kept)} {name}", flush=True)


if __name__ == "__main__":
    main()
