// One-off backfill: machine-translate car headline/summary/highlights/public notes into the *_en columns.
// Safe to re-run; it overwrites the English copy from the current Arabic text.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const AR = /[\u0600-\u06FF]/;

async function translate(fields) {
  const needs = Object.fromEntries(Object.entries(fields).filter(([, v]) => v && AR.test(v)));
  if (!Object.keys(needs).length) return {};
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Translate each Arabic string value to natural English for a car dealership site. Keep the same JSON keys. Return JSON only. Preserve brand names.',
        },
        { role: 'user', content: JSON.stringify(needs) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return JSON.parse(data.choices?.[0]?.message?.content || '{}');
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error('OPENAI_API_KEY is not set on the server — nothing translated.');
    process.exit(1);
  }
  const prisma = new PrismaClient();
  const english = (en, ar) => {
    if (ar && !AR.test(ar)) return ar;
    return typeof en === 'string' && en.trim() && !AR.test(en) ? en.trim() : null;
  };
  try {
    const cars = await prisma.car.findMany({
      where: { deletedAt: null },
      select: { id: true, internalCode: true, headline: true, summary: true, highlights: true, publicNotes: true },
    });
    let done = 0;
    for (const car of cars) {
      const en = await translate({
        headline: car.headline,
        summary: car.summary,
        publicNotes: car.publicNotes,
        ...Object.fromEntries(car.highlights.map((h, i) => [`h${i}`, h])),
      });
      await prisma.car.update({
        where: { id: car.id },
        data: {
          headlineEn: english(en.headline, car.headline),
          summaryEn: english(en.summary, car.summary),
          publicNotesEn: english(en.publicNotes, car.publicNotes),
          highlightsEn: car.highlights.map((h, i) => english(en[`h${i}`], h) ?? ''),
        },
      });
      done += 1;
      console.log(`ok ${car.internalCode}: ${english(en.summary, car.summary) ?? '-'}`);
    }
    console.log(`translated ${done}/${cars.length} cars`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
