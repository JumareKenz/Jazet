# Jazet 🎩

> **Premium Fits, Designed by You. Delivered to Your Door.**

Jazet is a fully contactless, AI-powered custom traditional clothing platform. Customers design completely personalized Agbadas, Jallabiyas, Kaftans, Dashikis, Senators, and more — through an intelligent AI stylist — get measured via live body scan or photo upload, pay securely, and receive their custom garment at their door. No tailor visits. No market runs. No physical contact unless requested.

---

## ✨ What Makes Jazet Different

| Feature | Description |
|--------|-------------|
| 🤖 **AI Style Concierge** | Chat naturally, browse inspiration, or take a style quiz — all three feed one intelligent design engine |
| 📸 **AI Body Measurement** | Live camera scan or photo upload extracts precise measurements automatically |
| 🪄 **Virtual Try-On** | See yourself wearing your exact custom design before you pay |
| 🎨 **Infinite Personalization** | Fabric, embroidery, color blocking, pattern mixing, monograms, tailor notes |
| 📦 **Zero Contact Delivery** | Fully contactless pipeline from design to doorstep |
| 🔁 **Measurement Passport** | Measurements saved permanently — reorder in 2 taps forever |

---

## 🛍️ The Customer Journey

```
1. DESIGN    → Chat with AI stylist / Browse inspiration / Take style quiz
                 ↓ All three feed the same AI Design Engine
2. PREVIEW   → AI generates a realistic render of YOU wearing YOUR design
3. MEASURE   → Live body scan or photo upload → AI extracts all measurements
4. PAY       → Secure checkout via Paystack (card, transfer, USSD)
5. PRODUCE   → Order routed to certified tailor with full design spec
6. TRACK     → Real-time production tracker: Cut → Sewn → QC → Shipped
7. RECEIVE   → Doorstep delivery. Confirm in app. Done.
```

---

## 🤖 AI Design System — Three Ways to Design, One Engine

### 💬 Chat with the AI Stylist
Customer types naturally:
> *"I want something royal for a wedding. Deep blue, heavy gold embroidery, very dramatic"*

The AI asks smart one-at-a-time follow-up questions, makes suggestions, and builds the design behind the scenes.

### 📸 Browse & React (Inspiration First)
- Scroll through curated traditional outfit inspiration
- Tap what you love
- AI learns your taste and generates a custom design from your reactions
- Refine further via chat

### 🎯 Style Quiz
Five simple screens, one at a time:
- What's the occasion?
- Pick a vibe (mood images)
- Favourite color family?
- How bold should the embroidery be?
- Any personal touches?

AI generates the design. Customer can regenerate or tweak via chat.

**All three methods converge into one AI design engine. Customers can freely mix and switch between them.**

---

## 🎨 What Customers Can Personalize

- **Garment type** — Agbada, Kaftan, Jallabiya, Dashiki, Senator, Babariga, and more
- **Fabric** — Ankara, Aso-Oke, Swiss voile, Lace, Adire, Brocade, imported fabrics (visual library with texture close-ups)
- **Custom fabric upload** — already have fabric? Just upload a photo, we handle the sewing
- **Color & pattern** — solid, color blocking, pattern mixing across panels
- **Embroidery** — style, placement, thread colors, density
- **Monogram / name inscription** — font, position, size
- **Neckline** — round, V, mandarin, kaftan split
- **Sleeve style** — long, short, bell, fitted, sleeveless
- **Garment length** — knee, ankle, floor
- **Lining color** — inner fabric choice
- **Appliqué & decorative accents**
- **Personal note to tailor** — any special instruction in their own words

---

## 📏 AI Measurement System

### 🎥 Live Body Scan *(Flagship)*
- Opens device camera in browser — no app download needed
- Real-time pose detection guides the customer to turn slowly
- AI captures all measurements in under 60 seconds
- Customer reviews and confirms

### 📸 Photo Upload
- Upload front + side photo
- TensorFlow.js MoveNet detects 17 body keypoints
- Calculates: chest, waist, hips, shoulder width, sleeve length, garment length, neck, arm hole, wrist, thigh

### ✍️ Manual Entry
- Fallback for customers who already know their measurements
- Guided form with clear diagrams

### 🪪 Measurement Passport
- All measurements saved permanently to the customer's profile
- Reused on every future order — zero re-measurement needed
- Shareable for family orders (add spouse, children, parents)

---

## 👔 Virtual Try-On

1. Customer's photo is captured during the scan/upload step
2. AI design engine finishes generating their garment design
3. Generative AI renders the customer **actually wearing their exact design**
4. They can tweak any detail and re-render instantly
5. Final preview is shareable — built-in social sharing to WhatsApp and Instagram

---

## 🧵 Tailor & Production System

- Orders routed automatically to available **Jazet Certified Tailors**
- Tailor receives a complete digital spec: measurements, fabric, design diagrams, reference images, personal notes
- Customer tracks production in real time: **Cut → Sewn → Quality Check → Ready to Ship**
- Customer and tailor communicate through the app — no personal contact exchange
- If fit issue on delivery: **one free alteration**, courier collects and returns

---

## 💳 Payment

Jazet integrates **Paystack** for secure Nigerian payments:
- Card, bank transfer, USSD, Pay with Bank
- Full order summary shown before payment
- Instant confirmation via WhatsApp + email
- Payment held in escrow, released to tailor on delivery confirmation

---

## 🚚 Delivery

Logistics partners: **Kwik, GIG Logistics, Sendbox**
- Real-time delivery tracking in app
- Customer confirms receipt in app
- Physical contact only if customer requests home fitting (premium option, extra fee)

---

## 💰 Revenue Model

| Stream | Detail |
|--------|--------|
| Per-order margin | Fabric markup + 15–20% tailor commission |
| Express delivery fee | Priority production + faster shipping |
| Premium fabric upsell | Imported lace, Swiss voile, top-tier Aso-Oke |
| Group / Aso-Ebi orders | Bulk event orders — organizer earns loyalty points |
| Corporate orders | Branded Aso-Ebi for companies and events |
| Tailor Pro dashboard | ₦5,000/month SaaS for advanced tailor tools |

---

## 🔁 Customer Retention

- **Measurement Passport** — their data lives here; they won't go elsewhere
- **Reorder in 2 taps** — same design, new fabric, instantly
- **Occasion Engine** — Jazet reminds you 3 weeks before your anniversary, Eid, Christmas, etc.
- **Loyalty points** — redeemable for free embroidery, fabric upgrades, express delivery
- **Family profiles** — add measurements for everyone, order for the whole family
- **WhatsApp-first** — repeat orders, order status, and style suggestions via WhatsApp Business API

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express, TypeScript |
| **Database** | PostgreSQL, Prisma ORM |
| **AI Measurement** | TensorFlow.js, MoveNet (runs in browser) |
| **AI Design & Try-On** | Stable Diffusion / Replicate API |
| **AI Stylist Chat** | Claude API (Anthropic) |
| **Payments** | Paystack API |
| **Messaging** | WhatsApp Business API, Twilio |
| **Logistics** | Kwik / GIG / Sendbox API |
| **Storage** | Vercel Blob / AWS S3 |
| **Auth** | JWT (JSON Web Tokens) |
| **State** | Zustand |

---

## 📁 Project Structure

```
jazet/
├── apps/
│   ├── api/                        # Node.js Express API
│   │   ├── src/
│   │   │   ├── routes/             # auth, garments, orders, tailors, designs
│   │   │   ├── services/           # paystack, storage, logistics, whatsapp
│   │   │   ├── ai/                 # measurement extraction, design generation
│   │   │   └── middleware/         # auth, validation, rate limiting
│   └── web/                        # Next.js Frontend
│       ├── src/
│       │   ├── app/                # Next.js app routes
│       │   ├── components/
│       │   │   ├── design-studio/  # Chat, Quiz, Inspiration flows
│       │   │   ├── measurement/    # Live scan, photo upload, manual
│       │   │   ├── try-on/         # Virtual try-on renderer
│       │   │   └── orders/         # Tracker, history, reorder
│       │   ├── services/           # TensorFlow, AI APIs
│       │   └── store/              # Zustand state
├── packages/
│   └── database/                   # Prisma ORM
│       └── prisma/
│           ├── schema.prisma
│           └── seed.ts
├── docker-compose.yml
└── README.md
```

---

## 📊 Database Schema — Core Entities

- **Users** — customer accounts, preferences, occasion dates
- **MeasurementPassports** — AI + manual measurements per user
- **FamilyProfiles** — additional measurements for family members
- **Garments** — product templates with configurable options
- **Fabrics** — library with textures, colors, price tiers
- **EmbroideryPatterns** — pattern library by garment type
- **Designs** — user-created designs (chat/quiz/inspiration source, full config)
- **TryOnRenders** — generated preview images per design
- **Orders** — purchase orders with production status tracking
- **Tailors** — artisan profiles, capacity, ratings, certifications
- **DeliveryTracking** — logistics provider integration per order
- **LoyaltyPoints** — earned and redeemed points per user
- **OccasionReminders** — user-defined events for proactive outreach

---

## 🚀 Quick Start

### Docker (Recommended)
```bash
git clone https://github.com/yourusername/jazet.git
cd jazet
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Open:
- 🌐 Web App: http://localhost:3000
- 🔌 API: http://localhost:4000
- 🗄️ Database: postgresql://jazet:jazet_dev_password@localhost:5432/jazet

### Local Development
```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cd packages/database && npx prisma migrate dev && npx prisma db seed
# Terminal 1:
cd apps/api && npm run dev
# Terminal 2:
cd apps/web && npm run dev
```

### Required Environment Variables
```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-super-secret-key
PAYSTACK_SECRET_KEY=sk_live_...
PAYSTACK_PUBLIC_KEY=pk_live_...
ANTHROPIC_API_KEY=sk-ant-...
REPLICATE_API_TOKEN=...
WHATSAPP_API_TOKEN=...
BLOB_READ_WRITE_TOKEN=...
FRONTEND_URL=https://jazet.ng
```

---

## 🔮 Roadmap

- [x] AI chat-based garment designer
- [x] Live body scan measurement
- [x] Virtual try-on (generative AI)
- [x] Measurement Passport
- [ ] WhatsApp order bot
- [ ] Tailor Pro dashboard
- [ ] Group / Aso-Ebi order flow
- [ ] Occasion reminder engine
- [ ] Corporate Aso-Ebi portal
- [ ] iOS & Android apps (React Native)
- [ ] AI model fine-tuned on African body types and traditional garments
- [ ] Multi-currency & international shipping
- [ ] 3D garment visualization (Three.js)
- [ ] Fabric marketplace (customers browse & buy fabric directly)

---

## 🧪 Testing
```bash
cd apps/api && npm test
cd apps/web && npm test
cd apps/web && npx playwright test
```

---

## 🚢 Deployment

```bash
# Docker production
docker build -t jazet:latest .
docker run -p 3000:3000 -p 4000:4000 jazet:latest

# Frontend → Vercel
cd apps/web && vercel --prod

# API → Railway / Render
# Connect repo → set env vars → deploy
```

---

## 📜 License
MIT License — see [LICENSE](LICENSE)

## 💬 Support
- 📧 Email: support@jazet.ng
- 💬 WhatsApp: +234 XXX XXX XXXX
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/jazet/issues)

---

**Made with ❤️ in Lagos, Nigeria 🇳🇬**
> *No tailor visits. No market runs. Just open your door.*
