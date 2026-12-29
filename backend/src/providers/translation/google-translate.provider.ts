import translate from "google-translate-api-x";
import type {
  ITranslationProvider,
  TranslateTextOptions,
} from "@/providers/translation/utils/translation.types";

export class GoogleTranslateProvider implements ITranslationProvider {
  private static instance: GoogleTranslateProvider | null = null;

  private constructor() {}

  public static getInstance(): GoogleTranslateProvider {
    if (!GoogleTranslateProvider.instance) {
      GoogleTranslateProvider.instance = new GoogleTranslateProvider();
    }
    return GoogleTranslateProvider.instance;
  }

  public async translateText(
    text: string,
    options: TranslateTextOptions,
  ): Promise<string> {
    if (!text) return "";

    try {
      const result = await translate(text, {
        from: options.from ?? "auto",
        to: options.to,
      });
      return result.text;
    } catch (err) {
      console.error("Translation error for text:", text, err);
      return text;
    }
  }
}
