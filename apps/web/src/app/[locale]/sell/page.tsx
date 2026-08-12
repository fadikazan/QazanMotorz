import { ValuationWizard } from '@/components/valuation-wizard';

/** بيع / استبدال = نفس مسار إدخال بيانات سيارة الزبون ثم التقييم */
export default function SellPage() {
  return (
    <div className="px-4 py-10 sm:py-14">
      <ValuationWizard />
    </div>
  );
}
