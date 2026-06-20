// chatRouter.js
const express = require('express');
const fetch = require('node-fetch'); // Import fetch for Node.js
const dotenv = require('dotenv');
dotenv.config();

const router = express.Router();

// Define the route to hit the OpenAI API
router.post('/', async (req, res) => {
    const { messages } = req.body; // Expecting an array of messages
    console.log(messages)

    if (!messages || messages.length === 0) {
        return res.status(400).send({ error: 'Messages are required' });
    }

    try {
        const response = await fetch("http://130.191.48.8:8001/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              "model": "google/gemma-4-26B-A4B-it",
              "messages": [
                {
                  "role": "user",
                  "content": messages
                }
              ],
              "max_tokens": 512
            })
          });

        // If response is successful, parse and send the data
        console.log(response)
        if (!response.ok) {
            throw new Error('Failed to fetch from OpenAI');
        }

        const data = await response.json();
        res.json(data.choices[0].message.content);
    } catch (error) {
        // console.error(error);
        res.status(500).send({ error: 'An error occurred while communicating with OpenAI' });
    }
});

module.exports = router;
