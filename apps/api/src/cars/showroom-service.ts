import { BadRequestException } from '@nestjs/common';

export type ShowroomService = 'free' | 'pro';

type ShowroomBranch = { isPartner?: boolean; isActive?: boolean; phone?: string | null } | null | undefined;

/** الخدمة التي تُحفظ للسيارة: إلزامية للمعرض الشريك، وفارغة لغيره */
export function resolveShowroomService(
  branch: ShowroomBranch,
  requested: string | null | undefined,
): ShowroomService | null {
  if (!branch?.isPartner) return null;
  if (requested !== 'free' && requested !== 'pro') {
    throw new BadRequestException('اختر خدمة سيارة المعرض الشريك: إعلان مجاني أو PRO');
  }
  if (requested === 'free' && !branch.phone?.trim()) {
    throw new BadRequestException('أضف هاتف المعرض أولاً — الإعلان المجاني يعرض رقم المعرض للزائر');
  }
  return requested;
}

/**
 * الخدمة كما يراها الزائر: بدون معرض ظاهر أو هاتف له لا يجد الزائر من يكلّمه،
 * فتستقبله قازان مثل PRO (وبلا عربون).
 */
export function publicShowroomService(
  stored: string | null | undefined,
  branch: ShowroomBranch,
): ShowroomService | null {
  if (stored === 'pro') return 'pro';
  if (stored !== 'free') return null;
  return branch && branch.isActive !== false && branch.phone?.trim() ? 'free' : 'pro';
}
