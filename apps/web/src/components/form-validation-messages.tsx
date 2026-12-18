'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { isValidPhone, phoneErrorMessage } from '@/lib/phone';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isField(el: EventTarget | null): el is Field {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
  );
}

function arabicMessage(el: Field): string {
  const v = el.validity;
  if (v.valueMissing) {
    if (el instanceof HTMLInputElement && el.type === 'checkbox') return 'يرجى الموافقة للمتابعة';
    if (el instanceof HTMLSelectElement) return 'يرجى اختيار قيمة';
    return 'يرجى تعبئة هذا الحقل';
  }
  if (v.typeMismatch && el.type === 'email') return 'يرجى إدخال بريد إلكتروني صحيح';
  if (v.tooShort && !(el instanceof HTMLSelectElement)) return `يرجى إدخال ${el.minLength} أحرف على الأقل`;
  if (v.rangeUnderflow || v.rangeOverflow || v.stepMismatch || v.badInput) return 'يرجى إدخال قيمة صحيحة';
  if (v.patternMismatch || v.typeMismatch) return 'صيغة القيمة غير صحيحة';
  return '';
}

/** رسائل تحقق موحّدة: رقم الهاتف لكل حقول tel، ورسائل المتصفح بالعربي في النسخة العربية */
export function FormValidationMessages() {
  const isEn = useLocale() === 'en';

  useEffect(() => {
    function checkPhone(el: Field) {
      if (el instanceof HTMLInputElement && el.type === 'tel' && el.value.trim()) {
        el.setCustomValidity(isValidPhone(el.value) ? '' : phoneErrorMessage(isEn));
      }
    }
    function onInput(e: Event) {
      if (!isField(e.target)) return;
      e.target.setCustomValidity('');
      checkPhone(e.target);
    }
    function onSubmitClick(e: Event) {
      const form = (e.target as HTMLElement | null)?.closest?.('form');
      form?.querySelectorAll<HTMLInputElement>('input[type="tel"]').forEach(checkPhone);
    }
    function onInvalid(e: Event) {
      const el = e.target;
      if (!isField(el) || isEn || el.validity.customError) return;
      const msg = arabicMessage(el);
      if (msg) el.setCustomValidity(msg);
    }
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    document.addEventListener('click', onSubmitClick, true);
    document.addEventListener('invalid', onInvalid, true);
    return () => {
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('change', onInput, true);
      document.removeEventListener('click', onSubmitClick, true);
      document.removeEventListener('invalid', onInvalid, true);
    };
  }, [isEn]);

  return null;
}
