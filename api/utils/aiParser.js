import mongoose from 'mongoose';
import { GoogleGenAI } from '@google/genai';
import { PDFParse } from 'pdf-parse';
import supabase from '../config/supabase.js';
import FileUpload from '../models/FileUpload.js';
import Itinerary from '../models/Itinerary.js';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const Tesseract = require('tesseract.js');

// Bucket name for travel files
const BUCKET_NAME = 'travel-documents';

/**
 * Strict JSON schema for Gemini 2.5 Flash Structured Outputs
 */
const responseSchema = {
  type: "object",
  properties: {
    category: {
      type: "string",
      description: "The detected category of the travel document. MUST be one of: 'flight', 'hotel', 'train', 'visa', or 'other'. Fallback to 'other' if unclear."
    },
    parsedData: {
      type: "object",
      description: "Structured travel details extracted from the document. Clean OCR mistakes/typos where obvious.",
      properties: {
        // Flight properties
        airline: { type: "string", description: "Name of the airline if flight." },
        flightNumber: { type: "string", description: "Flight number/code." },
        departure: {
          type: "object",
          description: "Departure airport/station, city, time, date.",
          properties: {
            airport: { type: "string" },
            station: { type: "string" },
            city: { type: "string" },
            time: { type: "string" },
            date: { type: "string" }
          }
        },
        arrival: {
          type: "object",
          description: "Arrival airport/station, city, time, date.",
          properties: {
            airport: { type: "string" },
            station: { type: "string" },
            city: { type: "string" },
            time: { type: "string" },
            date: { type: "string" }
          }
        },
        // Hotel properties
        hotelName: { type: "string", description: "Name of the hotel." },
        hotelAddress: { type: "string", description: "Address of the hotel." },
        checkInDate: { type: "string", description: "Check-in date." },
        checkOutDate: { type: "string", description: "Check-out date." },
        // Train properties
        trainName: { type: "string", description: "Name of the train." },
        trainNumber: { type: "string", description: "Number of the train." },
        class: { type: "string", description: "Class/category of seat (e.g. Sleeper, AC First Class)." },
        seatNumber: { type: "string", description: "Seat or berth number." },
        // Visa properties
        country: { type: "string", description: "Country issuing or for which visa is issued." },
        visaType: { type: "string", description: "Type of visa (e.g. Tourist, Business)." },
        visaNumber: { type: "string", description: "Visa number or document ID." },
        expiryDate: { type: "string", description: "Expiration date of the visa." },
        // Common fields
        bookingDates: {
          type: "array",
          items: { type: "string" },
          description: "Any other booking, travel or reservation dates mentioned."
        },
        additionalInfo: {
          type: "object",
          description: "Any other relevant travel information extracted that does not fit the specific fields above."
        }
      }
    }
  },
  required: ["category", "parsedData"]
};

/**
 * Run document parsing asynchronously in the background.
 * Updates MongoDB states (pending -> processing -> completed/failed).
 * Captures clean user-friendly edge-case errors.
 * 
 * @param {string|mongoose.Types.ObjectId} fileRecordId - File MongoDB ID
 */
export const parseDocumentBackground = async (fileRecordId) => {
  let fileRecord;
  try {
    // 1. Locate file record in database
    fileRecord = await FileUpload.findById(fileRecordId);
    if (!fileRecord) {
      console.error(`[aiParser] File record ${fileRecordId} not found.`);
      return;
    }

    // Early daily generation quota check
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyGenerations = await Itinerary.countDocuments({
      user: fileRecord.user,
      createdAt: { $gte: twentyFourHoursAgo }
    });

    if (dailyGenerations >= 5) {
      fileRecord.parseStatus = 'failed';
      fileRecord.parseError = "Voyage quota limit reached for today. Parsing paused.";
      fileRecord.parsedAt = new Date();
      await fileRecord.save();
      console.log(`[aiParser] Voyage quota exhausted (5/5). Parsing paused for ${fileRecord.fileName}.`);
      return "Voyage quota limit reached for today. Parsing paused.";
    }

    // Prevent duplicate parsing: block if already processing
    if (fileRecord.parseStatus === 'processing') {
      console.log(`[aiParser] Document ${fileRecordId} is already being processed. Aborting duplicate run.`);
      return "Document is already being processed.";
    }

    // 2. Transition status to 'processing'
    fileRecord.parseStatus = 'processing';
    await fileRecord.save();
    console.log(`[aiParser] Starting parsing for file: ${fileRecord.fileName} (${fileRecord._id})`);

    // 3. Download buffer from Supabase Storage
    const { data: blob, error: downloadError } = await supabase.storage
      .from(BUCKET_NAME)
      .download(fileRecord.path);

    if (downloadError || !blob) {
      console.error(`[aiParser] Supabase download error:`, downloadError);
      throw new Error("File download failed.");
    }

    // Convert Blob to Node Buffer
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 4. Perform Text Extraction
    let extractedText = '';
    if (fileRecord.fileType === 'pdf') {
      let parser;
      try {
        parser = new PDFParse({ data: buffer });
        const pdfData = await parser.getText();
        extractedText = pdfData.text ? pdfData.text.trim() : '';
      } catch (pdfErr) {
        console.error(`[aiParser] PDF parse error:`, pdfErr);
        throw new Error("PDF text extraction failed.");
      } finally {
        if (parser) {
          try {
            await parser.destroy();
          } catch (destroyErr) {
            console.error(`[aiParser] PDF parser destroy error:`, destroyErr);
          }
        }
      }

      // Fallback to OCR if PDF contains little to no selectable text (scanned or image-only PDF)
      if (extractedText.length < 150) {
        console.log(`[aiParser] Selected text too short (${extractedText.length} chars). Falling back to PDF OCR...`);
        let ocrParser;
        try {
          ocrParser = new PDFParse({ data: buffer });
          const screenshots = await ocrParser.getScreenshot({ scale: 1.5, imageBuffer: true });
          
          let ocrTextParts = [];
          for (const page of screenshots.pages) {
            console.log(`[aiParser] Running OCR on PDF page ${page.pageNumber}...`);
            const ocrResult = await Tesseract.recognize(Buffer.from(page.data), 'eng');
            ocrTextParts.push(ocrResult.data.text);
          }
          extractedText = ocrTextParts.join('\n\n').trim();
          console.log(`[aiParser] OCR fallback extracted ${extractedText.length} characters.`);
        } catch (ocrPdfErr) {
          console.error(`[aiParser] PDF OCR fallback error:`, ocrPdfErr);
          // Don't crash if we have *some* selectable text, but if it is empty, throw
          if (!extractedText) {
            throw new Error("PDF text extraction failed.");
          }
        } finally {
          if (ocrParser) {
            try {
              await ocrParser.destroy();
            } catch (destroyErr) {
              console.error(`[aiParser] PDF OCR parser destroy error:`, destroyErr);
            }
          }
        }
      }
    } else if (fileRecord.fileType === 'image') {
      try {
        const ocrData = await Tesseract.recognize(buffer, 'eng');
        extractedText = ocrData.data.text;
      } catch (ocrErr) {
        console.error(`[aiParser] OCR parse error:`, ocrErr);
        throw new Error("Image OCR extraction failed.");
      }
    }

    // Clean text and check if it's empty or extremely short (Feature 2: OCR minimum text validation)
    extractedText = extractedText.trim();
    if (extractedText.length < 30) {
      throw new Error("Unable to extract readable text from document.");
    }

    // Feature: Travel-document validation using lightweight keyword confidence checks
    const travelKeywords = [
      'pnr', 'train', 'flight', 'boarding', 'departure', 'arrival', 'passenger',
      'hotel', 'booking', 'irctc', 'gate', 'seat', 'terminal'
    ];
    const lowercaseText = extractedText.toLowerCase();
    
    // Match as whole words using word boundary \b to prevent false positives on substrings (e.g. 'beast' matching 'seat')
    let matchedKeywords = [];
    travelKeywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(lowercaseText)) {
        matchedKeywords.push(keyword);
      }
    });

    // We require a minimum of 2 distinct travel keywords, OR 1 highly specific primary keyword (like 'pnr', 'irctc', 'boarding', 'flight', 'hotel')
    const primaryKeywords = ['pnr', 'irctc', 'boarding', 'flight', 'hotel'];
    const hasPrimaryKeyword = matchedKeywords.some(kw => primaryKeywords.includes(kw));
    const isHighlyConfident = hasPrimaryKeyword || matchedKeywords.length >= 2;

    if (!isHighlyConfident) {
      console.log(`[aiParser] Travel keyword confidence validation failed for file ${fileRecord.fileName} (matches: ${matchedKeywords.join(', ')}). Rejecting.`);
      fileRecord.category = 'other';
      fileRecord.parsedData = {};
      fileRecord.markModified('parsedData');
      fileRecord.parseStatus = 'failed';
      fileRecord.parseError = "No travel-related information found.";
      fileRecord.parsedAt = new Date();
      await fileRecord.save();
      return "No travel-related information found.";
    }

    console.log(`[aiParser] Extracted ${extractedText.length} characters of text. Sending to Gemini...`);

    // 5. Connect to Gemini 1.5 Flash using @google/genai SDK (with timeout handling)
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `You are a travel assistant AI. You have been given the raw extracted OCR/PDF text of a travel document (such as a flight ticket, hotel voucher, train booking, visa document, or other travel itinerary).
Your task is to:
1. Detect the main category of the document automatically from the text. The category must be one of: 'flight', 'hotel', 'train', 'visa', 'other'. If it's unclear, fallback to 'other'.
2. Clean OCR typos and structural mistakes where obvious.
3. Structure the extracted details according to the schema provided.

Raw Extracted Text:
-----------------------------------------
${extractedText}
-----------------------------------------
`;

    let geminiResponse;
    let timeoutId;

    try {
      console.log(`[aiParser] Attempting structured parsing with model: gemini-2.5-flash`);
      
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("AI processing timed out. Please try again."));
        }, 30000); // 30 seconds timeout
      });

      const geminiCall = ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
        },
      });

      geminiResponse = await Promise.race([geminiCall, timeoutPromise]);
    } catch (geminiErr) {
      console.error(`[aiParser] Gemini generation failed:`, geminiErr.message || geminiErr);
      
      // Check if it was a real timeout error thrown by timeoutPromise
      if (geminiErr.message && geminiErr.message.includes("timed out")) {
        throw geminiErr;
      }
      
      const errMsg = geminiErr.message || '';
      const isQuotaError = geminiErr.status === 429 || 
                           geminiErr.statusCode === 429 ||
                           geminiErr.status === 'RESOURCE_EXHAUSTED' ||
                           (errMsg && (
                             errMsg.includes("429") || 
                             errMsg.toLowerCase().includes("exhausted") || 
                             errMsg.toLowerCase().includes("quota") ||
                             errMsg.toLowerCase().includes("rate limit") ||
                             errMsg.toLowerCase().includes("rate_limit") ||
                             errMsg.toLowerCase().includes("limit exceeded") ||
                             errMsg.toLowerCase().includes("too many requests") ||
                             errMsg.toLowerCase().includes("peak request") ||
                             errMsg.toLowerCase().includes("busy")
                           ));
                           
      if (isQuotaError) {
        throw new Error("Rate limit reached (20/20). Resets at 12:30 PM IST");
      }
      
      throw new Error("AI parsing service failed to process the document.");
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }

    if (!geminiResponse || !geminiResponse.text) {
      throw new Error("AI structured parsing failed.");
    }

    // Temporary log to inspect raw Gemini response
    console.log(`[aiParser] Raw Gemini response text before parsing:\n${geminiResponse.text}`);

    // 6. Parse and Save structured results
    let aiResult;
    try {
      aiResult = JSON.parse(geminiResponse.text);
    } catch (parseErr) {
      console.error(`[aiParser] JSON parsing error from Gemini output:`, parseErr);
      throw new Error("AI structured parsing failed.");
    }

    // Validate category value
    const allowedCategories = ['flight', 'hotel', 'train', 'visa', 'other'];
    const detectedCategory = (aiResult.category && allowedCategories.includes(aiResult.category)) 
      ? aiResult.category 
      : 'other';

    // Graceful unsupported document handling (Feature 4)
    if (detectedCategory === 'other' || !aiResult.parsedData || Object.keys(aiResult.parsedData).length === 0) {
      fileRecord.category = 'other';
      fileRecord.parsedData = {};
      fileRecord.markModified('parsedData');
      fileRecord.parseStatus = 'failed';
      fileRecord.parseError = "No travel information detected.";
      fileRecord.parsedAt = new Date();
      await fileRecord.save();
      console.log(`[aiParser] Graceful fallback: No travel information detected for ${fileRecord.fileName}.`);
      return "No travel information detected.";
    }

    // Save success state
    fileRecord.category = detectedCategory;
    fileRecord.parsedData = aiResult.parsedData || {};
    fileRecord.markModified('parsedData');
    fileRecord.parseStatus = 'completed';
    fileRecord.parsedAt = new Date();
    fileRecord.parseError = null;
    await fileRecord.save();

    console.log(`[aiParser] Parsing successfully completed for ${fileRecord.fileName}. Category: ${detectedCategory}`);

  } catch (error) {
    console.error(`[aiParser] Background processing failed: ${error.message}`);
    if (fileRecord) {
      fileRecord.parseStatus = 'failed';
      fileRecord.parseError = error.message || "AI structured parsing failed.";
      fileRecord.parsedAt = new Date();
      await fileRecord.save();
    }
  }
};
