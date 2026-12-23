declare module 'verovio/wasm' {
  export default function createVerovioModule(): Promise<any>;
}

declare module 'verovio/esm' {
  export class VerovioToolkit {
    constructor(module: any);
    setOptions(options: {
      scale?: number;
      adjustPageHeight?: boolean;
      pageHeight?: number;
      pageWidth?: number;
      footer?: string;
      header?: string;
      breaks?: string;
      justifyVertically?: boolean;
      adjustPageWidth?: boolean;
      svgViewBox?: boolean;
      pageMarginTop?: number;
      pageMarginBottom?: number;
      pageMarginLeft?: number;
      pageMarginRight?: number;
    }): void;
    loadData(data: string): boolean;
    renderToSVG(page: number): string;
    renderToTimemap(options?: Record<string, unknown>): unknown;
    getPageCount(): number;
  }
}
