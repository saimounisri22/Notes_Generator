# Backend Setup

## Prerequisites
- Node.js installed
- MongoDB Atlas account (already connected)
- OpenAI API key

## Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your OpenAI API key:
   ```
   OPENAI_API_KEY=your_actual_openai_api_key
   ```

4. Start the server:
   ```bash
   node server.js
   ```

The server will run on http://localhost:5000

## API Endpoints
- `POST /api/generate-notes` - Generate study notes for a topic
- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get a specific note