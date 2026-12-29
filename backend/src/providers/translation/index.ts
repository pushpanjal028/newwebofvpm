import { envConfig } from "@/config/env";
import { GoogleTranslateProvider } from "@/providers/translation/google-translate.provider";
import {
  TRANSLATION_PROVIDER_TYPE,
  type TranslationProviderType,
} from "@/providers/translation/utils/translation.enum";
import type {
  ITranslationProvider,
  TranslateTextOptions,
} from "@/providers/translation/utils/translation.types";

export type {
  ITranslationProvider,
  TranslateTextOptions,
} from "@/providers/translation/utils/translation.types";
export {
  TRANSLATION_PROVIDER_TYPE,
  type TranslationProviderType,
} from "@/providers/translation/utils/translation.enum";

/**
 * TranslationService - Business logic facade over the active Translation provider,
 * enabling switching between translation backends cleanly.
 */
export class TranslationService implements ITranslationProvider {
  private readonly translationProvider: ITranslationProvider;

  constructor(
    providerType: TranslationProviderType = envConfig.TRANSLATION_PROVIDER,
  ) {
    this.translationProvider = createTranslationProvider(providerType);
  }

  public translateText(text: string, options: TranslateTextOptions) {
    return this.translationProvider.translateText(text, options);
  }
}

function createTranslationProvider(
  providerType: TranslationProviderType,
): ITranslationProvider {
  switch (providerType) {
    case TRANSLATION_PROVIDER_TYPE.GOOGLE:
      return GoogleTranslateProvider.getInstance();
    default:
      throw new Error(
        `Invalid translation provider type: ${String(providerType)}`,
      );
  }
}

export const translationService = new TranslationService();
export const translationProvider = translationService;
