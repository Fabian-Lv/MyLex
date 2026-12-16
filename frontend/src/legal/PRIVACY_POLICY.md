# Privacy Policy for MyLex

**Last Updated:** November 26, 2026

At **MyLex**, your privacy is a priority. This Privacy Policy explains who is responsible for your data and how we collect, use, protect, and share information when you use the MyLex web application and browser extension (hereinafter, "the Service").

---

## 1. Data Controller & Legal Identification

* **Service Name:** MyLex
* **Data Controller / Owner:** Fabian Luna (Independent Developer)
* **Contact Email:** [fabianalessandroluna@gmail.com]

---

## 2. Information We Collect

### A. Account Information
When you create an account or sign in with Google, we collect:
* Your email address and display name.
* Your age (used to verify minimum digital consent eligibility of 16+ years).
* Your encrypted/hashed password (if registering with email) or Google OAuth identifier.
* Profile preferences (bio, country, native language, target languages, level, AI response language).

### B. Usage, Learning & Voice Data
* **Vocabulary and Lists:** Words, meanings, notes, and custom lists you create.
* **Exercises, Statistics & Error Logs:** Grammar exercises, practice results, streaks, game progress, and mistake logs used for spaced repetition.
* **Writing & AI Chat Content:** Texts submitted for correction, writing documents, and chat messages with AI companions.
* **Voice & Audio Data:** When you use speech transcription (Whisper) or Speaking evaluation features, your recorded audio is transmitted to our speech-to-text processor for transcription and phonetic feedback. Audio files are processed transiently and are not stored permanently as raw recordings.
* **Extension Reading Context:** When you trigger translation or grammar analysis in the extension, only the selected text and immediate sentence context are sent to our servers. We do **not** track or store your general browsing history.

### C. Payment Information
If you subscribe to a paid tier (Pro or Premium), payments and subscriptions are processed by **Stripe**. MyLex stores only non-sensitive billing references (`stripe_customer_id`, `stripe_subscription_id`, tier status) and never accesses or stores full credit/debit card numbers.

---

## 3. Legal Basis & Purpose of Processing (GDPR)

We process personal data under the following legal bases:
1. **Performance of a Contract:** To operate your account, synchronize your vocabulary, run exercises, enforce plan usage limits, and manage paid subscriptions.
2. **Explicit Consent:** Obtained at registration for account creation and optional third-party AI processing features.
3. **Legitimate Interest:** Security monitoring, rate limiting, fraud prevention, and aggregated anonymous performance improvements (never selling personal data or exposing identifiable user content). You may object to analytics or internal recommendation improvements at any time by contacting support or deleting your account.

---

## 4. Third-Party Subprocessors & AI Providers

To deliver features of the Service, data may be processed by:
* **OpenAI / Google Gemini (AI & Speech Processing):** Processes selected texts, writing drafts, chat prompts, and speaking audio strictly to generate learning responses and transcriptions. Avoid submitting sensitive personal information (passwords, IDs, banking details) into AI prompts.
* **Stripe:** Payment checkout, subscription billing, and webhook synchronization.
* **Google Identity Services:** Authentication when signing in with Google.
* **Transactional Email Provider:** Delivers verification and password recovery emails.
* **Browser Speech Synthesis / Google Fonts / External Images Search:** Provides text-to-speech playback, typography, and optional vocabulary imagery.

---

## 5. Data Retention & Security

* **Security Measures:** HTTPS/TLS transport encryption, Bcrypt/secure password hashing, JWT tokens stored in `HttpOnly`, `Secure`, `SameSite=None` cookies, and per-endpoint rate limiting.
* **Retention:** Data is retained while your account remains active. Upon permanent deletion of your account, associated learning data, lists, logs, and profile records are removed from the database (`ON DELETE CASCADE`).

---

## 6. Your Rights & Self-Service Controls

Under applicable privacy laws (including the EU GDPR), you have the right to:
* **Access & Portability:** Export a copy of your account, profile, vocabulary lists, statistics, error logs, and writing documents in JSON format directly from **Settings > Data & Privacy**.
* **Rectification:** Edit your profile information at any time in **Profile** and **Settings**.
* **Erasure ("Right to be Forgotten"):** Permanently delete your account and associated data directly from **Settings > Data & Privacy > Delete Account** (or by emailing support).

---

## 7. Minimum Age Requirement

MyLex is intended for users aged **16 years or older** (or the applicable minimum age of digital consent in your jurisdiction). We do not knowingly collect personal data from children under this age.

---

## 8. Contact & Changes

If you have questions or privacy requests, contact:
**Email:** [fabianalessandroluna@gmail.com]

We will notify users of material updates to this Policy within the application or by email.
