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
            console.warn('Gemini 2.0 Flash failed, falling back to exp:', flashError.message);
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
