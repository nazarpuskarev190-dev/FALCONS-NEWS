import { writeFileSync, readFileSync } from 'fs';

const FEEDS = [
  'https://www.cybersport.ru/rss',
  'https://www.sports.ru/rss/rubric.xml?s=207',
  'https://news.google.com/rss/search?q=Team+Falcons+CS2+when:30d&hl=ru&gl=RU&ceid=RU:ru',
  'https://news.google.com/rss/search?q=NiKo+Falcons+when:30d&hl=ru&gl=RU&ceid=RU:ru',
  'https://news.google.com/rss/search?q=m0NESY+Falcons+when:30d&hl=ru&gl=RU&ceid=RU:ru',
  'https://news.google.com/rss/search?q=CS2+киберспорт+when:30d&hl=ru&gl=RU&ceid=RU:ru'
];

const TAGS = /(falcons|фалконс|niko|нико|m0nesy|монеси|kyousuke|karrigan|teses|zonic|cs2|мажор|major)/i;

let existing = [];
try { existing = JSON.parse(readFileSync('news.json', 'utf8')); } catch { }
const seen = new Set(existing.map(n => n.title.toLowerCase()));

const fresh = [];

for (const url of FEEDS) {
  try {
    const res = await fetch(url);
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]);
    
    for (const item of items) {
      const title = (item.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1]?.trim();
      if (!title || seen.has(title.toLowerCase())) continue;
      if (!/[а-яё]/i.test(title)) continue; // только русский
      if (!TAGS.test(title)) continue;      // только по тегам
      
      seen.add(title.toLowerCase());
      
      let link = (item.match(/<link>(.*?)<\/link>/) || [])[1] || '';
      
      fresh.push({
        title,
        link,
        date: new Date().toISOString(),
        source: new URL(url).hostname.replace('www.', '')
      });
    }
  } catch (e) { console.error('Ошибка ленты:', url, e.message); }
}

const all = [...fresh, ...existing].slice(0, 1000);
writeFileSync('news.json', JSON.stringify(all, null, 2));
console.log(`Добавлено: ${fresh.length}, всего: ${all.length}`);
