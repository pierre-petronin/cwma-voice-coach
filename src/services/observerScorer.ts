import { GoogleGenAI, Type } from '@google/genai';
import {
  ClientScenario,
  DifficultyLevel,
  ObserverScorecard,
  PracticeModeConfig,
  TranscriptEntry,
} from '../types';

export async function generateObserverScorecard(params: {
  apiKey: string;
  scoringModel: string;
  scenario: ClientScenario;
  mode: PracticeModeConfig;
  difficulty: DifficultyLevel;
  transcript: TranscriptEntry[];
}): Promise<ObserverScorecard> {
  const { apiKey, scoringModel, scenario, mode, difficulty, transcript } = params;

  const ai = new GoogleGenAI({ apiKey });

  const formattedTranscript = transcript
    .map((t) => `${t.speaker === 'advisor' ? 'ADVISOR' : 'CLIENT'}: ${t.text}`)
    .join('\n');

  const prompt = `You are the silent second SAQ (Swiss Association for Quality) examiner observing a CWMA (Certified Wealth Management Advisor) & FinSA simulated client meeting.

CONTEXT:
- Client Scenario: ${scenario.name} (${scenario.subtitle}, ${scenario.aum})
- Practice Mode: ${mode.label} (${mode.description})
- Difficulty: ${difficulty}
- Note: The candidate experiences performance anxiety, so be **strict and accurate on the SAQ rubric**, while keeping your tone **warm, constructive, encouraging, and deeply actionable**. Always highlight genuine strengths first.
- If this was a focused Micro-Drill (not a Full Mock), grade fairly on the criteria relevant to the drill while noting unreached phases kindly rather than harshly penalizing out-of-scope phases.

TRANSCRIPT:
${formattedTranscript || '(Very short or empty transcript)'}

Evaluate the advisor across these 4 pillars (5 criteria each = 20 criteria total, each scored 1–5):
1. Advisory Process & Structure: Opening & Rapport, Agenda Setting, Structured Fact-Finding, Solution-to-Need Alignment, Closing & Next Steps.
2. FinSA & Regulatory Compliance: Client Segmentation, Fee & Conflict Disclosure, Risk Capacity vs. Risk Tolerance, Suitability / Appropriateness Check, Documentation & Advisory Protocol.
3. Technical & Wealth Competence: Asset Allocation & Diversification Logic, Risk-Return Clarity, Holistic Wealth Planning (Liquidity/Tax/Succession), ESG / Sustainability Preferences, Plain-English Explanation (Low Jargon).
4. Communication & Composure: Open-Ended Questioning, Active Listening & Paraphrasing, Empathy & Trust Building, Objection Handling Composure, Pacing & Confidence.

SAQ passing threshold is 70%. Return strictly valid JSON matching the schema.`;

  const modelToUse =
    scoringModel && !scoringModel.startsWith('gemini-2.5')
      ? scoringModel
      : 'gemini-3.8-flash';

  const response = await ai.models.generateContent({
    model: modelToUse,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          overallPercentage: {
            type: Type.INTEGER,
            description: 'Overall exam percentage score from 0 to 100.',
          },
          passed: {
            type: Type.BOOLEAN,
            description: 'True if overallPercentage >= 70.',
          },
          encouragingSummary: {
            type: Type.STRING,
            description: '2-3 warm, encouraging sentences summarizing the performance.',
          },
          pillars: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pillar: { type: Type.STRING },
                percentage: { type: Type.INTEGER },
                criteria: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      criterion: { type: Type.STRING },
                      score: { type: Type.INTEGER, description: 'Score from 1 to 5' },
                      observation: { type: Type.STRING },
                    },
                    required: ['criterion', 'score', 'observation'],
                  },
                },
              },
              required: ['pillar', 'percentage', 'criteria'],
            },
          },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 concrete things the advisor did well.',
          },
          topImprovements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Top 3 specific, actionable improvements for the next session.',
          },
          phrasingUpgrades: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                whatYouSaid: { type: Type.STRING },
                strongerAlternative: { type: Type.STRING },
                whyItWorks: { type: Type.STRING },
              },
              required: ['whatYouSaid', 'strongerAlternative', 'whyItWorks'],
            },
            description: '2-3 specific phrasing upgrades quoting or referencing the advisor.',
          },
          finsaChecklistHit: {
            type: Type.OBJECT,
            properties: {
              segmentation: { type: Type.BOOLEAN },
              costAndConflictDisclosure: { type: Type.BOOLEAN },
              riskCapacityAndTolerance: { type: Type.BOOLEAN },
              suitabilityCheck: { type: Type.BOOLEAN },
              documentationMentioned: { type: Type.BOOLEAN },
            },
            required: [
              'segmentation',
              'costAndConflictDisclosure',
              'riskCapacityAndTolerance',
              'suitabilityCheck',
              'documentationMentioned',
            ],
          },
        },
        required: [
          'overallPercentage',
          'passed',
          'encouragingSummary',
          'pillars',
          'strengths',
          'topImprovements',
          'phrasingUpgrades',
          'finsaChecklistHit',
        ],
      },
    },
  });

  if (!response.text) {
    throw new Error('The observer scorer returned an empty response.');
  }

  return JSON.parse(response.text) as ObserverScorecard;
}
