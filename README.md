# Games News

A modern web application built with Astro and React that provides comprehensive gaming information using the RAWG API. Features include game listings, genre browsing, platform details, publisher information, store availability, and AI-powered narration for game descriptions.

## Features

- **Game Discovery**: Browse trending games with detailed information
- **Category Exploration**: Explore games by genres, platforms, publishers, stores, and tags
- **AI Narration**: Generate engaging narrations for games using Google Gemini AI
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS
- **Translation Support**: Multilingual support for game descriptions
- **Caching System**: Efficient data caching for improved performance
- **Dynamic Routing**: RESTful API endpoints for various game categories

## Tech Stack

- **Frontend**: Astro, React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Astro API routes (Node.js)
- **AI Integration**: Google Gemini AI
- **External APIs**: RAWG Video Games Database API
- **Build Tool**: Vite

## Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- RAWG API key (get one from [RAWG.io](https://rawg.io/apidocs))
- Google Gemini API key (get one from [Google AI Studio](https://makersuite.google.com/app/apikey))

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd games-news
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your API keys:
   ```env
   RAWG_API_KEY=your_rawg_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:4321`

## Usage

### Browsing Games
- Visit the homepage to see trending games
- Use the topic selector to browse different categories (games, genres, platforms, publishers, stores, tags)
- Click on games to view detailed information

### AI Narration
- The application can generate narrations for games using AI
- Narrations are cached in the `generated_comments/` directory for performance

### API Endpoints

#### GET `/api/rawg/[category]`
Fetches data from RAWG API for the specified category.

**Parameters:**
- `category`: One of `games`, `genres`, `platforms`, `publishers`, `stores`, `tags`

**Example:**
```bash
curl http://localhost:4321/api/rawg/games
```

#### POST `/api/narrate`
Generates AI narration for a game.

**Request Body:**
```json
{
  "prompt": "Game description or context",
  "title": "Game Title",
  "id": "unique-game-id"
}
```

#### POST `/api/rawg`
Handles caching and processing of game data.

## Project Structure

```
/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ContentGames.tsx
│   │   ├── ContentGenres.tsx
│   │   ├── ContentPlatforms.tsx
│   │   ├── ContentPublishers.tsx
│   │   ├── ContentStores.tsx
│   │   ├── ContentTags.tsx
│   │   ├── Footer.tsx
│   │   ├── Hero.tsx
│   │   ├── HeroContent.tsx
│   │   └── Sidebar.astro
│   ├── hooks/
│   │   ├── useRawgData.ts
│   │   ├── useTranslateText.ts
│   │   └── useTranslatorInit.ts
│   ├── layouts/
│   │   └── Layout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   └── api/
│   │       ├── narrate.ts
│   │       ├── rawg.ts
│   │       └── rawg/
│   │           └── [category]/
│   │               ├── [id].ts
│   │               └── index.ts
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── README.md
```

## Build and Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy
The built files in the `dist/` directory can be deployed to any static hosting service like Vercel, Netlify, or GitHub Pages.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `RAWG_API_KEY` | API key for RAWG Video Games Database | Yes |
| `GEMINI_API_KEY` | API key for Google Gemini AI | Yes |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [RAWG Video Games Database](https://rawg.io/) for game data
- [Google Gemini AI](https://ai.google.dev/) for AI narration
- [Astro](https://astro.build/) for the web framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
