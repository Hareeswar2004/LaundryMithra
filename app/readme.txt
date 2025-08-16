# Laundry Mithra

Laundry Mithra is a comprehensive platform that revolutionizes the traditional laundry experience by creating a Zomato/Swiggy-like marketplace for laundry services in Srivilliputhur.

## Features

- User authentication (register, login)
- Garment selection with wash preferences
- Flexible scheduling and time slot selection
- Real-time order tracking and confirmation
- AI-powered garment analyzer
- Customer care, delivery, and store chatbots
- Nearby store selection based on ratings and reviews
- Profile management and settings
- Multiple payment options and subscription model

## Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS, Radix UI
- **Backend:** Node.js APIs (not included in this repo)
- **AI:** OpenAI integration for chat and garment analysis
- **Other:** PostCSS, pnpm, TypeScript

## Getting Started

1. **Install dependencies:**
   ```sh
   pnpm install
   ```

2. **Run the development server:**
   ```sh
   pnpm dev
   ```

3. **Build for production:**
   ```sh
   pnpm build
   ```

## Project Structure

- `app/` – Main application pages (auth, dashboard, about, etc.)
- `components/` – UI and feature components (chat, garment analyzer, navbar, etc.)
- `hooks/` – Custom React hooks
- `lib/` – Utility libraries
- `public/` – Static assets
- `styles/` – Global and component styles

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[MIT](LICENSE)