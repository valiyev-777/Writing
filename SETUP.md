# Writing Course Application - Setup Guide

## 🚀 Tech Stack

### Frontend

- **React + TypeScript** - Main framework
- **Vite** - Build tool and dev server
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - Component library (Card, Table, Dialog, Badge, Progress)
- **Recharts** - Charts for student progress
- **Lucide-react** - Icons

### Authentication

- **Clerk** - Authentication with Google login
  - Role management (teacher/student)
  - Free plan up to 10k users

### Backend & Database

- **Supabase** - PostgreSQL database with real-time API
  - Row-Level Security (RLS) enabled
  - File storage support
  - Automatic triggers for statistics

## 📦 Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables (create `.env` file):

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Set up Supabase database:

   - Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
   - This creates tables, indexes, RLS policies, and triggers

4. Start development server:

```bash
npm run dev
```

## 🗄️ Database Schema

### Tables

- **students** - User information with role (student/teacher)
- **essays** - Essay submissions with feedback and band scores

### Features

- Row-Level Security (RLS) policies
- Automatic student statistics updates
- Indexes for performance
- Timestamp triggers

## 🎨 Components

### shadcn/ui Components Used

- `Card` - For dashboard widgets and content cards
- `Table` - For essay lists and leaderboards
- `Dialog` - For review modals
- `Badge` - For status indicators
- `Progress` - For progress bars

### Icons

All icons use **Lucide-react** instead of emojis for better consistency.

## 📊 Charts

**Recharts** is integrated for:

- Student progress visualization
- Score trends
- Essay submission history

## 🔐 Security

- **Clerk** handles authentication
- **Supabase RLS** ensures users can only access their own data
- Teachers can view all essays
- Students can only view their own essays

## 🚀 Next Steps

1. Update components to use shadcn/ui (in progress)
2. Add Recharts to Student Dashboard
3. Connect to Supabase for real data
4. Add file upload support for PDF/image submissions
