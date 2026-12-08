=== KennelFlow Boarding Manager ===
Contributors: brelandr
Tags: pets, boarding, booking, kennels
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 0.2.12
Text Domain: kennelflow-boarding
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Boarding for KennelFlow: kennels, bookings, availability REST API, kennel rules, and a Mobile Report Card for staff. Requires KennelFlow Core.

== Description ==

**[Launch the full KennelFlow suite demo on InstaWP](https://app.instawp.io/launch?s=kennelflow&d=v2)** — temporary WordPress site with Core, Boarding, Vet, Groom, sample data, and the KennelFlow demo theme; no install on your server.

KennelFlow Boarding (KennelPress) is the boarding companion for **KennelFlow Core**. It registers kennels and bookings, checks availability, exposes REST endpoints for custom booking flows, and adds front-desk tools for daily operations.

**What you get**

* **KennelPress Front Desk** — top-level menu with links to bookings and the kennel calendar.
* **Kennel bookings** — create and manage boarding reservations (pet, kennel, location, dates, status).
* **Kennels** — define runs and rooms with location, resource type, and capacity.
* **Kennel calendar** — REST-fed calendar view; times display in the site/facility timezone (stored as UTC).
* **Boarding staff calendar (front-end)** — Hub occupancy grid with kennel rows and Add booking via `[kennelflow_boarding_calendar]` (requires KennelFlow Core).
* **Kennel rules** — per-location hours, holiday closures, blackout windows, and boarding windows (React UI under KennelFlow).
* **Mobile Report Card** — staff PWA to send daily photo + checklist emails to pet owners for checked-in boarding stays.
* **REST API** — availability, locations, kennels, bookings, facility settings, and report cards under `kennelflow-boarding/v1` (legacy `kennelpress/v1` routes remain registered for compatibility).

Pets and physical locations use **KennelFlow Core** (`kf_pet`, `kf_location`). WooCommerce is optional; use **KennelFlow Boarding Pro** for checkout and payment links.

== Try It Live - Preview This Plugin Instantly ==

**Full KennelFlow suite (InstaWP)**

[Launch KennelFlow on InstaWP](https://app.instawp.io/launch?s=kennelflow&d=v2) — explore boarding desk, kennel calendar, owner portal, vet clinic, grooming schedule, and sample data together. Log in as **admin** / **password** (demo owner: **demoowner** / **password**).

**Boarding + Core only (WordPress Playground)**

Preview KennelFlow Boarding in WordPress Playground: the blueprint installs **KennelFlow Core** and **KennelFlow Boarding** from WordPress.org, seeds demo pets and the owner portal, adds a **Book Boarding** page with `[ltkf_booking]`, and opens **KennelPress Front Desk** in wp-admin. Log in as **admin** / **password** (demo owner: **demoowner** / **password**).

[Preview on WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/brelandr/kennelflow-boarding/main/blueprint.json)

The blueprint ships as `blueprint.json` and `assets/blueprints/blueprint.json`. WordPress.org also serves a copy from plugin SVN for directory live preview.

== Mobile report card (staff PWA) ==

Authorized staff can send a daily photo + checklist email to the pet owner for boarding stays:

* **Who can use it:** WordPress users with `edit_posts` or `kennelpress_send_reports`.
* **Staff URL (no wp-admin chrome):** `https://yoursite.com/kennelflow-mobile` — requires pretty permalinks (not “Plain”). After install, open **Settings → Permalinks** and click **Save** once if the URL 404s.
* **Fallback URL:** `https://yoursite.com/?kf_pwa=1`
* **WordPress admin:** **KennelPress → Mobile Report Card** (same app, full-width, admin menu hidden).
* **What it does:** Lists **boarding** bookings with status **checked in** for **today** (site timezone). Take a photo, set mood, breakfast, bathroom, notes, then **Send Report Card**. The image is saved to the Media Library and the owner receives an HTML email (pet owner must be linked via KennelFlow Core).
* **REST:** `POST /wp-json/kennelflow-boarding/v1/report-cards` (multipart: `booking_id`, `photo`, `mood`, `ate_food`, `bathroom`, `notes`).

== KennelFlow Boarding Pro ==

Premium add-on for WooCommerce checkout and booking payment links:

https://landtechwebdesigns.com/

== Installation ==

1. Install and activate **KennelFlow Core** (required).
2. Install KennelFlow Boarding through the WordPress.org plugin directory or upload the zip under **Plugins → Add New → Upload Plugin**.
3. Activate KennelFlow Boarding.
4. Add kennels under **KennelFlow → Kennels** and manage bookings under **KennelPress → Kennel bookings**.

= Build assets (developers) =

From the plugin directory: `npm install` then `npm run build` (facility settings + Mobile Report Card PWA). Requires `build/pwa-report-card.js` and `assets/dist/facility-settings.js` for those screens to work.

== User guide ==

Step-by-step setup for the KennelFlow stack (Hub calendar, kennels, REST, booking flows) is in **docs/PLATFORM_GUIDE.md** at the KennelFlow repository root.

== Frequently Asked Questions ==

= Does this require WooCommerce? =

No. The free plugin does not require WooCommerce. WooCommerce is optional and used with **KennelFlow Boarding Pro**.

= Does Boarding work without KennelFlow Core? =

No. Activate KennelFlow Core first. WordPress lists Core as a required plugin when supported by your site.

= Where is the Mobile Report Card? =

Use **KennelPress → Mobile Report Card** in wp-admin, or open `https://yoursite.com/kennelflow-mobile` while logged in as staff.

= How do boarding desk staff use the front-end calendar? =

Create a WordPress page (for example **Boarding Calendar**) and add the shortcode `[kennelflow_boarding_calendar]`. Logged-in front-desk staff see kennel rows, multi-day stays, drag-to-reschedule, and **Add booking**. Requires **KennelFlow Core** with the compiled `build/` calendar bundle (`npm run build` in Core).

You can also use the shared staff page shortcode `[ltkf_hub_calendar booking_kind="boarding" corner_label="Kennel"]`. Boarding desk users on a generic staff calendar page automatically default to the boarding view when no `booking_kind` is set.

== Screenshots ==

1. Kennel bookings list with pet, kennel, dates, and status columns.
2. Booking editor with pet, location, kennel, schedule, status, and boarding quote snapshot.
3. Kennel booking calendar loaded from the REST API for a selected date range.
4. WooCommerce boarding product setup (optional; pairs with KennelFlow Core revenue tools).
5. WooCommerce boarding product pricing tiers for multi-night stays.
6. WooCommerce boarding product variations for pet size and stay length.
7. Kennel rules — hours, boarding windows, holidays, and per-location pricing settings.
8. Mobile Report Card — today’s checked-in boarding roster on a phone-friendly staff screen.
9. Mobile Report Card — daily photo and checklist form emailed to the pet owner.

== Credits ==

**Developer:** Randy Breland ([brelandr](https://profiles.wordpress.org/brelandr/)), [Land Tech Web Designs](https://landtechwebdesigns.com). Contact: sales@landtechwebdesigns.com

**Security research:** Thanks to kta1kri, an independent security researcher focused on coordinated vulnerability disclosure and security audits, for the responsible report that informed the 0.2.11 REST hardening.

== Changelog ==

= 0.2.12 =
* Security: The kennels and bookings REST check now ignores letter case, so a capitalized route can no longer list published kennels, bookings, pet names, times, or notes. Thanks to kta1kri, an independent security researcher focused on coordinated vulnerability disclosure and security audits, for the responsible report.

= 0.2.11 =
* Security: require edit_posts (staff) for /wp/v2/kennelpress-kennels and /wp/v2/kennelpress-bookings; stop anonymous listing of kennels, bookings, and editor content. Curated public catalogs under kennelflow-boarding/v1 remain available. Public /locations returns published Hub locations only (id/name/slug; no draft/private or post content). Thanks to kta1kri for the responsible report.
* Compliance: externalize React / ReactDOM / jsx-runtime in facility settings and Mobile Report Card PWA (WordPress script handles; Requires at least 6.6).
* Fix: sanitize REQUEST_URI when detecting the /kennelflow-mobile path; align readme plugin name with the plugin header.

See `changelog.txt` for earlier releases.

== Upgrade Notice ==

= 0.2.12 =
Security update: a capitalized REST route can no longer be used to read kennels or bookings. Thanks to kta1kri for the responsible disclosure.

= 0.2.11 =
Security: Boarding kennels/bookings REST is staff-only; public locations curated. Requires WordPress 6.6+ (React via core handles). Thanks to kta1kri.
