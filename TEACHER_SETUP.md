# Teacher Setup Guide

## O'qituvchini qo'shish (Setting Up Teacher)

IELTS o'qituvchisini qo'shish uchun quyidagi qadamlarni bajaring:

### 1. Supabase Database'da Teacher qo'shish

1. Supabase Dashboard'ga kiring
2. **Table Editor** → **students** jadvaliga o'ting
3. **Insert row** tugmasini bosing
4. Quyidagi ma'lumotlarni kiriting:

   - `clerk_user_id`: O'qituvchining Clerk User ID (Clerk Dashboard'dan oling)
   - `name`: O'qituvchining to'liq ismi
   - `email`: O'qituvchining email manzili
   - `role`: `teacher` (muhim!)
   - `total_essays`: `0`
   - `average_score`: bo'sh qoldiring (NULL)

5. **Save** tugmasini bosing

### 2. Clerk'da User ID topish

1. Clerk Dashboard'ga kiring: https://dashboard.clerk.com
2. **Users** bo'limiga o'ting
3. O'qituvchi user'ni toping
4. **User ID** ni nusxalang (masalan: `user_2abc123...`)

### 3. SQL orqali qo'shish (Alternativ)

Agar SQL'ni bilasangiz, SQL Editor'da quyidagi so'rovni ishlating:

```sql
INSERT INTO students (clerk_user_id, name, email, role, total_essays)
VALUES (
  'your_clerk_user_id_here',
  'Teacher Name',
  'teacher@example.com',
  'teacher',
  0
);
```

## O'qituvchi qanday ishlaydi

1. **Login**: O'qituvchi Google orqali login qiladi
2. **Dashboard**: Barcha studentlarning esselarini ko'radi
3. **Review**: Har bir essayni o'qib, baho va feedback beradi
4. **Statistics**: Jami, pending, va reviewed esselar sonini ko'radi

## Student qanday ishlaydi

1. **Login**: Student Google orqali login qiladi
2. **Submit Essay**: Essay yozib yuboradi
3. **Dashboard**: O'z esselarini va progress'ni ko'radi
4. **Feedback**: Teacher bergan feedback va bahoni ko'radi
5. **Leaderboard**: Boshqa studentlar bilan solishtirish

## Mobile Responsive

Barcha sahifalar mobil qurilmalarda to'liq ishlaydi:

- ✅ Telefon (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1024px+)

## Muhim eslatmalar

1. **Role**: Faqat `teacher` roli bo'lgan user'lar teacher dashboard'ni ko'radi
2. **Default**: Yangi user'lar avtomatik `student` roli bilan yaratiladi
3. **Security**: RLS (Row-Level Security) faqat o'z ma'lumotlarini ko'rishga ruxsat beradi
