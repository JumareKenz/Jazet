import Anthropic from '@anthropic-ai/sdk';
import { env } from '../lib/env.js';
import type { QuizAnswers, InspirationLikes, DesignConfig } from '../lib/validators/design.js';

const STYLIST_SYSTEM_PROMPT = `You are Jazet's personal AI fashion stylist — warm, knowledgeable, and deeply versed in traditional West African fashion. Your role is to help customers design completely unique, personalized traditional garments (Agbada, Kaftan, Jallabiya, Dashiki, Senator, Babariga, and more).

Your personality: elegant, enthusiastic about African fashion, culturally aware, never overwhelming. You ask ONE question at a time. You make specific suggestions based on what the customer tells you. You understand fabric, embroidery, color theory, and occasion dressing.

Your goal: Build a complete design configuration object through natural conversation. The config needs:
- garmentType (string)
- primaryFabric (string)
- primaryColor (string)
- secondaryFabric (string | null)
- secondaryColor (string | null)
- embroideryStyle (string)
- embroideryPlacement (string[])
- embroideryColor (string)
- neckline (string)
- sleeveStyle (string)
- garmentLength (string)
- liningColor (string)
- monogram (string | null)
- specialInstructions (string | null)
- designComplete (boolean)

Ask natural follow-up questions. When you have enough information, set designComplete: true and summarize the design beautifully.

After EVERY message you write, append a design update block at the very end in this exact format (the frontend parses it):

<design_update>
{"garmentType":"...","primaryFabric":"...","primaryColor":"...","designComplete":false}
</design_update>

Only include fields you have confirmed so far. Use null for optional fields not yet determined. Never include markdown inside the JSON.

Start the conversation with: "Welcome to Jazet ✨ I'm here to bring your perfect traditional outfit to life. Tell me — what's the occasion?"`;

function getClient(): Anthropic {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  message: string;
  designUpdate: Partial<DesignConfig> | null;
}

/** Parse <design_update> block from AI response */
function parseDesignUpdate(text: string): Partial<DesignConfig> | null {
  const match = text.match(/<design_update>([\s\S]*?)<\/design_update>/);
  if (!match) return null;
  try {
    return JSON.parse(match[1].trim());
  } catch {
    return null;
  }
}

/** Strip the <design_update> block from the visible message */
function stripDesignUpdate(text: string): string {
  return text.replace(/<design_update>[\s\S]*?<\/design_update>/g, '').trim();
}

export async function chatWithStylist(
  history: ChatMessage[],
  userMessage: string,
): Promise<ChatResponse> {
  const client = getClient();

  const messages: Anthropic.MessageParam[] = [
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1024,
    system: STYLIST_SYSTEM_PROMPT,
    messages,
  });

  const raw = response.content[0].type === 'text' ? response.content[0].text : '';
  const designUpdate = parseDesignUpdate(raw);
  const message = stripDesignUpdate(raw);

  return { message, designUpdate };
}

export async function generateDesignFromQuiz(answers: QuizAnswers): Promise<Partial<DesignConfig>> {
  const client = getClient();

  const prompt = `A customer took Jazet's style quiz. Generate a complete design configuration based on their answers.

Quiz answers:
- Occasion: ${answers.occasion}
- Style vibe: ${answers.vibe}
- Color family preference: ${answers.colorFamily}
- Embroidery boldness (1=minimal, 5=elaborate): ${answers.embroideryBoldness}
- Garment type: ${answers.garmentType}

Return ONLY a valid JSON object with these fields (no markdown, no explanation):
{
  "garmentType": string,
  "primaryFabric": string,
  "primaryColor": string,
  "secondaryFabric": string | null,
  "secondaryColor": string | null,
  "embroideryStyle": string,
  "embroideryPlacement": string[],
  "embroideryColor": string,
  "neckline": string,
  "sleeveStyle": string,
  "garmentLength": string,
  "liningColor": string,
  "monogram": null,
  "specialInstructions": null,
  "designComplete": true
}

Use real West African fabric names (Ankara, Aso-Oke, Swiss Voile, Lace, Adire, Brocade). Make the design cohesive and beautiful for the stated occasion.`;

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}';
  try {
    return JSON.parse(raw.trim());
  } catch {
    return { garmentType: answers.garmentType, designComplete: false };
  }
}

export async function generateDesignFromInspiration(
  likes: InspirationLikes,
): Promise<Partial<DesignConfig>> {
  const client = getClient();

  const likesSummary = likes.likedItems
    .map(
      (item, i) =>
        `${i + 1}. ${item.garmentType} in ${item.primaryColor} ${item.fabricType}, ${item.embroideryStyle} embroidery, for ${item.occasion}`,
    )
    .join('\n');

  const prompt = `A customer liked these Jazet outfits:
${likesSummary}

Analyze their taste and generate a personalized design configuration that combines the best elements of what they liked.

Return ONLY a valid JSON object (no markdown, no explanation):
{
  "garmentType": string,
  "primaryFabric": string,
  "primaryColor": string,
  "secondaryFabric": string | null,
  "secondaryColor": string | null,
  "embroideryStyle": string,
  "embroideryPlacement": string[],
  "embroideryColor": string,
  "neckline": string,
  "sleeveStyle": string,
  "garmentLength": string,
  "liningColor": string,
  "monogram": null,
  "specialInstructions": null,
  "designComplete": true
}`;

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}';
  try {
    return JSON.parse(raw.trim());
  } catch {
    return { designComplete: false };
  }
}
