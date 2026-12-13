This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The signup page sends registrations through a same-origin Next.js route to the Switch Mantra backend at `http://localhost:8080`. Set `SWITCHMANTRA_API_URL` in the UI server environment if your backend uses a different base URL.

The `/login` page sends credentials to the backend login endpoint and forwards its session cookie to the browser.

Before starting the backend, apply the manual migrations in order: V2 signup fields, V3 dashboard profile fields, V4 mentor catalog/bookings, and V5 mentor public IDs. Restart the backend after applying migrations and after changing backend code. The signup form requires a 10-digit Indian mobile number and work status; SMS/email/WhatsApp updates are opt-in.

Google signup is shown as an unavailable option until Google OAuth is configured in the backend.

The mentor directory currently contains sample profiles and generated India Standard Time slots. Booking creates a persisted `DUMMY_PENDING` request only; it does not charge the user or confirm a session. Do not treat this as payment verification. Razorpay checkout, mentor account onboarding, Teams meeting generation, chat, and scheduled reminders still require their integrations and are not active.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
