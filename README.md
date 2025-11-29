# Sabji Picker App 🥗

A fun, interactive web app to randomly pick vegetable dishes (sabjis) with features like favorites, categories, search, and history tracking!

## Features ✨

- 🎲 **Random Sabji Picker** - Get a random vegetable dish suggestion
- ⭐ **Favorites** - Mark your favorite sabjis
- 🏷️ **Categories** - Organize by curry, dry, dal, paneer, mixed, etc.
- 🔍 **Search & Filter** - Find sabjis quickly
- 📜 **History Tracking** - See your recent picks
- 🚫 **Exclude Recent** - Avoid repeating the same dishes
- ✏️ **Edit & Delete** - Manage your sabji collection
- 🌙 **Dark/Light Mode** - Comfortable viewing anytime
- 📱 **Fully Responsive** - Works great on all devices

## Tech Stack 🛠️

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: PostgreSQL (Neon)
- **Deployment**: Netlify

## Getting Started 🚀

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### Installation

1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/sabji-picker-app.git
cd sabji-picker-app
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env.local` file:
```
DATABASE_URL=your_neon_postgresql_connection_string
```

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Deployment on Netlify 🌐

1. Push your code to GitHub
2. Go to [Netlify](https://netlify.com) and sign in
3. Click "New site from Git"
4. Connect your GitHub repository
5. Add environment variable:
   - Key: `DATABASE_URL`
   - Value: Your Neon PostgreSQL connection string
6. Deploy!

## Environment Variables

- `DATABASE_URL` - Your PostgreSQL database connection string (from Neon)

## Project Structure

```
sabji-picker-app/
├── app/
│   ├── api/sabji/          # API routes
│   ├── all-sabjis/         # View all sabjis page
│   ├── history/            # Pick history page
│   ├── upload/             # Add new sabji page
│   ├── lib/                # Data logic
│   └── page.tsx            # Main picker page
├── components/             # Reusable UI components
├── lib/                    # Database connection
└── public/                 # Static assets
```

## Contributing

Pull requests are welcome! For major changes, please open an issue first.

## License

MIT

---

Made with ❤️ for sabji lovers everywhere!
