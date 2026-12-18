import { GoogleGenAI, Type, Schema } from '@google/genai';
import {
  DailyLesson,
  DayScheduleItem,
  ExaminerFeedback,
  Flashcard,
  OpicSurveyConfig,
  PracticeQuestion,
  QuestionCategory,
  SampleAnswerItem,
  SampleScriptSection,
  UserPersona,
} from '../types';
import { blobToBase64 } from './audioDb';
import { loadSettings } from './storage';
import { getDefaultFlashcardsForDay } from '../data/defaultFlashcards';
import { OpicFormBlueprint, SampleTopicOption } from '../data/opicForms';
import { formatSurveyForGeminiPrompt } from '../data/opicSurvey';

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';

export const FALLBACK_GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
  'gemini-3.7-flash',
] as const;

type GenerateContentParams = Parameters<GoogleGenAI['models']['generateContent']>[0];
type GenerateContentResult = Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>;

function resolveModel(explicitModel?: string): string {
  const raw = (explicitModel ?? loadSettings().modelName ?? DEFAULT_GEMINI_MODEL).trim();
  const clean = raw.replace(/^models\//, '');
  return clean || DEFAULT_GEMINI_MODEL;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isAuthError(err: unknown): boolean {
  const lower = getErrorMessage(err).toLowerCase();
  return (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('401') ||
    lower.includes('403')
  );
}

function isThinkingConfigError(err: unknown): boolean {
  const lower = getErrorMessage(err).toLowerCase();
  return (
    lower.includes('400') &&
    (lower.includes('thinking') || lower.includes('budget') || lower.includes('invalid_argument'))
  );
}

function isRetryableOrFallbackError(err: unknown): boolean {
  const lower = getErrorMessage(err).toLowerCase();
  return (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('500') ||
    lower.includes('502') ||
    lower.includes('504') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('404') ||
    lower.includes('not_found') ||
    lower.includes('no longer available')
  );
}

async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  buildParams: (model: string, allowThinkingConfig: boolean) => GenerateContentParams
): Promise<GenerateContentResult> {
  const modelQueue = [
    primaryModel,
    ...FALLBACK_GEMINI_MODELS.filter((m) => m !== primaryModel),
  ];

  let lastError: unknown;

  for (let mIdx = 0; mIdx < modelQueue.length; mIdx++) {
    const model = modelQueue[mIdx];
    const maxAttempts = mIdx === 0 ? 2 : 1;
    let allowThinking = !model.toLowerCase().includes('lite');

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await ai.models.generateContent(buildParams(model, allowThinking));
      } catch (err) {
        lastError = err;

        if (isAuthError(err)) {
          throw err;
        }

        if (allowThinking && isThinkingConfigError(err)) {
          allowThinking = false;
          try {
            return await ai.models.generateContent(buildParams(model, false));
          } catch (retryErr) {
            lastError = retryErr;
            if (isAuthError(retryErr)) throw retryErr;
            if (!isRetryableOrFallbackError(retryErr)) throw retryErr;
          }
        } else if (!isRetryableOrFallbackError(err)) {
          throw err;
        }

        if (attempt < maxAttempts) {
          await sleep(1200);
        }
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Không thể gọi Gemini API.');
}

function ensureOnlineAndKey(apiKey: string): string {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Thiết bị đang ngoại tuyến (Offline). Vui lòng kết nối mạng để dùng Gemini AI.');
  }
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Chưa có Gemini API Key. Hãy nhấn biểu tượng Cài đặt (góc phải) để nhập API Key.');
  }
  return cleanKey;
}

function formatGeminiError(err: unknown): Error {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || lower.includes('401') || lower.includes('403')) {
    return new Error('Gemini API Key không hợp lệ hoặc đã hết quyền. Vui lòng kiểm tra lại trong Cài đặt.');
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return new Error('Máy chủ Gemini đang quá tải tạm thời (503) trên cả các model dự phòng. Vui lòng thử lại sau 15–30 giây.');
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return new Error('Gemini API đang quá tải hoặc hết quota miễn phí (429). Vui lòng đợi 30–60 giây rồi thử lại.');
  }
  if (lower.includes('404') || lower.includes('not_found') || lower.includes('no longer available')) {
    return new Error(`Model Gemini không khả dụng hoặc không tìm thấy (404). Hãy đổi tên Model trong Cài đặt (gợi ý: gemini-flash-latest). Chi tiết: ${msg}`);
  }
  if (lower.includes('network') || lower.includes('fetch') || lower.includes('failed to fetch')) {
    return new Error('Không thể kết nối máy chủ Gemini. Hãy kiểm tra kết nối Wi-Fi / 4G.');
  }
  return new Error(`Lỗi Gemini AI: ${msg}`);
}

function formatPersonaContext(persona: UserPersona): string {
  return [
    `Candidate Profile (Vietnamese adult learner targeting OPIc AL):`,
    `- Occupation: ${persona.occupation || 'Office worker / Engineer'}`,
    `- Living situation: ${persona.livingSituation || 'City apartment/house in Vietnam'}`,
    `- Hobbies & lifestyle: ${persona.hobbies || 'Movies, music, parks, coffee with friends, travel'}`,
    persona.extraNotes ? `- Extra context: ${persona.extraNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

const DAILY_LESSON_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          term: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['Core Vocab', 'Collocation', 'Phrasal Verb', 'Idiom'] },
          ipa: { type: Type.STRING },
          meaning_vi: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ['id', 'term', 'type', 'ipa', 'meaning_vi', 'example'],
      },
    },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: [
              'Self Intro',
              'Description',
              'Past vs Present',
              'Childhood / First Time',
              'Memorable / Problem',
              'Role Play Q11',
              'Role Play Q12',
              'Role Play Q13',
              'Discussion Q14',
              'Discussion Q15',
            ],
          },
          topic: { type: Type.STRING },
          prompt: { type: Type.STRING },
        },
        required: ['id', 'category', 'topic', 'prompt'],
      },
    },
  },
  required: ['flashcards', 'questions'],
};

const EXAMINER_FEEDBACK_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    estimated_level: {
      type: Type.STRING,
      enum: ['IM1', 'IM2', 'IM3', 'IH', 'AL'],
    },
    transcript: { type: Type.STRING },
    task_fulfillment_vi: {
      type: Type.OBJECT,
      properties: {
        passed: { type: Type.BOOLEAN },
        critique_vi: { type: Type.STRING },
      },
      required: ['passed', 'critique_vi'],
    },
    past_tense_errors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          wrong: { type: Type.STRING },
          correction: { type: Type.STRING },
          explanation_vi: { type: Type.STRING },
        },
        required: ['wrong', 'correction', 'explanation_vi'],
      },
    },
    pronunciation_issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          issue_vi: { type: Type.STRING },
        },
        required: ['word', 'issue_vi'],
      },
    },
    connectors_used: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    al_upgrades: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          upgraded: { type: Type.STRING },
          reason_vi: { type: Type.STRING },
        },
        required: ['original', 'upgraded', 'reason_vi'],
      },
    },
    overall_feedback_vi: { type: Type.STRING },
  },
  required: [
    'estimated_level',
    'transcript',
    'task_fulfillment_vi',
    'past_tense_errors',
    'pronunciation_issues',
    'connectors_used',
    'al_upgrades',
    'overall_feedback_vi',
  ],
};

const MOCK_QUESTIONS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: [
              'Self Intro',
              'Description',
              'Past vs Present',
              'Childhood / First Time',
              'Memorable / Problem',
              'Role Play Q11',
              'Role Play Q12',
              'Role Play Q13',
              'Discussion Q14',
              'Discussion Q15',
            ],
          },
          topic: { type: Type.STRING },
          prompt: { type: Type.STRING },
        },
        required: ['id', 'category', 'topic', 'prompt'],
      },
    },
  },
  required: ['questions'],
};

export async function testGeminiConnection(apiKey: string, modelName?: string): Promise<boolean> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);
    const response = await generateWithRetryAndFallback(ai, resolveModel(modelName), (model, allowThinking) => ({
      model,
      contents: 'Reply with OK.',
      ...(allowThinking ? { config: { thinkingConfig: { thinkingBudget: 0 } } } : {}),
    }));
    return Boolean(response.text && response.text.trim().length > 0);
  } catch (err) {
    throw formatGeminiError(err);
  }
}

export async function generateDailyLesson(
  apiKey: string,
  dayItem: DayScheduleItem,
  persona: UserPersona
): Promise<DailyLesson> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);
    const existingDefaultTerms = getDefaultFlashcardsForDay(dayItem.day).map((c) => c.term);
    const systemInstruction = `You are an OPIc AL curriculum designer for Vietnamese learners.
Generate study material for Day ${dayItem.day}: "${dayItem.title}".
${formatPersonaContext(persona)}

Vocabulary Style DNA (match these exact natural, vivid 2–4 word spoken American English chunks & concise Vietnamese glosses):
- "Bustling atmosphere" (/ˈbʌs.lɪŋ ˈæt.mə.sfɪr/) -> "Bầu không khí nhộn nhịp (âm t câm)"
- "Spruce up my work desk" (/spruːs ʌp maɪ wɜːrk desk/) -> "Trang trí góc bàn làm việc"
- "Recharge my batteries" (/riːˈtʃɑːrdʒ maɪ ˈbæt̬.ɚ.iz/) -> "Nạp lại năng lượng"
- "Nightmare traffic jam" (/ˈnaɪt.mer ˈtræf.ɪk dʒæm/) -> "Trận kẹt xe ác mộng"
- "Double-edged sword" (/ˌdʌb.əl ˈedʒd sɔːrd/) -> "Con dao hai lưỡi (có cả lợi và hại)"

Rules:
- Generate EXACTLY 20 flashcards ordered from foundational vocabulary to AL expressions:
  1) Items 1–9 MUST have type "Core Vocab": essential, high-frequency topic nouns, verbs, and adjectives so learners with a limited vocabulary have the core words needed to talk fluently about "${dayItem.title}".
  2) Items 10–20 MUST be natural spoken American English AL expressions: ~5 "Collocation", ~4 "Phrasal Verb", and ~2 "Idiom" (NO stiff academic IELTS/essay jargon).
- Every flashcard MUST include syllable-dotted US IPA (e.g. /ˈwiːk.end ˈɡet̬.ə.weɪ/), concise Vietnamese meaning (with brief pronunciation hints when letters are silent), and 1 natural spoken AL example sentence tailored to the candidate's real-life profile above.
${existingDefaultTerms.length > 0 ? `- Do NOT duplicate these built-in default cards already assigned to this day: ${existingDefaultTerms.join(', ')}.` : ''}
- Follow the exact question requirements for this day:
  ${dayItem.promptRequirement}
- Authentic Examiner Eva style: warm, conversational, 2-4 sentences per prompt asking for rich detail ("Tell me everything about...", "Walk me through what happened from beginning to end").
- For Role Play Q11: prompt must require asking 3-4 questions.
- For Role Play Q12: prompt must present an unexpected complication requiring apologizing/explaining and proposing 2-3 alternatives/solutions.
- For Role Play Q13: prompt must ask about a real past experience dealing with a similar problem.
- For Discussion Q14-15: prompt must address societal trends, comparisons, or systemic issues (requiring impersonal/analytical AL speech, NOT personal diaries).
- Give every flashcard and question a unique string id (e.g. "d${dayItem.day}-fc-1", "d${dayItem.day}-q-1").`;

    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: `Generate the complete JSON lesson for Day ${dayItem.day}: ${dayItem.title}.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: DAILY_LESSON_SCHEMA,
        temperature: 0.7,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }));

    const raw = response.text ?? '';
    const parsed = JSON.parse(raw) as { flashcards: Flashcard[]; questions: PracticeQuestion[] };

    return {
      day: dayItem.day,
      generatedAt: new Date().toISOString(),
      flashcards: (parsed.flashcards || []).map((fc, idx) => ({
        ...fc,
        id: fc.id || `d${dayItem.day}-fc-${idx + 1}`,
      })),
      questions: (parsed.questions || []).map((q, idx) => ({
        ...q,
        id: q.id || `d${dayItem.day}-q-${idx + 1}`,
      })),
    };
  } catch (err) {
    throw formatGeminiError(err);
  }
}

export async function generateExtraExample(
  apiKey: string,
  card: Flashcard,
  persona: UserPersona
): Promise<string> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);
    const existing = [card.example, ...(card.extraExamples || [])].join(' | ');
    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: `Give ONE fresh, natural, spoken American English OPIc AL sentence using the expression "${card.term}" (${card.type}).
${formatPersonaContext(persona)}
Do NOT repeat these existing sentences: ${existing}.
Return strictly valid JSON: { "example": "string" }`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: { example: { type: Type.STRING } },
          required: ['example'],
        },
        temperature: 0.85,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }));

    const parsed = JSON.parse(response.text ?? '{}') as { example?: string };
    if (!parsed.example) {
      throw new Error('Không nhận được câu ví dụ mới từ Gemini.');
    }
    return parsed.example.trim();
  } catch (err) {
    throw formatGeminiError(err);
  }
}

const SIMILAR_VOCAB_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          term: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['Core Vocab', 'Collocation', 'Phrasal Verb', 'Idiom'] },
          ipa: { type: Type.STRING },
          meaning_vi: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ['id', 'term', 'type', 'ipa', 'meaning_vi', 'example'],
      },
    },
  },
  required: ['flashcards'],
};

export async function generateSimilarWritingVocab(
  apiKey: string,
  topicOrIdea: string,
  persona: UserPersona,
  avoidTerms: string[] = []
): Promise<Flashcard[]> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);
    const systemInstruction = `You are an OPIc Advanced Low (AL) speaking coach for Vietnamese learners.
Generate 15 high-value spoken American English vocabulary items/phrases for writing an OPIc AL script on the user's requested topic or story idea.
${formatPersonaContext(persona)}

Style Reference (match the exact punchy 2-4 word chunk length, vivid imagery, syllable-dotted US IPA, and concise Vietnamese meaning style):
- Extroverted person /ˈek.strə.vɜːr.tɪd ˈpɜːr.sən/ | Người hướng ngoại
- Binge-watch a series /bɪndʒ wɑːtʃ ə ˈsɪr.iːz/ | Cày trọn một bộ phim dài tập
- Virtually deserted /ˈvɜːr.tʃu.ə.li dɪˈzɜːr.t̬ɪd/ | Hầu như vắng tanh không bóng người
- Bustling atmosphere /ˈbʌs.lɪŋ ˈæt.mə.sfɪr/ | Bầu không khí nhộn nhịp (âm t câm)
- Spruce up my work desk /spruːs ʌp maɪ wɜːrk desk/ | Trang trí góc bàn làm việc
- Nightmare traffic jam /ˈnaɪt.mer ˈtræf.ɪk dʒæm/ | Trận kẹt xe ác mộng
- Double-edged sword /ˌdʌb.əl ˈedʒd sɔːrd/ | Con dao hai lưỡi (có cả lợi và hại)

Rules:
- Mix: ~5 "Core Vocab", ~5 "Collocation", ~3 "Phrasal Verb", ~2 "Idiom".
- Spoken, vivid, natural American English ONLY (NO stiff IELTS academic essay words).
- Every item must have syllable-dotted US IPA, concise Vietnamese meaning, and 1 natural OPIc AL spoken sentence tailored to the candidate's persona.
${avoidTerms.length > 0 ? `- Do NOT repeat any of these existing terms: ${avoidTerms.slice(0, 80).join(', ')}.` : ''}`;

    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: `Create 15 OPIc AL phrases similar in style for writing about: "${topicOrIdea.trim()}".`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: SIMILAR_VOCAB_SCHEMA,
        temperature: 0.75,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }));

    const parsed = JSON.parse(response.text ?? '{}') as { flashcards?: Flashcard[] };
    const ts = Date.now();
    return (parsed.flashcards || []).map((fc, idx) => ({
      ...fc,
      id: `custom-fc-${ts}-${idx + 1}`,
    }));
  } catch (err) {
    throw formatGeminiError(err);
  }
}

export async function evaluateSpeakingAudio(
  apiKey: string,
  params: {
    audioBlob: Blob;
    mimeType: string;
    durationSec: number;
    question: PracticeQuestion;
    pinnedConnectors: string[];
    persona: UserPersona;
  }
): Promise<ExaminerFeedback> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const { base64, cleanMimeType } = await blobToBase64(params.audioBlob, params.mimeType);
    const ai = createGeminiClient(cleanKey);

    const systemInstruction = `You are a strict, brutally honest ACTFL OPIc Examiner grading a Vietnamese candidate aiming for Advanced Low (AL).
DO NOT flatter or sugarcoat. Listen carefully to the attached audio recording.
${formatPersonaContext(params.persona)}

ACTFL Strict AL vs IH Criteria you MUST enforce:
1. Paragraph-length, cohesive discourse (75-105s ideal; < 45s is almost certainly IM2/IM3 unless remarkably dense; > 120s rambling lowers coherence).
2. Task Fulfillment (task_fulfillment_vi):
   - Role Play Q11: Did the speaker ask 3-4 clear, polite, well-formed questions?
   - Role Play Q12: Did the speaker state the problem/apologize AND propose 2-3 concrete options/solutions?
   - Discussion Q14-Q15: Did the speaker analyze societal trends/causes/solutions impersonally ("people", "society", "from a broader perspective")? If they stayed purely personal ("I/me/my family"), mark passed=false and cap level at IH or lower!
   - Narrative/Past: Did they sustain chronological storytelling (Beginning -> Climax -> Resolution) without breaking tense?
3. Past Tense Accuracy (past_tense_errors): Catch EVERY verb tense slip back into base/present form when narrating past events (a classic Vietnamese learner error that blocks AL).
4. Pronunciation (pronunciation_issues): Specifically catch dropped final consonants (-s, -ed, -t, -k, -ch), flat monotone intonation, or wrong word stress. List actual words heard in the audio.
5. Verbatim Transcript: Transcribe word-for-word including hesitations/fillers (uh, um, ah, like, you know, I mean).
6. Pinned Connectors Check: Inspect which of the target pinned connectors (or equivalent natural AL connectors) were actually spoken in the audio.
7. AL Upgrades: Pick 3 weak/flat/IH sentences from the candidate's transcript and rewrite them into natural, idiomatic, spoken native-like AL English fitting their persona.

Return strictly valid JSON matching the schema, with all explanations in natural, direct Vietnamese.`;

    const promptText = `Question Category: ${params.question.category}
Topic: ${params.question.topic}
Question Prompt: "${params.question.prompt}"
Recording Duration: ${params.durationSec} seconds
Target Pinned Connectors: ${params.pinnedConnectors.length > 0 ? params.pinnedConnectors.join(', ') : '(None pinned — list any AL connectors used)'}

Evaluate the attached audio strictly according to OPIc AL standards.`;

    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: base64,
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: EXAMINER_FEEDBACK_SCHEMA,
        temperature: 0.2,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 512 } } : {}),
      },
    }));

    const raw = response.text ?? '';
    return JSON.parse(raw) as ExaminerFeedback;
  } catch (err) {
    throw formatGeminiError(err);
  }
}

export async function generateMockTestQuestions(
  apiKey: string,
  mode: 'mini' | 'full' | 'al_drill',
  persona: UserPersona,
  survey?: OpicSurveyConfig,
  focusTopicHint?: string
): Promise<PracticeQuestion[]> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);

    const structurePrompt =
      mode === 'full'
        ? `Generate an authentic 15-question ACTFL OPIc Level ${survey?.selfAssessmentLevel ?? 5} Mock Test following the EXACT real OPIc flow:
- Q1 (Self Intro): Examiner Eva warm greeting ("Let's start the interview now. Tell me something about yourself and what you usually do in your daily life.").
- Q2–Q4 (Combo 1 — Selected Survey Topic A): Pick ONE topic from the candidate's Survey (or Housing/Living). Generate 3 linked questions: Q2 Description, Q3 Past vs Present or Routine, Q4 Memorable experience or unexpected problem.
- Q5–Q7 (Combo 2 — Selected Survey Topic B): Pick a DIFFERENT topic from the candidate's Survey. Generate 3 linked questions: Q5 Description/Preference, Q6 Childhood / First Time experience, Q7 Memorable / Unexpected twist.
- Q8–Q10 (Combo 3 — UNEXPECTED NON-SURVEY Everyday Topic): Just like the real OPIc algorithm, throw a surprise everyday topic NOT listed in their ticked hobbies (e.g., Furniture/Home Appliances, Weather/Seasons, Transportation, Banks/Cashless Payments, Public Holidays/Festivals, Recycling/Environment, or Smartphones/Internet). Generate 3 linked questions: Description -> Past vs Present -> Memorable problem.
- Q11–Q13 (Role Play Triad — Everyday Service/Social Scenario): Q11 ask 3–4 polite questions to get info; Q12 unexpected complication where candidate must apologize/explain and propose 2–3 concrete alternatives; Q13 ask about a real past incident dealing with a similar problem.
- Q14–Q15 (AL Gatekeeper Discussion Pair): Q14 compare societal/generational trends or shifts related to Combo 3 or modern lifestyle; Q15 analyze a broader social/public issue, pros & cons, or systemic challenge (MUST require impersonal societal perspective, NOT personal stories).`
        : mode === 'al_drill'
        ? `Generate a focused 5-question AL Gatekeeper Drill (the exact 5 questions that decide IH vs AL):
- Q1 (Role Play Q11): Everyday customer/friend call requiring 3–4 clear questions (e.g., hotel, furniture/appliance, event tickets, or restaurant reservation).
- Q2 (Role Play Q12): Sudden complication in that same scenario requiring apology/explanation and 2–3 concrete solutions.
- Q3 (Role Play Q13): Real past personal experience handling a similar unexpected problem.
- Q4 (Discussion Q14): Societal comparison / how things have changed over the past 10–15 years in your country.
- Q5 (Discussion Q15): Abstract public/social issue or double-edged impact requiring impersonal analysis.`
        : `Generate an 8-question Mini Mock Test tailored to the candidate's OPIc Background Survey:
- Q1: Self Intro
- Q2–Q4: 1 Survey Topic Combo (Description, Past vs Present / First Time, Memorable/Problem)
- Q5–Q7: 1 Role Play Triad (Q11, Q12, Q13)
- Q8: 1 AL Discussion Q15 societal question`;

    const contextBlock = survey
      ? formatSurveyForGeminiPrompt(survey)
      : formatPersonaContext(persona);

    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: `${structurePrompt}

${contextBlock}
${focusTopicHint ? `Focus hint: ${focusTopicHint}` : ''}
Write natural Examiner Eva audio-style prompts (2-4 sentences each, conversational spoken American English). Give ids "mock-q-1", "mock-q-2", etc.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: MOCK_QUESTIONS_SCHEMA,
        temperature: 0.75,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }));

    const parsed = JSON.parse(response.text ?? '{}') as { questions?: PracticeQuestion[] };
    const questions = parsed.questions || [];
    return questions.map((q, idx) => ({
      ...q,
      id: q.id || `mock-q-${idx + 1}`,
    }));
  } catch (err) {
    throw formatGeminiError(err);
  }
}

const SAMPLE_ANSWER_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    prompt: { type: Type.STRING },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepLabel: { type: Type.STRING },
          en: { type: Type.STRING },
          vi: { type: Type.STRING },
        },
        required: ['stepLabel', 'en', 'vi'],
      },
    },
    highlights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    keywordOutline: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['prompt', 'sections', 'highlights', 'keywordOutline'],
};

export async function generateFormSampleAnswer(
  apiKey: string,
  params: {
    topic: SampleTopicOption;
    category: QuestionCategory;
    blueprint: OpicFormBlueprint;
    customPrompt?: string;
    userIdea?: string;
    persona: UserPersona;
    survey?: OpicSurveyConfig;
  }
): Promise<SampleAnswerItem> {
  const cleanKey = ensureOnlineAndKey(apiKey);
  try {
    const ai = createGeminiClient(cleanKey);

    const contextBlock = params.survey
      ? formatSurveyForGeminiPrompt(params.survey)
      : formatPersonaContext(params.persona);

    const systemInstruction = `You are a master ACTFL OPIc Advanced Low (AL) speaking coach for Vietnamese learners.
Write ONE authentic, spoken American English OPIc sample answer following the EXACT 3-step structural formula below so it sounds completely natural in a live phone/microphone interview (NO stiff IELTS/academic essay jargon).

Target Topic: ${params.topic.title_en} (${params.topic.title_vi})
Question Form / Category: ${params.category} (${params.blueprint.title_vi})
Target Length & Pace: ${params.blueprint.targetDuration} (aim for ~155–185 spoken English words across all 3 sections combined)

Exact 3-Step Form Blueprint (sections array MUST have EXACTLY 3 items matching these stages):
1) ${params.blueprint.steps[0]}
2) ${params.blueprint.steps[1]}
3) ${params.blueprint.steps[2]}

Strict ACTFL AL Rules for "${params.category}":
- If "Role Play Q11": ask 3–4 clear, polite, well-formed questions (availability, price/discount, details, refund/reschedule policy).
- If "Role Play Q12": state the complication clearly/politely AND propose 2–3 concrete, cooperative alternatives/solutions.
- If "Discussion Q14" or "Discussion Q15": MUST use impersonal societal perspective ("From my perspective", "people", "communities", "authorities", "A prime example of this is", "A double-edged sword"). Do NOT turn Q14/Q15 into a personal diary about "I / my family".
- If "Past vs Present", "Childhood / First Time", "Memorable / Problem", or "Role Play Q13": maintain 100% accurate Past Tense verbs throughout the past/storytelling segments!
- Natural AL Connectors to weave in: ${params.blueprint.recommendedConnectors.join(', ')}.
- High-value topic vocabulary to weave in naturally where fitting: ${params.topic.suggestedVocab.join(', ')}.

${contextBlock}
${params.userIdea?.trim() ? `Candidate's Personal Story / Idea to include: "${params.userIdea.trim()}"` : ''}

Output rules:
- "prompt": ${params.customPrompt?.trim() ? `Use this exact question prompt: "${params.customPrompt.trim()}"` : 'Write a natural 2–4 sentence Examiner Eva question matching this topic and form.'}
- "sections": Exactly 3 objects, each with concise Vietnamese stepLabel (e.g. "1. Opening — ...", "2. Main — ...", "3. Wrap-up — ..."), vivid spoken American English "en", and natural accurate Vietnamese translation "vi".
- "highlights": 5–8 exact substrings that actually appear verbatim inside the generated English "en" texts (connectors and vivid AL collocations/phrasal verbs/idioms).
- "keywordOutline": 4–5 ultra-short bullet strings (max 35 words total across all bullets combined) for quick-glance recall.`;

    const response = await generateWithRetryAndFallback(ai, resolveModel(), (model, allowThinking) => ({
      model,
      contents: `Generate the complete JSON sample answer for topic "${params.topic.title_en}" in form "${params.category}".`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: SAMPLE_ANSWER_SCHEMA,
        temperature: 0.72,
        ...(allowThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }));

    const parsed = JSON.parse(response.text ?? '{}') as {
      prompt?: string;
      sections?: SampleScriptSection[];
      highlights?: string[];
      keywordOutline?: string[];
    };

    const sections = (parsed.sections || []).slice(0, 3);
    if (sections.length === 0) {
      throw new Error('Không nhận được nội dung bài mẫu hợp lệ từ Gemini.');
    }

    return {
      id: `custom-sample-${Date.now()}`,
      topicId: params.topic.id,
      topicTitle: `${params.topic.title_vi} · ${params.category}`,
      category: params.category,
      prompt: parsed.prompt?.trim() || params.customPrompt?.trim() || `Tell me about ${params.topic.title_en}.`,
      sections,
      highlights: (parsed.highlights || []).filter(Boolean),
      keywordOutline: (parsed.keywordOutline || []).filter(Boolean),
      createdAt: new Date().toISOString(),
      isCustom: true,
    };
  } catch (err) {
    throw formatGeminiError(err);
  }
}
