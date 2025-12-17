const { spawn } = require('child_process');
const path = require('path');

exports.generateDescription = (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ message: 'Prompt is required' });
    }

    try {
        // Path to python executable - dynamically determine or default to system python
        // On Render, we'll use system python. Locally, we might want venv if it exists, but we removed it.
        // So we'll default to 'python3' (Linux/Mac) or 'python' (Windows)
        const pythonExecutable = process.platform === 'win32' ? 'python' : 'python3';
        const scriptPath = path.join(__dirname, '../ai/generate.py');

        const pythonProcess = spawn(pythonExecutable, [scriptPath, prompt]);

        let resultText = '';
        let errorText = '';

        pythonProcess.stdout.on('data', (data) => {
            resultText += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorText += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error('Python Error:', errorText);
                return res.status(500).json({
                    message: 'Failed to generate description. Ensure AI model dependencies are installed.'
                });
            }

            let finalDescription = resultText.trim();

            res.status(200).json({ description: finalDescription });
        });

    } catch (error) {
        console.error('AI Controller Error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
