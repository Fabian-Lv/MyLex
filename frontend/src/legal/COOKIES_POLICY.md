# Cookies & Local Storage Policy for MyLex

**Last Updated:** November 26, 2026

This policy explains how **MyLex** uses cookies and browser storage (`localStorage`) when you visit our web application or use our integrated services.

---

## 1. Essential Session Cookies

MyLex uses strictly necessary HTTP cookies to keep your session secure and authenticated:

* **`access_token`** (`HttpOnly`, `Secure`, `SameSite=None`): Authenticates API requests while you are signed in.
* **`refresh_token`** (`HttpOnly`, `Secure`, `SameSite=None`, path `/auth/refresh`): Allows your session to be renewed safely without requiring repeated logins.

Because these cookies are strictly necessary to deliver the authentication you explicitly request, they cannot be turned off inside the Service while logged in. Logging out removes them immediately.

---

## 2. Browser Local Storage Preferences

To remember your personal study settings locally in your browser without tracking you across external websites, MyLex stores lightweight preference keys in `localStorage`:

* **`mylex_user`**: Cached non-sensitive display metadata (username, tier, preferences) for fast UI loading.
* **`ai_language`**: Your chosen language for AI grammar explanations and responses (`en` / `es`).
* **`mylex_tts_voice`**: The Text-to-Speech voice you selected and previewed in **Settings**.
* **`mylex_dict_audioLang` & `mylex_dict_useAIContext`**: Your dictionary pronunciation and context preferences.
* **`mylex_cookie_consent`**: Records that you dismissed/acknowledged our cookie notice banner.

---

## 3. Third-Party Cookies & External Services

When interacting with specific optional features, third-party providers may set cookies or process request metadata under their own policies:

* **Google Identity Services (Google Login):** Used only if you click "Continue with Google" to authenticate.
* **Stripe:** Used only when navigating to Stripe Checkout or managing subscription billing.
* **Google Fonts:** Loads typography (`ADLaM Display`) cleanly across devices.

MyLex does **not** use advertising cookies, behavioral ad retargeting, or third-party tracking pixels.

---

## 4. Managing Cookies & Storage

You can clear or block cookies and `localStorage` at any time through your browser settings. Please note that blocking strictly necessary cookies (`access_token`, `refresh_token`) will prevent login sessions from persisting.

For questions, contact **[fabianalessandroluna@gmail.com]**.
