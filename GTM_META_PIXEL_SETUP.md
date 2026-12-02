# SHAZ — Google Tag Manager (`GTM-533C9J3L`) & Meta Pixel Tracking Handoff Guide

> **Container ID:** `GTM-533C9J3L` (installed site-wide via `@next/third-parties/google`)  
> **Primary Currency:** `BDT` (Bangladeshi Taka)  
> **Store Hotline / WhatsApp:** `+8801752375728` (`01752-375728`)  
> **Architecture:** Single-source GTM `dataLayer` pushing **GA4-standard `ecommerce`** + **Meta Pixel-ready `meta_pixel`** + **Advanced Matching `user_data`** + **CAPI-ready `event_id` deduplication** on every commerce event.

---

## 1. Important Notes for Your Marketer

1. **No Hardcoded Meta Pixel in Code:** Meta Pixel is loaded **exclusively through GTM (`GTM-533C9J3L`)** to prevent double-firing.
2. **Next.js App Router SPA Navigation Handled:**
   - GTM's built-in **All Pages** trigger handles the initial page load.
   - Client-side route navigations push a custom event named `virtual_page_view` so you can track every SPA route change cleanly without duplicate PageViews.
3. **Automatic Ecommerce Object Clearing:** Before every ecommerce event, the site pushes `{ ecommerce: null }` so previous product items never leak into subsequent events.
4. **Duplicate Purchase Protection:** The `purchase` event is deduplicated per `orderId` via `sessionStorage` AND includes a deterministic `event_id` (`purchase_<ORDER_ID>`). Refreshing the Thank You page will **never** double-count revenue.
5. **Automatic Meta Ad Source Attribution:** Orders arriving with `?fbclid=` or `?utm_source=fb|facebook|ig|instagram|meta` are automatically tagged `order_source: "FACEBOOK"` both in the GTM `dataLayer` and in the SHAZ Admin Dashboard.

---

## 2. Complete Event Map (Data Layer → Meta Pixel → GA4)

| # | GTM Custom Event Name | Where It Fires | Meta Pixel Standard Event | Purpose for Meta Ads |
| :- | :--- | :--- | :--- | :--- |
| 1 | `All Pages` + `virtual_page_view` | Initial load + every Next.js route change | `PageView` | Retargeting & funnel baseline |
| 2 | `view_item` | Product Detail Page (Kids Landing Page & Standard PDP) | `ViewContent` | Product audience & catalog DPA |
| 3 | `add_to_cart` | Add to Bag / Buy Now button clicks | `AddToCart` | High-intent retargeting |
| 4 | `remove_from_cart` | Removing item in Cart Drawer | *(Optional custom)* | Cart drop-off analysis |
| 5 | `begin_checkout` | Visiting `/checkout` OR starting the Kids Landing direct order form | `InitiateCheckout` | Checkout optimization & drop-off audience |
| 6 | `add_shipping_info` | Submitting delivery zone & shipping details | `AddPaymentInfo` *(optional)* | High-intent COD checkout step |
| 7 | `purchase` | `/checkout/success` (deduplicated once per `orderId`) | **`Purchase`** | **Primary Meta Ads ROAS optimization** |
| 8 | `contact_click` | Clicking **WhatsApp Order** or **Call Hotline** buttons | `Contact` | BD WhatsApp/Call buyer attribution |
| 9 | `search` | Submitting a search query in the navbar | `Search` | Search intent audience |
| 10 | `generate_lead` | Submitting the `/contact` inquiry form | `Lead` | Support / bulk inquiry tracking |

---

## 3. Data Layer Variables (DLVs) to Create in GTM

Go to **GTM → Variables → User-Defined Variables → New → Data Layer Variable** (keep Data Layer Version = **Version 2**) and create the following:

### A. Core & Meta Pixel Variables

| GTM Variable Name | Data Layer Variable Name (Exact Path) | Example Value |
| :--- | :--- | :--- |
| `DLV - event_id` | `event_id` | `purchase_SHZ-20261122-0042` |
| `DLV - order_source` | `order_source` | `FACEBOOK`, `WHATSAPP`, `WEB` |
| `DLV - meta.content_ids` | `meta_pixel.content_ids` | `["kids-ruffle-lace-bow-denim-set"]` |
| `DLV - meta.content_name` | `meta_pixel.content_name` | `"Kids Ruffle Lace Pearl Top..."` |
| `DLV - meta.content_category` | `meta_pixel.content_category` | `"kids-party-set"` |
| `DLV - meta.content_type` | `meta_pixel.content_type` | `"product"` |
| `DLV - meta.contents` | `meta_pixel.contents` | `[{"id":"...","quantity":1,"item_price":1350}]` |
| `DLV - meta.value` | `meta_pixel.value` | `1430` |
| `DLV - meta.currency` | `meta_pixel.currency` | `"BDT"` |
| `DLV - meta.num_items` | `meta_pixel.num_items` | `1` |
| `DLV - meta.order_id` | `meta_pixel.order_id` | `"SHZ-20261122-0042"` |

### B. Ecommerce / Order Variables (GA4 & Reporting)

| GTM Variable Name | Data Layer Variable Name (Exact Path) | Example Value |
| :--- | :--- | :--- |
| `DLV - ecommerce.transaction_id` | `ecommerce.transaction_id` | `"SHZ-20261122-0042"` |
| `DLV - ecommerce.value` | `ecommerce.value` | `1430` |
| `DLV - ecommerce.currency` | `ecommerce.currency` | `"BDT"` |
| `DLV - ecommerce.shipping` | `ecommerce.shipping` | `80` |
| `DLV - ecommerce.discount` | `ecommerce.discount` | `0` |
| `DLV - ecommerce.coupon` | `ecommerce.coupon` | `"EID10"` |
| `DLV - ecommerce.payment_type` | `ecommerce.payment_type` | `"COD"` |
| `DLV - ecommerce.items` | `ecommerce.items` | `[ { item_id, item_name, price, quantity... } ]` |
| `DLV - checkout_type` | `checkout_type` | `"kids_landing_direct"` or `"cart_checkout"` |

### C. Meta Advanced Matching (`user_data`) Variables

| GTM Variable Name | Data Layer Variable Name (Exact Path) | Format |
| :--- | :--- | :--- |
| `DLV - user.fn` | `user_data.fn` | Lowercase first name |
| `DLV - user.ln` | `user_data.ln` | Lowercase last name |
| `DLV - user.ph` | `user_data.ph` | Normalized digits (`88017XXXXXXXX`) |
| `DLV - user.ct` | `user_data.ct` | Lowercase city/district (`dhaka`) |
| `DLV - user.country` | `user_data.country` | `"bd"` |

### D. Engagement & Lead Variables

| GTM Variable Name | Data Layer Variable Name (Exact Path) | Example Value |
| :--- | :--- | :--- |
| `DLV - contact_method` | `contact_method` | `"whatsapp"` or `"phone"` |
| `DLV - contact_location` | `contact_location` | `"kids_landing_order_form"` |
| `DLV - search_term` | `search_term` | `"kids denim set"` |
| `DLV - form_name` | `form_name` | `"contact_page_form"` |
| `DLV - page_path` | `page_path` | `"/product/kids-ruffle-lace-bow-denim-set"` |

### E. Constant Variable

| GTM Variable Name | Type | Value |
| :--- | :--- | :--- |
| `CONST - Meta Pixel ID` | Constant | `<YOUR_META_PIXEL_ID>` |

---

## 4. Triggers to Create in GTM

Go to **GTM → Triggers → New → Custom Event** and create:

| Trigger Name | Trigger Type | Event Name (Exact Match) |
| :--- | :--- | :--- |
| `TRG - Virtual Page View` | Custom Event | `virtual_page_view` |
| `TRG - View Item` | Custom Event | `view_item` |
| `TRG - Add to Cart` | Custom Event | `add_to_cart` |
| `TRG - Begin Checkout` | Custom Event | `begin_checkout` |
| `TRG - Add Shipping Info` | Custom Event | `add_shipping_info` |
| `TRG - Purchase` | Custom Event | `purchase` |
| `TRG - Contact Click` | Custom Event | `contact_click` |
| `TRG - Search` | Custom Event | `search` |
| `TRG - Generate Lead` | Custom Event | `generate_lead` |

---

## 5. Recommended GTM Tags (Meta Pixel Setup)

> **Recommended Template:** Install the official **Facebook Pixel** template by `facebookarchive` from the **GTM Community Template Gallery** (Templates → Tag Templates → Search Gallery → **Facebook Pixel**).

### Tag 1 — Meta Pixel Base + PageView
- **Tag Type:** Facebook Pixel (`facebookarchive`)
- **Facebook Pixel ID(s):** `{{CONST - Meta Pixel ID}}`
- **Event Name:** Standard → `PageView`
- **Customer Information Data Parameters (Advanced Matching):** Enable & map `fn` → `{{DLV - user.fn}}`, `ln` → `{{DLV - user.ln}}`, `ph` → `{{DLV - user.ph}}`, `ct` → `{{DLV - user.ct}}`, `country` → `{{DLV - user.country}}`
- **Firing Triggers:**
  1. `Initialization - All Pages` *(or `All Pages`)*
  2. `TRG - Virtual Page View`

### Tag 2 — Meta Pixel: ViewContent
- **Tag Type:** Facebook Pixel (`facebookarchive`)
- **Pixel ID:** `{{CONST - Meta Pixel ID}}`
- **Event Name:** Standard → `ViewContent`
- **Object Properties:**
  - `content_ids`: `{{DLV - meta.content_ids}}`
  - `content_name`: `{{DLV - meta.content_name}}`
  - `content_category`: `{{DLV - meta.content_category}}`
  - `content_type`: `{{DLV - meta.content_type}}`
  - `contents`: `{{DLV - meta.contents}}`
  - `value`: `{{DLV - meta.value}}`
  - `currency`: `{{DLV - meta.currency}}`
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - View Item`

### Tag 3 — Meta Pixel: AddToCart
- **Event Name:** Standard → `AddToCart`
- **Object Properties:** `content_ids`, `content_name`, `content_category`, `content_type`, `contents`, `value`, `currency`, `num_items` (same DLVs as above)
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - Add to Cart`

### Tag 4 — Meta Pixel: InitiateCheckout
- **Event Name:** Standard → `InitiateCheckout`
- **Object Properties:** `content_ids`, `content_type`, `contents`, `value`, `currency`, `num_items`
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - Begin Checkout`

### Tag 5 — Meta Pixel: Purchase (Most Critical)
- **Event Name:** Standard → `Purchase`
- **Object Properties:**
  - `content_ids`: `{{DLV - meta.content_ids}}`
  - `content_type`: `{{DLV - meta.content_type}}`
  - `contents`: `{{DLV - meta.contents}}`
  - `value`: `{{DLV - meta.value}}`
  - `currency`: `{{DLV - meta.currency}}`
  - `num_items`: `{{DLV - meta.num_items}}`
  - `order_id`: `{{DLV - meta.order_id}}`
- **Customer Information Data Parameters (Advanced Matching):**
  - `fn`: `{{DLV - user.fn}}`
  - `ln`: `{{DLV - user.ln}}`
  - `ph`: `{{DLV - user.ph}}`
  - `ct`: `{{DLV - user.ct}}`
  - `country`: `{{DLV - user.country}}`
- **More Settings → Event ID:** `{{DLV - event_id}}` *(deterministic `purchase_<ORDER_ID>` for CAPI deduplication)*
- **Firing Trigger:** `TRG - Purchase`

### Tag 6 — Meta Pixel: Contact (WhatsApp & Phone Hotline Clicks)
- **Event Name:** Standard → `Contact`
- **Object Properties:**
  - `contact_method`: `{{DLV - contact_method}}`
  - `contact_location`: `{{DLV - contact_location}}`
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - Contact Click`

### Tag 7 — Meta Pixel: Search
- **Event Name:** Standard → `Search`
- **Object Properties:**
  - `search_string`: `{{DLV - search_term}}`
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - Search`

### Tag 8 — Meta Pixel: Lead
- **Event Name:** Standard → `Lead`
- **Object Properties:**
  - `content_name`: `{{DLV - form_name}}`
- **Customer Information Data Parameters:** `fn`, `ln`, `ph`, `country`
- **More Settings → Event ID:** `{{DLV - event_id}}`
- **Firing Trigger:** `TRG - Generate Lead`

---

## 6. Bonus: GA4 Tag Mapping (Optional)

Because every event already uses the official GA4 `ecommerce` object, your marketer only needs:
1. **1 Google Tag** (`G-XXXXXXXXXX`) on `Initialization - All Pages`.
2. **1 GA4 Event Tag** with Event Name `{{Event}}`, check **Send Ecommerce data** (Data source: `Data Layer`), triggered on `view_item`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `add_shipping_info`, `purchase`.

---

## 7. Sample Live `dataLayer` Payloads

### `purchase` Event Payload (on `/checkout/success?orderId=SHZ-...`)
```json
{
  "event": "purchase",
  "event_id": "purchase_SHZ-20261122-0042",
  "order_source": "FACEBOOK",
  "ecommerce": {
    "transaction_id": "SHZ-20261122-0042",
    "currency": "BDT",
    "value": 1430,
    "shipping": 80,
    "discount": 0,
    "payment_type": "COD",
    "items": [
      {
        "item_id": "kids-ruffle-lace-bow-denim-set",
        "item_name": "Kids Ruffle Lace Pearl Top & Bow-Slit Bell-Bottom Denim Set",
        "item_brand": "SHAZ",
        "item_category": "kids-party-set",
        "item_variant": "Peach Coral / 3-4 Yrs (22)",
        "price": 1350,
        "quantity": 1
      }
    ]
  },
  "meta_pixel": {
    "event_id": "purchase_SHZ-20261122-0042",
    "content_type": "product",
    "content_ids": ["kids-ruffle-lace-bow-denim-set"],
    "content_name": "Kids Ruffle Lace Pearl Top & Bow-Slit Bell-Bottom Denim Set",
    "content_category": "kids-party-set",
    "contents": [
      {
        "id": "kids-ruffle-lace-bow-denim-set",
        "quantity": 1,
        "item_price": 1350
      }
    ],
    "value": 1430,
    "currency": "BDT",
    "num_items": 1,
    "order_id": "SHZ-20261122-0042"
  },
  "user_data": {
    "fn": "farjana",
    "ln": "akter",
    "ph": "8801712345678",
    "ct": "dhaka",
    "country": "bd"
  }
}
```

---

## 8. Marketer QA & Launch Checklist

1. **Open GTM Preview Mode (Tag Assistant)** for `GTM-533C9J3L` and visit a kids product URL with `?fbclid=test123`:
   - Confirm `PageView` fires once on load.
   - Confirm `view_item` fires with `currency: "BDT"`, valid `meta_pixel.content_ids`, and `order_source: "FACEBOOK"`.
2. **Focus the Direct Order Form** (or click Add to Bag):
   - Confirm `begin_checkout` (Meta `InitiateCheckout`) and/or `add_to_cart` (Meta `AddToCart`) fire cleanly.
3. **Click WhatsApp or Call button**:
   - Confirm `contact_click` (Meta `Contact`) fires with `contact_method: "whatsapp"` or `"phone"`.
4. **Complete a Test COD Order**:
   - Confirm `add_shipping_info` fires on submit.
   - On `/checkout/success`, confirm `purchase` (Meta `Purchase`) fires **exactly once** with `value`, `currency: "BDT"`, `event_id: "purchase_..."`, and `user_data`.
   - **Refresh `/checkout/success`** and verify `purchase` does **NOT** fire a second time.
5. **Verify in Meta Events Manager → Test Events** and **Meta Pixel Helper** Chrome extension, then **Publish** the GTM container!
