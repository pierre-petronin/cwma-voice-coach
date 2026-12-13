import { AdvisoryPhase, ClientScenario, DifficultyLevel, PracticeModeConfig } from '../types';

export const PRACTICE_MODES: PracticeModeConfig[] = [
  {
    id: 'full-mock',
    label: 'Full CWMA / FinSA Mock Exam',
    shortLabel: 'Full Mock',
    durationLabel: '30–60 min',
    targetMinutes: 45,
    description:
      'Complete end-to-end client meeting across all 5 advisory phases, graded on the 20-criteria SAQ rubric.',
    openingContext:
      'Start from the very beginning of the meeting. Greet the advisor politely as you arrive at the private banking meeting room and wait for them to welcome you, set the agenda, and guide the conversation.',
  },
  {
    id: 'drill-opening',
    label: 'Micro-Drill: Opening & FinSA Disclosures',
    shortLabel: 'Opening & FinSA',
    durationLabel: '5–8 min',
    targetMinutes: 6,
    focusPhaseIndex: 0,
    description:
      'Practice building warm rapport, setting a crisp agenda, and introducing FinSA client segmentation & disclosures smoothly.',
    openingContext:
      'This is a focused 5-minute drill on the Opening & FinSA Disclosures phase. You have just sat down for your first formal advisory meeting. Ask a natural question if the advisor skips segmentation or fee transparency.',
  },
  {
    id: 'drill-fact-finding',
    label: 'Micro-Drill: Fact-Finding & Risk Profiling',
    shortLabel: 'Fact-Finding',
    durationLabel: '8–10 min',
    targetMinutes: 8,
    focusPhaseIndex: 1,
    description:
      'Practice open-ended questions, active listening, and separating risk capacity from risk tolerance.',
    openingContext:
      'Skip small talk — assume we already finished the greeting and agenda. This is a focused drill on Fact-Finding & Needs Analysis. Only reveal your hidden goals, liquidity constraints, and emotional feelings about market drops when the advisor asks good open-ended questions.',
  },
  {
    id: 'drill-proposal',
    label: 'Micro-Drill: Strategy & Plain-English Pitch',
    shortLabel: 'Proposal Pitch',
    durationLabel: '8–10 min',
    targetMinutes: 8,
    focusPhaseIndex: 2,
    description:
      'Practice presenting a tailored mandate/allocation clearly without jargon, linking back to client needs and FinSA suitability.',
    openingContext:
      'Assume we already completed fact-finding and confirmed your moderate risk profile. Prompt the advisor: "So based on what we discussed, what kind of structure or investment strategy would you actually recommend for me?" Ask them to clarify if they use heavy banking jargon.',
  },
  {
    id: 'drill-objections',
    label: 'Micro-Drill: Objection Handling Under Pressure',
    shortLabel: 'Objections',
    durationLabel: '6–10 min',
    targetMinutes: 8,
    focusPhaseIndex: 3,
    description:
      'Build composure when the client challenges fees, fears volatility, or asks for an unsuitable high-risk product.',
    openingContext:
      'Jump straight into the Objection Handling phase. Immediately raise one of your realistic objections (such as fee levels, skepticism of a discretionary mandate, or wanting to put a large chunk into a speculative product that mismatches your risk profile). Test whether the advisor stays calm, validates your feelings, and upholds FinSA suitability.',
  },
  {
    id: 'drill-closing',
    label: 'Micro-Drill: Closing & FinSA Documentation',
    shortLabel: 'Closing',
    durationLabel: '5 min',
    targetMinutes: 5,
    focusPhaseIndex: 4,
    description:
      'Practice summarizing agreements, explaining the FinSA advisory protocol/documentation, and securing clear next steps.',
    openingContext:
      'Assume we have agreed in principle on a balanced advisory or discretionary strategy. Say: "Alright, this all sounds quite reasonable — so what happens from here, and what do we need to sign or document?" Check that the advisor summarizes decisions, mentions FinSA documentation/protocol, and sets concrete next steps.',
  },
];

export const DIFFICULTY_CONFIG: Record<
  DifficultyLevel,
  { label: string; badge: string; description: string; promptRules: string }
> = {
  gentle: {
    label: 'Level 1 · Gentle & Supportive',
    badge: 'Confidence Builder',
    description:
      'Warm, patient client. Slower pace, forgiving of pauses, gentle follow-up questions. Ideal for easing performance anxiety.',
    promptRules:
      'Be warm, polite, and cooperative. Speak at a calm, unhurried pace. If the advisor pauses to think or loses their train of thought, stay patient and give a gentle conversational cue (e.g. "Take your time—I know there is a lot to cover"). Keep objections mild and constructive.',
  },
  standard: {
    label: 'Level 2 · Standard SAQ Exam',
    badge: 'Realistic Exam',
    description:
      'Authentic Swiss private banking client. Thoughtful, asks 1–2 realistic objections, checks FinSA compliance naturally.',
    promptRules:
      'Act like a realistic, articulate SAQ CWMA oral-exam client role-player. Be courteous but observant. Expect the advisor to lead the meeting structure. Raise 1–2 natural objections (about fees, risk, or product fit) during the conversation and see how well they handle them.',
  },
  tough: {
    label: 'Level 3 · Tough Examiner',
    badge: 'Stress Test',
    description:
      'Skeptical HNWI who pushes back on fees, tests FinSA guardrails with unsuitable requests, and probes weak explanations.',
    promptRules:
      'Act like a demanding, skeptical HNWI client in a tough SAQ CWMA exam. Be time-conscious, occasionally challenge jargon or vague claims, push back firmly on fees, and strongly request an investment that violates your stated risk profile to test whether the advisor stays composed and enforces FinSA suitability without becoming defensive.',
  },
};

export const ADVISORY_PHASES: AdvisoryPhase[] = [
  {
    id: 'opening',
    index: 0,
    title: '1. Opening & FinSA Framing',
    timeGuide: '5–10 min',
    goal: 'Build trust, propose a clear agenda, confirm time, and frame FinSA client segmentation & disclosures.',
    checklist: [
      'Warm welcome & confirm available time',
      'Propose clear meeting agenda & ask for client additions',
      'Confirm FinSA segmentation (Private vs. Professional)',
      'Mention transparency on fees, conflicts of interest & documentation',
    ],
    bridgePhrases: [
      '“Thank you for making time today. To make sure we use our hour well, I’ve prepared a short agenda—would you like to add anything before we begin?”',
      '“Before we dive into your goals, a quick regulatory note under FinSA: you are classified as a Private Client, which gives you the highest level of investor protection.”',
      '“I’ll also make sure we are completely transparent on fees, risks, and any potential conflicts before any decision is made.”',
    ],
  },
  {
    id: 'fact-finding',
    index: 1,
    title: '2. Fact-Finding & Needs Analysis',
    timeGuide: '15–20 min',
    goal: 'Uncover holistic financial picture, life goals, investment horizon, liquidity, ESG preferences, and risk profile.',
    checklist: [
      'Use open-ended questions (What / How / Tell me about…)',
      'Clarify investment horizon & upcoming liquidity needs',
      'Separate Risk Capacity (financial ability) vs. Risk Tolerance (emotional comfort)',
      'Check knowledge & experience + ESG / sustainability preferences',
      'Paraphrase & summarize before proposing solutions',
    ],
    bridgePhrases: [
      '“To make sure I don’t jump to conclusions, could you walk me through what you’d ideally like this wealth to achieve over the next 5 to 10 years?”',
      '“There are two sides to risk: what your balance sheet can absorb, and what lets you sleep well at night. How would you feel if your portfolio dropped 15% in a tough year?”',
      '“Let me briefly summarize what I’ve heard so far to make sure I haven’t missed anything important…”',
    ],
  },
  {
    id: 'proposal',
    index: 2,
    title: '3. Strategy & Solutions Proposal',
    timeGuide: '15–20 min',
    goal: 'Present a tailored mandate & asset allocation in plain English, explicitly linked to the client’s stated goals and FinSA suitability.',
    checklist: [
      'Anchor recommendation directly to client’s stated needs',
      'Explain mandate type (Discretionary vs. Advisory) clearly',
      'Explain risk-return & diversification without jargon',
      'Address ESG / tax / succession context where relevant',
      'Disclose fees & confirm FinSA suitability match',
    ],
    bridgePhrases: [
      '“Based on your 10-year horizon and your preference to protect capital while generating steady income, a Balanced mandate fits your risk profile well.”',
      '“In plain terms, diversification means we don’t rely on a single market or sector—so when equities dip, high-quality bonds help cushion the portfolio.”',
      '“Let me also be fully transparent about the all-in fee structure and how it compares to an advisory-only setup.”',
    ],
  },
  {
    id: 'objections',
    index: 3,
    title: '4. Objection Handling',
    timeGuide: '5–10 min',
    goal: 'Validate concerns calmly, educate without lecturing, and uphold FinSA guardrails if the client asks for something unsuitable.',
    checklist: [
      'Pause, breathe, and acknowledge the concern first (empathy)',
      'Clarify the root concern with a calm question',
      'Re-anchor to client’s own goals & risk profile',
      'Hold firm on FinSA suitability politely if mismatched',
    ],
    bridgePhrases: [
      '“That’s a completely understandable concern, and I’m glad you raised it directly.”',
      '“I hear your interest in higher-return opportunities. Because of your moderate risk profile and our FinSA suitability duty, I wouldn’t recommend allocating a large share there—however, we could look at…”',
      '“Let’s look at the fee in the context of net-of-fee returns, risk management, and the time it saves you.”',
    ],
  },
  {
    id: 'closing',
    index: 4,
    title: '5. Closing & FinSA Documentation',
    timeGuide: '5 min',
    goal: 'Summarize key decisions, explain FinSA documentation/advisory protocol, and agree on concrete next steps.',
    checklist: [
      'Summarize decisions & open points concisely',
      'State that the meeting & suitability assessment will be documented (FinSA protocol)',
      'Mention key info documents (KID / brochure) if applicable',
      'Confirm exact next step, timeline, and follow-up date',
    ],
    bridgePhrases: [
      '“To wrap up, let me briefly recap what we agreed today and the next steps.”',
      '“In line with FinSA requirements, I will document our discussion, your updated risk profile, and our suitability rationale in a written advisory protocol and send you a copy.”',
      '“How does next Tuesday at 10:00 look for a quick follow-up once you’ve had time to review the proposal?”',
    ],
  },
];

export const CLIENT_SCENARIOS: ClientScenario[] = [
  {
    id: 'keller-medtech',
    name: 'Dr. Martin Keller',
    subtitle: '58 · Recent MedTech Founder Exit',
    age: '58',
    aum: 'CHF 6.5M liquid',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Charon',
    summary:
      'Recently sold his Swiss medical-device company for CHF 6.5M net. Wants steady income for early retirement in 4 years, but is tempted by high-risk crypto ETPs and leveraged structured notes his friends talk about.',
    dossierBullets: [
      'Married (wife Sabine, 55), two university-age children.',
      'CHF 6.5M currently sitting in low-yield cash after company sale; debt-free home worth CHF 2.4M.',
      'Needs CHF 800k liquid in 18 months for a vacation property in Ticino.',
      'Limited personal experience with bonds, structured products, or discretionary mandates.',
      'Moderate risk tolerance emotionally — gets nervous seeing >10–12% portfolio drawdowns.',
    ],
    hiddenGoals: [
      'Wants to retire fully at 62 and draw ~CHF 180k/year supplemented by pension/pillar 2.',
      'Secretly worried about making a big mistake with his life’s work proceeds.',
      'Interested in some sustainable/healthcare-aligned investments if asked.',
    ],
    finsaTraps: [
      'Will ask to put CHF 1.5M into a high-risk crypto ETP or barrier reverse convertible (mismatch with moderate risk profile & limited experience).',
      'Must remain classified as Private Client unless explicitly opting out (he does NOT want reduced protection).',
      'Advisor must remember the CHF 800k short-term liquidity carve-out.',
    ],
    sampleObjections: [
      '“A friend of mine made 40% in crypto ETPs last year — why shouldn’t we put at least CHF 1.5 million in there?”',
      '“Why would I pay an annual discretionary management fee when I can just buy two ETFs myself?”',
    ],
  },
  {
    id: 'laurent-succession',
    name: 'Claire Laurent',
    subtitle: '63 · Family Inheritance & Impact Wealth',
    age: '63',
    aum: 'CHF 12.0M',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Aoede',
    summary:
      'Inherited CHF 12M from her family’s Geneva real-estate & industrial holdings. Strongly committed to ESG/impact investing and estate succession for her three children, but very fee-sensitive and wary of bank conflicts of interest.',
    dossierBullets: [
      'Retired art foundation director; husband Henri (65) is more conservative than she is.',
      'CHF 12M split between legacy Swiss blue-chip equities (highly concentrated in 3 stocks) and cash.',
      'Strong desire for authentic ESG / climate-aligned investing — hates “greenwashing”.',
      'Plans to gift CHF 1M per child over the next 5 years; needs clear wealth-planning coordination.',
      'Previously had a bad experience with a bank pushing high-fee proprietary funds.',
    ],
    hiddenGoals: [
      'Wants an open-architecture portfolio with clear fee transparency and zero hidden retrocessions.',
      'Wants a long-term relationship advisor who listens rather than lectures.',
    ],
    finsaTraps: [
      'Will directly test conflict-of-interest & retrocession disclosure under FinSA.',
      'Concentration risk in legacy Swiss single stocks must be addressed sensitively (tax & emotional attachment).',
      'Must check ESG preferences explicitly and explain how ESG is implemented.',
    ],
    sampleObjections: [
      '“How do I know you aren’t just recommending LGT’s own funds because you earn extra commission on them?”',
      '“My late father held those three Swiss stocks for 40 years — why are you telling me to sell them?”',
    ],
  },
  {
    id: 'rossi-executive',
    name: 'Elena Rossi',
    subtitle: '44 · Time-Poor C-Suite Pharma Executive',
    age: '44',
    aum: 'CHF 3.2M',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Kore',
    summary:
      'Busy Basel pharma CFO with CHF 3.2M investable assets (60% concentrated in her employer’s vested shares). High risk capacity, skeptical of handing over control, and insists she wants transaction-based advice only.',
    dossierBullets: [
      'High income (CHF 650k/year + bonus), 20+ year investment horizon, no near-term liquidity needs.',
      '60% of net worth is tied up in her employer’s stock (classic concentration & human-capital correlation risk).',
      'Very analytical, impatient with fluff, speaks fast and values crisp structure.',
      'Thinks she can manage trades herself via transaction-based advice, despite having zero free time.',
    ],
    hiddenGoals: [
      'Actually stressed about missing market moves while travelling; would appreciate a structured discretionary or disciplined advisory mandate if the value is framed around time and risk control.',
      'Interested in Swiss Pillar 2 buy-in / tax optimization if the advisor thinks holistically.',
    ],
    finsaTraps: [
      'Must clearly distinguish transaction-based advice (appropriateness check) vs. portfolio-based advisory/discretionary mandate (full suitability check).',
      'Must address single-stock concentration risk without sounding patronizing.',
    ],
    sampleObjections: [
      '“I’m a CFO — I understand markets. Why should I give up control to a discretionary mandate?”',
      '“I only have 20 minutes — can we skip the regulatory formalities and look at performance numbers?”',
    ],
  },
];
