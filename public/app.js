// DOM Elements
const uploadMethodBtn = document.querySelector('[data-method="upload"]');
const youtubeMethodBtn = document.querySelector('[data-method="youtube"]');
const uploadSection = document.getElementById('upload-section');
const youtubeSection = document.getElementById('youtube-section');
const videoFileInput = document.getElementById('videoFile');
const fileNameDisplay = document.getElementById('file-name');
const youtubeUrlInput = document.getElementById('youtubeUrl');
const analysisTypeSelect = document.getElementById('analysisType');
const customPromptTextarea = document.getElementById('customPrompt');
const toggleAdvancedBtn = document.getElementById('toggleAdvanced');
const advancedPanel = document.getElementById('advancedPanel');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsCard = document.getElementById('resultsCard');
const resultsDiv = document.getElementById('results');
const errorCard = document.getElementById('errorCard');
const errorDiv = document.getElementById('error');
const copyBtn = document.getElementById('copyBtn');
const startTimeInput = document.getElementById('startTime');
const endTimeInput = document.getElementById('endTime');
const fpsInput = document.getElementById('fps');

// State
let currentMethod = 'upload';
let selectedFile = null;

// Predefined prompts
const promptTemplates = {
    summarize: 'Summarize this video. Then create a quiz with an answer key based on the information in this video.',
    quiz: 'Create a comprehensive quiz with 10 questions and an answer key based on the content of this video.',
    detailed: 'Describe the key events in this video, providing both audio and visual details. Include timestamps for salient moments.',
    timestamp: 'What are the examples given at 00:05 and 00:10 supposed to show us?'
};

// Event Listeners
uploadMethodBtn.addEventListener('click', () => switchMethod('upload'));
youtubeMethodBtn.addEventListener('click', () => switchMethod('youtube'));

videoFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        selectedFile = file;
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        fileNameDisplay.textContent = `Selected: ${file.name} (${sizeMB} MB)`;
        fileNameDisplay.style.display = 'block';
    } else {
        selectedFile = null;
        fileNameDisplay.style.display = 'none';
    }
});

analysisTypeSelect.addEventListener('change', (e) => {
    const type = e.target.value;
    if (type !== 'custom' && promptTemplates[type]) {
        customPromptTextarea.value = promptTemplates[type];
    }
});

toggleAdvancedBtn.addEventListener('click', () => {
    toggleAdvancedBtn.classList.toggle('active');
    advancedPanel.classList.toggle('active');
});

analyzeBtn.addEventListener('click', analyzeVideo);

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(resultsDiv.textContent)
        .then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✓ Copied!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        })
        .catch(err => {
            console.error('Failed to copy:', err);
        });
});

// Functions
function switchMethod(method) {
    currentMethod = method;

    // Update buttons
    document.querySelectorAll('.method-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-method="${method}"]`).classList.add('active');

    // Update sections
    uploadSection.classList.toggle('active', method === 'upload');
    youtubeSection.classList.toggle('active', method === 'youtube');

    // Hide results and errors
    hideResults();
}

function hideResults() {
    resultsCard.style.display = 'none';
    errorCard.style.display = 'none';
}

function showResults(text) {
    hideResults();
    resultsDiv.textContent = text;
    resultsCard.style.display = 'block';
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(message) {
    hideResults();
    errorDiv.textContent = message;
    errorCard.style.display = 'block';
    errorCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setLoading(loading) {
    analyzeBtn.disabled = loading;
    analyzeBtn.classList.toggle('loading', loading);
}

async function analyzeVideo() {
    hideResults();

    const prompt = customPromptTextarea.value.trim();

    if (!prompt) {
        showError('Please enter a prompt for analysis');
        return;
    }

    // Validate input based on method
    if (currentMethod === 'upload' && !selectedFile) {
        showError('Please select a video file');
        return;
    }

    if (currentMethod === 'youtube' && !youtubeUrlInput.value.trim()) {
        showError('Please enter a YouTube URL');
        return;
    }

    setLoading(true);

    try {
        const formData = new FormData();
        formData.append('prompt', prompt);

        // Add advanced options if provided
        if (startTimeInput.value) {
            formData.append('startTime', startTimeInput.value);
        }
        if (endTimeInput.value) {
            formData.append('endTime', endTimeInput.value);
        }
        if (fpsInput.value) {
            formData.append('fps', fpsInput.value);
        }

        if (currentMethod === 'upload') {
            formData.append('videoFile', selectedFile);
        } else {
            formData.append('youtubeUrl', youtubeUrlInput.value.trim());
        }

        const response = await fetch('/api/analyze', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            showResults(data.result);
        } else {
            showError(data.error || 'An error occurred during analysis');
        }

    } catch (error) {
        console.error('Error:', error);
        showError('Failed to connect to the server. Please make sure the server is running.');
    } finally {
        setLoading(false);
    }
}

// Check API health on load
async function checkHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();

        if (!data.apiConfigured) {
            showError('⚠️ API Key not configured. Please add your GEMINI_API_KEY to the .env file and restart the server.');
        }
    } catch (error) {
        console.error('Health check failed:', error);
        showError('Cannot connect to server. Please make sure the server is running.');
    }
}

// Initialize
checkHealth();
