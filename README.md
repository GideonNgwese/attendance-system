# Attendance Pro - Professional Attendance Management System

A production-ready, scalable Attendance Management System built with Next.js 16, Prisma, and PostgreSQL.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **UI**: TailwindCSS + ShadCN UI
- **Auth**: NextAuth.js
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **Dates**: Day.js + Date-fns
- **Notifications**: Sonner

## Features

- **Secure Admin Authentication**: Login/Logout with protected dashboard routes.
- **Student Management**: Full CRUD operations for student records.
- **Attendance Session System**: Record attendance for any date (past, present, or future).
- **Professional Marking UI**: Bulk actions (Mark All Present/Absent) and color-coded statuses.
- **Bulk Backdated Entry**: Quickly fill attendance for a date range.
- **Analytics Dashboard**: Visual charts for weekly trends and summary statistics.
- **Student Profiles**: Individual attendance percentage and history charts.
- **Reports**: Top absent/present students and departmental summaries.
- **Export System**: Export attendance records to PDF and Excel.

## Setup Instructions

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Environment Variables**:
   Create a `.env` file in the root:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/attendance_db"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   ```
4. **Database Setup**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. **Seed the Database**:
   ```bash
   npx prisma db seed
   ```
   *Default Admin Login: admin@example.com / admin123*

6. **Run the Development Server**:
   ```bash
   npm run dev
   ```

## Deployment Instructions (Vercel)

1. **Push your code to GitHub/GitLab/Bitbucket.**
2. **Connect your repository to Vercel.**
3. **Configure Environment Variables** in Vercel Dashboard:
   - `DATABASE_URL` (Use a managed PostgreSQL like Supabase or Vercel Postgres)
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (Your production URL)
4. **Build Command**: `npx prisma generate && next build`
5. **Install Command**: `npm install`
6. **Deploy!**

## Project Structure

- `/src/app`: App Router pages and layouts.
- `/src/components`: Reusable UI and module-specific components.
- `/src/lib`: Utility functions, Prisma client, and Auth configuration.
- `/src/actions`: Server actions for database operations.
- `/src/types`: TypeScript definitions.
- `/prisma`: Database schema and seed script.
