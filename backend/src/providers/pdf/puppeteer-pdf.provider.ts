import { PDFDocument } from "pdf-lib";
import puppeteer, { type Browser } from "puppeteer";
import type {
  IPdfProvider,
  RenderHtmlToPdfOptions,
} from "@/providers/pdf/utils/pdf.types";

export class PuppeteerPdfProvider implements IPdfProvider {
  private static instance: PuppeteerPdfProvider | null = null;

  private constructor() {}

  public static getInstance(): PuppeteerPdfProvider {
    if (!PuppeteerPdfProvider.instance) {
      PuppeteerPdfProvider.instance = new PuppeteerPdfProvider();
    }
    return PuppeteerPdfProvider.instance;
  }

  public async renderHtmlToPdf(
    htmlContent: string,
    options: RenderHtmlToPdfOptions = {},
  ): Promise<Buffer> {
    let browser: Browser | null = null;

    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--disable-software-rasterizer",
          "--no-zygote",
        ],
      });

      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: "load" });

      const pdfBytes = await page.pdf({
        width: options.width ?? "550px",
        height: options.height ?? "1050px",
        printBackground: options.printBackground ?? true,
        margin: options.margin ?? {
          top: "0px",
          bottom: "0px",
          left: "0px",
          right: "0px",
        },
      });

      return Buffer.from(pdfBytes);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  public async mergePdfBuffers(
    buffers: Array<Buffer | Uint8Array>,
  ): Promise<Buffer> {
    const mergedPdf = await PDFDocument.create();

    for (const pdfBuffer of buffers) {
      const cardPdf = await PDFDocument.load(pdfBuffer);
      const copiedPages = await mergedPdf.copyPages(
        cardPdf,
        cardPdf.getPageIndices(),
      );
      for (const page of copiedPages) {
        mergedPdf.addPage(page);
      }
    }

    const mergedBytes = await mergedPdf.save();
    return Buffer.from(mergedBytes);
  }
}
