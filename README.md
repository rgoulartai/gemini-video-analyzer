# Gemini Video Analyzer

A web application for analyzing videos using Google's Gemini API. Upload videos, provide YouTube URLs, and get AI-powered insights including summaries, timestamp-specific analysis, and detailed content extraction.

## Features

- **Multiple Video Input Methods**
  - Upload local video files (MP4, AVI, MOV, WebM, etc.)
  - Analyze YouTube videos via URL
  - Support for videos up to 20MB for inline processing

- **AI-Powered Analysis**
  - Video summarization
  - Timestamp-specific questions
  - Detailed event extraction with audio/visual descriptions
  - Custom prompts for specific analysis needs

- **Video Processing Options**
  - Video clipping (specify start/end times)
  - Custom frame rate sampling
  - Support for multiple video formats

## Prerequisites

- Node.js 18 or higher
- Google Gemini API key (get one at [Google AI Studio](https://aistudio.google.com/app/apikey))

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Add your Gemini API key to the `.env` file:
```
GEMINI_API_KEY=your_actual_api_key_here
PORT=3000
```

## Usage

1. Start the server:
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Choose your input method:
   - **Upload Video**: Select a local video file (max 20MB)
   - **YouTube URL**: Paste a YouTube video URL

4. Select an analysis type or enter a custom prompt

5. Click "Analyze Video" and wait for the AI response

## Supported Video Formats

- MP4 (video/mp4)
- MPEG (video/mpeg)
- MOV (video/mov)
- AVI (video/avi)
- FLV (video/x-flv)
- MPG (video/mpg)
- WebM (video/webm)
- WMV (video/wmv)
- 3GPP (video/3gpp)

## API Endpoints

### POST /api/analyze
Analyze a video with a custom prompt

**Request Body:**
```json
{
  "prompt": "Your analysis prompt",
  "videoFile": "uploaded file",
  "youtubeUrl": "https://youtube.com/...",
  "startTime": "optional start time (e.g., 10s)",
  "endTime": "optional end time (e.g., 60s)",
  "fps": "optional frame rate (default: 1)"
}
```

## Technical Details

- Videos are processed at 1 frame per second by default
- Audio is processed at 1Kbps single channel
- Each second of video uses approximately 300 tokens at default resolution
- Maximum context window supports up to 1 hour of video at default resolution

## Limitations

- YouTube URL feature is in preview
- Free tier: Maximum 8 hours of YouTube video per day
- File uploads limited to 20MB for inline processing
- Only public YouTube videos are supported (no private/unlisted)

## Project Structure

```
.
├── server/
│   └── index.js          # Express server and API routes
├── public/
│   ├── index.html        # Web interface
│   ├── styles.css        # Styling
│   └── app.js            # Frontend JavaScript
├── uploads/              # Temporary video storage
├── .env                  # Environment variables (not in git)
├── .env.example          # Example environment variables
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## License

MIT
