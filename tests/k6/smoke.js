import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '10s',
};

const API = __ENV.API_URL ?? 'http://localhost:4000/v1';

export default function () {
  const health = http.get(`${API.replace('/v1', '')}/v1/health`);
  check(health, { 'health ok': (r) => r.status === 200 });

  const cars = http.get(`${API}/cars?limit=5`);
  check(cars, { 'cars ok': (r) => r.status === 200 });

  const quote = http.post(
    `${API}/financing/quote`,
    JSON.stringify({ carValue: 15000, downPayment: 3000, months: 48 }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(quote, { 'quote ok': (r) => r.status === 201 || r.status === 200 });

  sleep(1);
}
