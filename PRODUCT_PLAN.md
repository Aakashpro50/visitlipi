# VisitLipi — product research, MVP and Android roadmap

**Working name** (not trademark-cleared). Research snapshot: 1 January 2027. Intended audience: Indian adult patients and caregivers who visit more than one clinician, especially those managing medication changes or follow-up appointments. The product is a **patient-held consultation continuity notebook**, not an AI doctor.

## 1. Problem and research hypothesis

People may arrive at a consultation without all previous information, remember symptoms or medicines incompletely, then forget the clinician's instructions. A conversation-based assistant can summarize text, but the underlying issue is preserving patient-authorized records, source provenance, and unfinished questions over time. A durable visit-oriented workflow is the hypothesis, not a claim that chatbots lack these functions.

A [2018 mixed-methods study of 513 chronic-disease outpatients at facilities in Kerala and Himachal Pradesh](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0207511) found only 24% of visit documents had the four categories studied (diagnosis, medication, long-term care, follow-up); 55% recalled receiving both medication and follow-up instructions, and 39% had left some or all earlier documents at home. These older, site-specific results are not current India-wide prevalence or proof of market demand. They support testing a patient-held continuity notebook.

A [2024 Indian cancer-patient and caregiver question-list study](https://pubmed.ncbi.nlm.nih.gov/38282221/) reported acceptability of translated, professionally developed question lists while identifying implementation barriers. [A 2023 Australian preoperative randomized study](https://academic.oup.com/bjs/article/110/12/1793/7285196) supports investigating question prompts in that specific setting, not claiming this app improves clinical outcomes. NIH's [appointment preparation guidance](https://www.nia.nih.gov/health/medical-care-and-appointments/how-prepare-doctors-appointment) and [patient communication guidance](https://www.nia.nih.gov/health/medical-care-and-appointments/what-do-i-need-tell-doctor) suggest documenting symptoms, medicines, allergies, concerns and questions. These inform the schema, not a diagnosis engine.

**H1:** patients can prepare a clearer, source-linked visit brief faster than scattered paper notes, without inventing or losing important information.  
**H2:** a carry-forward and explicit-change workflow provides value distinct from an ordinary chat or one-off question list.  
**H3:** offline, no-account by default and selective sharing improve user trust and reduce unwanted disclosure.  
All remain untested.

## 2. Competitive landscape

Official listings and provider descriptions checked; features are advertised, not independently exercised. The market scan is not exhaustive and cannot prove that an app does not exist. India listing/feature availability, price and adoption should be checked on target devices before positioning.

| Existing product | Advertised strengths | Implication |
|---|---|---|
| [Vaani (Google Play)](https://play.google.com/store/apps/details?id=com.yourvoicefirst.vaani) | Doctor-question lists, report-to-question suggestions, medication questions, follow-ups, notes, print/share, multiple Indian languages and no account. | Direct competitor. Hindi, local notes and questions alone are not differentiators. Test source provenance, explicit medicine contrast and unresolved carry-forward against it. |
| [Guava](https://guavahealth.com/prepare-for-visits) | Symptoms, medication, health records, editable visit summaries, question planning and follow-up. | Broad health ecosystem. Test whether a focused, simpler offline visit ledger has lower friction. |
| [Kin (Google Play)](https://play.google.com/store/apps/details?id=com.meetkin.android) | Appointment preparation, recording, summaries, next steps and caregiver support. | Appointment workflow exists; our first release avoids recording and cloud AI, and relies on transparent manual notes. |
| [AHRQ QuestionBuilder](https://www.ahrq.gov/questions/question-builder/index.html) | Free visit question planning informed by patient communication work. | Basic question planner is not novel. Carry continuity and compare recorded facts between appointments. |
| [Eka Care (Google Play)](https://play.google.com/store/apps/details?id=eka.care) | India-oriented record management, family profiles, appointments and tracking. | Do not compete as a full health vault or appointment marketplace. |
| [Driefcase (Google Play)](https://play.google.com/store/apps/details?id=apps.driefcase.com) | ABHA-linked records locker, health records, indexing and reminders. | Record lockers already exist; focus on preparation and handoff rather than replacing them. |
| [Health-e](https://health-e.in/) | Health records, reminders, insights and consultations. | Avoid broad diagnosis/consultation claims. |
| [Medisafe (Google Play)](https://play.google.com/store/apps/details?id=com.medisafe.android.client) | Medication scheduling, reminders, refill tracking and appointments. | Dosing adherence systems are a different scope; our medicine inventory is for discussion, not regimen advice. |
| [ChatGPT Health](https://help.openai.com/en/articles/20001036-health-in-chatgpt) | Supports connected health context, visit questions, medication profiles and changes over time where eligible. | A chatbot can also do longitudinal work. The hypothesis is a constrained, visibly editable, offline ledger with no generative guesses; do not assume feature or India availability. |

### Why this is different from a chat

A chatbot's flexible text input can work very well for one-off questions. VisitLipi deliberately makes the source and unknowns visible, preserves user-entered wording, and lets patients control exactly which entries are included in a brief. It emits no clinical inference. It carries unresolved records across visits with their original provenance, and reports **changes in recorded text**, not treatment changes.

The value proposition is a **transparent source-linked consultation ledger with an offline, one-visit-at-a-time view**, not generic “AI doctor”, generic record storage or generic multilingual support. This is a positioning hypothesis. Compare the complete workflow with Vaani/Guava/paper and measure whether those differences matter.

## 3. v0 prototype delivered now

- **Before visit:** create a dated visit, record patient priorities, symptoms, allergies/reactions, medication/supplement names, prescription wording and actually taking as reported separately, report values/units/ranges exactly as copied, and questions. Every entry has a user-selected source/date/status; unknown is explicit. No compulsory Aadhaar, ABHA, date of birth, address, contacts or legal name.
- **During/after:** enter clinician answers/instructions manually, with date and source; record planned actions without deciding care. Carry forward open questions/planned notes to a later visit without changing the original source or creating duplicate carried notes.
- **Compare visits:** match exact category/title, show different recorded fields, notes seen only in one visit, and ambiguity when duplicates occur. Never infer starting/stopping a drug, worsening/improvement, or medical significance from text differences.
- **Share:** patient-selected note IDs; optional alias off by default; English/Hindi summary labels, original entries preserved. Preview and acknowledgment required for copy/download/print. No automatic messaging. Editable notes before exporting.
- **Privacy:** session in memory only; no login, analytics, network calls, or external AI. Explicit encrypted export/import using AES-GCM and PBKDF2-SHA256 with random salt/IV, user-controlled passphrase, strict validation and confirmed import replacement; no password recovery. Real browser security review is still pending. Exported plain text and printed documents are not encrypted by this app. Use synthetic examples until review and patient testing.

### User journey

Create visit → add top concerns and medication list → select notes → review brief → take it to appointment → add clinician's recorded answers/next steps → create next visit → carry relevant open questions → compare recorded changes. Demo has two fictional visits, incomplete medicine entry, report note and open question/action. The app does not recommend medicines or choose urgency.

### Non-goals and safety

Not intended for diagnosis, symptom triage, clinical risk scoring, drug interactions, dose or treatment advice, lab interpretation, recommending tests, medication adherence decisions, or connecting patients to doctors. Never infer from absence of a note; “not recorded” does not mean normal, none, or stopped. Static emergency notice directs users to appropriate care; India's [MHA confirms emergency response number 112](https://mha.gov.in/nirbhayaerss-section). No automated symptom triggers. The product is not clinically validated or approved and must not be advertised as such.

## 4. Developer architecture

Current v0 uses dependency-free, auditable JavaScript core, local in-memory state, HTML/CSS mobile-responsive interface, and a static one-file build. core.mjs contains bounded schema validation, immutable transformations, carry and comparison, and deterministic bilingual summary. crypto.mjs contains encrypted file backup with Web Crypto. app.template.html is the UI, demo.mjs is synthetic data, and build.mjs produces offline index.html; tests cover logic, encryption, report isolation, and bundled script wiring.

Schema v1: notebook {version, alias, visits[]}; each visit {id,date,label,entries[]}; each entry {id,kind,title,detail,written,actual,source,date,status,priority,origin}. Written preserves prescription/report string; actual preserves patient-reported medicine use; priority is the patient's chosen agenda, not medical urgency; origin links carried notes. Limits: 40 visits, 200 entries/visit, 1,000 total, 1 MiB normalized record data; invalid/oversized backup is rejected rather than partially merged. Do not conflate user-entered date with independently verified clinical date.

Threat model: device or browser compromise, shoulder surfing, plaintext share/download, lost passphrase, malicious imports, accidental export, overly permissive backups and source ambiguity. In-memory data is not encrypted while open. Export encryption protects the file subject to passphrase and secure implementation; it does not protect a compromised device or guarantee deletion. Independent security testing is required.

## 5. Android app plan (after web proof)

**Recommendation:** Android-first React Native/Expo + TypeScript to reuse domain logic and validate UI quickly, with a native development build—not blindly using Expo Go for encrypted production storage. Alternative native Kotlin/Jetpack Compose if the security/native storage review makes it better. Do not commit to specific SDK until build starts and dependencies are checked.

| Milestone | Deliverable | Exit criteria |
|---|---|---|
| 0. Prototype (now) | Offline web MVP, tests, research, source | Verified core and demo; actual browser/device testing still pending |
| 1. Product validation | 8–12 consenting adult/caregiver simulated use cases and 3–5 clinician usability reviews, compare paper/Vaani/chat workflow | ≥90% of stated top concerns correctly captured; median prep ≤5 min; clinician scan clarity ≥4/5; zero invented dose/source records and unintended disclosure. Targets, not results. |
| 2. Android alpha | Tabs: Visits, Add Note, Brief, Follow-up; bilingual UI, accessible large touch controls, private offline app state | Cold launch, process death, airplane mode, back gesture, font scaling, screen reader, restore/export and delete tested on emulator and at least one Android device |
| 3. Security and release candidate | Encrypted application-private database, passcode/biometric gate where available, controlled backup/export, privacy policy and health declarations | Independent security review, device backup exclusion, no PHI in logs/crash reporting/notifications, recovery/loss tests, clinician-facing copy review |
| 4. Optional scope | Local file index and user-picked PDF/photo, on-device OCR as draft only, per-field confirmation; caregiver separate profiles and controlled export | Explicit consent, provenance, unit preservation, no generated clinical findings; validated on synthetic/consented data. No cloud model by default. |
| 5. Later, only if demand + permissions justify | ABHA/FHIR authorized interoperability, optional user-consented AI transcription/summarization strictly from confirmed records | Privacy, clinical and interoperability review; no AI diagnosis/prescribing or automatic transmission |

Implementation: share a pure versioned domain package across web and Android; separate UI, repository/storage adapters, encryption and import/export. Candidate [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) with SQLCipher configured in a native build and audited key-management design using [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) / [Android Keystore](https://developer.android.com/privacy-and-security/keystore) for encryption key storage (not large records). Verify encryption at rest, app-specific storage, key invalidation, migration, failure modes, and encrypted exports; never hardcode a key. [Android storage guidance](https://developer.android.com/training/data-storage) and [backup rules](https://developer.android.com/identity/data/autobackup) inform device storage and explicit backup exclusion including device-to-device. Ensure user-selected document picker rather than broad storage access.

Do not build APK or publish Play Store until user approval, successful real device tests and review. Suggested order: web validation, two to three focused native development iterations, then security/clinical usability release gate. Duration depends on findings and resources, not promised.

## 6. Publication and privacy gates

India-oriented release requires current legal and policy review, not legal advice. [Google Play health apps policy](https://support.google.com/googleplay/android-developer/answer/16679511) requires appropriate declarations and privacy disclosure; check applicable requirements, including disclaimers and professional-care guidance. [CDSCO medical-device software guidance](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf) highlights intended use; make no exemption claim. [India's DPDP Rules and implementation information](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa) require review of applicable duties and timing. No claim of DPDP, HIPAA or other certification. ABHA already has record and consent-sharing capabilities [ABDM overview](https://abdm.gov.in/strapicms/uploads/ABHA_POCKET_SIZE_final_62e3dbc0fc.pdf); defer integrations until independently authorized.

Initial GitHub release should be a research prototype with synthetic examples and clear limitations. Include README, MIT license, architecture/roadmap, test output, threat model, browser/device evidence when available, no real medical records. Do not promise professional diagnosis or app-store acceptance. User assigned public repository creation/listing to original Work chat; respect its authorization and sign-in. No automatic community posts or personal detail sharing.

## 7. Business and feedback

Keep the initial tool free and open-source; no ads, sale of data or affiliate prescriptions. Measure useful actions (opt-in research only, no health detail telemetry): time to prepare first visit, % of concerns remembered, clarity/readability, repeat follow-up use, and privacy understanding. A sustainable paid layer might eventually be convenience features such as local organization/export or caregiver workflow, only if demand and privacy are validated. No premium-subscription or star guarantee. Test real-world simulated users first; no money or public marketing before user chooses.

## 8. Actual verification

71 automated tests: 54 core/cryptographic tests including 200 seeded selective disclosure cases, 17 bundled-script UI harness tests, encryption round-trip, wrong passphrase/tamper fail-closed, explicit import confirmation, report exactness and data isolation. Build and JS syntax pass. Browser rendering/cold launch not verified: cloud browser refused localhost connection; previous local Chromium unavailable. No clinical evaluation, independent security audit, actual app build, public repository, Play Store release or user data collection performed.


## v0.2 improvement (1 January 2027)

Working brand VisitLipi (visit + lipi, a written record). Exact-name web and GitHub search returned no exact matches on this pass; direct Google Play search was inaccessible and trademark clearance remains required. Added a patient-priority agenda of up to three selected notes (others remain in the complete brief), detailed side-by-side recorded fields, and an open-thread board across visits that tracks carried notes by origin without duplicating them. It uses notebook record order, not clinical chronology. No clinical inference. Prior encrypted backup format remains compatible. The current verification count is 71, including 9 new regression tests.
