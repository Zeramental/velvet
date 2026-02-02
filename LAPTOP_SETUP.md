# Laptop Setup Guide

Step-by-step guide for working on Velvet from your laptop.

---

## 1. Clone the Repository

```bash
git clone https://github.com/Zeramental/velvet.git
cd velvet
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. The Secret Sauce: Environment Variables

**.env.local is not in the repo** (it's gitignored for security). You must create it manually.

1. Create a file named `.env.local` in the project root.
2. Copy all keys from your main machine's `.env.local`.
3. Required variables typically include:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENROUTER_API_KEY`
   - `FAL_KEY`
   - `XAI_API_KEY`
   - `STRIPE_SECRET_KEY` (if using billing)

---

## 4. Run the App

```bash
npm run dev
```

---

## Workflow Cheat Sheet

| When | Command |
|------|---------|
| **Before starting work** | `git pull` |
| **After finishing work** | `git add .` → `git commit -m "Your message"` → `git push` |

### Quick pull before work:
```bash
git pull
```

### Quick push when done:
```bash
git add .
git commit -m "Describe your changes"
git push
```

---

## velvet-admin (Optional)

If you need the admin dashboard:

```bash
cd velvet-admin
npm install
```

Create `velvet-admin/.env.local` with the same Supabase keys plus `SUPABASE_SERVICE_ROLE_KEY`.
