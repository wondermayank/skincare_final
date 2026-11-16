# 🧴 Care Helper

**A free, no-login skincare, haircare, makeup and personal-care planner.**

🔗 **Live site:** https://selfcare.wondermayank.in/

---

## About

Care Helper turns a short quiz into a personalised self-care plan. Instead of guessing which products to use and when, you answer seven quick questions about your skin, hair and preferences, and get a clear weekly routine made for you.

There is no account to create. Your profile is kept in your own browser, and you can keep more than one profile on the same device.

## What it does

### 🎯 Your personal plan
- **7-question quiz** covering skin type, skin concerns, hair type, things to avoid and your preferences
- **Weekly skincare routine** with morning and evening steps for every day of the week
- **Do's and don'ts** matched to your skin type and concerns
- **Hair wash schedule** with product picks and a step-by-step wash-day guide
- **Makeup tutorial** matched to your style: natural, office, glam or no-makeup
- **Bath & body and personal care picks**
- **Multiple profiles:** switch between people, edit your answers or start a new profile any time

### 💬 Tiny, your skincare AI
Tiny is a small, friendly AI chat assistant, available on every page through the chat button in the bottom corner. A green **"Tiny is live"** badge in the chat shows it is ready to help. Tiny answers skincare and haircare questions and knows your profile. It has a daily message limit, with a live counter showing how many messages are left.

### 🛍️ Product Library
Browse all skincare, haircare, makeup, bath and personal care products in one place, with search and category filters.

### 🔬 Ingredient Science
A searchable, plain-language guide to common skincare actives such as niacinamide, retinol, vitamin C and ceramides: what they do, who they suit and when to use them. It also includes a short FAQ.

### 🎨 Outfit Colour Finder
A bonus tool that finds your seasonal colour palette from your skin tone and undertone, with outfit pairings and styling tips.

### 📸 Progress Log
A private photo timeline for tracking your skin over time. Add a photo and an optional note, tied to the day of your routine. Photos stay on your device and are never uploaded.

## Also good to know

- 🎨 A soft, clay-style design with rounded buttons, a clean header and a footer
- 🧭 Easy navigation: header icons, a drop-down menu, a **Request file** button and a bottom dock on phones
- 👤 A profile menu in the header to switch, add or delete profiles
- 🌗 Light mode (blue) and dark mode (purple), switched with one tap
- 📱 Works on phones, tablets and desktops
- 📴 Installable as an app, and works offline once visited (the AI chat needs an internet connection)
- ♿ Accessible quiz and FAQ, with proper ARIA support
- 🆓 Completely free

## ⚠️ Disclaimer

Routines and AI replies are **general guidance, not medical or dermatological advice.** Always patch-test a new product for 48 hours before full use, and see a qualified dermatologist for skin conditions or concerns.

## 📬 Contact

- 🌐 [wondermayank.in](https://wondermayank.in)
- 📝 [Request a file or feature](https://wondermayank.in/contact)
- 📧 contact@wondermayank.indevs.in
- 🐙 [@wondermayank](https://github.com/wondermayank)

---

Made with ❤️ in India by **Wondermayank**

## v3 interface polish

- Hero image, bento start cards, "Welcome back" card and animated welcome popup on first visit
- Quiz: pill progress bar ("Step 3 of 7"), large clay answer tiles with custom skin and hair icons, review step with edit buttons, animated "Profile created" popup
- Product Library: sticky pill filters, quick-view popup, loading skeletons, empty states
- Progress Log: before/after slider (drag or arrow keys) and a timeline / grid toggle
- Toasts ("Profile switched", "Saved to your log", ...) and a popup when switching or deleting a profile
- Page fade transitions and scroll-in cards (both off when reduced motion is requested)
- Tiny chat: "Tiny is live" header, typing animation, tappable suggested questions, full-screen sheet on phones
- Custom line icons for skin types, hair types and routine steps (icons.js)
- New shared file: ui.js (toast, popup, confirm, reveal, page transitions)
