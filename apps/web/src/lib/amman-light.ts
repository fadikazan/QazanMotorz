// Solar noon and hour angle for central Amman, in UTC minutes.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function ammanLight(now = new Date()) {
  const year = now.getUTCFullYear();
  const jan = Date.UTC(year, 0, 1);
  const midnight = Date.UTC(year, now.getUTCMonth(), now.getUTCDate());
  const g = 2 * Math.PI * (midnight - jan) / (Date.UTC(year + 1, 0, 1) - jan);
  const { sin, cos, tan, acos } = Math;
  const rad = Math.PI / 180;
  const lat = 31.95 * rad;
  const eq = 229.18 * (.000075 + .001868*cos(g) - .032077*sin(g) - .014615*cos(2*g) - .040849*sin(2*g));
  const dec = .006918 - .399912*cos(g) + .070257*sin(g) - .006758*cos(2*g) +
    .000907*sin(2*g) - .002697*cos(3*g) + .00148*sin(3*g);
  const noon = 720 - 4 * 35.93 - eq;
  const halfDay = 4 * acos(cos(90.833 * rad) / (cos(lat) * cos(dec)) - tan(lat) * tan(dec)) / rad;
  const minutes = (now.getTime() - midnight) / 60000;
  // Fade over 30 minutes centred on each horizon crossing.
  const darkness = Math.min(1, Math.max(0, .5 + (Math.abs(minutes - noon) - halfDay) / 30));
  return { darkness, night: darkness >= .5, sunset: midnight + (noon + halfDay) * 60000 };
}
