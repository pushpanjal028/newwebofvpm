import { PuppeteerPdfProvider } from "@/providers/pdf/puppeteer-pdf.provider";
import type { IPdfProvider } from "@/providers/pdf/utils/pdf.types";

export type {
  IPdfProvider,
  RenderHtmlToPdfOptions,
} from "@/providers/pdf/utils/pdf.types";

export const pdfProvider: IPdfProvider = PuppeteerPdfProvider.getInstance();
