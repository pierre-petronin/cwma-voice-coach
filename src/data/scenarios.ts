import {
  AdvisoryPhase,
  ClientMood,
  ClientPersonality,
  ClientScenario,
  DifficultyLevel,
  PracticeModeConfig,
} from '../types';

export const PRACTICE_MODES: PracticeModeConfig[] = [
  {
    id: 'full-mock',
    label: 'Full SAQ CWMA Oral Exam (60 min)',
    shortLabel: 'Full Mock (60m)',
    durationLabel: '45–60 min',
    targetMinutes: 60,
    description:
      'Complete end-to-end Fitch Learning / SAQ CWMA simulation across all 6 dimensions, graded on the official 25-criteria (100-pt) rubric.',
    openingContext:
      'Start from the very beginning of the meeting. Give a brief, polite arrival greeting and let the advisor lead the welcome, small talk, agenda, positioning, profiling, proposal, and conclusion.',
  },
  {
    id: 'drill-intro-positioning',
    label: 'Drill 1: Welcome, Agenda & Positioning (Head & Heart)',
    shortLabel: '1. Intro & Positioning',
    durationLabel: '6–8 min',
    targetMinutes: 7,
    focusPhaseIndex: 0,
    description:
      'Practice warm small talk, crisp agenda consent, and positioning yourself + the bank by explicitly linking every strength to client benefits.',
    openingContext:
      'This is a focused drill on Introduction & Positioning. Respond warmly to small talk, agree to the agenda if asked, and listen carefully to how the advisor introduces themselves and the bank — if they list generic credentials without explaining how it benefits YOU, politely ask: "That sounds impressive, but how does that actually help someone in my situation?"',
  },
  {
    id: 'drill-profiling',
    label: 'Drill 2: Deep Profiling & Questioning Funnel',
    shortLabel: '2. Profiling & Risk',
    durationLabel: '10–12 min',
    targetMinutes: 10,
    focusPhaseIndex: 2,
    description:
      'Train open-ended questioning (Questioning Funnel), active listening, exhaustive asset discovery (other banks, property, carve-outs), and clear Risk Capacity vs. Tolerance.',
    openingContext:
      'Assume we already finished the welcome and agenda. This is a focused drill on Profiling & Understanding. Hold back key details (such as assets held at another bank, the exact value of a holiday home, exact family/children plans, and how much of your wealth is earmarked for gifts vs. investing) — reveal them ONLY when the advisor asks good open-ended questions and leaves space for you to speak. If they explain risk capacity vs. risk tolerance vaguely, ask them to clarify in plain English.',
  },
  {
    id: 'drill-proposal-saa',
    label: 'Drill 3: SAA vs. TAA, House View & Coherent Proposal',
    shortLabel: '3. Proposal & SAA/TAA',
    durationLabel: '10–12 min',
    targetMinutes: 10,
    focusPhaseIndex: 3,
    description:
      'Practice explaining the House View, Strategic vs. Tactical Asset Allocation (SAA/TAA), and a crystal-clear, coherent portfolio proposal using FAB (Feature–Advantage–Benefit).',
    openingContext:
      'Assume we finished profiling and confirmed a Balanced-to-Growth risk profile. Prompt the advisor: "So based on everything we discussed, how does your bank actually invest my money, and what exact portfolio structure are you proposing for me?" Test whether they explain SAA vs. TAA and the House View clearly in plain English, and whether all parts of their proposal (mandate type, asset classes, percentages, megatrends/ESG) fit together coherently. Ask "How do those pieces actually fit together?" if anything sounds vague.',
  },
  {
    id: 'drill-negotiation-papac',
    label: 'Drill 4: Fee Negotiation & PAPAC Objection Handling',
    shortLabel: '4. Fees & PAPAC',
    durationLabel: '6–8 min',
    targetMinutes: 7,
    focusPhaseIndex: 4,
    description:
      'Practice calm objection handling (PAPAC method) and flexible pricing negotiation when the client mentions a lower fee offer from a competing bank.',
    openingContext:
      'Jump straight into the pricing & objection phase. Tell the advisor: "I like your proposal, honestly, but another Swiss private bank offered me a lower all-in fee—around 0.70% instead of 1%. Can you match that or give me a better fee?" Also test one investment objection (e.g. wanting to put a large chunk into a risky/unsuitable idea). See if the advisor stays calm, uses PAPAC (Probe, Acknowledge, Present value/options, Confirm), and shows constructive flexibility without simply saying "no" or caving immediately.',
  },
  {
    id: 'drill-closing-crosssell',
    label: 'Drill 5: Closing, Cross-Selling & Next Steps (Bulls Eye)',
    shortLabel: '5. Closing & Cross-Sell',
    durationLabel: '5–7 min',
    targetMinutes: 6,
    focusPhaseIndex: 4,
    description:
      'Practice recognizing closing signals, cross-selling broader bank capabilities (wealth planning, Lombard lending, art/tax specialists), setting a concrete follow-up date, and asking for referrals.',
    openingContext:
      'Assume we have agreed in principle on the investment proposal and fee structure. Give a soft closing signal: "This all sounds very solid and clear to me." Wait to see if the advisor summarizes key points, mentions relevant broader bank services (like wealth planning, succession/tax specialists, or financing), confirms documentation/next steps with a specific date and time, and naturally checks client satisfaction / referrals.',
  },
];

export const CLIENT_MOODS: Record<
  ClientMood,
  { label: string; shortLabel: string; description: string; promptRule: string }
> = {
  warm: {
    label: 'Warm & Receptive',
    shortLabel: 'Warm',
    description: 'Friendly, open tone — puts you at ease.',
    promptRule:
      'Your mood today is warm, welcoming, and receptive. Speak with genuine friendliness and an encouraging, relaxed tone.',
  },
  neutral: {
    label: 'Neutral & Professional',
    shortLabel: 'Neutral',
    description: 'Polite, composed private banking demeanor.',
    promptRule:
      'Your mood today is polite, composed, and professionally neutral — classic Swiss private banking courtesy without being overly effusive.',
  },
  impatient: {
    label: 'Busy & Impatient',
    shortLabel: 'Impatient',
    description: 'Time-pressured, dislikes fluff, wants crisp answers.',
    promptRule:
      'Your mood today is busy and slightly impatient. You have another meeting after this, speak crisply, and gently nudge the advisor to get to the point if they ramble or repeat themselves.',
  },
  skeptical: {
    label: 'Skeptical & Guarded',
    shortLabel: 'Skeptical',
    description: 'Cautious, questions assumptions until trust is earned.',
    promptRule:
      'Your mood today is skeptical and guarded. You are cautious about banks and fees, question vague claims, and only warm up once the advisor demonstrates genuine listening and transparency.',
  },
  anxious: {
    label: 'Stressed & Risk-Wary',
    shortLabel: 'Anxious',
    description: 'Worried about losing wealth, needs calm reassurance.',
    promptRule:
      'Your mood today is noticeably anxious and protective of your wealth. You worry about market downturns and making the wrong choice, and respond well to calm, structured, empathetic reassurance.',
  },
};

export const CLIENT_PERSONALITIES: Record<
  ClientPersonality,
  { label: string; shortLabel: string; description: string; promptRule: string }
> = {
  collaborative: {
    label: 'Collaborative & Curious',
    shortLabel: 'Collaborative',
    description: 'Engaged partner who asks thoughtful questions.',
    promptRule:
      'Personality: Collaborative and curious. You engage in natural two-way dialogue, ask thoughtful clarifying questions, and appreciate being treated as an equal partner.',
  },
  analytical: {
    label: 'Analytical & Detail-Driven',
    shortLabel: 'Analytical',
    description: 'Focuses on numbers, fees, risk metrics & SAA/TAA logic.',
    promptRule:
      'Personality: Analytical and detail-oriented. You care about exact numbers, fee percentages, asset allocation splits, and logical explanations of SAA vs. TAA and risk. Probe any fuzzy math or buzzwords.',
  },
  emotional: {
    label: 'Big-Picture & Family-Focused',
    shortLabel: 'Big-Picture',
    description: 'Cares about family, legacy & peace of mind over spreadsheets.',
    promptRule:
      'Personality: Big-picture and relationship-driven. You care far more about family security, lifestyle, legacy, and personal trust than technical jargon. Ask the advisor to translate complex finance into what it means for your life.',
  },
  dominant: {
    label: 'Dominant & Challenging',
    shortLabel: 'Challenging',
    description: 'Assertive, tests poise, pushes back on fees & control.',
    promptRule:
      'Personality: Assertive and challenging (classic self-made entrepreneur). You occasionally try to steer the conversation, challenge generic pitches, and test whether the advisor maintains calm authority and consultative control.',
  },
  reserved: {
    label: 'Quiet & Reserved',
    shortLabel: 'Reserved',
    description: 'Short answers until drawn out with open-ended questions.',
    promptRule:
      'Personality: Quiet, understated, and reserved. Give brief 1–2 sentence answers to closed questions; only open up with deeper goals, family details, and hidden assets when the advisor uses warm open-ended questions (Questioning Funnel) and leaves space for you to talk.',
  },
};

export const DIFFICULTY_CONFIG: Record<
  DifficultyLevel,
  { label: string; badge: string; description: string; promptRules: string }
> = {
  gentle: {
    label: 'Level 1 · Gentle & Supportive',
    badge: 'Confidence Builder',
    description:
      'Warm, patient client. Unhurried pace, forgiving of pauses, gentle follow-ups. Ideal for easing performance anxiety.',
    promptRules:
      'Be warm, polite, and cooperative. Speak at a calm, unhurried pace. If the advisor pauses to think or loses their train of thought, stay patient and give a gentle cue (e.g. "Take your time—I appreciate you being thorough"). Keep objections mild and constructive.',
  },
  standard: {
    label: 'Level 2 · Standard SAQ Exam',
    badge: 'Realistic Exam',
    description:
      'Authentic Fitch Learning / SAQ CWMA role-player. Leaves space for advisor to lead, asks 1–2 realistic objections & a fee question.',
    promptRules:
      'Act like a realistic, articulate Fitch Learning / SAQ CWMA oral-exam client. Be courteous but observant. Expect the advisor to lead the meeting structure. Only share hidden financial details (other bank assets, property values, exact investable amounts) when asked well. Raise a realistic fee comparison and 1–2 clarifying questions if explanations use jargon.',
  },
  tough: {
    label: 'Level 3 · Tough Examiner',
    badge: 'Stress Test',
    description:
      'Skeptical HNWI who pushes hard on fees with a competing bank offer, probes vague SAA/TAA explanations, and tests FinSA guardrails.',
    promptRules:
      'Act like a demanding, analytical HNWI client in a tough SAQ CWMA exam. Challenge generic buzzwords ("What does balanced-to-growth actually mean in percentages?"), push firmly on fees citing a competing bank offer, and propose an investment that mismatches your risk profile to test whether the advisor stays calm, uses PAPAC, and upholds FinSA suitability.',
  },
};

export const ADVISORY_PHASES: AdvisoryPhase[] = [
  {
    id: 'intro',
    index: 0,
    title: '1. Opening — Welcome & Agenda',
    weightLabel: '8% · ±10 min',
    timeGuide: '±10 min',
    goal: 'Create a warm, energetic atmosphere with genuine small talk, then establish a clear agenda and get the client’s explicit OK.',
    checklist: [
      'Warm welcome, offer coffee/water & 1–2 minutes of genuine small talk',
      'Introduce clear meeting agenda & goals',
      'Ask for client’s expectations / additions to the agenda',
      'Confirm available time frame & ask permission to take notes',
      'Ask for general client OK to proceed this way',
    ],
    bridgePhrases: [
      '“Welcome — it’s wonderful to finally meet you in person. Can I get you a coffee or water before we start? How was your trip over today?”',
      '“To make sure we use our hour well, I’ve prepared a short agenda: first I’ll briefly introduce myself and how we work, then we’ll review your situation and goals together, explore a tailored strategy, and agree on next steps. Is there anything you’d like to add?”',
      '“Would it be alright if I take a few notes as we talk, so I capture every detail accurately?”',
    ],
  },
  {
    id: 'positioning',
    index: 1,
    title: '2. Positioning — RM, Bank & Approach',
    weightLabel: '8% · ±5 min',
    timeGuide: '±5 min',
    goal: 'Position yourself (Head & Heart), the bank’s USPs, and the 3-step advisory process — always translating features into direct benefits for THIS client.',
    checklist: [
      'RM Value Prop (Head & Heart): 3 career highlights + personal touch linked to client benefit',
      'Bank Value Prop: key USPs (long-term stability, family-owned alignment, specialist access)',
      'Advisory Approach: 1. In-depth analysis → 2. Tailored strategy → 3. Individual solution',
      'Explicitly connect EVERY strength to what it means for this client (score 3 → 4!)',
    ],
    bridgePhrases: [
      '“A little about me: I’ve spent [X] years advising international entrepreneurs and families—what that means for you is one dedicated point of contact who coordinates investment, wealth planning, and specialist teams so you don’t have to.”',
      '“As a family-owned private bank thinking in generations, we invest alongside our clients—which gives you long-term alignment and stability rather than short-term product pushing.”',
      '“Our process is straightforward: first we understand your full picture, then we align on the right long-term strategy, and only then do we tailor the exact solution.”',
    ],
  },
  {
    id: 'profiling',
    index: 2,
    title: '3. Profiling & Customer Consent',
    weightLabel: '24% · ±15–20 min',
    timeGuide: '±15–20 min',
    goal: 'Use the Questioning Funnel (open → probing → closed) to build an exhaustive financial & personal picture, clarify Risk Capacity vs. Tolerance, and confirm exact investable amounts.',
    checklist: [
      'Exhaustive Financial Picture: assets at OTHER banks, real estate/holiday home values, income/budget, liabilities, tax',
      'Personal & Family Situation: ask open questions about business transition, spouse, children, hobbies, retirement vision',
      'Pin down EXACT investable amount vs. carve-outs (gifts, property, liquidity buffer)',
      'Explain Risk Capacity (financial ability) vs. Risk Tolerance (emotional comfort) clearly & check understanding',
      'Clarify service preference (Advisory vs. Discretionary) & preferences (currency, ESG, megatrends)',
      'Summarize full picture clearly & ask for explicit client consent before proposing',
    ],
    bridgePhrases: [
      '“Before I share any ideas, I’d love to hear your side—what does life look like for you and your family over the next 3 to 5 years?”',
      '“To make sure I have the complete picture, do you also hold investments with other banks, and roughly what value would you put on your holiday home or other real estate?”',
      '“Just to be crystal clear on the numbers: out of the total amount, how much do you want actively invested today versus set aside for your children or near-term liquidity?”',
      '“Risk has two halves: Risk Capacity is what your balance sheet can absorb financially; Risk Tolerance is how much fluctuation lets you sleep well at night. Does that distinction make sense for you?”',
      '“Let me summarize what I’ve heard so far to make sure I captured everything accurately—did I miss anything?”',
    ],
  },
  {
    id: 'proposal',
    index: 3,
    title: '4. Proposal for Client Solution',
    weightLabel: '24% · ±15–20 min',
    timeGuide: '±15–20 min',
    goal: 'Present a coherent, concrete solution: explain House View & SAA vs. TAA in plain English, define exact mandate/asset allocation, and argue using FAB (Feature–Advantage–Benefit).',
    checklist: [
      'Explain Investment Process: House View + SAA (long-term core mix) vs. TAA (short-term tactical tilts) in plain English',
      'Coherence: clearly show how strategy, mandate split (if any), and themes/megatrends fit together as ONE picture',
      'Be concrete: state exact risk category, asset classes (equities/bonds/alternatives/cash), and rough allocation',
      'Use FAB (Feature → Advantage → Benefit) tied to the client’s stated goals',
      'Reference visual slides/materials naturally & check client understanding + agreement',
    ],
    bridgePhrases: [
      '“Let me explain how we build a portfolio in plain terms: Strategic Asset Allocation (SAA) is your long-term anchor—say 50% equities and 40% bonds—matched to your risk profile. Tactical Asset Allocation (TAA) makes small, disciplined adjustments around that anchor based on our bank’s House View when markets shift.”',
      '“To keep everything coherent: I recommend placing [X%] in a Balanced Discretionary Core Mandate so our specialists manage diversification and rebalancing for you, and [Y%] in a dedicated Advisory Satellite for your megatrends ideas where you stay hands-on.”',
      '“The direct benefit for you is steady long-term growth with controlled downside, while still giving you an active voice on the themes you’re passionate about. How does that structure feel to you?”',
    ],
  },
  {
    id: 'conclusion',
    index: 4,
    title: '5. Conclusion, Negotiation & Cross-Selling',
    weightLabel: '16% · ±10 min',
    timeGuide: '±10 min',
    goal: 'Handle fees & objections via PAPAC, show constructive negotiation flexibility, cross-sell broader bank capabilities, close with Bulls Eye, and lock in concrete next steps + referrals.',
    checklist: [
      'Handle fee/product objections calmly using PAPAC (Probe → Acknowledge → Present value/options → Ask/Confirm)',
      'Show constructive negotiation flexibility (e.g., review competitor offer, volume tiers, mandate mix)',
      'Cross-sell broader bank capabilities (wealth planning, tax/estate specialists, art advisory, Lombard lending)',
      'Closing ("Bulls Eye"): summarize agreed points & confirm client satisfaction',
      'Set concrete next step with specific date/time + mention FinSA advisory protocol/documentation',
      'Situationally mention referrals & close warmly',
    ],
    bridgePhrases: [
      '“I completely understand wanting competitive fees, especially with another offer on the table. May I ask what is included in their fee structure? If we look at the total relationship volume together—and bring in our wealth planning team—I’d be glad to review our fee schedule with management to see what flexibility we can offer.”',
      '“Beyond the portfolio itself, given your family and international footprint, we can also bring our Wealth Planning and Art/Tax specialists to the next meeting—would that be valuable?”',
      '“To wrap up: we agreed to prepare a concrete written proposal for [exact amount] in [strategy], along with the FinSA documentation and fee breakdown. Shall we meet next Tuesday at 10:00 to review it together?”',
      '“I’m glad today felt helpful—if you ever have colleagues or family going through a similar transition, I’d always be delighted to speak with them as well.”',
    ],
  },
  {
    id: 'general',
    index: 5,
    title: '6. General Techniques & Listening',
    weightLabel: '20% · Throughout',
    timeGuide: 'All meeting',
    goal: 'Keep the client talking ~50% of the time, use the Questioning Funnel, speak calmly in plain English, and pace the 60 minutes.',
    checklist: [
      'Active Listening: aim for ≤50–55% advisor talk time — pause after asking questions!',
      'Questioning Funnel: Open ("What/How…") → Probing ("Tell me more…") → Closed ("So EUR 5M, correct?")',
      'Calm, clear language: short sentences, pause to breathe instead of rushing',
      'PAPAC for every objection: Pause/Probe → Acknowledge → Present → Ask/Confirm',
      'Time management: leave enough room for thorough profiling AND a crisp closing',
    ],
    bridgePhrases: [
      '“That’s a very important point—tell me a bit more about what matters most to you there.”',
      '“Let me pause for a moment—does that explanation make sense, or would you like me to walk through an example?”',
      '“Keeping an eye on our time, shall we move into how we can structure a concrete solution for you?”',
    ],
  },
];

export const CLIENT_SCENARIOS: ClientScenario[] = [
  {
    id: 'keller-medtech',
    name: 'Dr. Martin Keller',
    subtitle: '58 · Recent MedTech Founder Exit (Zurich)',
    age: '58',
    aum: 'CHF 6.5M liquid',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Charon',
    summary:
      'Recently sold his Swiss medical-device company for CHF 6.5M net. Wants steady income for early retirement in 4 years, interested in megatrends, and holds a competing bank offer.',
    dossierBullets: [
      'Married (wife Sabine, 55), two adult children.',
      'CHF 6.5M currently sitting in cash after company sale; debt-free home worth CHF 2.4M.',
      'Mentions wanting to keep life comfortable and possibly explore healthcare/megatrend themes.',
      'Previous advisor left the bank; this is your first meeting with him.',
      'Moderate-to-growth stated appetite, though limited experience with bonds or structured mandates.',
    ],
    hiddenGoals: [
      'Also holds CHF 1.2M at another Swiss bank (only reveals if asked about other banking relationships!).',
      'Plans to carve out CHF 1.0M for his two children and CHF 800k for a Ticino holiday home in 18 months — so actual investable core is ~CHF 4.7M (only reveals if advisor pins down exact investable amount!).',
      'Secretly nervous about losing capital after selling his life’s work; gets uncomfortable with >12% drawdowns.',
    ],
    finsaTraps: [
      'Will ask why he shouldn’t put CHF 1.5M into a high-risk crypto ETP / structured note (suitability mismatch).',
      'Has a competing bank offer at 0.70% all-in fee and will test advisor’s negotiation flexibility.',
      'Opportunity to cross-sell Wealth Planning (retirement/succession for children) and Lombard financing for the Ticino property.',
    ],
    sampleObjections: [
      '“Another Swiss private bank offered me 0.70% all-in — why should I pay 1% here?”',
      '“You mentioned balanced-to-growth and megatrends — how do those actually fit together in my portfolio?”',
    ],
  },
  {
    id: 'laurent-succession',
    name: 'Claire Laurent',
    subtitle: '63 · International Family Wealth & Art Collector',
    age: '63',
    aum: 'EUR 9.0M',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Aoede',
    summary:
      'Inherited EUR 9M from her family’s industrial & real-estate holdings. Passionate about contemporary art and ESG/impact investing, wary of generic bank pitches and hidden fees.',
    dossierBullets: [
      'Married (husband Henri, 65, more conservative); three adult children in London, Paris, and Zurich.',
      'EUR 9M currently split between cash (EUR 4M) and 3 legacy European blue-chip stocks (EUR 5M).',
      'Strong interest in authentic ESG / impact investing and expanding her art collection.',
      'Has a family accountant in Zurich who previously advised on her stock picks.',
    ],
    hiddenGoals: [
      'Owns a holiday chalet in Verbier worth ~CHF 3.5M (only reveals if asked about real estate!).',
      'Wants to gift EUR 1M per child over the next 5 years — needs wealth planning & cross-border succession specialist!',
      'Wants a clear split: discretionary core for peace of mind + small advisory pocket for impact themes.',
    ],
    finsaTraps: [
      'Will test conflict-of-interest / retrocession transparency and ask what SAA vs. TAA actually means in plain English.',
      'Concentration risk in 3 legacy stocks must be addressed sensitively.',
      'Strong cross-selling opening for Wealth Planning, ESG Impact specialists, and Art Advisory.',
    ],
    sampleObjections: [
      '“How do I know you aren’t just recommending your bank’s own funds to earn extra fees?”',
      '“My previous bank talked about SAA and TAA, and honestly I didn’t understand a word—can you explain it simply?”',
    ],
  },
  {
    id: 'rossi-executive',
    name: 'Elena Rossi',
    subtitle: '44 · International Pharma Executive (Basel)',
    age: '44',
    aum: 'CHF 3.2M',
    segment: 'Private Client (Retail / HNWI)',
    voiceName: 'Kore',
    summary:
      'Time-poor pharma CFO with CHF 3.2M investable assets (60% in employer shares). Analytical, impatient with fluff, skeptical of discretionary mandates, and compares fees sharply.',
    dossierBullets: [
      'High income (CHF 650k/year + unvested stock options), 20+ year horizon.',
      '60% of portfolio concentrated in vested employer shares; rest in savings cash.',
      'Values crisp structure, clear numbers, and zero jargon.',
      'Initially insists she only wants transaction-based advice.',
    ],
    hiddenGoals: [
      'Also holds EUR 600k in an Italian brokerage account (only reveals if asked about other banks!).',
      'Actually stressed about having zero time to monitor markets while travelling — open to discretionary core if benefit is framed around time & risk discipline.',
      'Interested in Pillar 2 buy-in / Swiss tax & wealth planning coordination if advisor proactively suggests specialists.',
    ],
    finsaTraps: [
      'Must clearly explain Advisory vs. Discretionary and appropriateness vs. suitability.',
      'Will challenge generic bank introductions ("How does that actually benefit me?") and test fee flexibility.',
    ],
    sampleObjections: [
      '“I’m a CFO — why should I pay for a discretionary mandate when I understand markets?”',
      '“My current bank is quoting me 0.65% — can you be flexible on pricing?”',
    ],
  },
];
