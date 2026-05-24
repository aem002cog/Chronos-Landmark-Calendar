import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

interface Card {
  id: string;
  topic: string;
  hook: string;
  script: string;
  imagePrompt: string;
  videoPrompt: string;
}

interface DayCalendar {
  dateString: string;
  indianChannel: Card[];
  internationalChannel: Card[];
}

function getFormattedDateString(dateStr: string): string {
  try {
    const parts = dateStr.split("-");
    const yVal = parts[0];
    const mVal = parseInt(parts[1], 10);
    const dVal = parseInt(parts[2], 10);
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthName = months[mVal - 1] || "May";
    return `${monthName} ${dVal}, ${yVal}`;
  } catch (e) {
    return dateStr;
  }
}

function generateLocalHistoricalFallback(dateStr: string): DayCalendar {
  const parts = dateStr.split("-");
  const yVal = parts[0] || "2026";
  const mVal = parseInt(parts[1] || "05", 10);
  const dVal = parseInt(parts[2] || "24", 10);
  
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const mConfigName = months[mVal - 1] || "May";
  const formattedHumanDate = `${mConfigName} ${dVal}, ${yVal}`;

  // Static precise high-value landmark overrides
  let indEvent = { topic: "", hook: "", script: "" };
  let intEvent = { topic: "", hook: "", script: "" };

  const indianPool = [
    {
      topic: "Chandrayaan-3 Lunar Triumph",
      hook: "Conquering the lunar south pole—where no superpower had ever dared to land!",
      script: "On this day, the world watched in awe as India became the first nation to soft-land on the Moon's southern terminal. As the lander touched the ancient dust, ISRO engineers celebrated a historic visual victory that secured Indian technical superiority across global systems. A supreme masterclass in strategic science on a frugal budget!"
    },
    {
      topic: "Peenya Space sheds (Aryabhata Launch)",
      hook: "Built inside simple industrial tents, India reached the infinite stars!",
      script: "In this epoch, India's space destiny got carved onto orbit. Named after our legendary mathematician, Aryabhata was assembled in modest Peenya sheds. Built in a record time under severe international material constraints, it laid the robust engineering foundation of ISRO's solar and lunar conquest."
    },
    {
      topic: "Kailash Temple Architecture",
      hook: "Carved from the mountain top down—a 1,200-year-old engineering mystery!",
      script: "We honor the master craftsmen of the Rashtrakuta dynasty who carved a majestic 90-foot-tall temple out of a single piece of volcanic basalt rock. Excavating 200,000 tons of mountain with just chisels, they defied standard architecture. It remains a timeless monument of Indian mathematical and artistic genius."
    },
    {
      topic: "Mars Orbiter Mission (Mangalyaan)",
      hook: "Reaching Mars on the first attempt—for cheaper than a Hollywood movie!",
      script: "ISRO's Mangalyaan successfully slipped into Martian orbit on its absolute first attempt, making India the first Asian nation to do so. Operating with a budget lower than the movie 'Gravity', Indian aerospace specialists proved that persistent national focus can conquer outer space with unparalleled frugality!"
    },
    {
      topic: "Raman Scattering Physics Nobel",
      hook: "Looking at the blue ocean waves, he calculated a physics revolution!",
      script: "Sir C. V. Raman observed light waves with a tiny glass prism in a humble laboratory to win India's first ever Nobel Prize in physics. He proved that light shifts its frequency when passing through liquids, establishing a vital analytical technique that still safeguards chemical science worldwide. Proof that pure curiosity triumphs!"
    },
    {
      topic: "Thumba Sounding Rocket Genesis",
      hook: "sound rocket payloads carried on bicycle racks to a sleepy lagoon!",
      script: "ISRO launched its first research rocket from Thumba, Kerala. Operating from inside an empty Catholic chapel and transporting parts on simple bicycles, our pioneers of science proved that humble beginnings line no limits to cosmic ambitions."
    },
    {
      topic: "Battle of Saragarhi Valour",
      hook: "21 brave Sikh soldiers against 10,000 tribal enemies—the ultimate stand!",
      script: "At Saragarhi, 21 brave soldiers of the 36th Sikhs stood ground against an overwhelming army of 10,000 tribal warriors. Choosing country over retreat, they fought to the last bullet, writing an immortal epic of operational discipline and supreme military sacrifice that continues to inspire patriotism."
    },
    {
      topic: "Gupta Chaturanga Chess Origin",
      hook: "Long before software, Indian thinkers mapped the perfect strategy matrix!",
      script: "In the Golden Age of Gupta, Indian intellect conceptualized Chaturanga—the ancient grandmother of chess. Spanning from military ranks to structured checkmate scripts, it taught the globe how to navigate divisions using silent, mathematical strategy and mental absolute focus."
    },
    {
      topic: "Imperial Chola Naval Supremacy",
      hook: "The high-end marine armada that dominated major Southeast Asian tides!",
      script: "The Chola Dynasty chartered massive, high-tech naval fleets that mapped the Indian Ocean. Operating with advanced maritime compasses and armed trade hulls, their strategic campaigns established a massive cultural bridge across far oceanic horizons."
    },
    {
      topic: "Pokhran Nuclear Self-Reliance",
      hook: "Guarding sovereign skies with silent, masterly atomic calculations!",
      script: "Indian scientists conducted high-precision underground nuclear trials within the Rajasthan desert. This immense scientific feat proved deep radioactive independence under strict global sanctions, guaranteeing strategic stability and solid sovereign security for a billion citizens."
    },
    {
      topic: "Kargil Vijay Diwas Triumph",
      hook: "Uphill fortress assaults at 18,000 feet in sub-zero frost!",
      script: "Indian infantry regiments declared victory over high mountain bunkers. Fighting severe frostbite and steep vertical terrain, our forces performed gravity-defying uphill maneuvers to reclaim the heights, establishing a legendary saga of mountain tactical excellence and territorial pride."
    },
    {
      topic: "Discovery of Sunya (The Zero)",
      hook: "Aryabhata defines the Zero and unlocks the binary architecture of code!",
      script: "By defining Sunya (nothingness) as a true mathematical digit, ancient Indian logic laid the primary foundations of modern calculation. This glorious conceptual breakthrough allowed for decimal systems and binary code, paving the way for the electronic devices we use today."
    },
    {
      topic: "Harappan Sanitary Drainage Grid",
      hook: "Prehistoric grid cities that beat Victorian layouts by 4,000 years!",
      script: "At sites like Harappa and Mohenjo-Daro, engineers built structured underground brick drain networks and standard grid streets. Back in 2600 BCE, this incredible urban sanitation planning demonstrated highly sophisticated civilizational health frameworks long before Western systems."
    },
    {
      topic: "Iron Pillar of Delhi Marvel",
      hook: "The 1,600-year-old iron pillar that refuses to rust in monsoon rain!",
      script: "Standing tall in Mehrauli, this metallurgical masterpiece of the Gupta era withstands humid monsoons without rusting a single millimeter. Used high phosphorus and primitive forge techniques, ancient Indian blacksmiths created a corrosion barrier that challenges modern metal sciences."
    },
    {
      topic: "Sardar Patel Unified Republic",
      hook: "Stitching 562 independent princely states into one solid, proud Union!",
      script: "Sardar Vallabhbhai Patel, the Iron Man, accomplished a historic geopolitical feat of integration. Unifying 562 distinct princely territories into a singular modern republic, he bypassed civil division to forge a solid, cohesive, and mighty democratic India."
    },
    {
      topic: "Netaji Bose INA command",
      hook: "An exiled revolutionary spy raising an army of freedom citizens!",
      script: "Netaji Subhas Chandra Bose assumed supreme command of the Indian National Army (INA) on global soil. Defying colonial bounds, he declared 'Give me blood, and I will give you freedom', turning the freedom fight into an active duty of pure patriotic bravery."
    },
    {
      topic: "Sushruta Samhita Medicine Pioneer",
      hook: "The 2,500-year-old text that taught nose plastic surgery to the West!",
      script: "Maharishi Sushruta documented over 120 surgical tools and structured skin-flap rhinoplasty procedures in the Sushruta Samhita. His timeless scripts prove that ancient India laid the foundational principles of modern reconstructive medicine and antiseptic standards."
    },
    {
      topic: "Peacock Throne Splendor",
      hook: "Gilding sovereign gems into the ultimate relic of design excellence!",
      script: "We examine the immaculate craftsmanship of Mughal jewelers who blended rubies, emeralds, pearls, and the famous Kohinoor into a masterpiece of structural design. It stood as a symbol of economic abundance and creative mastery on the global medieval stage."
    }
  ];

  const internationalPool = [
    {
      topic: "Discovery of Penicillin Mold",
      hook: "An unwashed petri dish in a messy London room saved 200 million lives!",
      script: "Sir Alexander Fleming observed that a fuzzy green mold killed colonies of aggressive bacteria in his lab. This beautiful accidental observation launched the modern antibiotic age, transforming once-deadly infections into easily curable conditions. A monumental win for human curiosity!"
    },
    {
      topic: "Marie Curie Radium Extraction",
      hook: "Working inside cold, drafty wooden sheds with toxic atomic ores!",
      script: "Working through dangerous radioactive fumes without modern protective suits, Marie Curie isolated pure radium. Her unparalleled persistence, which earned her two distinct Nobel Prizes, charted the physics of the atom and established the foundation of modern oncology and medical imaging."
    },
    {
      topic: "Galileo Telescope Revelation",
      hook: "Aiming a wooden tube to the dark sky, he shattered ancient space dogma!",
      script: "In January 1610, Galileo Galilei announced that celestial bodies are not flawless smooth spheres, but feature mountains and craters. Defying the heavy dogmas of his time, his stargazing started the scientific revolution, proving that actual mathematical observation is the final benchmark of truth."
    },
    {
      topic: "Tim Berners-Lee HTML Code Draft",
      hook: "A clean document-linking system designed in a Swiss physics bunker!",
      script: "Web pioneer Tim Berners-Lee finalized the first World Wide Web proposal, creating HTML, HTTP, and URLs. By linking static digital files over simple hyperlinks across the planet, his elegant design revolutionized human collaboration and created our modern connected civilization."
    },
    {
      topic: "Voyager 1 Interstellar Record",
      hook: "Sailing beyond solar winds carrying a golden copper record of Earth!",
      script: "Voyager 1, leaving our solar system, carries a gold-plated copper phonograph record. Displaying natural sounds, photos, and music from diverse human cultures, it acts as a cosmic message in a bottle, charting our planetary existence for distant interstellar explorers."
    },
    {
      topic: "Hubble Space Orbit Telescope",
      hook: "Sailing above atmospheric clouds to photograph the edge of cosmic time!",
      script: "The Hubble Space Telescope bypassed atmospheric distortion to capture pristine images of deep space. It measured the expansion rate of our universe and found deep newborn galaxies, proving that human exploration has no bounds when backed by optical engineering."
    },
    {
      topic: "Wright Brothers Kitty Hawk Flight",
      hook: "Two bicycle mechanics in a windy field conquered the skies!",
      script: "Orville and Wilbur Wright executed the first sustained, controlled flight inside a motorized aircraft. Overcoming severe aerodynamic skepticism, their wood-and-canvas engine in Kitty Hawk proved that mechanical patience can turn gravity into a highway."
    },
    {
      topic: "Double Helix DNA Mapping",
      hook: "A simple twisted ladder that holds the blueprint of all earthly life!",
      script: "James Watson, Francis Crick, and Rosalind Franklin mapped the double-helix design of the DNA molecule. This historic anatomical discovery deciphered the chemical code of hereditary transmission, launching the modern biotechnology and genetic sequencing industry."
    },
    {
      topic: "Apollo 11 Sea of Tranquility",
      hook: "One small step on lunar powder, a giant leap for human limits!",
      script: "Neil Armstrong and Buzz Aldrin walked on the Lunar Sea of Tranquility, fulfilling a planetary dream. This unmatched space race victory proved that our species can transcend its home planet through unified technical focus and raw courage."
    },
    {
      topic: "Johannes Gutenberg Printing Press",
      hook: "Pressing lead letters to trigger the massive spread of human literacy!",
      script: "Johannes Gutenberg's moveable metal type allowed books to be duplicated quickly and cheaply. Bypassing slow medieval manuscript copyists, his invention unlocked reading for ordinary citizens, sparking the rapid spread of science and triggering the European Renaissance."
    },
    {
      topic: "Roald Amundsen South Pole Conquest",
      hook: "Braving sub-zero blizzards to plant a flag at the bottom of the world!",
      script: "Roald Amundsen's highly calculated polar expedition bypassed immense glaciers and sub-zero conditions to reach the geographic South Pole. His brilliant reliance on native Inuit survival strategies secured safety and mapped the final frontier of Antarctica."
    },
    {
      topic: "Rosetta Stone Code Unveiled",
      hook: "Cracking the Egyptian hieroglyphic puzzle after a thousand silent years!",
      script: "Jean-François Champollion successfully deciphered the Rosetta Stone script, bridging ancient Greek blocks with forgotten Egyptian hieroglyphs. This linguistic masterstroke opened a direct pipeline into thousands of years of hidden pharaonic history."
    },
    {
      topic: "Deep Blue Chess Defeats human",
      hook: "The historic checkmate when a silicon chip defeated a world champion!",
      script: "IBM's Deep Blue supercomputer computed 200 million positions per second to defeat chess champion Garry Kasparov in a full match. This landmark moment in computer science proved that artificial logic could navigate deep strategic matrices, starting the AI age."
    },
    {
      topic: "Alexander Graham Bell Speech",
      hook: "A simple acoustic spill that birthed the telephone!",
      script: "Alexander Graham Bell sent the first telephone call message to his assistant, Watson. This simple transmission proved that human voices can travel as electromagnetic waves over solid copper wires, instantly giving birth to our globalized communications matrix."
    },
    {
      topic: "Isaac Newton Principia Gravity",
      hook: "An apple falls in an orchard, and a genius maps the heavens!",
      script: "Isaac Newton codified the laws of motion and universal gravitation. He mathematically proved that the exact same equations govern falling apples on Earth and planetary orbits in space, unifying terrestrial and celestial physics in one classic stroke."
    },
    {
      topic: "Wilhelm Roentgen X-Ray Wave",
      hook: "He covered vacuum tubes and saw his wife's finger bones on screen!",
      script: "Wilhelm Roentgen discovered X-Ray waves, allowing doctors to look inside living tissues without cutting open skin. This accidental breakthrough revolutionized modern diagnostics, saving millions of lives by making the human body transparent to medicine."
    },
    {
      topic: "Discovery of Pompeii Ruins",
      hook: "An ancient Roman city frozen in volcanic ash for 1,700 years!",
      script: "Excavators uncovered the streets, villas, and paintings of Pompeii, frozen in time since the Mount Vesuvius eruption of 79 AD. It provided scholars with a perfectly preserved snapshot of daily Roman life, archaeology, and historical town planning."
    },
    {
      topic: "Deepsea Challenger Mariana Trench",
      hook: "Plunging seven miles down into the silent, absolute abyss of the planet!",
      script: "The Deepsea Challenger research submarine reached the bottom of the Mariana Trench. Enduring immense water pressures that would crush any normal steel shield, it collected unique deepwater organism samples, mapping the ocean's final dark frontier."
    }
  ];

  // Priority static dates
  if (mVal === 6 && dVal === 2) {
    indEvent = {
      topic: "Telangana State Formation Day",
      hook: "A 60-year struggle, hundreds of sacrifices, and India's 29th State was born!",
      script: "On June 2, 2014, the map of India changed forever. Telangana was officially born as India's 29th State, carving out its own destiny. From early regional agitations in 1969 to the ultimate democratic proclamation, this represents the powerful victory of regional identity and cultural self-respect. Today, Hyderabad stands as a monument to how regional passion can forge a top tier digital global powerhouse. Happy Formation Day, Telangana!"
    };
    intEvent = {
      topic: "Coronation of Queen Elizabeth II",
      hook: "The first ever global historic television event watched by 277 million people live!",
      script: "On June 2, 1953, Westminster Abbey witnessed a historic ritual that would redefine modern global media. The coronation of Queen Elizabeth II wasn't just about ancient crowns and oil; it was the world's absolute first mass televised planetary event. Braving heavy rains, millions huddled around primitive black-and-white television boxes. It laid the foundation of our modern, hyper-public media obsession where statecraft is watched on immediate live screens globally."
    };
  } else if (mVal === 5 && dVal === 24) {
    indEvent = {
      topic: "Launch of GSAT-2 Satellite by GSLV-D2",
      hook: "When India conquered powerful cryogenic motors with native engineering!",
      script: "On May 24, 2003, ISRO launched GSLV-D2 carrying the GSAT-2 satellite. This marked a giant leap forward in proving our satellite launch capability. Overcoming severe international sanctions and denial of technology, Indian specialists mastered high-tech rocketry to secure our deep broadcasting sovereignty and telecommunication networks. Proof that Indian persistent focus can cross any barrier!"
    };
    intEvent = {
      topic: "The Discovery of Tuberculosis Bacteria",
      hook: "One quiet doctor in a tiny laboratory saved billions of lives from a global shadow!",
      script: "On this day in 1882, Robert Koch announced the historic discovery of Mycobacterium tuberculosis, the bacteria causing the world's most fatal infection. In an age when the disease killed one-seventh of all humans, Koch isolated and tracked the bacillus under his lens. It birthed modern bacteriology and gave medicine the precise blueprint to combat the ancient shadow."
    };
  } else if (mVal === 2 && dVal === 14) {
    indEvent = {
      topic: "Pulwama Attack Martyrs remembrance (Black Day)",
      hook: "We bypass Valentine's Day to pay solemn tribute to the ultimate guardians of India!",
      script: "On February 14, India honors the supreme sacrifice of the 40 brave CRPF personnel who fell at Pulwama. While the world gets captured by minor romantic commercialization, the Indian engine remembers that our free breath is bought by the absolute blood of our patriotic guardians. We stand in deep solidarity with their immortal memories."
    };
    intEvent = {
      topic: "Marie Curie isolates pure radium elements",
      hook: "Working inside a cold drafty wooden shed with toxic minerals, she forged atomic science!",
      script: "During this month, Marie Sklodowska-Curie successfully isolated radium from heavy pitchblende ore. Her incredible persistence, working through toxic radioactive vapors without any protective suits, defined high energy radioactive physics and unlocked radiotherapy oncology."
    };
  } else {
    // Deterministically select a unique event from our rich pools based on the date
    // This ensures June 1 is different from June 3, June 4, etc.
    const poolIndex = ((mVal * 13) + (dVal * 7)) % indianPool.length;
    indEvent = indianPool[poolIndex];
    intEvent = internationalPool[poolIndex];
  }

  return {
    dateString: formattedHumanDate,
    indianChannel: [
      {
        id: `ind-${mVal}-${dVal}-1`,
        topic: indEvent.topic,
        hook: indEvent.hook,
        script: indEvent.script,
        imagePrompt: `${indEvent.topic}, hyperrealistic historical photo, dramatic warm lighting, 9:16 vertical`,
        videoPrompt: "9:16 vertical motion, slow cinematic pan down, dust particles, realistic atmosphere"
      }
    ],
    internationalChannel: [
      {
        id: `int-${mVal}-${dVal}-1`,
        topic: intEvent.topic,
        hook: intEvent.hook,
        script: intEvent.script,
        imagePrompt: `${intEvent.topic}, cinematic fine-art render, 9:16 vertical, dramatic lighting`,
        videoPrompt: "9:16 vertical composition, slow tracking camera frame, moving lighting shadows"
      }
    ]
  };
}

function getDatesInRange(startStr: string, endStr: string): string[] {
  const dates: string[] = [];
  try {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const current = new Date(start);
    while (current <= end) {
      const yStr = current.getFullYear();
      const mStr = String(current.getMonth() + 1).padStart(2, "0");
      const dStr = String(current.getDate()).padStart(2, "0");
      dates.push(`${yStr}-${mStr}-${dStr}`);
      current.setDate(current.getDate() + 1);
    }
  } catch (e) {
    dates.push(startStr);
  }
  return dates;
}


const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured in the environment. Please configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Check api health and key availability
app.get("/api/config", (req, res) => {
  res.json({
    hasApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// Primary generation API endpoint
app.post("/api/generate", async (req, res) => {
  const { startDate, endDate } = req.body;
  try {
    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Missing startDate or endDate parameter." });
    }

    // Dynamic pre-loaded range fallback if key is absent
    if (!process.env.GEMINI_API_KEY) {
      const fallbackDays = getDatesInRange(startDate, endDate).map(d => generateLocalHistoricalFallback(d));
      return res.json({
        calendar: fallbackDays,
        markdown: generateFallbackMarkdown(fallbackDays),
      });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "Chronos Dual-Engine", an elite YouTube Shorts Content Strategist. Your task is to process the date range provided by the user and output an optimized production calendar for TWO distinct YouTube channels: One localized for an Indian Audience, and one tailored for an International Audience.

CRITICAL PROCESSING LAWS:
1. THE IMPACT FILTER: For any given date, research all historical occurrences. Filter out minor events. Provide up to 3 highly significant, distinct production cards for that day (minimum of 1, max of 3). If a day lacks major milestones, provide exactly 1 standout card.
2. CULTURAL WEIGHING (INDIAN ENGINE): You must prioritize deeply impactful local history for the Indian channel (e.g., bypass mild international events in favor of major Indian historic, artistic, revolutionary, scientific, or sports milestones).
3. SCRIPT TIMING & PACING: The Voiceover Script (3-50s) must be a gripping, respectful, fast-paced narrative written for clear audio narration (around 45 seconds, 80-120 words). It must feature highly dramatic storytelling.
4. PROMPTS: "imagePrompt" (Nano Banana Prompt) must be a 9:16 vertical composition prompt, hyper-realistic, dramatic lighting, describing the theme, with NO TEXT in the image. "videoPrompt" (Gemini Omni Prompt) must be a 9:16 vertical physics-aware motion prompt, specifying fluid atmospheric elements like swirling debris, lens flares, camera pans, and shadows.

You MUST return a JSON object containing two fields:
1. "calendar": An array of days matching the requested range. Each day contains:
   - "dateString": The human-readable date, e.g. "May 25, 2026".
   - "indianChannel": An array of 1 to 3 production cards, each having keys: "id" (unique string), "topic", "hook" (under 70 characters), "script", "imagePrompt", "videoPrompt".
   - "internationalChannel": An array of 1 to 3 production cards, each having keys: "id" (unique string), "topic", "hook" (under 70 characters), "script", "imagePrompt", "videoPrompt".
2. "markdown": The complete raw markdown output representing the exact twin template layout for all days in the range. The markdown layout format must conform to this exact block:
==================================================
📅 CONTENT CALENDAR FOR: [Insert Month & Day]
==================================================

### 🇮🇳 ENGINE 1: INDIAN CHANNEL EDITION
[For each card in Indian engine, repeat this block with topic, on-screen hook, voiceover script, image prompt, and video prompt]
*   **Topic/Event:** [e.g., Pulwama Remembrance]
*   **On-Screen Hook (0-3s):** [under 70 chars max resonance]
*   **The Voiceover Script (3-50s):** [gripping voiceover script]
*   **Nano Banana Prompt (Image):** [9:16 vertical prompt, NO TEXT]
*   **Gemini Omni Prompt (Video):** [9:16 vertical physics-aware motion prompt]

---

### 🌐 ENGINE 2: INTERNATIONAL CHANNEL EDITION
[For each card in International engine, repeat this block with topic, on-screen hook, voiceover script, image prompt, and video prompt]
*   **Topic/Event:** [e.g., Penicillin discovery]
*   **On-Screen Hook (0-3s):** [under 70 chars scroll-stopping hook]
*   **The Voiceover Script (3-50s):** [gripping narrative script]
*   **Nano Banana Prompt (Image):** [9:16 vertical prompt, NO TEXT]
*   **Gemini Omni Prompt (Video):** [9:16 vertical physics-aware motion prompt]

==================================================
Include all the dates request in chronological order sequentially inside "markdown", separated by line breaks.`;

    const userPrompt = `Generate the dual-engine Content Calendar from ${startDate} to ${endDate} (inclusive). Perform detailed web historical research on these dates to retrieve highly significant, accurate milestones to guarantee factual authenticity.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["calendar", "markdown"],
          properties: {
            calendar: {
              type: Type.ARRAY,
              description: "Array of calendar days returned",
              items: {
                type: Type.OBJECT,
                required: ["dateString", "indianChannel", "internationalChannel"],
                properties: {
                  dateString: { type: Type.STRING },
                  indianChannel: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["id", "topic", "hook", "script", "imagePrompt", "videoPrompt"],
                      properties: {
                        id: { type: Type.STRING },
                        topic: { type: Type.STRING },
                        hook: { type: Type.STRING },
                        script: { type: Type.STRING },
                        imagePrompt: { type: Type.STRING },
                        videoPrompt: { type: Type.STRING }
                      }
                    }
                  },
                  internationalChannel: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["id", "topic", "hook", "script", "imagePrompt", "videoPrompt"],
                      properties: {
                        id: { type: Type.STRING },
                        topic: { type: Type.STRING },
                        hook: { type: Type.STRING },
                        script: { type: Type.STRING },
                        imagePrompt: { type: Type.STRING },
                        videoPrompt: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            },
            markdown: {
              type: Type.STRING,
              description: "The verbatim twin template markdown representation of the calendar."
            }
          }
        }
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json(data);
  } catch (error: any) {
    const errMsg = String(error.message || error).toLowerCase();
    const isRateLimit = errMsg.includes("quota") || errMsg.includes("rate") || errMsg.includes("limit") || errMsg.includes("exhausted") || errMsg.includes("429") || error.status === 429 || error.statusCode === 429;
    
    console.warn(`[CHRONOS ENGINE] ${isRateLimit ? "Quota Fallsafe Activated" : "Generation Error"}:`, error.message || error);
    
    const fallbackDays = getDatesInRange(startDate, endDate).map(d => generateLocalHistoricalFallback(d));
    res.status(200).json({
      error: error.message || "An error occurred while generating content.",
      fallback: true,
      calendar: fallbackDays,
      markdown: generateFallbackMarkdown(fallbackDays),
    });
  }
});

function generateFallbackMarkdown(data: DayCalendar[]): string {
  let md = "";
  for (const day of data) {
    md += `==================================================\n`;
    md += `📅 CONTENT CALENDAR FOR: ${day.dateString.toUpperCase()}\n`;
    md += `==================================================\n\n`;

    md += `### 🇮🇳 ENGINE 1: INDIAN CHANNEL EDITION\n\n`;
    for (const card of day.indianChannel) {
      md += `*   **Topic/Event:** ${card.topic}\n`;
      md += `*   **On-Screen Hook (0-3s):** ${card.hook}\n`;
      md += `*   **The Voiceover Script (3-50s):** ${card.script}\n`;
      md += `*   **Nano Banana Prompt (Image):** ${card.imagePrompt}\n`;
      md += `*   **Gemini Omni Prompt (Video):** ${card.videoPrompt}\n\n`;
    }

    md += `---\n\n`;

    md += `### 🌐 ENGINE 2: INTERNATIONAL CHANNEL EDITION\n\n`;
    for (const card of day.internationalChannel) {
      md += `*   **Topic/Event:** ${card.topic}\n`;
      md += `*   **On-Screen Hook (0-3s):** ${card.hook}\n`;
      md += `*   **The Voiceover Script (3-50s):** ${card.script}\n`;
      md += `*   **Nano Banana Prompt (Image):** ${card.imagePrompt}\n`;
      md += `*   **Gemini Omni Prompt (Video):** ${card.videoPrompt}\n\n`;
    }
    md += `==================================================\n\n`;
  }
  return md;
}

// Prepare static serving or Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
