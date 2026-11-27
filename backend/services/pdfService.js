
import { PDFParse } from "pdf-parse";

export const extractResumeText = async (buffer) => {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();

    const extractedText = result.text.trim();

    if (!extractedText) {
      throw new Error(
        "No readable text found in PDF. Please upload a text-based PDF."
      );
    }

    return extractedText;
  } finally {
    await parser.destroy();
  }
};
