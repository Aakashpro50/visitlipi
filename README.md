# VisitLipi

[Download ZIP](https://github.com/Aakashpro50/visitlipi/archive/refs/heads/main.zip) · [Open the research prototype with synthetic data](https://aakashpro50.github.io/visitlipi/) · [Offline HTML source](https://raw.githubusercontent.com/Aakashpro50/visitlipi/main/index.html)

A private-first patient visit organizer research prototype. Before an appointment, record concerns, notes, medications as prescribed vs actually taking, report text and questions. After it, manually record clinician guidance, carry unfinished questions/actions forward, and create a selective visit brief. No medical advice, diagnosis, or urgency assessment.

## Try

Download/extract this repository and open the standalone index.html in a modern browser. Use **Load synthetic demo**. No installation, login, server, API calls or accounts. Use fictional data for testing until privacy, safety and real-device review is complete. This prototype has not been clinically validated.

1. Add a dated/labelled visit.
2. Save a patient-reported note and its source/date; medicine and report values are copied exactly.
3. Select entries, review summary, then explicitly approve copy/download/print. English/Hindi labels; original content is not translated.
4. Compare recorded fields side-by-side and carry open questions/planned instructions forward. The cross-visit follow-up board consolidates carried threads without assuming whether a treatment changed. No medical inference.
5. Save an **encrypted backup file** with a passphrase of at least 12 characters if continuing later. Closing/reloading clears in-memory data. To restore, enter passphrase, open backup, and confirm replacing current session.

## Build and test

Node.js 22+ recommended; no dependencies.

    node build.mjs
    node --test core.test.mjs ui.test.mjs

Source: core.mjs (model/validation/summary), crypto.mjs (encrypted backup), app.template.html (UI), demo.mjs (fictional cases). Build outputs index.html. See PRODUCT_PLAN.md for competition research, product hypothesis and Android roadmap; see SECURITY.md for threat model.

71 automated tests pass (54 core/crypto incl. 200 randomized cases, 17 UI wiring tests using a minimal DOM harness). Node build and bundled-script syntax check pass. No actual browser rendering/mobile/device verification yet: cloud browser refused local connection. No claims about clinical performance, security certification, or store eligibility.

## Safety

Not intended for emergencies, diagnosis, triage, prescriptions, dose changes, drug interactions, lab interpretation, risk scoring or replacing clinicians. For emergency help in India, seek emergency care or call [112](https://mha.gov.in/nirbhayaerss-section). Confirm details with a qualified clinician. This app does not determine urgency or medical safety.

## Privacy

Only in-memory state, no CDNs, storage API, analytics or model requests. Encrypted backup files use authenticated AES-GCM and PBKDF2-SHA256 with random salt and IV; supported Web Crypto required, independently review before release. No key recovery. Plaintext copied, downloaded and printed visit briefs are sensitive. Clearing the notebook does not erase other files or clipboard. Devices and unlocked browsers are not protected by this prototype. Review all shared content.

© 2027 Akash Das · MIT. Working brand: VisitLipi (visit + lipi, written record). Exact-name web and GitHub searches on 1 Jan 2027 returned no matches; Google Play direct check was unavailable, no trademark clearance or uniqueness guarantee.
