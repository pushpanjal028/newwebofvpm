export interface RenderHtmlToPdfOptions {
  width?: string;
  height?: string;
  printBackground?: boolean;
  margin?: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
  };
}

export interface IPdfProvider {
  renderHtmlToPdf(
    htmlContent: string,
    options?: RenderHtmlToPdfOptions,
  ): Promise<Buffer>;
  mergePdfBuffers(buffers: Array<Buffer | Uint8Array>): Promise<Buffer>;
}
