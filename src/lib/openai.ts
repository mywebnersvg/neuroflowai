import OpenAI from "openai";

export function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

export async function generateAIResponse(
  messages: { role: "user" | "assistant" | "system"; content: string }[]
): Promise<string> {
  const openai = getOpenAI();

  if (!openai) {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return `I'm NeuroFlow AI (demo mode). You asked: "${lastUser?.content || "hello"}"

Here's a helpful response:

1. **Understand your goal** — Define clear objectives
2. **Break it down** — Create actionable steps  
3. **Execute** — Start with the highest-impact task
4. **Measure** — Track results and iterate

_Add your OPENAI_API_KEY in .env for real AI responses._`;
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 1024,
  });

  return completion.choices[0]?.message?.content || "No response generated.";
}

export async function* streamAIResponse(
  messages: { role: "user" | "assistant" | "system"; content: string }[]
): AsyncGenerator<string> {
  const openai = getOpenAI();

  if (!openai) {
    const text = await generateAIResponse(messages);
    for (const word of text.split(" ")) {
      yield word + " ";
      await new Promise((r) => setTimeout(r, 30));
    }
    return;
  }

  const stream = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    stream: true,
    max_tokens: 1024,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}
