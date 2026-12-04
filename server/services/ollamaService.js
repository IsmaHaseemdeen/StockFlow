const DEFAULT_MODEL = 'qwen2.5:1.5b';

let generationInProgress = false;

async function generateAnswer(prompt) {

    if (generationInProgress) {
        throw new Error(
            'The local AI model is currently busy'
        );
    }

    generationInProgress = true;

    try {

        const baseUrl = (
            process.env.OLLAMA_URL ||
            'http://127.0.0.1:11434'
        ).replace(/\/+$/, '');

        const model =
            process.env.OLLAMA_MODEL ||
            DEFAULT_MODEL;

        const response = await fetch(
            `${baseUrl}/api/generate`,
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                signal: AbortSignal.timeout(180000),

                body: JSON.stringify({

                    model,

                    prompt,

                    stream: false,

                    keep_alive: 0,

                    options: {
                        temperature: 0,
                        num_ctx: 2048,
                        num_predict: 16
                    }

                })
            }
        );

        if (!response.ok) {

            throw new Error(
                `Ollama request failed: HTTP ${response.status}`
            );

        }

        const data = await response.json();

        if (
            typeof data.response !== 'string' ||
            !data.response.trim()
        ) {

            throw new Error(
                'The AI model returned an empty response'
            );

        }

        return {

            answer: data.response.trim(),

            model,

            truncated:
                data.done_reason === 'length'

        };

    } finally {

        generationInProgress = false;

    }

}

module.exports = {
    generateAnswer
};