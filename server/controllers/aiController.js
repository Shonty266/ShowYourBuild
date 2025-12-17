const axios = require('axios');

exports.generateDescription = async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ message: 'Prompt is required' });
    }

    if (!process.env.HF_API_TOKEN) {
        console.error('HF_API_TOKEN is not set in environment variables');
        return res.status(500).json({ message: 'Server Configuration Error: AI Token Missing' });
    }

    try {
        // Use Hugging Face Inference API to avoid OOM on Render Free Tier
        // Using a reliable, lightweight model
        const response = await axios.post(
            'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
            {
                inputs: `[INST] You are a technical writer. Write a clear, concise, and attractive 2-sentence project description for a project about: ${prompt} [/INST]`,
                parameters: {
                    max_new_tokens: 150,
                    return_full_text: false,
                    temperature: 0.7
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.HF_API_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data && response.data[0] && response.data[0].generated_text) {
            return res.json({ description: response.data[0].generated_text.trim() });
        } else {
            throw new Error('No description generated');
        }

    } catch (error) {
        console.error('AI Generation Error:', error.response?.data || error.message);
        // Fallback or friendly error
        if (error.response?.status === 503) {
            return res.status(503).json({ message: 'AI model is currently loading, please try again in a moment.' });
        }
        if (error.response?.status === 401) {
            console.error('Missing or invalid HF_API_TOKEN');
            return res.status(500).json({ message: 'Server configuration error: AI service not authorized.' });
        }
        return res.status(500).json({ message: 'Failed to generate description' });
    }
};
