import { createOpenAI } from "@ai-sdk/openai";
import {
  customProvider,
  extractReasoningMiddleware,
  wrapLanguageModel,
} from "ai";
import { isTestEnvironment } from "../constants";
import { titleModel } from "./models";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY ?? "",
});

export const myProvider = isTestEnvironment
  ? (() => {
      const { chatModel, titleModel } = require("./models.mock");
      return customProvider({
        languageModels: {
          "chat-model": chatModel,
          "title-model": titleModel,
        },
      });
    })()
  : customProvider({
      languageModels: {
        "chat-model": openrouter.languageModel("z-ai/glm-4.6"),
        "chat-model-reasoning": wrapLanguageModel({
          model: openrouter.languageModel("deepseek/deepseek-v3.2-exp"),
          middleware: extractReasoningMiddleware({ tagName: "think" }),
        }),
        "title-model": openrouter.languageModel("nvidia/nemotron-nano-9b-v2"),
        "artifact-model": openrouter.languageModel("qwen/qwen3-coder-flash"),
      },
    });
