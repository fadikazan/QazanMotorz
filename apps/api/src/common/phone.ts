import { Transform } from 'class-transformer';
import { registerDecorator, type ValidationOptions } from 'class-validator';

// نفس القاعدة في apps/web/src/lib/phone.ts — عدّلهما معاً
const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

export function normalizePhone(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value
    .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) % 16))
    .replace(/[\s\-().]/g, '');
}

/** موبايل أردني 07XXXXXXXX (أو +9627…) أو رقم دولي صحيح بصيغة +/00 */
export function isValidPhone(value: string): boolean {
  if (/^07[789]\d{7}$/.test(value)) return true;
  const intl = value.match(/^(?:\+|00)([1-9]\d{7,14})$/);
  if (!intl) return false;
  const digits = intl[1]!;
  return digits.startsWith('962') ? /^9627[789]\d{7}$/.test(digits) : true;
}

/** يطبّع الرقم ثم يتحقق منه — للحقول العامة في النماذج */
export function IsPhone(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    Transform(({ value }) => normalizePhone(value))(target, propertyKey);
    registerDecorator({
      name: 'isPhone',
      target: target.constructor,
      propertyName: propertyKey as string,
      options: {
        message: 'phone must be a Jordanian mobile (07XXXXXXXX) or a valid international number',
        ...options,
      },
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isValidPhone(value),
      },
    });
  };
}
