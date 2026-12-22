import { describe, expect, it } from 'vitest';
import { publicShowroomService, resolveShowroomService } from './showroom-service';

const partner = { isPartner: true, isActive: true, phone: '0790000000' };

describe('resolveShowroomService', () => {
  it('يتجاهل الخدمة لسيارات قازان', () => {
    expect(resolveShowroomService({ isPartner: false }, 'free')).toBeNull();
    expect(resolveShowroomService(null, 'pro')).toBeNull();
  });
  it('يلزم اختيار خدمة لسيارة المعرض الشريك', () => {
    expect(() => resolveShowroomService(partner, null)).toThrow();
    expect(resolveShowroomService(partner, 'free')).toBe('free');
    expect(resolveShowroomService(partner, 'pro')).toBe('pro');
  });
  it('يرفض المجاني بلا هاتف للمعرض ويقبل PRO', () => {
    expect(() => resolveShowroomService({ ...partner, phone: ' ' }, 'free')).toThrow();
    expect(resolveShowroomService({ ...partner, phone: null }, 'pro')).toBe('pro');
  });
});

describe('publicShowroomService', () => {
  it('يبقي المجاني فقط حين يوجد معرض ظاهر وله هاتف', () => {
    expect(publicShowroomService('free', partner)).toBe('free');
    expect(publicShowroomService('free', { ...partner, isActive: false })).toBe('pro');
    expect(publicShowroomService('free', { ...partner, phone: null })).toBe('pro');
  });
  it('لا يغيّر سيارات قازان وPRO', () => {
    expect(publicShowroomService(null, partner)).toBeNull();
    expect(publicShowroomService('pro', { ...partner, isActive: false })).toBe('pro');
  });
});
