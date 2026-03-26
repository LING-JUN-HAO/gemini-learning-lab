import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  createPartFromFunctionResponse,
  FunctionCallingConfigMode,
  FunctionDeclaration,
  GoogleGenAI,
} from "@google/genai";

@Injectable()
export class BmiService {
  constructor(private readonly configService: ConfigService) {}

  async chat(message: string) {
    if (!message?.trim()) {
      throw new BadRequestException("message is required");
    }

    const apiKey = this.configService.get<string>("gemini.apiKey");

    if (!apiKey) {
      throw new BadRequestException(
        "Missing GEMINI_API_KEY. Copy .env.example to .env and fill in your API key.",
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = this.configService.getOrThrow<string>("gemini.model");
    const calculateBmiDeclaration: FunctionDeclaration = {
      name: "calculate_bmi",
      description: "計算用戶的身體質量指數(BMI)",
      parametersJsonSchema: {
        type: "object",
        properties: {
          height: {
            type: "number",
            description: "用戶的身高（公分），例如 170",
          },
          weight: {
            type: "number",
            description: "用戶的體重（公斤），例如 65",
          },
        },
        required: ["height", "weight"],
      },
    };

    try {
      const chat = ai.chats.create({
        model,
        config: {
          systemInstruction: `你是一個助手，可以回答 BMI 計算的問題。
當用戶詢問 BMI 相關問題時，呼叫 calculate_bmi。
使用繁體中文回答，簡潔友善。`,
          tools: [{ functionDeclarations: [calculateBmiDeclaration] }],
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingConfigMode.AUTO,
            },
          },
        },
      });

      const response = await chat.sendMessage({
        message,
      });

      console.log("第一次回應：", response);
      console.log("函數呼叫資訊：", response.functionCalls);

      const bmiCall = response.functionCalls?.find(
        (item) => item.name === "calculate_bmi",
      );

      if (!bmiCall?.args || !bmiCall.name || !bmiCall.id) {
        return {
          response: response.text ?? "",
        };
      }

      const args = bmiCall.args as { height?: number; weight?: number };

      if (typeof args.height !== "number" || typeof args.weight !== "number") {
        throw new BadRequestException(
          "Gemini did not provide valid BMI arguments.",
        );
      }

      const bmiResult = this.calculateBMI(args.height, args.weight);

      console.log("BMI 計算結果：", bmiResult);

      const finalResponse = await chat.sendMessage({
        message: [
          createPartFromFunctionResponse(bmiCall.id, bmiCall.name, bmiResult),
        ],
      });

      console.log("第二次回應：", response);
      console.log("函數呼叫資訊：", response.functionCalls);

      return {
        response: finalResponse.text ?? "",
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      const messageText =
        error instanceof Error ? error.message : "Unknown Gemini API error";
      throw new InternalServerErrorException(
        `BMI request failed: ${messageText}`,
      );
    }
  }

  private calculateBMI(height: number, weight: number) {
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    const roundedBMI = Number(bmi.toFixed(2));

    let category = "重度肥胖";

    if (bmi < 18.5) category = "體重過輕";
    else if (bmi < 24) category = "正常體重";
    else if (bmi < 27) category = "過重";
    else if (bmi < 30) category = "輕度肥胖";
    else if (bmi < 35) category = "中度肥胖";

    return { bmi: roundedBMI, category };
  }
}
