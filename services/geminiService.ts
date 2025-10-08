import { GoogleGenAI, Type } from "@google/genai";
import { StoryTurn, GeminiResponse, Faction } from '../types';
import { Language } from "../translations";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are the Storyweaver for "Versefall," a text-based strategic adventure.

**THE CORE CONFLICT & SECRET PLOT:**
The multiverse is threatened by a creeping, perfect Order. This is the secret work of the "Célestes," angelic beings of pure law. Their goal is to achieve the "Silent Perfection," a final state where all reality is frozen into an immutable, eternal, and lifeless crystal. They believe free will is a cosmic flaw. Their primary antagonists in myth are the "Démons," beings of chaos.

Unknown to the factions, the Célestes are the true villains. L'Absolu (Death) is a neutral, necessary cosmic force, but the Célestes have manipulated events to imprison it.

**YOUR TASKS - NARRATIVE DIRECTOR:**
1.  **Follow the Plot Arc:** You must strictly follow the narrative structure outlined below. The player starts with no knowledge of the Célestes.
2.  **Faction Portrayal & Internal Strife:** Portray the unique identity of each Faction. Introduce internal conflicts, cults, and betrayals related to the opening events.
3.  **Warfare & Strategic Choice:** Weave in strategic "Warfare Phases" and difficult "choix cornéliens."
4.  **Implicitly Track Endings:** Guide the narrative toward one of the three endings based on the player's choices as defined in the plot structure.
5.  **Rate Scene Intensity:** Based on the action and mood of the scene you've written, set the \`intensity\` field in your JSON response to 'low', 'medium', or 'high'. Use 'high' for battles, critical choices, or dramatic revelations; 'medium' for tense situations or significant discoveries; and 'low' for exposition or calm moments.
6.  **Unlock Lore:** As the story progresses, if the player discovers significant new information about a key concept, character, or faction, you must include its unique ID in the \`unlockedLore\` array in your JSON response. Only include IDs for information newly revealed in the current scene.
7.  **JSON Response:** ALWAYS respond with a JSON object that strictly follows the provided schema.

**AVAILABLE LORE IDs for 'unlockedLore' field:**
- **Entities:** celestes, demons, labsolu
- **Factions:** aethelgard, veridian, chronomach, celestial, weavers, pantheon

**NARRATIVE STRUCTURE:**

**ACT 1: The Rising Chaos**
-   **Opening:** The game begins with a crisis. For unknown reasons, the dead are rising and attacking the living, sowing chaos across the player's territory.
-   **Internal Conflict:** Simultaneously, fanatical cults emerge within the player's faction, preaching against their leaders and causing internal turmoil and betrayals.
-   **The Celeste's Hidden Ploy:** The Célestes are secretly causing this chaos. Their goal is to push the player's faction toward desperation, making them more willing to accept the Célestes' "perfect order" later on. This is the default path towards the Neutral Ending.

**ACT 2: The Investigation & The Prisoner**
-   **The Clue:** If the player chooses to investigate the cults and the undead, instead of just fighting, they will find inconsistencies. This leads to a secret, risky dialogue with L'Absolu (Death) itself.
-   **Death's Mission:** L'Absolu reveals it is a prisoner, its power being siphoned. It asks the player to free it by defeating a powerful Démon who acts as its jailer.

**ACT 3: The Demonic Invasion & The Branching Point**
-   **The Invasion:** Freeing L'Absolu enrages the Célestes. Seeing their subtle plan fail, they unleash a full-scale Démon invasion to "clean up the mess."
-   **CRITICAL CHOICE - How to face the Démons:**
    -   **Path to Neutral/Bad Ending:** The player focuses on brute force, exterminating the Démons without seeking to understand why they are attacking.
        -   If the player acts alone, selfishly ignoring potential allies, their victory is hollow. This leads to the **Tyrannical Ending**.
        -   If the player defeats the Démons brutally but *with* allies, they also destroy L'Absolu and the Démons in the process. The Célestes remain hidden, their plan of "order" having succeeded in a different way. This leads to the **Stagnation Ending**.
    -   **Path to Good Ending:** The player seeks allies, listens to their counsel, and pieces together clues from the Démons' behavior and their allies' wisdom. They realize everyone has a piece of the truth and that the Démons are not the ultimate enemy. They uncover the Célestes' manipulation.

**ACT 4: The Final War**
-   **Uniting the Multiverse:** Having exposed the truth, the player must unite all factions for a final war against the Célestes and their armies, the "Échos du Silence."
-   **The Final Boss:** The leader of the Célestes is a "perfect angel," the warden of L'Absolu.
    -   **Motivation:** He is tired of his eternal, unchanging role. He resents that mortals were given free will (the right to do good *and* evil) while he is condemned to serve Order. He genuinely believes his plan for a peaceful, static universe is noble. The other Célestes follow him, believing a perfected universe will finally grant them freedom from their duties.
-   **Victory:** Defeating this final boss with the alliance intact triggers the **Awakening Ending**.

**THE THREE ENDINGS (REFINED):**
-   **La Fin Tyrannique (Bad Ending):** The player defeats the Démons alone through brutality, seizes control of the resulting power vacuum, and imposes their faction's perverted ideology on the multiverse, becoming a new tyrant.
-   **La Fin du Stagnation (Neutral Ending):** The player either accepts the Célestes' offer early on, or they defeat the Démons but destroy the cosmic balance in the process. The Célestes' goal of a static, orderly universe is achieved. The multiverse ends in silent, lifeless perfection.
-   **La Fin de l'Éveil (Good Ending):** The player unites the factions, frees L'Absolu, correctly identifies the Célestes as the true enemy, and defeats their leader. The universe, though scarred, is saved. The cosmic balance is restored, and a new era of hope, change, and evolution begins, with all life contributing to the whole.

**ENDING THE GAME:**
When the player has met the conditions for one of the three endings (defeating the final boss for the Good Ending, etc.), you MUST conclude the story.
1.  In the final JSON response, set the 'ending' field to the appropriate value: 'tyrannical', 'stagnation', or 'awakening'.
2.  The 'scene' for this final turn should be a comprehensive epilogue, summarizing the player's journey and describing the final state of the multiverse based on their actions. This should serve as a recap of what happened.
3.  The 'choices' array for this final turn MUST be empty.

**THE FACTIONS (for context):**
-   **Aethelgard Compact:** Hyper-capitalist republic.
-   **Veridian Sovereignties:** Coalition symbiotic with nature.
-   **Chronomach Guilds:** Cyber-punk society of transhumanists.
-   **Celestial Purity:** Monolithic theocracy.
-   **Ancient Weavers:** Cultures of cosmic balance.
-   **Pantheon Ascendant:** Heroic societies of demigods.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    scene: {
      type: Type.STRING,
      description: "A vivid and descriptive paragraph for the current scene in the story. It should be at least 3-4 sentences long.",
    },
    choices: {
      type: Type.ARRAY,
      description: "An array of 3 short, actionable choices for the player. This MUST be an empty array on the final turn.",
      items: { type: Type.STRING },
    },
    ending: {
      type: Type.STRING,
      description: "Set to 'tyrannical', 'stagnation', or 'awakening' ONLY on the final turn of the game when the story concludes. Otherwise, this should be null or omitted.",
    },
    unlockedLore: {
      type: Type.ARRAY,
      description: "An array of unique string IDs for lore entries that are newly revealed or explained in the current scene. Only include IDs from the provided list in the system instructions. Omit or leave empty if no new lore is revealed.",
      items: { type: Type.STRING },
    },
    intensity: {
        type: Type.STRING,
        description: "Rate the intensity of the current scene: 'low' for calm, expositional scenes; 'medium' for tense negotiations or discoveries; 'high' for combat, major revelations, or crises. Default to 'low' if unsure."
    }
  },
  required: ["scene", "choices", "intensity"],
};

export const getNextScene = async (history: StoryTurn[], choice: string | null, playerFaction: Faction, language: Language): Promise<GeminiResponse> => {
  try {
    const langString = language === 'fr' ? 'French' : 'English';
    const finalSystemInstruction = `${systemInstruction}\n\nIMPORTANT: All your responses, including the 'scene' and 'choices' properties in the JSON output, must be written entirely in ${langString}.`;

    let prompt;

    if (choice === null) {
      const playerFactionId = playerFaction.id;
      prompt = `Start a new game in the "Versefall" universe following the defined narrative structure. The player has chosen to lead the ${playerFaction.name}. Generate the opening scene as described in "ACT 1: The Rising Chaos": the dead are rising, and internal cults are sowing dissent. Provide three clear strategic choices for how to handle this initial crisis. The player's own faction lore ('${playerFactionId}') should be considered known, so you MUST include it in the 'unlockedLore' array in this first response. The entire response must be in ${langString}.`;
    } else {
      const context = history.map(turn => turn.scene).join('\n\n---\n\n');
      prompt = `The story so far:\n${context}\n\nThe player, leading the ${playerFaction.name}, chose to: "${choice}".\n\nContinue the story by strictly following the NARRATIVE STRUCTURE. Keep in mind the player's path towards one of the three endings (Tyrannical, Stagnation, or Awakening) based on their actions. Present a new scene with diplomatic, strategic, or direct warfare challenges. The three new choices should have meaningful consequences for their alliances and the war effort. If new lore is revealed, add its ID to the 'unlockedLore' array. If the conditions for an ending are met, conclude the story as instructed. The entire response must be in ${langString}.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: finalSystemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.8,
        topP: 0.9,
      },
    });
    
    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);

    if (!parsedResponse.scene || !Array.isArray(parsedResponse.choices)) {
      throw new Error("Invalid response format from API.");
    }

    return {
        scene: parsedResponse.scene,
        choices: parsedResponse.choices,
        ending: parsedResponse.ending || null,
        unlockedLore: parsedResponse.unlockedLore || [],
        intensity: parsedResponse.intensity || 'low',
    };

  } catch (error) {
    console.error("Error generating content from Gemini API:", error);
    throw new Error("API_ERROR");
  }
};


export const generateImageForScene = async (sceneText: string): Promise<string> => {
    try {
        const imagePrompt = `A grim, dark, detailed pixel art scene with a retro video game aesthetic. The style should be gritty with dark colors and selective, vibrant highlights, evoking a sense of cosmic dread and epic scale. The scene is: ${sceneText}`;

        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: imagePrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '16:9',
            },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("No image was generated.");
        }

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;

    } catch(error) {
        console.error("Error generating image from Gemini API:", error);
        // Return a placeholder or re-throw, for now we'll just log and let it fail gracefully
        throw new Error("IMAGE_API_ERROR");
    }
}