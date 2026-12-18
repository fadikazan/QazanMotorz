// Idempotent: points car photos at copies with the dealer phone number on the plate frame covered.
// Originals stay on disk; only CarImage.url changes.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const REPLACEMENTS = [
  ['0b0eef54-6f21-437f-a81c-650b9d086fc6.jpg', '810427ba-3053-49a6-b1c7-8958e12d29a0.jpg'],
  ['27daa327-1d77-4759-b0ac-54aae9b88109.jpg', '2b143dcd-425d-45e8-8b8f-1d5a5960356d.jpg'],
  ['28e968aa-ac06-4e1d-81b1-3681ea493349.jpg', '8c047d00-eb20-4fb4-9ae7-b03353ae9d4d.jpg'],
  ['2969a77d-d389-473f-a781-ee01824f28ce.jpg', '69c3aff4-44e3-4b8a-80a9-4b2d3565f8da.jpg'],
  ['525a034c-6555-41d8-885b-6dd54c063b26.jpg', '5b21a29a-6f3f-4eae-8c7f-dca7791779f3.jpg'],
  ['55dfdb61-bfbb-4d50-9a80-b18aff2a1b0e.jpg', 'c8548bf6-5abd-4d2b-844c-3694913e6f70.jpg'],
  ['62a82f87-9fc8-4027-b0fc-c4b88336a147.jpg', '0795865d-3e54-4f43-a05d-01d56d990255.jpg'],
  ['668509e1-dd52-42e7-aee8-b291dd7ff3e6.jpg', 'aebd1258-5cdb-46e6-b3b4-74c83c83703a.jpg'],
  ['672dcc09-5fad-4166-a9f3-34e262ee2f10.jpg', '7f21a981-0081-46de-a8d3-eba97c946d86.jpg'],
  ['7c7bf681-c6c5-4fb9-85f9-21f32d90f013.jpg', 'a85969de-3a32-4b1c-adda-6ff8f65f47c4.jpg'],
  ['83988388-1af7-4fcb-a6f4-51e7fb7f5c1b.jpg', 'cafbaafb-1dd6-43fd-9688-9a0ec8f0ac0b.jpg'],
  ['96b554e3-7f14-437c-b382-148f331ca93a.jpg', 'd4508277-1c23-4a11-8641-deb20fbea629.jpg'],
  ['b7042e44-a5ef-4540-ba9d-a5423414060d.jpg', '71148ed1-d301-4e6c-9f4e-8007a3b1c132.jpg'],
  ['b96bedba-c786-4c2f-ad02-60d9bcf2268a.jpg', 'e7a8e8c3-efb4-4030-ade9-e2c69fe340fe.jpg'],
  ['c78dc4dd-5a08-4273-a1f1-9af7246a010d.jpg', 'ffd3744a-5ab9-471b-9522-e34e1d6cf5ab.jpg'],
  ['cefcbde9-b2b3-4bfa-8811-c044c78e945f.jpg', '60925165-563c-41a6-ae55-3b9657de85ba.jpg'],
  ['d7f6cbfc-19bd-4ec5-8121-bb6e8f25fd68.jpg', '134cc2f4-7f62-4057-8b37-85d79dab99d6.jpg'],
  ['ef91cfaf-b06a-46fd-859f-0ec3fa4ba02c.jpg', 'fe5af0a8-bd98-4f9c-b9cd-8aab5fbbc876.jpg'],
  ['f7f50a37-0698-4e4a-abf2-0ab4a6ca30b9.jpg', 'a8bd010d-0ba5-412b-8c9d-0f0ae780598a.jpg'],
  ['fa3494c6-1fe6-43a1-867d-bcee68eff386.jpg', '11adab11-b7c6-45fe-9be3-0f87110b0e47.jpg'],
];

async function main() {
  const prisma = new PrismaClient();
  try {
    let total = 0;
    for (const [from, to] of REPLACEMENTS) {
      const rows = await prisma.carImage.findMany({
        where: { url: { endsWith: `/${from}` } },
        select: { id: true, url: true },
      });
      for (const row of rows) {
        await prisma.carImage.update({
          where: { id: row.id },
          data: { url: row.url.slice(0, -from.length) + to },
        });
      }
      total += rows.length;
    }
    console.log(`ok replaced ${total} image url(s)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
