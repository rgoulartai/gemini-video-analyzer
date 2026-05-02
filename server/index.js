import express from 'express';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import { GoogleGenAI, createUserContent, createPartFromUri } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Configure multer for video uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'video/mp4', 'video/mpeg', 'video/mov', 'video/quicktime',
      'video/avi', 'video/x-flv', 'video/mpg', 'video/webm',
      'video/wmv', 'video/3gpp'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload a valid video file.'));
    }
  }
});

// Initialize Gemini AI client
let ai;
try {
  if (!process.env.GEMINI_API_KEY) {
    console.error('⚠️  GEMINI_API_KEY not found in environment variables');
    console.error('Please create a .env file with your API key');
  } else {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
    console.log('✓ Gemini AI client initialized');
  }
} catch (error) {
  console.error('Error initializing Gemini AI:', error.message);
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    apiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Analyze video endpoint
app.post('/api/analyze', upload.single('videoFile'), async (req, res) => {
  let uploadedFilePath = null;

  try {
    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API not configured. Please check your GEMINI_API_KEY in .env file'
      });
    }

    const { prompt, youtubeUrl, startTime, endTime, fps } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    let contents = [];
    let videoMetadata = {};

    // Build video metadata if specified
    if (startTime) videoMetadata.startOffset = startTime;
    if (endTime) videoMetadata.endOffset = endTime;
    if (fps) videoMetadata.fps = parseFloat(fps);

    // Handle YouTube URL
    if (youtubeUrl) {
      console.log('Processing YouTube URL:', youtubeUrl);

      const videoPart = {
        fileData: {
          fileUri: youtubeUrl,
        }
      };

      if (Object.keys(videoMetadata).length > 0) {
        videoPart.videoMetadata = videoMetadata;
      }

      contents = [videoPart, { text: prompt }];
    }
    // Handle uploaded file
    else if (req.file) {
      uploadedFilePath = req.file.path;
      console.log('Processing uploaded file:', uploadedFilePath);

      // Read file as base64 for inline data
      const videoBuffer = await fs.readFile(uploadedFilePath);
      const base64Video = videoBuffer.toString('base64');

      const videoPart = {
        inlineData: {
          mimeType: req.file.mimetype,
          data: base64Video,
        }
      };

      if (Object.keys(videoMetadata).length > 0) {
        videoPart.videoMetadata = videoMetadata;
      }

      contents = [videoPart, { text: prompt }];
    } else {
      return res.status(400).json({
        error: 'Either a video file or YouTube URL is required'
      });
    }

    console.log('Sending request to Gemini API...');

    // Generate content with Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: contents,
    });

    console.log('✓ Received response from Gemini API');

    res.json({
      success: true,
      result: response.text,
      metadata: {
        model: 'gemini-2.0-flash-exp',
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error analyzing video:', error);

    let errorMessage = 'Failed to analyze video';
    if (error.message) {
      errorMessage += ': ' + error.message;
    }

    res.status(500).json({
      error: errorMessage,
      details: error.toString()
    });
  } finally {
    // Clean up uploaded file
    if (uploadedFilePath) {
      try {
        await fs.unlink(uploadedFilePath);
        console.log('✓ Cleaned up uploaded file');
      } catch (err) {
        console.error('Error cleaning up file:', err);
      }
    }
  }
});

// Upload to File API endpoint (for larger files)
app.post('/api/upload-file', upload.single('videoFile'), async (req, res) => {
  let uploadedFilePath = null;

  try {
    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API not configured'
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Video file is required' });
    }

    uploadedFilePath = req.file.path;
    console.log('Uploading file to Gemini File API:', uploadedFilePath);

    // Upload file using File API
    const uploadedFile = await ai.files.upload({
      file: uploadedFilePath,
      config: { mimeType: req.file.mimetype }
    });

    console.log('✓ File uploaded to Gemini File API');

    res.json({
      success: true,
      fileUri: uploadedFile.uri,
      mimeType: uploadedFile.mimeType,
      name: uploadedFile.name
    });

  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({
      error: 'Failed to upload file: ' + error.message
    });
  } finally {
    // Clean up local file
    if (uploadedFilePath) {
      try {
        await fs.unlink(uploadedFilePath);
      } catch (err) {
        console.error('Error cleaning up file:', err);
      }
    }
  }
});

// Analyze with File API URI
app.post('/api/analyze-file-uri', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API not configured'
      });
    }

    const { prompt, fileUri, mimeType } = req.body;

    if (!prompt || !fileUri) {
      return res.status(400).json({
        error: 'Prompt and fileUri are required'
      });
    }

    console.log('Analyzing file from URI:', fileUri);

    const contents = createUserContent([
      createPartFromUri(fileUri, mimeType || 'video/mp4'),
      prompt
    ]);

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: contents,
    });

    res.json({
      success: true,
      result: response.text
    });

  } catch (error) {
    console.error('Error analyzing file URI:', error);
    res.status(500).json({
      error: 'Failed to analyze video: ' + error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Gemini Video Analyzer Server`);
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🔑 API Key configured: ${!!process.env.GEMINI_API_KEY}`);
  console.log(`\nPress Ctrl+C to stop\n`);
});
