# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository contains a full-stack web application for analyzing videos using Google's Gemini API. The application demonstrates practical implementation of Gemini's video understanding capabilities with a user-friendly interface.

## Current State

- **Type**: Full-stack Node.js web application
- **Stack**: Node.js + Express backend, vanilla JavaScript frontend
- **Status**: Ready for local deployment
- **Git Repository**: Not yet initialized

## Project Structure

```
.
├── server/
│   └── index.js          # Express server with Gemini API integration
├── public/
│   ├── index.html        # Main web interface
│   ├── styles.css        # Modern, responsive styling
│   └── app.js            # Frontend JavaScript logic
├── uploads/              # Temporary video file storage (auto-created)
├── video_understanding.md # Original API documentation
├── CLAUDE.md             # This file
├── README.md             # Setup and usage instructions
├── package.json          # Node.js dependencies
├── .env.example          # Environment variable template
└── .gitignore           # Git ignore patterns
```

## Key Features

1. **Video Input Methods**
   - Local video file upload (up to 20MB)
   - YouTube URL processing
   - Drag-and-drop file interface

2. **Analysis Capabilities**
   - Video summarization
   - Quiz generation from video content
   - Detailed event extraction with timestamps
   - Custom prompt support
   - Timestamp-specific questioning

3. **Advanced Options**
   - Video clipping (start/end times)
   - Custom frame rate sampling
   - Configurable analysis parameters

4. **API Endpoints**
   - `POST /api/analyze` - Analyze video with inline data or YouTube URL
   - `POST /api/upload-file` - Upload to Gemini File API for large files
   - `POST /api/analyze-file-uri` - Analyze using File API URI
   - `GET /api/health` - Health check and API status

## Technology Stack

- **Backend**: Express.js 4.x
- **Frontend**: Vanilla JavaScript (no frameworks)
- **AI Integration**: Google Gemini 2.0 Flash (via @google/genai SDK)
- **File Handling**: Multer for multipart/form-data
- **Styling**: Custom CSS with modern design patterns

## Setup Requirements

1. Node.js 18+ installed
2. Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
3. Environment variables configured in `.env` file

## Running the Application

1. Install dependencies: `npm install`
2. Configure `.env` with GEMINI_API_KEY
3. Start server: `npm start` (or `npm run dev` for auto-reload)
4. Access at `http://localhost:3000`

## Development Notes

- Server uses ES modules (type: "module" in package.json)
- Uploaded files are automatically cleaned up after processing
- File size limit: 20MB for inline processing
- Default frame rate: 1 FPS (configurable)
- Model: gemini-2.0-flash-exp (latest)

## Reference Documentation

The [video_understanding.md](video_understanding.md) file contains comprehensive API documentation with examples in multiple languages:
- Python (using `google.genai` client)
- JavaScript (using `@google/genai`)
- Go (using `google.golang.org/genai`)
- REST API (curl examples)

Topics include:
- Video upload methods (File API, inline data, YouTube URLs)
- Timestamp referencing in videos
- Video clipping and custom frame rate sampling
- Supported video formats and technical specifications
