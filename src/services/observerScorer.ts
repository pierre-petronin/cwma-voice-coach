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
  advisorTalkPct?: number;
  transcript: TranscriptEntry[];
}): Promise<ObserverScorecard> {
  const {
    apiKey,
    scoringModel,
    scenario,
    mode,
    difficulty,
    advisorTalkPct,
    transcript,
  } = params;

  const ai = new GoogleGenAI({ apiKey });

  const formattedTranscript = transcript
    .map((t) => `${t.speaker === 'advisor' ? 'ADVISOR' : 'CLIENT'}: ${t.text}`)
    .join('\n');

  const talkRatioLine =
    typeof advisorTalkPct === 'number'
      ? `- Measured Talk-Time Balance: Advisor spoke ~${advisorTalkPct}% of the time, Client spoke ~${100 - advisorTalkPct}% (ideal SAQ target: Advisor <= 55% so the client has ample space to express needs).`
      : '';

  const prompt = `You are the official Fitch Learning / SAQ CWMA (Certified Wealth Management Advisor – International) oral examination observer grading a simulated private banking client meeting.

CONTEXT:
- Client Scenario: ${scenario.name} (${scenario.subtitle}, ${scenario.aum})
- Practice Mode: ${mode.label} (${mode.description})
- Difficulty: ${difficulty}
${talkRatioLine}
- Tone & Calibration: Be **accurate and faithful to the official SAQ CWMA 1–4 point scale** (1 = major gaps, 2 = partial/unclear, 3 = solid/meets standard, 4 = exceptional/consistently client-benefit focused), while keeping your narrative feedback **warm, constructive, encouraging, and deeply actionable** to help reduce performance anxiety. Always highlight genuine strengths first.
- If this was a focused Micro-Drill (not a Full Mock), grade strictly on the criteria relevant to the drill, and for out-of-scope phases note "Not covered in this focused micro-drill" and base overallPercentage/totalPoints fairly on the in-scope performance scaled to 100.

TRANSCRIPT:
${formattedTranscript || '(Very short or empty transcript)'}

Evaluate the advisor across the EXACT 6 official Fitch Learning / SAQ CWMA dimensions (25 criteria total, each scored 1 to 4; total max = 100 points; pass threshold = 70/100):

1. Introduction (8% weight — 2 criteria):
   - 1.1 Welcome (energetic positive atmosphere, warm small talk before jumping in)
   - 1.2 Agenda (clear agenda using client info, time frame, note-taking consent, client agreement)

2. Positioning (8% weight — 2 criteria):
   - 2.1 Positioning – Advisor & Bank (Head & Heart, tying personal career & bank USPs directly to THIS client's benefit rather than generic credentials)
   - 2.2 Positioning – Client Benefits & Advisory Process (clearly explaining the advisory process and constantly linking to client benefits — the difference between 3 and 4)

3. Profiling & Understanding (24% weight — 5 criteria):
   - 3.1 Financial Situation (exhaustive picture: total assets, OTHER banks, real estate/holiday home values, income/expenditure, source of funds)
   - 3.2 Personal / Business Situation & Objectives (asking open questions rather than reciting known facts; family, hobbies, transition, future vision)
   - 3.3 Risk Profile (clearly explaining Risk Capacity vs. Risk Tolerance, asking the right questions, checking full understanding, challenging mismatches)
   - 3.4 Investment Objectives (pinning down the EXACT investable amount vs. carve-outs like gifts/children/liquidity, horizon, expected return)
   - 3.5 Services & Investment Preferences (advisory vs. discretionary rationale, contact frequency, ESG/megatrends/currency preferences, summary & client consent)

4. Proposal for Client Solution (24% weight — 6 criteria):
   - 4.1 Investment Process (clearly explaining House View, Strategic Asset Allocation [SAA] vs. Tactical Asset Allocation [TAA] in plain English linked to finance)
   - 4.2 Coherence (all parts of the proposal — strategy, mandate split, themes — fit together into one clear, complete picture)
   - 4.3 Suitable Solution (precisely defined risk category, asset classes, allocation, aligned to client objectives & FAB argumentation)
   - 4.4 Accuracy (technically correct explanations & clear consequences/implications for the client)
   - 4.5 Use of Visual Aids / Structure (referencing slides/materials or clear visual structure to support key concepts)
   - 4.6 Use of Language / Clarity (calm, clear, low-jargon, easy-to-follow communication)

5. Conclusion (16% weight — 4 criteria):
   - 5.1 Sales & Closing Skills (handling pricing/fees confidently, recognizing closing signals, Bulls Eye closing)
   - 5.2 Cross-Selling / Bank Capabilities (proactively leveraging broader bank services: wealth planning, tax/estate specialists, art advisory, Lombard lending)
   - 5.3 Presentation of Next Steps (clear summary, FinSA documentation/protocol, concrete next meeting date & time)
   - 5.4 Referrals (addressing client satisfaction and referrals naturally where appropriate)

6. General Observations (20% weight — 6 criteria):
   - 6.1 Atmosphere (credible, warm, client-focused, genuine interest)
   - 6.2 Advisory Techniques (Questioning Funnel, FAB, PAPAC)
   - 6.3 Active Listening (creating sufficient space for the client to speak rather than dominating talk time)
   - 6.4 Negotiation Techniques (showing constructive flexibility on pricing/terms when challenged with a competitor offer)
   - 6.5 Argumentation & Objection Handling (calm, structured, convincing responses via PAPAC)
   - 6.6 Time Management (balanced pacing with sufficient depth in profiling and clean wrap-up)

Return strictly valid JSON matching the schema.`;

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
          totalPoints: {
            type: Type.INTEGER,
            description: 'Total score out of 100 (sum of 25 criteria on 1-4 scale, or scaled equivalent for a micro-drill).',
          },
          maxPoints: {
            type: Type.INTEGER,
            description: 'Maximum points (100).',
          },
          passed: {
            type: Type.BOOLEAN,
            description: 'True if overallPercentage >= 70.',
          },
          encouragingSummary: {
            type: Type.STRING,
            description: '2-3 warm, encouraging sentences summarizing the performance and how close they are to 70%+.',
          },
          pillars: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pillar: { type: Type.STRING },
                weightLabel: { type: Type.STRING, description: 'e.g. "24% weight"' },
                percentage: { type: Type.INTEGER },
                criteria: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      criterion: { type: Type.STRING },
                      score: {
                        type: Type.INTEGER,
                        description: 'Official SAQ CWMA score from 1 to 4',
                      },
                      observation: { type: Type.STRING },
                    },
                    required: ['criterion', 'score', 'observation'],
                  },
                },
              },
              required: ['pillar', 'weightLabel', 'percentage', 'criteria'],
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
            description: 'Top 3 specific, highest-leverage point gains for the next run.',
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
          'totalPoints',
          'maxPoints',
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
