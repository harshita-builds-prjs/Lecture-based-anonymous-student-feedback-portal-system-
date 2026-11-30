# Anonymous Student Feedback Portal

A web-based student feedback management platform designed to simplify feedback collection, improve communication between students and educators, and provide meaningful insights through dedicated dashboards and analytics.

The platform enables students to submit feedback, teachers to review feedback insights, and administrators to manage users and monitor platform activities.

## Key Features

### Student Portal
- Student registration and authentication.
- Anonymous feedback submission.
- Structured feedback forms.
- Feedback submission history.
- Dedicated student dashboard.

### Teacher Portal
- Dedicated teacher dashboard.
- Access to student feedback and responses.
- Teacher analytics and feedback insights.
- Aspect-wise progress tracking.
- Visual representation of feedback data.

### Admin Portal
- Centralised administration dashboard.
- User management.
- Flagged feedback and review management.
- Monitoring of platform activities.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type-safe application development |
| CSS | Interface styling |
| Supabase | Backend services, database and authentication |
| Chart.js | Data visualisation |
| Vite | Development server and build tool |

## Project Structure

```text
feedback-portal/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── lib/
│   ├── pages/
│   ├── App.tsx
│   ├── App.css
│   └── index.css
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── vite.config.ts
```

## Getting Started

### Prerequisites
- Node.js
- npm
- A configured Supabase project

### Installation

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Navigate to the project directory:

```bash
cd feedback-portal
```

3. Install dependencies:

```bash
npm install
```

4. Configure environment variables.

Create a `.env` file in the root directory and add your Supabase project credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

## Backend Configuration

The application uses Supabase as its cloud-hosted backend service for database connectivity and authentication.

A configured Supabase project and the required environment variables are needed to run the application correctly. No local database installation is required.

## Security Note

Environment variables containing project credentials are excluded from version control. Never commit your actual `.env` file or private service-role keys.

## Project Purpose

The project aims to provide a structured and accessible digital feedback environment where student opinions can be collected and organised, educators can gain insights from feedback, and administrators can oversee platform operations.