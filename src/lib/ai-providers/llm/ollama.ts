import axios from 'axios'
import { ILLMProvider, LLMRequest, LLMResponse } from '@/types/ai-providers'

export class OllamaLLMProvider implements ILLMProvider {
  private baseUrl: string
  private model: string

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
    this.model = process.env.OLLAMA_MODEL || 'llama3'
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    try {
      const messages = []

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

      const response = await axios.post(`${this.baseUrl}/api/chat`, {
        model: this.model,
        messages,
        stream: false,
        options: {
          temperature: request.temperature || 0.7,
          num_predict: request.maxTokens || 2000,
        },
      })

      return {
        text: response.data.message.content,
        usage: {
          promptTokens: response.data.prompt_eval_count || 0,
          completionTokens: response.data.eval_count || 0,
          totalTokens: (response.data.prompt_eval_count || 0) + (response.data.eval_count || 0),
        },
      }
    } catch (error) {
      console.error('Ollama LLM error:', error)
      throw new Error(`Ollama LLM generation failed: ${error}`)
    }
  }
}
