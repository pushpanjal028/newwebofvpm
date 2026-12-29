export interface TranslateTextOptions {
  from?: string;
  to: string;
}

export interface ITranslationProvider {
  translateText(text: string, options: TranslateTextOptions): Promise<string>;
}
