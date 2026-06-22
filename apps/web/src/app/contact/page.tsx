export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">اتصل بنا</h1>
      <form className="space-y-4">
        <input placeholder="الاسم" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input placeholder="الهاتف" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input placeholder="البريد الإلكتروني" type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <textarea placeholder="الرسالة" rows={4} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <button type="submit" className="w-full rounded-lg bg-primary py-3 font-medium text-white">
          إرسال
        </button>
      </form>
    </div>
  );
}
