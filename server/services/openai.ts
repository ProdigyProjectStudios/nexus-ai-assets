import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;

const openai = apiKey ? new OpenAI({ 
  apiKey,
  ...(baseUrl && { baseURL: baseUrl })
}) : null;

export interface AskSupportAgentParams {
  systemPrompt: string;
  userMessage: string;
}

export function isOpenAIConfigured(): boolean {
  return !!apiKey && apiKey.length > 0;
}

export async function askSupportAgent(params: AskSupportAgentParams): Promise<string> {
  const { systemPrompt, userMessage } = params;

  if (!openai || !isOpenAIConfigured()) {
    return `I'm your AI assistant for this project dashboard. While my full AI capabilities require configuration, I can tell you that this platform helps you track:

- **Project Progress**: Your 14-day roadmap with daily milestones
- **Payments**: Invoice tracking and payment status
- **Setup Items**: Required materials like logos, domains, and accounts
- **Service Requests**: Testimonials, lead generation, and white-label options

For specific questions about your project data, please ensure the AI service is configured or contact your administrator.`;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.4,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content;
    if (!reply) {
      throw new Error('No response from AI');
    }

    return reply;
  } catch (error: any) {
    console.error('OpenAI API error:', error);
    if (error.status === 401) {
      return 'The AI service is not properly configured. Please contact your administrator to set up the OpenAI API key.';
    }
    throw new Error(error.message || 'Failed to get AI response');
  }
}

export const generateCompletion = async (prompt: string): Promise<string> => {
  return askSupportAgent({
    systemPrompt: 'You are a helpful assistant.',
    userMessage: prompt,
  });
};

export const generateEmbedding = async (text: string): Promise<number[]> => {
  if (!openai || !isOpenAIConfigured()) {
    throw new Error('OpenAI is not configured');
  }
  
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });
    return response.data[0].embedding;
  } catch (error: any) {
    console.error('OpenAI embedding error:', error);
    throw new Error('Failed to generate embedding');
  }
};
