import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Chat } from "@/server/models/Chat";
import { User } from "@/server/models/User";
import { streamAIResponse, generateAIResponse } from "@/lib/openai";

async function tryConnectDB() {
  try {
    await connectDB();
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await tryConnectDB())) {
    return NextResponse.json([]);
  }

  try {
    const chats = await Chat.find({ userId: session.user.id })
      .sort({ updatedAt: -1 })
      .limit(50)
      .select("title messages updatedAt");

    return NextResponse.json(
      chats.map((c) => ({
        id: c._id.toString(),
        title: c.title,
        messages: c.messages,
        updatedAt: c.updatedAt.toISOString(),
      }))
    );
  } catch {
    return NextResponse.json([]);
  }
}

function buildMessages(
  message: string,
  history: { role: string; content: string }[] = []
) {
  return [
    {
      role: "system" as const,
      content: "You are NeuroFlow AI, a helpful assistant for productivity and business.",
    },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ];
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message, chatId, stream: useStream } = await req.json();
  if (!message) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  const userMessage = { role: "user" as const, content: message };
  const dbOk = await tryConnectDB();
  let history: { role: string; content: string }[] = [];

  if (dbOk && chatId && !String(chatId).startsWith("local-")) {
    try {
      const chat = await Chat.findOne({ _id: chatId, userId: session.user.id });
      if (chat) history = chat.messages;
    } catch {
      /* ignore */
    }
  }

  const messages = buildMessages(message, history);

  const streamResponse = () => {
    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        async start(controller) {
          try {
            let full = "";
            for await (const chunk of streamAIResponse(messages)) {
              full += chunk;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
              );
            }

            const assistantMsg = { role: "assistant" as const, content: full };
            let savedChatId = chatId;

            if (dbOk) {
              try {
                if (chatId && !String(chatId).startsWith("local-")) {
                  await Chat.findByIdAndUpdate(chatId, {
                    $push: { messages: [userMessage, assistantMsg] },
                    title: message.slice(0, 50),
                  });
                  savedChatId = chatId;
                } else {
                  const chat = await Chat.create({
                    userId: session.user!.id,
                    title: message.slice(0, 50),
                    messages: [userMessage, assistantMsg],
                  });
                  savedChatId = chat._id.toString();
                }
                await User.findByIdAndUpdate(session.user!.id, {
                  $inc: { aiRequests: 1 },
                });
              } catch {
                savedChatId = `local-${Date.now()}`;
              }
            } else {
              savedChatId = `local-${Date.now()}`;
            }

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  chatId: savedChatId,
                  title: message.slice(0, 50),
                  messages: [...history, userMessage, assistantMsg],
                  demoMode: !dbOk,
                })}\n\n`
              )
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          } catch (err) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  content: "Sorry, I could not generate a response. Please try again.",
                })}\n\n`
              )
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          }
        },
      }),
      {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      }
    );
  };

  if (useStream) {
    return streamResponse();
  }

  try {
    const reply = await generateAIResponse(messages);
    const assistantMsg = { role: "assistant" as const, content: reply };
    let newChatId = chatId || `local-${Date.now()}`;

    if (dbOk) {
      try {
        if (chatId && !String(chatId).startsWith("local-")) {
          await Chat.findByIdAndUpdate(chatId, {
            $push: { messages: [userMessage, assistantMsg] },
          });
        } else {
          const chat = await Chat.create({
            userId: session.user.id,
            title: message.slice(0, 50),
            messages: [userMessage, assistantMsg],
          });
          newChatId = chat._id.toString();
        }
        await User.findByIdAndUpdate(session.user.id, { $inc: { aiRequests: 1 } });
      } catch {
        /* local fallback id */
      }
    }

    return NextResponse.json({
      reply,
      chatId: newChatId,
      title: message.slice(0, 50),
      messages: [...history, userMessage, assistantMsg],
      demoMode: !dbOk,
    });
  } catch {
    const reply = await generateAIResponse(messages);
    return NextResponse.json({
      reply,
      chatId: `local-${Date.now()}`,
      demoMode: true,
    });
  }
}
