<p align="center">

```
┌─────────────────────────────────────┐
│                                     │
│       [ LOGO COMING SOON ]          │
│                                     │
└─────────────────────────────────────┘
```

</p>

<h1 align="center"><strong>Acheron</strong></h1>

<p align="center">
  Turn any government letter into a clear action plan — in your language.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Palette-Crimson-B4465A?style=flat-square" alt="Crimson" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Built%20with-React%20Native-61DAFB?style=flat-square&logo=react&logoColor=white" alt="Built with React Native" />
  <img src="https://img.shields.io/badge/Powered%20by-Expo-000020?style=flat-square&logo=expo&logoColor=white" alt="Powered by Expo" />
  <img src="https://img.shields.io/badge/AI%20by-Google%20Gemini-4285F4?style=flat-square&logo=google&logoColor=white" alt="AI by Google Gemini" />
  <img src="https://img.shields.io/badge/Version-1.0.0-B4465A?style=flat-square" alt="Version 1.0.0" />
</p>

---

## Overview

Acheron is a multilingual German bureaucracy assistant that helps you understand government letters and get clear answers to administrative questions. Photograph any official document, and Acheron returns a structured action plan — deadlines, required steps, documents, and plain-language explanations — in your chosen language.

Built for residents, newcomers, and anyone navigating German administrative life without fluent bureaucratic German.

## Features

- Scan government letters via camera or photo upload
- AI-powered letter analysis with urgency, deadlines, and action checklists
- Bureaucracy Q&A chat with structured JSON responses (not raw text)
- Five languages: Deutsch, English, Turkce, Arabic, Ukrainian
- Freemium usage limits with Pro upgrade flow (payment coming soon)
- Local history of last 5 analyses with reopenable results
- Crimson design system — premium JPH ecosystem aesthetic
- Onboarding flow, splash screen, and in-app feedback with star ratings

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Mobile** | React Native, Expo SDK 54, TypeScript (strict) |
| **Navigation** | Expo Router (bottom tabs) |
| **Styling** | NativeWind (Tailwind CSS) |
| **AI** | Google Gemini API (vision + text) |
| **Storage** | AsyncStorage (local persistence) |
| **Icons** | Lucide React Native |
| **Theme** | Crimson — `src/themes/acheron.theme.ts` |

## Getting Started

**Prerequisites:** Node.js 20+, npm, and an Expo Go app or simulator.

```bash
# Clone the repository
git clone https://github.com/PhilipHim/acheron.git
cd acheron

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Fill in the values described below

# Start the development server
npm start
```

Scan the QR code with Expo Go, or press `i` for iOS simulator / `a` for Android emulator.

## Environment Variables

Create a `.env` file in the project root:

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_GEMINI_API_KEY` | Google Gemini API key for letter analysis and Q&A |

## JPH Product Studio

Acheron is part of the [JPH Product Studio](https://github.com/PhilipHim) ecosystem — a collection of thoughtfully designed, AI-powered apps built with consistent Atlas UI theming, premium UX, and intentional craft.

Each JPH product ships with its own accent palette while sharing core design tokens, loading screens, feedback flows, and onboarding patterns.

## License

MIT
