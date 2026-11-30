import {
  processBatesStamp,
  processRedaction,
  type BatesConfig,
  type RedactionRect,
} from './pdfProcessor';

export interface BatesStampParams {
  file: File;
  config: BatesConfig;
}

export interface RedactParams {
  file: File;
  redactions: RedactionRect[];
}

export interface ProcessingResultClient {
  blob: Blob;
  pageCount: number;
  processingTimeMs: number;
  objectUrl: string;
  redactionCount?: number;
}

export interface HealthResponse {
  status: string;
  version: string;
  service: string;
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = {
  async healthCheck(): Promise<HealthResponse> {
    // Client-side health check - always returns healthy since no backend needed
    return {
      status: 'healthy',
      version: '1.0.0',
      service: 'LegalPDFTools (Client-side)',
    };
  },

  async batesStamp(params: BatesStampParams): Promise<ProcessingResultClient> {
    try {
      const result = await processBatesStamp(params.file, params.config);
      const objectUrl = URL.createObjectURL(result.blob);

      return {
        ...result,
        objectUrl,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bates stamping failed';
      throw new ApiError(message, 500, message);
    }
  },

  async redactPdf(params: RedactParams): Promise<ProcessingResultClient> {
    try {
      const result = await processRedaction(params.file, params.redactions);
      const objectUrl = URL.createObjectURL(result.blob);

      return {
        ...result,
        objectUrl,
        redactionCount: params.redactions.length,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Redaction failed';
      throw new ApiError(message, 500, message);
    }
  },

  revokeObjectUrl: (url: string) => URL.revokeObjectURL(url),
};

export { ApiError };