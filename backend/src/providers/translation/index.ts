import { GoogleTranslateProvider } from "@/providers/translation/google-translate.provider";
import type { ITranslationProvider } from "@/providers/translation/utils/translation.types";

export type {
  ITranslationProvider,
  TranslateTextOptions,
} from "@/providers/translation/utils/translation.types";

export const translationProvider: ITranslationProvider =
  GoogleTranslateProvider.getInstance();
