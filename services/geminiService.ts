import { GoogleGenAI, Modality } from "@google/genai";
import { REALISM_PROMPTS } from '../constants/styles';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const BASE_PROMPT_SUFFIX = ", photorealistic, lifelike, looks like a real photo taken by an amateur photographer. Depict a consistent and realistic Chinese person/people.";

export const generateImage = async (
  userPrompt: string,
  style: string
): Promise<string> => {
  try {
    const stylePrompt = REALISM_PROMPTS[style] || REALISM_PROMPTS['candid'];
    const fullPrompt = `${userPrompt}, ${stylePrompt}${BASE_PROMPT_SUFFIX}`;

    console.log("Full prompt:", fullPrompt);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: fullPrompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    throw new Error("API返回的数据中未找到图像。");

  } catch (error) {
    console.error("调用 Gemini API 时出错:", error);
    if (error instanceof Error) {
        throw new Error(`生成图片失败: ${error.message}`);
    }
    throw new Error("调用 Gemini API 时发生未知错误。");
  }
};

export const editImage = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    throw new Error("API返回的数据中未找到图像。");

  } catch (error) {
    console.error("调用 Gemini API 编辑图像时出错:", error);
    if (error instanceof Error) {
        throw new Error(`编辑图片失败: ${error.message}`);
    }
    throw new Error("调用 Gemini API 编辑图像时发生未知错误。");
  }
};