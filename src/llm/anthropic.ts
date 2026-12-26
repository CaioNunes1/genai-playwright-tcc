import Anthropic from "@anthropic-ai/sdk";
import "dotenv/config";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  maxRetries: 0,
});

async function main() {
  const startTime = performance.now();

  const response = await client.messages.create({
    model: process.env.LLM_MODEL!,
    max_tokens: 50,
    messages: [
      {
        role: "user",
        content: "Responda apenas: Conexão realizada com sucesso.",
      },
    ],
  });

  const duration = performance.now() - startTime;

  console.log("Resposta:", response.content);
  console.log("Modelo:", response.model);
  console.log("Tokens de entrada:", response.usage.input_tokens);
  console.log("Tokens de saída:", response.usage.output_tokens);
  console.log("Tempo de resposta:", duration, "ms");
}

main().catch(console.error);