import { test, expect } from '@playwright/test';

test.use({ locale: 'ar-JO', viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' });

test('profile, automatic Amman lighting and manual override', async ({page}) => {
  await page.goto('/compare');
  await page.locator('.header-brand button[aria-haspopup=dialog]').click();
  const card = page.getByRole('dialog');
  await expect(card).toContainText('أهلًا، أنا فادي قازان');
  await expect(card.getByRole('link')).toHaveAttribute('href', /^https:\/\/wa\.me\/962799188712/);
  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
  await page.locator('header button[aria-label="القائمة"]').click();
  const automatic = page.getByRole('checkbox', { name: /غروب عمّان/ });
  await automatic.check();
  await expect(page.locator('html')).toHaveAttribute('data-solar', 'true');
  await expect(page.locator('header.site-header')).toHaveCSS('background-color','rgb(0, 0, 0)');
  await expect(page.locator('header.site-header')).toHaveCSS('background-image','none');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-solar', 'true');
  await page.getByRole('switch').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-solar','true');
});

test('drag, tap and compare without ranking unknown data',async({page})=>{
  await page.goto('/en/compare');
  const choices=page.locator('[data-choice]');
  await expect(choices.nth(1)).toBeVisible({timeout:20000});
  await choices.first().dragTo(page.locator('[data-compare-slot="0"]'));
  await expect(page.locator('[data-compare-slot="0"] a')).toBeVisible();
  await choices.nth(1).click();
  await expect(page.locator('thead bdi')).toHaveCount(2,{timeout:20000});
  await expect(page.locator('table')).toContainText('Mileage');
  for (const name of ['Price','Mileage']) {
    const row=page.getByRole('row').filter({has:page.getByRole('rowheader',{name,exact:true})});
    if (/On request|Not specified/.test(await row.innerText())) await expect(row).not.toContainText('✓');
  }
  await page.locator('[data-compare-slot="0"] button[aria-label="Remove"]').click();
  await expect(page.locator('thead bdi')).toHaveCount(1);
});

test('monthly estimate reacts to both sliders without a quote request',async({page})=>{
  let quotes=0;
  page.on('request',r=>{ if(r.url().includes('/financing/quote')) quotes++; });
  await page.goto('/financing#calculator');
  const payment=page.locator('#calculator output');
  const term=page.locator('#finance-term');
  const down=page.locator('#calculator input[type=range]').first();
  await expect(payment).toContainText('JOD');
  const before=await payment.innerText();
  await term.press('End');
  await expect(payment).not.toHaveText(before);
  const longer=await payment.innerText();
  await down.press('End');
  await expect(payment).not.toHaveText(longer);
  await page.locator('#down-payment').fill('25000');
  await expect(payment).toHaveText('—');
  expect(quotes).toBe(0);
});

test('model years navigate in chronological order',async({page})=>{
  await page.goto('/en/sold');
  const timeline=page.getByRole('region',{name:'Model year timeline'});
  const steps=timeline.locator('button[title]');
  await expect(steps.nth(1)).toBeVisible({timeout:20000});
  const years=(await steps.allTextContents()).map(Number);
  expect(years).toEqual([...years].sort((a,b)=>a-b));
  await timeline.getByRole('button',{name:'Next car'}).click();
  await expect(steps.nth(1)).toHaveAttribute('aria-current','step');
  await steps.first().click();
  await expect(steps.first()).toHaveAttribute('aria-current','step');
  await timeline.getByRole('button',{name:'Play story'}).click();
  await expect(steps.nth(1)).toHaveAttribute('aria-current','step',{timeout:8000});
});

test('shared garage includes only chosen listings and leaves the recipient’s garage untouched',async({page,browser})=>{
  await page.goto('/en/compare');
  const choices=page.locator('[data-choice]');
  await expect(choices.nth(1)).toBeVisible({timeout:20000});
  const entries=await choices.evaluateAll(nodes=>nodes.slice(0,2).map(n=>[n.getAttribute('data-choice'),{price:0,cover:null,savedAt:'',title:n.getAttribute('aria-label')}]));
  await page.evaluate(data=>localStorage.setItem('qazan_saved_cars_v1',JSON.stringify(Object.fromEntries(data as [string,unknown][]))),entries);
  await page.goto('/en/saved');
  await page.getByRole('button',{name:'Share your garage'}).click();
  await page.getByRole('checkbox').nth(1).uncheck();
  await expect(page.getByLabel('Garage link')).toHaveCount(0);
  await page.getByRole('button',{name:'Create short link'}).click();
  const url=await page.getByLabel('Garage link').inputValue();
  expect(new URL(url).pathname).toMatch(/^\/en\/g\/[A-Za-z0-9]{10}$/);
  expect(new URL(url).search).toBe('');
  expect(url).not.toContain(entries[0]?.[0]);
  await page.getByRole('checkbox').nth(1).check();
  await expect(page.getByLabel('Garage link')).toHaveCount(0);
  const friend=await browser.newPage();
  try {
    await friend.goto(url);
    await expect(friend.locator('article')).toHaveCount(1);
    await expect(friend.locator('article a').first()).toHaveAttribute('href','/en/inventory/'+entries[0]?.[0]);
    await expect(friend.locator('meta[property="og:image"]')).toHaveAttribute('content', /app-icon-512\.png$/);
    expect(await friend.evaluate(()=>localStorage.getItem('qazan_saved_cars_v1'))).toBeNull();
    await friend.getByRole('button',{name:'Save to garage'}).click();
    await expect(friend.getByRole('button',{name:'In garage'})).toBeVisible();
  } finally { await friend.close(); }
});

test('second slot first, missing mileage and prices, and tied model years', async ({ page }) => {
  const cars = [
    { id: 'demo-a', year: 2023, mileage: 0, zeroKm: false, cashPrice: 0, title: 'Car A', currency: 'JOD', status: 'available' },
    { id: 'demo-b', year: 2023, mileage: 56000, zeroKm: false, cashPrice: 11000, title: 'Car B', currency: 'JOD', status: 'available' },
  ];
  await page.route('**/v1/cars?**', r => r.fulfill({ json: {data:cars} }));
  for (const car of cars) await page.route('**/v1/cars/'+car.id, r => r.fulfill({json:car}));
  await page.goto('/en/compare');
  const a = page.locator('[data-choice="demo-a"]');
  const b = page.locator('[data-choice="demo-b"]');
  const slots=page.locator('[data-compare-slot]');
  await a.dragTo(slots.nth(1));
  await expect(slots.nth(1)).toContainText('Car A');
  await b.click();
  await expect(slots.first()).toContainText('Car B');
  await expect(page.locator('thead bdi')).toHaveCount(2);
  await expect(page.locator('table')).not.toContainText('✓');
  await expect(page.locator('table')).toContainText('Not specified');
  await expect(page.locator('table')).toContainText('On request');
});

test('bank cards use light backgrounds and wrap long names on mobile', async ({page}) => {
  const partners = [
    { id: 'safwa', nameAr: 'بنك صفوة الإسلامي', logoUrl: '/brand/banks/safwa.png' },
    { id: 'arab-islamic', nameAr: 'البنك العربي الإسلامي الدولي', logoUrl: '/brand/banks/arab-islamic.png' },
  ];
  await page.route('**/financing/partners', route => route.fulfill({ json: partners }));
  await page.goto('/financing#calculator');
  const cards = page.locator('#calculator .bank-partner');
  await expect(cards).toHaveCount(2);
  await expect(cards.first().locator('.bank-logo')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(cards.last().locator('img')).toHaveCSS('background-color', 'rgb(16, 46, 73)');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({width, height: 844});
    expect(await cards.locator('p').evaluateAll(names => names.every(n => n.scrollWidth <= n.clientWidth))).toBe(true);
  }
  await page.getByRole('switch').click();
  await expect(cards.first().locator('.bank-logo')).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
