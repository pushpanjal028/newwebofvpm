import { envConfig } from "@/config/env";
import { PuppeteerPdfProvider } from "@/providers/pdf/puppeteer-pdf.provider";
import {
  PDF_PROVIDER_TYPE,
  type PdfProviderType,
} from "@/providers/pdf/utils/pdf.enum";
import type {
  IPdfProvider,
  RenderHtmlToPdfOptions,
} from "@/providers/pdf/utils/pdf.types";

export type {
  IPdfProvider,
  RenderHtmlToPdfOptions,
} from "@/providers/pdf/utils/pdf.types";
export {
  PDF_PROVIDER_TYPE,
  type PdfProviderType,
} from "@/providers/pdf/utils/pdf.enum";

/**
 * PdfService - Business logic facade over the active PDF provider,
 * enabling switching between PDF rendering backends cleanly.
 */
export class PdfService implements IPdfProvider {
  private readonly pdfProvider: IPdfProvider;

  constructor(providerType: PdfProviderType = envConfig.PDF_PROVIDER) {
    this.pdfProvider = createPdfProvider(providerType);
  }

  public renderHtmlToPdf(
    htmlContent: string,
    options?: RenderHtmlToPdfOptions,
  ) {
    return this.pdfProvider.renderHtmlToPdf(htmlContent, options);
  }

  public mergePdfBuffers(buffers: Array<Buffer | Uint8Array>) {
    return this.pdfProvider.mergePdfBuffers(buffers);
  }
}

function createPdfProvider(providerType: PdfProviderType): IPdfProvider {
  switch (providerType) {
    case PDF_PROVIDER_TYPE.PUPPETEER:
      return PuppeteerPdfProvider.getInstance();
    default:
      throw new Error(`Invalid PDF provider type: ${String(providerType)}`);
  }
}

export const pdfService = new PdfService();
export const pdfProvider = pdfService;
