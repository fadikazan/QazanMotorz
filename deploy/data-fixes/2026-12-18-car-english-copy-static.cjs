// One-off: stores reviewed English copy for the current cars (server has no OPENAI_API_KEY).
// Applies only while the Arabic summary is unchanged, so later admin edits are never overwritten.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const COPY = [
  {
    "id": "ee77d858-e163-4c71-8da1-6bcddba6d688",
    "summaryAr": "Plug-in Hybrid — عداد زيرو — مواصفات خليجية — كفالة طويلة",
    "headline": null,
    "summary": "Plug-in Hybrid — zero mileage — GCC specs — extended warranty",
    "highlights": [
      "Zero mileage",
      "DM-i hybrid",
      "GCC specs",
      "Trade-in accepted",
      "Warranty"
    ]
  },
  {
    "id": "1be35f38-76ea-41e4-874c-35fc83fc8845",
    "summaryAr": "Plug-in Hybrid — محرك 1.5 — بطارية ليثيوم ايرون فوسفات 18.3 كيلوواط",
    "headline": null,
    "summary": "Plug-in Hybrid — 1.5 engine — 18.3 kWh lithium iron phosphate battery",
    "highlights": [
      "DM-i",
      "Lithium iron phosphate (LFP)",
      "Electric range ~112 km",
      "70 L fuel tank"
    ]
  },
  {
    "id": "1fad87ba-3280-4ef0-b4d3-355fef6e8e85",
    "summaryAr": "2.0 تيربو 254 حصان — 18000 كم — دفع رباعي BorgWarner",
    "headline": null,
    "summary": "2.0 turbo, 254 hp — 18,000 km — BorgWarner 4WD",
    "highlights": [
      "2.0 turbo",
      "254 hp",
      "390 Nm torque",
      "7-speed DCT",
      "BorgWarner 4x4",
      "18,000 km"
    ]
  },
  {
    "id": "b588c25d-d026-49e2-a8c1-a8754dcd7f14",
    "summaryAr": "وارد أمريكي جمرك جديد — 96 ألف ميل ≈ 154 ألف كم — PowerBoost 4x4",
    "headline": null,
    "summary": "US import, newly cleared customs — 96k miles ≈ 154k km — PowerBoost 4x4",
    "highlights": [
      "PowerBoost",
      "430 hp",
      "4x4",
      "Panoramic roof",
      "360° cameras",
      "20\" wheels",
      "B&O"
    ]
  },
  {
    "id": "21203cab-24ba-4aca-be3f-aed9cac4855a",
    "summaryAr": "Traveller Stargazer Mk3 — 2800 كم فقط — دفع رباعي — كاميرات 540 — سقف بانوراما",
    "headline": null,
    "summary": "Traveller Stargazer Mk3 — only 2,800 km — 4WD — 540° cameras — panoramic roof",
    "highlights": [
      "Financing and installments available"
    ]
  },
  {
    "id": "d9716132-840f-4183-af5e-6bab6b1b9e19",
    "summaryAr": "AMG Kit — بانوراما — 4 كاميرات — صندوق خلفي كهرباء — دفعة 8000 / قسط 525",
    "headline": null,
    "summary": "AMG Kit — panoramic roof — 4 cameras — power tailgate — 8,000 down / 525 monthly",
    "highlights": [
      "AMG Kit",
      "Panoramic roof",
      "4 cameras",
      "Power tailgate",
      "Seat memory",
      "Side sunshades"
    ]
  },
  {
    "id": "219b60df-f10b-484f-b1e3-1f71114af569",
    "summaryAr": "وارد أمريكي جمرك جديد — حالة الوكالة — كلين تايتل — 115 ألف ميل ≈ 185 ألف كم — 4x4 PowerBoost",
    "headline": null,
    "summary": "US import, newly cleared customs — showroom condition — clean title — 115k miles ≈ 185k km — 4x4 PowerBoost",
    "highlights": [
      "PowerBoost hybrid",
      "430 hp",
      "4x4",
      "Panoramic roof",
      "Power leather seats",
      "360° cameras",
      "20\" wheels",
      "B&O",
      "Auto Park"
    ]
  },
  {
    "id": "7723aa7f-81e2-40d9-92fb-80b14fcc20d3",
    "summaryAr": "كهربائية بالكامل — عداد زيرو — تمويل دفعة 5000 / قسط 295",
    "headline": null,
    "summary": "Fully electric — zero mileage — financing: 5,000 down / 295 monthly",
    "highlights": [
      "Zero mileage",
      "Fully electric",
      "5,000 down payment",
      "295 monthly / 8 years",
      "Trade-in accepted"
    ]
  },
  {
    "id": "2d7fb353-cf81-42a7-91ee-6a9f0d18ac4a",
    "summaryAr": "فحص كامل — كوشوك جديد — ترخيص جديد — 3.8 V6 GLS",
    "headline": null,
    "summary": "Fully inspected — new tires — new registration — 3.8 V6 GLS",
    "highlights": [
      "3.8 V6 GLS",
      "New tires",
      "New registration",
      "Fully inspected",
      "Financing: 3,000 down",
      "160 monthly / 8 years",
      "Trade-in accepted"
    ]
  },
  {
    "id": "4d21baa6-85ef-48a1-af82-065681a71184",
    "summaryAr": "بكب جديد كلياً — ديزل 2.3 تيربو — كفالة الوكالة 5 سنوات / 100 ألف كم",
    "headline": "RELY R8 brand-new pickup",
    "summary": "Brand-new pickup — 2.3 turbo diesel — 5-year / 100,000 km dealer warranty",
    "highlights": [
      "Brand new",
      "Turbo diesel",
      "8-speed gearbox",
      "Diff lock",
      "700 kg towing capacity",
      "Dealer warranty"
    ]
  },
  {
    "id": "ed32ed16-0abb-443d-a507-607ae6c165a8",
    "summaryAr": "Full Option هايبرد — أسود / بيج — سقف بانوراما",
    "headline": null,
    "summary": "Full Option hybrid — black / beige — panoramic roof",
    "highlights": [
      "Hybrid",
      "Panoramic roof",
      "Power leather seats",
      "Rear camera",
      "Parking sensors",
      "Heated seats"
    ]
  },
  {
    "id": "20d5aa11-04d8-4e3d-9efe-3bc79b1d7cb2",
    "summaryAr": "Plug-in Hybrid — 1320 كم فقط — دفعة 10000 / قسط 663",
    "headline": null,
    "summary": "Plug-in Hybrid — only 1,320 km — 10,000 down / 663 monthly",
    "highlights": [
      "Only 1,320 km",
      "Plug-in Hybrid",
      "2.0 turbo engine",
      "10,000 down payment",
      "663 monthly / 8 years"
    ]
  },
  {
    "id": "7e133611-d257-4b63-82af-d870bf4892c9",
    "summaryAr": "كهربائية Excellence — مدى 662 كم — أعلى صنف — 28 ألف كم",
    "headline": null,
    "summary": "Electric Excellence — 662 km range — top trim — 28,000 km",
    "highlights": [
      "Electric",
      "Excellence",
      "662 km range",
      "Projector",
      "Massage seats",
      "Panoramic roof",
      "Power spoiler"
    ]
  },
  {
    "id": "b797ffbd-c2f7-4110-8d69-edddef57a356",
    "summaryAr": "Mild Hybrid — كحلي / أسود — فحص كامل بدون حوادث",
    "headline": null,
    "summary": "Mild Hybrid — navy / black — fully inspected, accident-free",
    "highlights": [
      "Mild Hybrid",
      "Fully inspected",
      "Accident-free",
      "Heated seats",
      "Rear camera",
      "Large display"
    ]
  },
  {
    "id": "1d78fc1a-ab35-4f88-a45c-75e5ebac0cbc",
    "summaryAr": "وارد وبحالة الوكالة — فيراني / عسلي — كاميرات 360 — Mark Levinson — 7 مقاعد",
    "headline": null,
    "summary": "Dealer import in showroom condition — burgundy / tan — 360° cameras — Mark Levinson — 7 seats",
    "highlights": [
      "Dealer import",
      "360° cameras",
      "Mark Levinson",
      "Heated & cooled seats",
      "7 seats",
      "Sunroof",
      "Seat memory"
    ]
  },
  {
    "id": "491fe3cc-6474-4cba-90e1-7ae5e81324ac",
    "summaryAr": "VX-R — وارد الفطيم — مالك أول — 47000 كم فقط — بدون حوادث",
    "headline": null,
    "summary": "VX-R — Al-Futtaim import — first owner — only 47,000 km — accident-free",
    "highlights": [
      "VX-R",
      "Al-Futtaim import",
      "First owner",
      "Accident-free",
      "Sunroof",
      "Remote start",
      "Leather seats"
    ]
  },
  {
    "id": "a2795581-ac4d-4065-8f4a-d6fcfc23478c",
    "summaryAr": "كهربائية فاخرة — 5000 كم — بطارية 99 كيلوواط — مدى 620 كم — 500 حصان",
    "headline": null,
    "summary": "Luxury electric — 5,000 km — 99 kWh battery — 620 km range — 500 hp",
    "highlights": [
      "Electric",
      "500 hp",
      "620 km range",
      "4WD",
      "6 seats",
      "45-min fast charging",
      "Dealer import"
    ]
  },
  {
    "id": "4543ee5c-a28c-4031-9f69-09ea59d01fbb",
    "summaryAr": "كهربائية بالكامل — مدى 510 كم — بطارية ليثيوم 68.8 كيلوواط — 41 ألف كم",
    "headline": "Honda NS1 2022 Electric",
    "summary": "Fully electric — 510 km range — 68.8 kWh lithium battery — 41,000 km",
    "highlights": [
      "Panoramic roof",
      "Heated leather seats",
      "Power seats",
      "Wireless charger",
      "15.2-inch display",
      "Honda Sensing",
      "Power tailgate",
      "18-inch wheels",
      "Cameras",
      "510 km range"
    ]
  },
  {
    "id": "2e9886bd-042b-4869-8c8e-1b9143f71ce3",
    "summaryAr": "DM-i Plug-in Hybrid — عداد زيرو — بانوراما و4 كاميرات",
    "headline": null,
    "summary": "DM-i Plug-in Hybrid — zero mileage — panoramic roof and 4 cameras",
    "highlights": [
      "Zero mileage",
      "Price 19,250 JOD",
      "Panoramic roof",
      "4 cameras",
      "Leather upholstery",
      "3,900 down payment"
    ]
  }
];

async function main() {
  const prisma = new PrismaClient();
  try {
    for (const c of COPY) {
      const car = await prisma.car.findUnique({ where: { id: c.id }, select: { summary: true, highlights: true } });
      if (!car) { console.log(`missing ${c.id}`); continue; }
      if (car.summary !== c.summaryAr || car.highlights.length !== c.highlights.length) {
        console.log(`skip ${c.id}: Arabic copy changed`);
        continue;
      }
      await prisma.car.update({
        where: { id: c.id },
        data: { headlineEn: c.headline, summaryEn: c.summary, highlightsEn: c.highlights, publicNotesEn: null },
      });
      console.log(`ok ${c.id}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
