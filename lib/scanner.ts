export type Issue = {
  title: string;
  description: string;
  icon: string;
  severity: 'high' | 'medium' | 'low';
  fix?: string;
};

export class VibeScanner {
  static scan(files: Record<string, string>): { score: number; grade: string; issues: Issue[] } {
    let score = 100;
    const issues: Issue[] = [];

    // Flatten files for easier scanning
    const allCode = Object.values(files).join('\n');

    // Rule 1: The Polling Trap
    if (allCode.includes('setInterval') && (allCode.includes('fetch') || allCode.includes('axios'))) {
      score -= 20;
      issues.push({
        title: 'API Polling Detected',
        description: 'Your code is hammering the server on a timer using setInterval + fetch. This will kill your battery and server bill.',
        icon: '⏳',
        severity: 'high',
        fix: 'Use WebSockets, Server-Sent Events (SSE), or React Query/SWR polling.'
      });
    }

    // Rule 2: N+1 Loops
    if (allCode.match(/(for|while)\s*\(.*\)\s*{[^}]*await\s+/)) {
      score -= 15;
      issues.push({
        title: 'Serial Await Loop',
        description: 'You are awaiting promises one by one inside a loop. This is extremely slow.',
        icon: '🐌',
        severity: 'medium',
        fix: 'Use Promise.all() to run these requests in parallel.'
      });
    }

    // Rule 3: Hardcoded Secrets
    if (allCode.match(/(api_key|password|secret)\s*[:=]\s*['"`][a-zA-Z0-9-\_]+['"`]/i)) {
      score -= 30;
      issues.push({
        title: 'Hardcoded Secrets',
        description: 'You committed an API key or password directly to the code. Bots scrape GitHub for this.',
        icon: '🔓',
        severity: 'high',
        fix: 'Move secrets to a .env file and access via process.env.'
      });
    }

    // Rule 4: Console Log Spam
    const logCount = (allCode.match(/console\.log/g) || []).length;
    if (logCount > 10) {
      score -= 5;
      issues.push({
        title: 'Console Spam',
        description: `You left ${logCount} console.log statements in your code. It looks unprofessional.`,
        icon: '📢',
        severity: 'low',
        fix: 'Remove debug logs before shipping.'
      });
    }

    // Grade Calculation
    let grade = 'A';
    if (score < 90) grade = 'B';
    if (score < 70) grade = 'C';
    if (score < 50) grade = 'D';
    if (score < 30) grade = 'F';

    return { score, grade, issues };
  }
}
