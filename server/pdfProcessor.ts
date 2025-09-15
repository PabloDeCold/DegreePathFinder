import * as fs from 'fs';

export interface PDFProcessingResult {
  success: boolean;
  text?: string;
  error?: string;
  metadata?: {
    pages: number;
    info?: any;
  };
}

export class PDFProcessor {
  /**
   * Extract text from PDF file
   */
  static async extractTextFromPDF(filePath: string): Promise<PDFProcessingResult> {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return {
          success: false,
          error: 'PDF file not found'
        };
      }

      // Read file buffer
      const dataBuffer = fs.readFileSync(filePath);
      
      // Dynamically import pdf-parse to avoid initialization issues
      const pdfParse = (await import('pdf-parse')).default;
      
      // Parse PDF
      const data = await pdfParse(dataBuffer);
      
      if (!data.text || data.text.trim().length === 0) {
        return {
          success: false,
          error: 'No text content found in PDF'
        };
      }

      return {
        success: true,
        text: data.text,
        metadata: {
          pages: data.numpages,
          info: data.info
        }
      };
    } catch (error) {
      console.error('PDF processing error:', error);
      return {
        success: false,
        error: `Failed to process PDF: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Validate PDF file
   */
  static validatePDFFile(filePath: string, maxSizeBytes: number = 10 * 1024 * 1024): { valid: boolean; error?: string } {
    try {
      if (!fs.existsSync(filePath)) {
        return { valid: false, error: 'File does not exist' };
      }

      const stats = fs.statSync(filePath);
      
      if (stats.size > maxSizeBytes) {
        return { valid: false, error: `File size (${Math.round(stats.size / 1024 / 1024)}MB) exceeds maximum allowed size (${Math.round(maxSizeBytes / 1024 / 1024)}MB)` };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: `File validation error: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
  }

  /**
   * Clean up temporary files
   */
  static cleanupFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.warn('Failed to cleanup file:', filePath, error);
    }
  }
}