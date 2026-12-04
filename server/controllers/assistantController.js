const {
    askInventoryAssistant
} = require('../services/inventoryAssistantService');

exports.askAssistant = async (req, res) => {

    const question = req.body?.question;

    if (
        typeof question !== 'string' ||
        !question.trim()
    ) {

        return res.status(400).json({

            message: 'An inventory question is required'

        });

    }

    if (question.trim().length > 500) {

        return res.status(400).json({

            message:
                'Question must not exceed 500 characters'

        });

    }

    if (process.env.ASSISTANT_ENABLED !== 'true') {

        return res.status(503).json({

            message:
                'The inventory assistant is currently disabled'

        });

    }

    try {

        const result = await askInventoryAssistant(
            question.trim()
        );

        return res.status(200).json(result);

    } catch (error) {

        console.error(
            'Inventory assistant failed:',
            error.message
        );

        return res.status(503).json({

            message:
                'Unable to retrieve inventory information. Please try again.'

        });

    }

};