const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.generateDescription = async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ message: 'Prompt is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
        console.error('GEMINI_API_KEY is not set in environment variables');
        return res.status(500).json({ message: 'Server Configuration Error: AI Token Missing' });
    }

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
        const aiPrompt = `You are a technical writer. Write a clear, concise, and attractive 2-sentence project description for a project about: ${prompt}`;
        let model;

        try {
            // Try the latest available model
            model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
            const result = await model.generateContent(aiPrompt);
            const response = await result.response;
            return res.json({ description: response.text().trim() });
        } catch (flashError) {
            console.warn('Gemini 2.5 Flash failed, falling back to exp:', flashError.message);
            // Fallback to experimental model
            model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
            const result = await model.generateContent(aiPrompt);
            const response = await result.response;
            return res.json({ description: response.text().trim() });
        }

    } catch (error) {
        console.error('AI Generation Error Details:', error);
        return res.status(500).json({ message: 'Failed to generate description' });
    }
};


const generateSummaryFromText = async (text) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not set');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
    const aiPrompt = `You are a technical reviewer. Summarize this build log in exactly 2 concise sentences. Focus on what was built and the key challenge solved:\n\n${text}`;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
        const result = await model.generateContent(aiPrompt);
        const response = await result.response;
        return response.text().trim();
    } catch (flashError) {
        console.warn('Gemini 2.5 Flash failed, falling back to exp:', flashError.message);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
        const result = await model.generateContent(aiPrompt);
        const response = await result.response;
        return response.text().trim();
    }
};

exports.generateSummaryFromText = generateSummaryFromText;

exports.generateSummary = async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ message: 'Prompt or build log is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
        console.error('GEMINI_API_KEY is not set in environment variables');
        return res.status(500).json({ message: 'Server Configuration Error: AI Token Missing' });
    }

    try {
        const summary = await generateSummaryFromText(prompt);
        return res.json({ summary });
    } catch (error) {
        console.error('AI Generation Error Details:', error);
        return res.status(500).json({ message: 'Failed to generate summary' });
    }
};

const generateEmbedding = async (text) => {
    if (!text || !text.trim()) return [];
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not set');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(text.trim());
    return result.embedding.values; // Array of 768 float numbers
};

exports.generateEmbedding = generateEmbedding;

exports.extractMetadata = async (req, res) => {
    const { description, title } = req.body;

    if (!description && !title) {
        return res.status(400).json({ message: 'Project title or description is required for auto-tagging' });
    }

    if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ message: 'Server Configuration Error: AI Token Missing' });
    }

    const VALID_TYPES = [
        'Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social',
        'E-commerce', 'Developer Tools', 'Design', 'Marketing', 'Content Creation',
        'Architecture', 'Interior Design', 'Hardware', 'Software', 'Writing', 'Art',
        'Photography', 'Videography', 'Fashion', 'Music', 'Culinary', 'Lifestyle',
        'Engineering', 'Other'
    ];

    const VALID_STAGES = ['Prototype', 'MVP', 'Beta', 'Production'];

    const promptText = `Analyze this project build log/description and extract structured technical metadata:

Title: ${title || 'Untitled'}
Description / Build Log:
${description || ''}

Extract and categorize into valid JSON:
1. "skills": Array of up to 6 key technologies, frameworks, languages, or tools detected (e.g. ["React", "Node.js", "Docker", "MongoDB", "Tailwind CSS"]).
2. "tags": Array of 3 to 5 general descriptor tags without '#' (e.g. ["Web App", "SaaS", "Full Stack", "Open Source"]).
3. "type": Exactly one best-matching category from this list: ${JSON.stringify(VALID_TYPES)}. If none fit well, use "Developer Tools" or "Software" or "Other".
4. "stage": Exactly one maturity stage: "Prototype" (early experiment/hackathon), "MVP" (minimum viable product), "Beta" (usable beta test), or "Production" (live robust system). Defaults to "MVP" if uncertain.

Return ONLY a valid JSON object matching:
{
  "skills": ["Skill1", "Skill2"],
  "tags": ["Tag1", "Tag2"],
  "type": "Software",
  "stage": "MVP"
}`;

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
        let model;
        let responseText;

        try {
            model = genAI.getGenerativeModel({
                model: "gemini-2.5-flash-lite",
                generationConfig: { responseMimeType: "application/json" }
            });
            const result = await model.generateContent(promptText);
            responseText = result.response.text().trim();
        } catch (flashErr) {
            console.warn('Gemini 2.5 Flash Lite failed for metadata extraction, trying fallback:', flashErr.message);
            model = genAI.getGenerativeModel({
                model: "gemini-2.0-flash-exp",
                generationConfig: { responseMimeType: "application/json" }
            });
            const result = await model.generateContent(promptText);
            responseText = result.response.text().trim();
        }

        if (responseText.startsWith('```json')) {
            responseText = responseText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (responseText.startsWith('```')) {
            responseText = responseText.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        const parsed = JSON.parse(responseText);

        const skills = Array.isArray(parsed.skills) ? parsed.skills.slice(0, 8) : [];
        const tags = Array.isArray(parsed.tags) ? parsed.tags.slice(0, 6) : [];
        const type = VALID_TYPES.includes(parsed.type) ? parsed.type : 'Other';
        const stage = VALID_STAGES.includes(parsed.stage) ? parsed.stage : 'MVP';

        return res.json({ skills, tags, type, stage });
    } catch (error) {
        console.error('Metadata extraction error:', error);
        return res.status(500).json({ message: 'Failed to extract project metadata' });
    }
};
