import OpenAI from 'openai'
import { ILLMProvider, LLMRequest, LLMResponse } from '@/types/ai-providers'

export class OpenAILLMProvider implements ILLMProvider {
  private client: OpenAI

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error('OpenAI API key not configured')
    }
    this.client = new OpenAI({ apiKey })
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = []

      if (request.systemPrompt) {
        messages.push({
          role: 'system',
          content: request.systemPrompt,
        })
      }

      messages.push({
        role: 'user',
        content: request.prompt,
      })

      const completion = await this.client.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages,
        max_tokens: request.maxTokens || 2000,
        temperature: request.temperature || 0.7,
      })

      return {
        text: completion.choices[0].message.content || '',
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0,
        },
      }
    } catch (error) {
      console.error('OpenAI LLM error:', error)
      throw new Error(`OpenAI LLM generation failed: ${error}`)
    }
  }
}
