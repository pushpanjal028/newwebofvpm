import fs from "node:fs";
import { PDFDocument } from "pdf-lib";
import puppeteer, { type Browser, type LaunchOptions } from "puppeteer";
import { envConfig } from "@/config/env";
import type {
  IPdfProvider,
  RenderHtmlToPdfOptions,
} from "@/providers/pdf/utils/pdf.types";

const BASE_LAUNCH_ARGS = [
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
  "--disable-gpu",
  "--disable-software-rasterizer",
  "--no-zygote",
];

function getSystemBrowserCandidates(): string[] {
  const candidates: string[] = [];

  if (envConfig.PUPPETEER_EXECUTABLE_PATH) {
    candidates.push(envConfig.PUPPETEER_EXECUTABLE_PATH);
  }

  if (process.platform === "win32") {
    candidates.push(
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    );
  } else {
    candidates.push(
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
    );
  }

  return candidates.filter((candidate) => fs.existsSync(candidate));
}

async function launchBrowser(): Promise<Browser> {
  const baseOptions: LaunchOptions = {
    headless: true,
    args: BASE_LAUNCH_ARGS,
  };

  const systemCandidates = getSystemBrowserCandidates();
  const launchAttempts: Array<LaunchOptions> =
    process.platform === "win32" || envConfig.PUPPETEER_EXECUTABLE_PATH
      ? [
          ...systemCandidates.map((executablePath) => ({
            ...baseOptions,
            executablePath,
          })),
          baseOptions,
        ]
      : [
          baseOptions,
          ...systemCandidates.map((executablePath) => ({
            ...baseOptions,
            executablePath,
          })),
        ];

  let lastError: unknown;
  for (const options of launchAttempts) {
    try {
      return await puppeteer.launch(options);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to launch browser for PDF generation.");
}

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
      browser = await launchBrowser();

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
