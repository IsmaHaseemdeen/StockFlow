import api from './api.js'

export async function askInventoryAssistant(question) {

  const response = await api.post(
    '/ai/assistant',
    {
      question
    },
    {
      timeout: 240000
    }
  )

  return response.data

}
