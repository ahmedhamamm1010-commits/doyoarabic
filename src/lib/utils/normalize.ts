export function normalizeEnglish(str: string): string {
  return str
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/[.,!?;:"()[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoesn't\b/g, 'does not')
    .replace(/\bdidn't\b/g, 'did not')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\byou're\b/g, 'you are')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\bthey're\b/g, 'they are')
    .replace(/\bhe's\b/g, 'he is')
    .replace(/\bshe's\b/g, 'she is')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function isTolerantMatch(userInput: string, expected: string): boolean {
  const u = normalizeEnglish(userInput);
  const e = normalizeEnglish(expected);
  if (!u) return false;
  if (u === e) return true;
  if (e.length >= 8 && levenshtein(u, e) <= 1) return true;
  if (e.length >= 16 && levenshtein(u, e) <= 2) return true;
  return false;
}

export function similarityPercent(userInput: string, expected: string): number {
  const u = normalizeEnglish(userInput);
  const e = normalizeEnglish(expected);
  if (!e) return 0;
  if (!u) return 0;
  if (u === e) return 100;
  const maxLen = Math.max(u.length, e.length);
  return Math.max(0, Math.round(((maxLen - levenshtein(u, e)) / maxLen) * 100));
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function formatDualDate(): { gregorian: string; hijri: string } {
  const now = new Date();
  let gregorian = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  } catch {
    hijri = '';
  }
  return { gregorian, hijri };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function simpleTransliterate(en: string): string {
  return en
    .toLowerCase()
    .replace(/tion/g, 'شن')
    .replace(/sh/g, 'ش')
    .replace(/ch/g, 'تش')
    .replace(/th/g, 'ث')
    .replace(/ph/g, 'ف')
    .replace(/ee|ea/g, 'ي')
    .replace(/oo/g, 'و')
    .replace(/a/g, 'ا')
    .replace(/b/g, 'ب')
    .replace(/c|k/g, 'ك')
    .replace(/d/g, 'د')
    .replace(/e/g, 'ي')
    .replace(/f/g, 'ف')
    .replace(/g/g, 'ج')
    .replace(/h/g, 'هـ')
    .replace(/i/g, 'ي')
    .replace(/j/g, 'ج')
    .replace(/l/g, 'ل')
    .replace(/m/g, 'م')
    .replace(/n/g, 'ن')
    .replace(/o/g, 'و')
    .replace(/p/g, 'ب')
    .replace(/q/g, 'ك')
    .replace(/r/g, 'ر')
    .replace(/s/g, 'س')
    .replace(/t/g, 'ت')
    .replace(/u/g, 'أ')
    .replace(/v/g, 'ف')
    .replace(/w/g, 'و')
    .replace(/x/g, 'كس')
    .replace(/y/g, 'ي')
    .replace(/z/g, 'ز');
}
