import OpenAI from 'openai';

export class LLMClient {
  constructor(apiKey) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY
    });

    if (!this.client.apiKey || this.client.apiKey === 'your_api_key_here') {
      console.warn('⚠️  OpenAI API key not properly configured');
      console.warn('   Please set OPENAI_API_KEY in backend/.env');
    }
  }

  /**
   * Extract markers from text using OpenAI GPT
   */
  async extractMarkers(systemPrompt, userMessage, domainGraph) {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini', // or 'gpt-4' for better quality
        max_tokens: 1000,
        temperature: 0.3, // Lower temperature for more consistent JSON
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Analyze this message and identify relational markers:\n\n"${userMessage}"\n\nRespond with a JSON object containing a "markers" array: { "markers": [{ "nodeId": "role_seeker", "confidence": 0.8 }, ...] }`
          }
        ],
        response_format: { type: 'json_object' } // Request JSON format
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response content from OpenAI');
      }

      // Parse JSON response
      let detected;
      try {
        const parsed = JSON.parse(content);
        // Handle both formats: { "markers": [...] } or direct array
        if (Array.isArray(parsed)) {
          detected = parsed;
        } else if (parsed.markers && Array.isArray(parsed.markers)) {
          detected = parsed.markers;
        } else {
          // Fallback: try to extract array from text
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            detected = JSON.parse(jsonMatch[0]);
          } else {
            detected = [];
          }
        }
      } catch (parseError) {
        console.error('Failed to parse marker extraction response:', content);
        return [];
      }

      // Validate against domain graph
      const validNodeIds = new Set(domainGraph.nodes.map(n => n.id));
      const validMarkers = detected.filter(m =>
        validNodeIds.has(m.nodeId) &&
        typeof m.confidence === 'number' &&
        m.confidence >= 0 &&
        m.confidence <= 1
      );

      console.log(`✓ Extracted ${validMarkers.length} markers from message`);

      return validMarkers;
    } catch (error) {
      console.error('Error calling OpenAI API:', error.message);

      // If it's an API key error, provide helpful message
      if (error.message && (error.message.includes('401') || error.message.includes('Invalid'))) {
        console.error('⚠️  API key is invalid. Please check backend/.env');
      }

      throw error;
    }
  }

  /**
   * Stream marker extraction (for real-time UI)
   */
  async streamMarkerExtraction(systemPrompt, userMessage, domainGraph, onChunk) {
    try {
      const stream = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 1000,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Analyze this message and identify relational markers:\n\n"${userMessage}"\n\nRespond with ONLY a JSON array: [{ "nodeId": "role_seeker", "confidence": 0.8 }, ...]`
          }
        ],
        stream: true
        // Note: Can't use response_format with streaming, so we parse manually
      });

      let fullText = '';

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          fullText += delta;
          onChunk({ type: 'chunk', text: delta });
        }
      }

      // Parse final result
      try {
        const parsed = JSON.parse(fullText);
        let detected;
        
        // Handle both formats: { "markers": [...] } or direct array
        if (Array.isArray(parsed)) {
          detected = parsed;
        } else if (parsed.markers && Array.isArray(parsed.markers)) {
          detected = parsed.markers;
        } else {
          // Fallback: try to extract array from text
          const jsonMatch = fullText.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            detected = JSON.parse(jsonMatch[0]);
          } else {
            detected = [];
          }
        }
        
        const validNodeIds = new Set(domainGraph.nodes.map(n => n.id));
        const validMarkers = detected.filter(m =>
          validNodeIds.has(m.nodeId) &&
          typeof m.confidence === 'number' &&
          m.confidence >= 0 &&
          m.confidence <= 1
        );

        onChunk({ type: 'markers', markers: validMarkers });
      } catch (parseError) {
        console.error('Failed to parse streamed response:', fullText);
      }

    } catch (error) {
      console.error('Error streaming from OpenAI:', error);
      throw error;
    }
  }
}
