# Writing Course Application

IELTS o'qituvchilari uchun essay review va feedback berish platformasi.

## 🚀 Features

### Teacher (O'qituvchi)

- ✅ Barcha studentlarning esselarini ko'rish
- ✅ Essaylarni to'liq o'qib chiqish
- ✅ Band score (0-9) berish
- ✅ Detal feedback yozish
- ✅ Statistics ko'rish
- ✅ Search va filter qilish

### Student (O'quvchi)

- ✅ Essay yozib yuborish
- ✅ O'z esselarini ko'rish
- ✅ Teacher feedback'ini o'qish
- ✅ Progress tracking
- ✅ Leaderboard ko'rish

## 📱 Responsive Design

- ✅ Mobile (telefon) - to'liq ishlaydi
- ✅ Tablet - to'liq ishlaydi
- ✅ Desktop - to'liq ishlaydi

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Icons**: Lucide-react
- **Authentication**: Clerk (Google login)
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts (ready for use)

## 📦 Installation

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Setup Supabase:

   - Run `supabase-schema.sql` in Supabase SQL Editor
   - See `SUPABASE_SETUP.md` for details

4. Setup Teacher:

   - See `TEACHER_SETUP.md` for teacher role setup

5. Start dev server:

```bash
npm run dev
```

## 📚 Documentation

- `SUPABASE_SETUP.md` - Supabase setup guide
- `TEACHER_SETUP.md` - Teacher role setup guide
- `SETUP.md` - Technical setup details

## 🎯 Usage

1. **Teacher** login qiladi → Teacher Dashboard'da barcha esselarni ko'radi
2. **Student** login qiladi → Essay yozib yuboradi
3. **Teacher** essayni o'qib, baho va feedback beradi
4. **Student** feedback'ni ko'radi va o'rganadi

## 📝 Notes

- Barcha ma'lumotlar Supabase'da saqlanadi
- Real-time updates (refresh qilganda yangilanadi)
- Mobile-first responsive design
- Clean, minimal, academic design
