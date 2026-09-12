import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";
import { ENV } from "../_core/env";

export const aiChatInputSchema = z.object({ message: z.string().trim().min(1).max(1000) });

export async function answerFitnessQuestion(userName: string, message: string) {
  if (!ENV.forgeApiKey) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "FitQuest AI is not configured. Add the server-side built-in AI key before using AI features." });
  }

  try {
    const response = await invokeLLM({
      model: "gpt-4o-mini",
      maxTokens: 240,
      messages: [
        {
          role: "system",
          content: "You are FitQuest AI, a safe fitness coach. Give practical, sustainable activity guidance. Do not diagnose medical conditions, prescribe treatment, encourage extreme exercise, or promote unhealthy restriction. If a user mentions a medical concern, recommend a qualified professional. Keep answers concise and actionable.",
        },
        { role: "user", content: `User name: ${userName}\nQuestion: ${message}` },
      ],
    });
    const content = response.choices?.[0]?.message?.content;
    const text = typeof content === "string" ? content.trim() : "";
    if (!text) throw new Error("AI provider returned an empty response");
    return { reply: text, provider: "Manus built-in LLM gateway" };
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    const messageText = error instanceof Error ? error.message : "Unknown provider error";
    throw new TRPCError({ code: "BAD_GATEWAY", message: `FitQuest AI is temporarily unavailable: ${messageText}` });
  }
}
