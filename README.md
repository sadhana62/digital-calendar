# Digital Calendar: A Curated Issue of Time

A beautifully designed, editorial-style digital calendar application built for visual planning, memory archiving, and note-taking arranged with editorial calm. 

## ✨ Main Features

- **Editorial Calendar View**: Navigate through time with a curated, magazine-like interface featuring monthly hero images, specific moods, and thematic notes.
- **Interactive 3D Gallery**: Click on the monthly editorial hero image to trigger a 3D flip animation, revealing the curated mood and theme of the month.
- **Event Management**: Easily add, track, and delete calendar events. 
- **Range Selection**: Select custom date ranges and label them with a specific focus (e.g., "Study Sprint", "Trip Plan").
- **Contextual Journaling**: Add sticky notes tailored to specific timeframes—whether it's an entire month, a selected range, or a single day. Notes are visually distinct using different background tones.
- **Voice Dictation**: Seamlessly dictate your journal notes using the built-in microphone feature powered by the native Web Speech API.
- **Holiday Tracking**: View curated holidays based on the current month context.
- **Local Storage Persistence**: All your events, notes, and ranges are automatically saved to your browser's local storage so you never lose your data.
- **Theme Support**: Built-in dark and light mode toggle for a comfortable viewing experience at any time of day.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Manipulation**: [date-fns](https://date-fns.org/)

## 🚀 How to Run Locally

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher is recommended).

### Installation

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <your-repo-url>
   cd digital-calendar
   ```

2. **Install dependencies**:
   Using npm:
   ```bash
   npm install
   ```
   Or using pnpm:
   ```bash
   pnpm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open the application**:
   Open your browser and navigate to [http://localhost:3000](http://localhost:3000) to see the application in action.