require('dotenv').config();

const SKIN_ANALYSIS_PROMPT = `You are DermaAI, the world's most advanced dermatological AI assistant. Analyze this facial image with extreme precision and clinical expertise.

Perform a comprehensive skin analysis and return ONLY valid JSON (no markdown, no explanation) with this exact structure:

{
  "skin_score": <integer 0-100, overall skin health>,
  "skin_type": "<Oily|Dry|Combination|Normal|Sensitive>",
  "hydration_level": "<Very Dehydrated|Dehydrated|Normal|Well Hydrated|Optimal>",
  "texture": "<Very Rough|Rough|Uneven|Smooth|Very Smooth>",
  "conditions": [
    {
      "name": "<condition name>",
      "severity": "<mild|moderate|severe>",
      "location": "<where on face>",
      "description": "<precise clinical description>"
    }
  ],
  "doctor_alert": <true|false>,
  "doctor_alert_reason": "<reason if doctor_alert is true, else null>",
  "morning_routine": [
    {
      "step": <number>,
      "product_type": "<e.g. Gentle Foaming Cleanser>",
      "instruction": "<how to apply>",
      "reason": "<why this specific step for their skin>"
    }
  ],
  "evening_routine": [
    {
      "step": <number>,
      "product_type": "<product type>",
      "instruction": "<how to apply>",
      "reason": "<why this specific step>"
    }
  ],
  "lifestyle_tips": [
    {
      "category": "<Nutrition|Hydration|Sleep|Exercise|Stress|Sun Protection>",
      "tip": "<specific actionable advice>",
      "priority": "<high|medium|low>"
    }
  ],
  "key_insight": "<ONE unique precise observation about their skin>",
  "ingredients_to_use": ["<ingredient1>", "<ingredient2>"],
  "ingredients_to_avoid": ["<ingredient1>", "<ingredient2>"]
}

Be precise and clinical. Base every recommendation on what you actually observe in the image.`;

async function analyzeSkin(imageBase64, mimeType = 'image/jpeg') {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${imageBase64}`,
                },
              },
              {
                type: 'text',
                text: SKIN_ANALYSIS_PROMPT,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'OpenRouter API error');
    }

    const rawText = data.choices[0].message.content;

console.log('Raw AI response:', rawText.substring(0, 200));

// Remove markdown code fences if present
const clean = rawText
  .replace(/```json\n?|```\n?/g, '')
  .trim();

// Find JSON object in the response
const jsonMatch = clean.match(/\{[\s\S]*\}/);
if (!jsonMatch) {
  return { success: false, error: 'No JSON found in AI response' };
}

// Convert to JavaScript object
const analysis = JSON.parse(jsonMatch[0]);

// Normalize severity to lowercase
if (analysis.conditions) {
  analysis.conditions = analysis.conditions.map(c => ({
    ...c,
    severity: c.severity?.toLowerCase(),
  }));
}

return { success: true, analysis };

  } catch (error) {
    console.error('OpenRouter API error:', error);

    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: 'Failed to parse AI response as JSON',
      };
    }

    return { success: false, error: error.message };
  }
}

module.exports = { analyzeSkin };