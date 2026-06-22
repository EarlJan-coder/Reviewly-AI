declare module "pdf-parse" {
  export default function pdfParse(data: Buffer | Uint8Array | ArrayBuffer | string): Promise<{
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown>;
    version: string;
    text: string;
  }>;
}
