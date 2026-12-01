Project deploy Link : https://fit-start-member-hub.lovable.app/

# Platinum Gym Unisex

A modern, responsive website for **Platinum Gym Unisex**, designed to help visitors explore gym programs, compare membership plans, calculate BMI, check opening hours, and get in touch with the gym. The application also includes account registration, sign-in, verification, and member onboarding flows powered by Supabase.

## Overview

The website brings essential gym information and member account features together in one place. It uses a dark visual theme with a fitness-focused interface and clear calls to action for joining the gym.

## Features

- **Gym landing page** – Hero section, navigation, program highlights, and contact information.
- **Fitness programs** – Sections for weight training, cardio, weight loss, and personal training.
- **Membership plans** – Displays available plans and pricing, including per-day, monthly, quarterly, personal training, and yearly options.
- **BMI calculator** – Helps visitors calculate their Body Mass Index.
- **Opening hours** – Displays the gym's weekly operating schedule.
- **FAQ section** – Answers common questions about the gym and membership.
- **Location and contact** – Includes gym location details, directions, phone contact, and WhatsApp access.
- **User authentication** – Sign-up and sign-in using Supabase Auth.
- **Email and mobile verification** – Registration flow with email OTP and mobile verification.
- **Password recovery** – Forgot-password and reset-password flows.
- **Member onboarding and profile** – Authenticated routes for onboarding and viewing a member profile.
- **Responsive interface** – Built with reusable UI components for a consistent experience across screen sizes.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript |
| Full-stack framework and routing | TanStack Start, TanStack Router |
| Styling | Tailwind CSS 4 |
| UI components | Radix UI, shadcn-style components |
| Icons | Lucide React |
| Backend services | Supabase |
| Authentication | Supabase Auth |
| Build tooling | Vite |
| Testing | Vitest, Testing Library |

## Project Structure

```text
.
├── src/
│   ├── components/
│   │   └── site/             # Gym website sections and shared components
│   ├── config/
│   │   └── gym.ts            # Gym details, plans, hours, programs and FAQs
│   ├── hooks/                # Authentication and reusable React hooks
│   ├── integrations/
│   │   └── supabase/         # Supabase client and integration code
│   ├── lib/                  # Authentication functions, validation and utilities
│   ├── routes/
│   │   ├── _authenticated/  # Protected member routes
│   │   ├── index.tsx         # Home page
│   │   ├── login.tsx         # Sign-in page
│   │   ├── signup.tsx        # Registration and verification
│   │   ├── forgot-password.tsx
│   │   └── reset-password.tsx
│   ├── styles.css
│   └── router.tsx
├── drizzle/
├── supabase/
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (a current LTS version is recommended)
- npm
- A [Supabase](https://supabase.com/) project

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

Replace `YOUR_USERNAME` and `YOUR_REPOSITORY` with your GitHub username and repository name.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and add your Supabase project credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

# Server-side Supabase configuration, if required by your deployment:
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Get the appropriate URL and publishable key from your Supabase project's API settings. Use your own project values.

**Security:** Never commit `.env` files, passwords, service-role keys, or other secrets to GitHub. Keep private keys on the server and configure production environment variables in your hosting provider.

### 4. Run the development server

```bash
npm run dev
```

Open the local URL printed in your terminal (usually `http://localhost:3000`).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run build:dev` | Creates a development-mode build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the test suite once |
| `npm run test:watch` | Runs tests in watch mode |

## Customization

Gym information is centralized in:

```text
src/config/gym.ts
```

You can update the gym name, address, contact details, membership prices, opening hours, fitness goals, programs, trainers, testimonials, and FAQs there.

Replace placeholder trainer names and testimonials with accurate information before publishing the website.

## Authentication and Supabase

The project uses Supabase Auth for account-related functionality, including registration, sign-in, verification, and password recovery.

To use these flows:

1. Create a Supabase project.
2. Add the required environment variables to your local `.env` file.
3. Configure the authentication providers and email templates in Supabase.
4. Configure phone authentication and an SMS provider if you want mobile OTP verification.
5. Set the correct local and deployed redirect URLs in your Supabase authentication settings.
6. Ensure the required Supabase tables, policies, and backend configuration are set up for the member profile and onboarding functionality.

Authentication and verification availability depends on your Supabase provider configuration.

## Testing

Run the automated tests with:

```bash
npm test
```

Run ESLint with:

```bash
npm run lint
```

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a pull request.

## License

No license has been specified yet. Add a `LICENSE` file before presenting this project as open source.

---

**Platinum Gym Unisex** – Train hard. Get stronger. Stay consistent.
