import { TOTAL_DAYS, type SocialPlatform, type TopicEntry } from '../types/topic';

function formatCategoryTag(category: string): string {
  return `#${category.replace(/\s+/g, '')}`;
}

export function formatPostForPlatform(
  entry: TopicEntry,
  platform: SocialPlatform,
): string {
  const dayLabel = `Day ${entry.dayNumber}/${TOTAL_DAYS}`;
  const [b1, b2, b3] = entry.bullets;
  const tag = formatCategoryTag(entry.category);

  switch (platform) {
    case 'X':
      return [
        `${dayLabel} · ${entry.title}`,
        '',
        entry.hook,
        '',
        `• ${b1}`,
        `• ${b2}`,
        `• ${b3}`,
        '',
        `Think of it like this: ${entry.analogy}`,
        '',
        `${tag} #365TopicEngine`,
      ].join('\n');

    case 'Threads':
      return [
        `${dayLabel}: ${entry.title} (${entry.category})`,
        '',
        entry.hook,
        '',
        `The simple version:`,
        `1. ${b1}`,
        `2. ${b2}`,
        `3. ${b3}`,
        '',
        `Real-world analogy: ${entry.analogy}`,
        '',
        `What concept should I break down next?`,
      ].join('\n');

    case 'LinkedIn':
      return [
        `${entry.hook}`,
        '',
        `${dayLabel} — ${entry.title} (${entry.category})`,
        '',
        `Three quick things worth knowing:`,
        '',
        `→ ${b1}`,
        `→ ${b2}`,
        `→ ${b3}`,
        '',
        `Simple analogy:`,
        `${entry.analogy}`,
        '',
        `Which part of this surprised you the most?`,
        '',
        `${tag} #Learning #Curiosity`,
      ].join('\n');
  }
}

export function formatAllPlatformsBundle(entry: TopicEntry): string {
  return [
    '--- X ---',
    formatPostForPlatform(entry, 'X'),
    '',
    '--- Threads ---',
    formatPostForPlatform(entry, 'Threads'),
    '',
    '--- LinkedIn ---',
    formatPostForPlatform(entry, 'LinkedIn'),
  ].join('\n');
}
