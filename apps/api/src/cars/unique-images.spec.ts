import { describe, it, expect } from 'vitest';
import { uniqueImages } from './unique-images';

describe('uniqueImages', () => {
  it('يحذف التكرار المتتالي ويحافظ على الترتيب', () => {
    const rows = ['a', 'a', 'b', 'b', 'c'].map((url, i) => ({ url, sortOrder: i }));
    expect(uniqueImages(rows).map((r) => r.url)).toEqual(['a', 'b', 'c']);
  });

  it('لا يفقد علامة الغلاف إذا كانت على النسخة المكررة', () => {
    const rows = [
      { url: 'a', isCover: false },
      { url: 'a', isCover: true },
    ];
    expect(uniqueImages(rows)).toEqual([{ url: 'a', isCover: true }]);
  });

  it('يبقي الصورة نفسها إذا كانت لأكثر من لون', () => {
    const rows = [
      { url: 'a', colorName: 'أبيض' },
      { url: 'a', colorName: 'أسود' },
      { url: 'a', colorName: null },
      { url: 'a', colorName: ' ' },
    ];
    expect(uniqueImages(rows)).toHaveLength(3);
  });
});
