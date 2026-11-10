# BantenPedia Web

Frontend web application for BantenPedia built with Next.js, React, Tailwind CSS, and Lucide Icons.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build & Production

To create a production build:
```bash
npm run build
```

To start the production server:
```bash
npm run start
```

## Project Structure

```text
src/
├── app/
│   ├── globals.css              # Global styles & Tailwind configuration
│   ├── layout.tsx               # Root layout (Fonts: Outfit & Nanum Myeongjo)
│   ├── page.tsx                 # Root landing page
│   └── landing/
│       └── components/          # Landing page specific components
│           └── hero/
│               └── HeroSection.tsx
public/
├── assets/                      # Documents, fonts, and other static assets
└── images/                      # Image assets (e.g. flower.png)
```

## Guidelines

- Follow design specs in `page_guidelines/`
- Adhere to clean code principles in `docs/cleancode.md`
