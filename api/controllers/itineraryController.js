import mongoose from 'mongoose';
import { GoogleGenAI } from '@google/genai';
import Itinerary from '../models/Itinerary.js';
import FileUpload from '../models/FileUpload.js';
import { asyncHandler } from '../middlewares/errorMiddleware.js';

/**
 * Strict JSON schema for Gemini 2.5 Flash Structured Outputs
 */
const itineraryResponseSchema = {
  type: "object",
  properties: {
    title: { type: "string", description: "A catchy and beautiful trip title." },
    shortSummary: { 
      type: "string", 
      description: "A short, beautiful AI summary paragraph (e.g. 'A relaxing 5-day cultural journey across Paris and Rome.')." 
    },
    startDate: { 
      type: "string", 
      description: "Inferred start date of the trip in YYYY-MM-DD format (if resolved from documents, else null)." 
    },
    endDate: { 
      type: "string", 
      description: "Inferred end date of the trip in YYYY-MM-DD format (if resolved from documents, else null)." 
    },
    cities: {
      type: "array",
      items: { type: "string" },
      description: "List of all cities or destinations covered in this trip."
    },
    itineraryData: {
      type: "object",
      properties: {
        overview: {
          type: "object",
          properties: {
            description: { type: "string", description: "A beautifully written overview description of the trip." },
            highlights: { 
              type: "array", 
              items: { type: "string" }, 
              description: "Key highlights of the trip (with relevant emojis)." 
            }
          },
          required: ["description"]
        },
        dayPlans: {
          type: "array",
          description: "Day-wise planned schedule.",
          items: {
            type: "object",
            properties: {
              dayNumber: { type: "integer", description: "Day number starting from 1." },
              date: { 
                type: "string", 
                description: "Specific date of this day (if resolved, else relative representation like 'Day 1')." 
              },
              title: { 
                type: "string", 
                description: "Beautiful title for the day, e.g. 'Strolling the Colosseum & Roman Forum'." 
              },
              description: { type: "string", description: "General summary of the planned flow for this day." },
              schedule: {
                type: "array",
                description: "Detailed timeslots or sections (e.g. Morning, Afternoon, Evening) for the day.",
                items: {
                  type: "object",
                  properties: {
                    timeSlot: { type: "string", description: "Time slot or period, e.g. '09:00 AM' or 'Evening'." },
                    activity: { type: "string", description: "Description of the activity or sightseeing event." },
                    emoji: { type: "string", description: "A rich, relevant emoji to show next to this activity." }
                  },
                  required: ["timeSlot", "activity"]
                }
              }
            },
            required: ["dayNumber", "title", "schedule"]
          }
        },
        activities: {
          type: "array",
          description: "Must-try activities and experiences.",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Activity or place name." },
              description: { type: "string", description: "Detailed description of the experience." },
              emoji: { type: "string", description: "A rich, relevant emoji." }
            },
            required: ["name", "description"]
          }
        },
        foods: {
          type: "array",
          description: "Recommended local delicacies, street food, and drinks to try.",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Dish or cuisine name." },
              description: { type: "string", description: "Why try it and where to find it." },
              emoji: { type: "string", description: "Relevant food emoji." }
            },
            required: ["name", "description"]
          }
        },
        hotels: {
          type: "array",
          description: "Hotel stay reservations and recommended accommodations.",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Name of the hotel." },
              address: { type: "string" },
              checkIn: { type: "string" },
              checkOut: { type: "string" },
              notes: { type: "string", description: "Booking confirmation, amenities, or length of stay details." },
              emoji: { type: "string", description: "Hotel/building emoji." }
            },
            required: ["name"]
          }
        },
        transport: {
          type: "array",
          description: "Flights, trains, and local transfers transit itinerary.",
          items: {
            type: "object",
            properties: {
              type: { type: "string", description: "Transport type (Flight, Train, Bus, Transfer, etc.)" },
              details: { type: "string", description: "Details of route, departure/arrival times, seats, and numbers." },
              emoji: { type: "string", description: "Relevant vehicle emoji." }
            },
            required: ["type", "details"]
          }
        },
        notes: {
          type: "array",
          items: { type: "string" },
          description: "Practical travel tips, packing lists, local customs, and safety guidelines."
        }
      },
      required: ["overview", "dayPlans", "activities", "foods", "hotels", "transport", "notes"]
    }
  },
  required: ["title", "shortSummary", "cities", "itineraryData"]
};

/**
 * @desc    Generate a new AI trip itinerary using parsed travel documents
 * @route   POST /api/itinerary/generate
 * @access  Private
 */
export const generateItinerary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Enforce 24-hour quota limit of 5 itinerary generations per user
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const generationCount = await Itinerary.countDocuments({
    user: userId,
    createdAt: { $gte: twentyFourHoursAgo }
  });

  if (generationCount >= 5) {
    res.status(429); // Too Many Requests
    throw new Error("Itinerary generation limit reached for today.");
  }

  const { documentIds } = req.body;

  let query = { user: userId, parseStatus: 'completed' };

  if (documentIds) {
    if (!Array.isArray(documentIds)) {
      res.status(400);
      throw new Error("No parsed travel documents found.");
    }
    query._id = { $in: documentIds };
  }

  // Retrieve matching completed parsed documents
  const documents = await FileUpload.find(query);

  if (documents.length === 0) {
    res.status(400);
    throw new Error("No parsed travel documents found.");
  }

  // Formulate travel document summary dump for Gemini prompt
  const docsSummary = documents.map((doc, idx) => {
    return `Document #${idx + 1} (Category: ${doc.category}):
- File Name: ${doc.fileName}
- Parsed travel information details: ${JSON.stringify(doc.parsedData, null, 2)}`;
  }).join('\n\n');

  const prompt = `You are a professional travel planner AI.
We have parsed several travel reservation documents (such as flights, hotel vouchers, train tickets, visas, etc.) belonging to a user.
Your task is to synthesize these documents into a beautifully detailed, cohesive, day-by-day travel itinerary.

Here is the parsed travel document data:
--------------------------------------------------
${docsSummary}
--------------------------------------------------

Instructions:
1. Infield the destinations/cities, dates, hotel stays, and transportation flows dynamically from the parsed travel document data.
2. Formulate a cohesive day-by-day travel flow. Infill realistic morning, afternoon, and evening activities, sightseeing spots, and transport details.
3. Suggest authentic local dishes/foods to try and local experiences.
4. Set the startDate and endDate by resolving any flight departures, check-ins/check-outs, or booking dates.
5. Provide a short, beautiful trip summary (e.g. 'A relaxing 5-day cultural journey across Paris and Rome.').
6. Provide notes/tips for the destinations.
7. Return ONLY valid JSON matching the strict schema. Emojis should be heavily incorporated inside names, lists, activities, and schedules to make the output look premium and rich for future UI rendering.
`;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  let geminiResponse;
  let timeoutId;

  try {
    console.log(`[itineraryController] Attempting synthesis with model: gemini-2.5-flash`);
    
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error("AI processing timed out."));
      }, 45000); // 45 seconds timeout protection
    });

    const geminiCall = ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: itineraryResponseSchema,
      },
    });

    geminiResponse = await Promise.race([geminiCall, timeoutPromise]);
  } catch (geminiErr) {
    console.error(`[itineraryController] Gemini generation failed:`, geminiErr.message || geminiErr);
    
    // If it was a real timeout error thrown by timeoutPromise, throw immediately
    if (geminiErr.message && geminiErr.message.includes("timed out")) {
      res.status(504);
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
      res.status(429);
      throw new Error("Rate limit reached (20/20). Resets at 12:30 PM IST");
    }
    
    res.status(500);
    throw new Error("AI itinerary generation failed.");
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }

  if (!geminiResponse || !geminiResponse.text) {
    res.status(500);
    throw new Error("Unable to generate itinerary.");
  }

  let result;
  try {
    result = JSON.parse(geminiResponse.text);
  } catch (parseErr) {
    console.error(`[itineraryController] JSON parsing error:`, parseErr);
    res.status(500);
    throw new Error("Unable to generate itinerary.");
  }

  // Build and save Mongoose itinerary document
  const itinerary = await Itinerary.create({
    user: userId,
    title: result.title || "My Travel Plan",
    shortSummary: result.shortSummary || "A customized trip itinerary.",
    startDate: result.startDate ? new Date(result.startDate) : null,
    endDate: result.endDate ? new Date(result.endDate) : null,
    cities: result.cities || [],
    itineraryData: result.itineraryData,
    sourceDocuments: documents.map(d => d._id),
  });

  res.status(201).json({
    success: true,
    itinerary,
  });
});

/**
 * @desc    Get all itineraries belonging to the authenticated user
 * @route   GET /api/itinerary
 * @access  Private
 */
export const getUserItineraries = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const itineraries = await Itinerary.find({ user: userId }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    itineraries,
  });
});

/**
 * @desc    Get a single itinerary by ID
 * @route   GET /api/itinerary/:id
 * @access  Private
 */
export const getItineraryById = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const itinerary = await Itinerary.findById(req.params.id);

  if (!itinerary) {
    res.status(404);
    throw new Error("Itinerary not found.");
  }

  // Security: check ownership
  if (itinerary.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error("Not authorized.");
  }

  res.status(200).json({
    success: true,
    itinerary,
  });
});

/**
 * @desc    Delete a single itinerary by ID
 * @route   DELETE /api/itinerary/:id
 * @access  Private
 */
export const deleteItinerary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const itinerary = await Itinerary.findById(req.params.id);

  if (!itinerary) {
    res.status(404);
    throw new Error("Itinerary not found.");
  }

  // Security: check ownership
  if (itinerary.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error("Not authorized.");
  }

  await itinerary.deleteOne();

  res.status(200).json({
    success: true,
    message: "Itinerary deleted.",
  });
});

/**
 * @desc    Toggle public share status for a single itinerary
 * @route   PATCH /api/itinerary/:id/share
 * @access  Private
 */
export const toggleItineraryShare = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { isPublic } = req.body;

  const itinerary = await Itinerary.findById(req.params.id);

  if (!itinerary) {
    res.status(404);
    throw new Error("Itinerary not found.");
  }

  // Security: check ownership
  if (itinerary.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error("Not authorized.");
  }

  itinerary.isPublic = !!isPublic;
  await itinerary.save();

  res.status(200).json({
    success: true,
    isPublic: itinerary.isPublic,
    shareId: itinerary.shareId,
  });
});
