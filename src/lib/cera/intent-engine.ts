export interface DetectedIntent {
  intent: string;
  confidence: number;
  reasoning: string;
  fallback_intents: string[];
  entities: {
    day?: string;
    timeframe?: 'today' | 'tomorrow' | 'week' | 'upcoming';
    statusFilter?: 'pending' | 'due' | 'paid' | 'present' | 'absent';
    mentionedTerms: string[];
  };
}

interface IntentRule {
  intent: string;
  phrases: string[];
  keywords: string[];
  weight?: number;
}

const INTENT_RULES: IntentRule[] = [
  {
    intent: 'greetings',
    phrases: [
      'good morning',
      'good afternoon',
      'good evening',
      'good night',
      'who are you',
      'what is your name',
      'your name',
      'nice to meet you',
      'how are you',
    ],
    keywords: ['hi', 'hello', 'hey', 'hiya', 'namaste', 'greetings', 'sup', 'yo', 'hola'],
    weight: 1.0,
  },
  {
    intent: 'help',
    phrases: [
      'what can you do',
      'how to use',
      'how does this work',
      'show commands',
      'list features',
      'need help',
      'help me',
    ],
    keywords: ['help', 'commands', 'features', 'guide', 'menu', 'options', 'support', 'capabilities'],
    weight: 0.9,
  },
  {
    intent: 'fees',
    phrases: [
      'fee status',
      'fee balance',
      'fee details',
      'fee payment',
      'pending fee',
      'pending fees',
      'tuition fee',
      'how much fee',
      'balance due',
      'payment status',
      'paid amount',
      'total fee',
    ],
    keywords: ['fee', 'fees', 'tuition', 'payment', 'paid', 'balance', 'due', 'dues', 'receipt', 'challan', 'amount', 'fess', 'pay'],
    weight: 1.0,
  },
  {
    intent: 'timetable',
    phrases: [
      'time table',
      'today timetable',
      'todays timetable',
      'today schedule',
      'today classes',
      'todays classes',
      'class schedule',
      'weekly schedule',
      'this week timetable',
      'show timetable',
      'my timetable',
      'full timetable',
      'next class',
      'next lecture',
      'which class today',
      'what class now',
      'class time',
      'period timings',
      'subject timing',
      'show all classes',
      'my classes',
      'classes today',
      'classes tomorrow',
      'monday classes',
      'tuesday classes',
      'wednesday classes',
      'thursday classes',
      'friday classes',
      'saturday classes',
    ],
    keywords: [
      'timetable',
      'timetabe',
      'timetabl',
      'schedule',
      'shedule',
      'class',
      'classes',
      'lecture',
      'lectures',
      'period',
      'periods',
      'timing',
      'timings',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ],
    weight: 1.0,
  },
  {
    intent: 'attendance',
    phrases: [
      'how am i doing',
      'my attendance',
      'attendance percentage',
      'attendance report',
      'attendance status',
      'my performance',
      'academic performance',
      'progress report',
      'marks summary',
      'exam result',
      'test result',
      'how many classes attended',
      'classes missed',
      'bunk',
      'shortage',
      'absent count',
      'present count',
    ],
    keywords: [
      'attendance',
      'atendance',
      'attendence',
      'present',
      'absent',
      'percentage',
      'performance',
      'progress',
      'marks',
      'marksheet',
      'grade',
      'grades',
      'result',
      'results',
      'score',
      'scorecard',
      'analytics',
      'bunk',
      'shortage',
    ],
    weight: 1.0,
  },
  {
    intent: 'assignments',
    phrases: [
      'my assignments',
      'show assignments',
      'pending assignments',
      'upcoming assignments',
      'due assignments',
      'today assignment',
      'assignment list',
      'assignment status',
      'assignment deadline',
      'submission date',
      'what should i submit',
      'what to submit',
      'project deadline',
      'pending homework',
      'due project',
      'due soon',
    ],
    keywords: [
      'assignment',
      'assignments',
      'asignment',
      'asignments',
      'homework',
      'hw',
      'project',
      'projects',
      'submission',
      'submit',
      'deadline',
      'deadlines',
      'task',
      'tasks',
      'todo',
      'lab',
    ],
    weight: 1.0,
  },
  {
    intent: 'subjects',
    phrases: [
      'my subjects',
      'show subjects',
      'subject list',
      'which subjects',
      'what are my subjects',
      'enrolled subjects',
      'my courses',
      'course list',
      'course details',
    ],
    keywords: ['subject', 'subjects', 'subjet', 'subjets', 'course', 'courses', 'syllabus', 'curriculum', 'credits', 'topic', 'topics'],
    weight: 0.95,
  },
  {
    intent: 'faculty',
    phrases: [
      'faculty list',
      'show faculty',
      'faculty contacts',
      'faculty details',
      'contact teacher',
      'teacher info',
      'who teaches',
      'my professor',
      'who is my mentor',
      'teaching staff',
      'hod',
    ],
    keywords: [
      'faculty',
      'faculties',
      'facutly',
      'teacher',
      'teachers',
      'professor',
      'professors',
      'prof',
      'instructor',
      'lecturer',
      'staff',
      'mentor',
      'advisor',
      'hod',
      'sir',
      'madam',
      'maam',
    ],
    weight: 0.95,
  },
  {
    intent: 'events',
    phrases: [
      'campus event',
      'college event',
      'upcoming event',
      'upcoming events',
      'show events',
      'event list',
      'what events',
      'college activities',
      'campus activities',
      'latest announcements',
      'college news',
    ],
    keywords: [
      'event',
      'events',
      'evnt',
      'evnts',
      'activity',
      'activities',
      'announcement',
      'announcements',
      'notice',
      'notices',
      'fest',
      'workshop',
      'seminar',
      'hackathon',
      'webinar',
      'circular',
    ],
    weight: 0.95,
  },
  {
    intent: 'resume',
    phrases: [
      'generate resume',
      'create resume',
      'build resume',
      'make my resume',
      'download resume',
      'my resume',
      'resume builder',
      'resume pdf',
      'get resume',
      'show resume',
      'curriculum vitae',
      'download cv',
      'create cv',
      'make cv',
    ],
    keywords: ['resume', 'resum', 'cv', 'biodata', 'portfolio'],
    weight: 1.0,
  },
  {
    intent: 'language_change',
    phrases: [
      'change language',
      'switch language',
      'set language',
      'language to',
      'switch to hindi',
      'switch to kannada',
      'switch to telugu',
      'switch to tamil',
      'switch to malayalam',
      'switch to english',
    ],
    keywords: ['language', 'hindi', 'kannada', 'telugu', 'tamil', 'malayalam', 'english', 'translate'],
    weight: 0.95,
  },
  {
    intent: 'theme',
    phrases: [
      'change theme',
      'set theme',
      'switch theme',
      'make theme',
      'theme to',
      'dark mode',
      'light mode',
      'theme dark',
      'theme light',
    ],
    keywords: ['theme', 'darkmode', 'lightmode'],
    weight: 0.95,
  },
  {
    intent: 'academic_info',
    phrases: [
      'my branch and semester',
      'what is my branch',
      'what is my semester',
      'branch and semester',
      'which branch',
      'which semester',
      'academic info',
    ],
    keywords: ['branch', 'semester', 'sem', 'department', 'dept', 'usn', 'year'],
    weight: 0.9,
  },
  {
    intent: 'upcoming',
    phrases: ['due soon', 'coming up', 'what is next', 'whats next', 'upcoming deadline'],
    keywords: ['upcoming', 'soon', 'tomorrow', 'next'],
    weight: 0.75,
  },
  {
    intent: 'on_track',
    phrases: ['on track', 'am i safe', 'standing'],
    keywords: ['track', 'safe'],
    weight: 0.85,
  },
  {
    intent: 'about_me',
    phrases: [
      'about me',
      'tell me about me',
      'my profile',
      'show my profile',
      'who am i',
      'my information',
      'my details',
      'student details',
    ],
    keywords: ['profile', 'profle', 'bio', 'account'],
    weight: 0.95,
  },
  {
    intent: 'continue',
    phrases: ['go on', 'tell me more', 'show more', 'load more', 'keep going'],
    keywords: ['continue', 'more'],
    weight: 0.8,
  },
];

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

/**
 * Simple Levenshtein distance for typo-tolerant matching.
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const matrix: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractEntities(normalized: string, tokens: string[]): DetectedIntent['entities'] {
  const entities: DetectedIntent['entities'] = { mentionedTerms: [] };

  const matchedDay = DAYS.find((d) => tokens.includes(d));
  if (matchedDay) {
    entities.day = matchedDay;
    entities.mentionedTerms.push(matchedDay);
  }

  if (tokens.includes('today') || tokens.includes('todays') || tokens.includes('now')) {
    entities.timeframe = 'today';
    entities.mentionedTerms.push('today');
  } else if (tokens.includes('tomorrow')) {
    entities.timeframe = 'tomorrow';
    entities.mentionedTerms.push('tomorrow');
  } else if (tokens.includes('week') || tokens.includes('weekly')) {
    entities.timeframe = 'week';
    entities.mentionedTerms.push('week');
  } else if (tokens.includes('upcoming') || normalized.includes('due soon')) {
    entities.timeframe = 'upcoming';
    entities.mentionedTerms.push('upcoming');
  }

  if (tokens.includes('pending') || tokens.includes('unpaid')) {
    entities.statusFilter = 'pending';
  } else if (tokens.includes('due') || tokens.includes('overdue')) {
    entities.statusFilter = 'due';
  } else if (tokens.includes('paid')) {
    entities.statusFilter = 'paid';
  } else if (tokens.includes('present')) {
    entities.statusFilter = 'present';
  } else if (tokens.includes('absent')) {
    entities.statusFilter = 'absent';
  }

  return entities;
}

/**
 * Zero-API-key local intent detector with phrase matching, keyword scoring,
 * typo tolerance (Levenshtein distance), and simple entity extraction.
 */
export function detectIntentLocally(
  userQuery: string,
  _userContext: Record<string, any> = {}
): DetectedIntent {
  const normalized = normalizeQuery(userQuery || '');
  const tokens = normalized ? normalized.split(' ') : [];
  const entities = extractEntities(normalized, tokens);

  if (!normalized) {
    return {
      intent: 'help',
      confidence: 0.5,
      reasoning: 'Empty query',
      fallback_intents: [],
      entities,
    };
  }

  const scored: Array<{ intent: string; score: number; matches: string[] }> = [];

  for (const rule of INTENT_RULES) {
    let score = 0;
    const matches: string[] = [];

    for (const phrase of rule.phrases) {
      if (normalized.includes(phrase)) {
        score += 3.0 * (rule.weight ?? 1);
        matches.push(phrase);
      }
    }

    for (const kw of rule.keywords) {
      if (tokens.includes(kw)) {
        score += 1.8 * (rule.weight ?? 1);
        matches.push(kw);
      } else if (kw.length >= 5) {
        // Fuzzy typo tolerance for longer words (edit distance <= 1 for 5-6 chars, <= 2 for 7+)
        const maxDist = kw.length >= 7 ? 2 : 1;
        const fuzzyHit = tokens.find(
          (tok) => tok.length >= 4 && editDistance(tok, kw) <= maxDist
        );
        if (fuzzyHit) {
          score += 1.2 * (rule.weight ?? 1);
          matches.push(`${fuzzyHit}~${kw}`);
        }
      }
    }

    if (score > 0) {
      scored.push({ intent: rule.intent, score, matches });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      intent: 'help',
      confidence: 0.4,
      reasoning: 'No direct academic keyword matched; showing helpful options.',
      fallback_intents: ['timetable', 'assignments', 'attendance', 'fees'],
      entities,
    };
  }

  const top = scored[0];
  const confidence = Math.min(0.98, Number((0.6 + Math.min(top.score, 6) * 0.06).toFixed(2)));
  const fallbackIntents = scored.slice(1, 4).map((s) => s.intent);

  return {
    intent: top.intent,
    confidence,
    reasoning: `Matched locally: ${Array.from(new Set(top.matches)).slice(0, 4).join(', ')}`,
    fallback_intents: fallbackIntents,
    entities,
  };
}

/**
 * Generates a clear, helpful response when a query doesn't match a specific
 * Google Sheets data handler (replaces the Gemini API general chat call).
 */
function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildLocalFallbackResponse(
  userQuery: string,
  userContext: Record<string, any> = {}
): string {
  const name = escapeHtml(userContext.full_name || userContext.displayName || 'there');
  const branch = escapeHtml(userContext.branch || 'your branch');
  const semester = escapeHtml(userContext.semester ? `Sem ${userContext.semester}` : 'your semester');
  const safeQuery = escapeHtml(userQuery || '');

  return `
<div class="cera-smart-help" style="padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0; background: #ffffff; color: #1e293b; font-family: system-ui, sans-serif;">
  <div style="font-weight: 700; font-size: 15px; margin-bottom: 6px; color: #0f172a;">
    Hi ${name}! I couldn't find an exact match for <em>"${safeQuery}"</em>.
  </div>
  <div style="font-size: 13px; color: #475569; margin-bottom: 12px;">
    I fetch live college data directly from Google Sheets for <strong>${branch} (${semester})</strong>. Try asking about:
  </div>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; font-size: 13px;">
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>📅 Timetable</strong><br><span style="color:#64748b;">"today's classes"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>📝 Assignments</strong><br><span style="color:#64748b;">"pending assignments"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>📊 Attendance</strong><br><span style="color:#64748b;">"my attendance"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>💰 Fees</strong><br><span style="color:#64748b;">"fee balance"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>📚 Subjects</strong><br><span style="color:#64748b;">"my subjects"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>👨‍🏫 Faculty</strong><br><span style="color:#64748b;">"faculty contacts"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>🎉 Events</strong><br><span style="color:#64748b;">"upcoming events"</span></div>
    <div style="padding: 8px 10px; border-radius: 8px; background: #f1f5f9;"><strong>👤 Profile</strong><br><span style="color:#64748b;">"about me"</span></div>
  </div>
</div>`.trim();
}
