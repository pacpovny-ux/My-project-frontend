# TaskFlow (frontend)

Next.js (App Router), React, Tailwind CSS, Framer Motion, Lucide.

    npm install
    cp .env.local.example .env.local    # paste NEXT_PUBLIC_GOOGLE_CLIENT_ID
    npm run dev                         # http://localhost:3000

Start the API first (see ../backend/README.md). Accounts, sign-in and Google sign-in use the API.
Tasks are still stored in this browser's localStorage.
