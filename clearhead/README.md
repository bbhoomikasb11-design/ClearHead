# ClearHead 🌿
*Dump your thoughts. Find your clarity.*

ClearHead is a minimalist mental-clarity web application designed specifically for the overthinking mind. It provides a calm, highly private space to dump chaotic, stressful thoughts and uses Google's Gemini AI to untangle them into clear, actionable, and detached perspectives.

---

## 🌟 Features

- **Mental Chaos Untangler:** Takes raw, unstructured journal entries and categorizes them into actionable insights.
- **Structured Clarity:** Returns responses elegantly divided into four sections:
  - **In your hands** (What you can control)
  - **Let it go** (What you cannot control)
  - **The real thing** (The core underlying fear or tension)
  - **Do this next** (One single actionable step to take within 24 hours)
- **Extreme Privacy:** *"Your thoughts never leave this page."* All processing is done ephemerally via API. There are no databases, no user accounts, and no saved logs.
- **Resilient AI Strategy:** Built-in intelligent fallback loop. If the primary AI model hits a rate limit (429 Quota Error), the system gracefully cycles through four other Gemini model variations behind the scenes to ensure you always get your clarity seamlessly.
- **Zen Aesthetics:** Designed specifically to lower your heart rate. Features a deep immersive dark mode, subtle purple-blue ambient background glows, staggered CSS fade-in animations, and a literal "breathing circle" loading state.
- **Cinematic Experience:** Includes a 3-second letter-by-letter intro animation, rotating grounding quotes on load, and a smooth auto-scroll transition to your results.
- **PDF Export:** A dedicated "Save as PDF" feature bundled with a custom print stylesheet. It automatically strips away the dark UI to leave only your results perfectly formatted for stark white paper saving/printing.

---

## 🛠 Tech Stack

- **Core:** React 18 (scaffolded via Vite)
- **Styling:** CSS Modules (Vanilla CSS with dynamic CSS variables and keyframe animations)
- **AI Engine:** Google Gemini API (`gemini-2.0-flash`, `gemini-2.5-flash`, `gemini-2.0-flash-lite`, `gemini-2.5-pro`)
- **Typography:** Google Fonts (`DM Serif Display` for headings, `DM Sans` for body text)

---

## 🚀 Getting Started

1. Clone the repository to your local machine:
   ```bash
   git clone <repository-url>
   cd clearhead
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory and securely add your Google AI Studio API Key:
   ```env
   VITE_GOOGLE_API_KEY=your_api_key_here
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

---

## ❓ FAQ (Frequently Asked Questions)

**Q: Are my thoughts saved anywhere?**  
**A:** Absolutely not. ClearHead does not use a backend database. Your text is sent securely over an encrypted connection directly to the Google Gemini API for processing and is immediately discarded. Nothing is stored in local storage, cookies, or server logs. 

**Q: Why do I have to write at least 10 words?**  
**A:** To provide meaningful, accurate categorization of your worries, the AI requires enough context to understand the root cause of your stress. A few unstructured words aren't enough to properly untangle complex emotional tension.

**Q: What happens if the AI fails or is overloaded?**  
**A:** ClearHead features a highly resilient fallback system under the hood. If the primary model is busy or rate-limited due to free-tier quotas, it automatically and invisibly retries your request across 4 different fallback models. If all else fails (e.g., total network loss), a gentle, non-jarring error message will appear, and your text will remain perfectly safe in the textarea for you to try again.

**Q: How do I save my results?**  
**A:** Once your results load, you can click the `Save as PDF ⤓` button. ClearHead utilizes a custom `@media print` CSS stylesheet designed specifically to format your results cleanly onto a page, entirely removing the website UI elements and dark background for a clean export.

**Q: Why does the loading screen look like that?**  
**A:** Traditional loading spinners and fast-bouncing dots can induce subconscious anxiety. ClearHead uses a single "breathing circle" that expands and contracts at a slow, deep human breathing pace (roughly 2.5 seconds per breath) to encourage you to take a deep breath alongside it while you wait for your results.
