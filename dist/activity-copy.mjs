const rows = {
  en: [
    "Example positive feedback responses",
    "Hide activity update",
    "Check-in milestone goal",
    "Example check-ins in progress",
  ],
  hi: [
    "सकारात्मक प्रतिक्रियाओं का उदाहरण",
    "गतिविधि अपडेट छिपाएँ",
    "चेक-इन का लक्ष्य",
    "चल रहे चेक-इन का उदाहरण",
  ],
  es: [
    "Ejemplo de comentarios positivos",
    "Ocultar la actividad",
    "Meta de reflexiones",
    "Ejemplo de reflexiones en curso",
  ],
  fr: [
    "Exemple d’avis positifs",
    "Masquer l’activité",
    "Objectif de bilans",
    "Exemple de bilans en cours",
  ],
  de: [
    "Beispiel für positive Rückmeldungen",
    "Aktivität ausblenden",
    "Ziel für abgeschlossene Check-ins",
    "Beispiel für laufende Check-ins",
  ],
  pt: [
    "Exemplo de comentários positivos",
    "Ocultar atividade",
    "Meta de reflexões",
    "Exemplo de reflexões em andamento",
  ],
  it: [
    "Esempio di commenti positivi",
    "Nascondi attività",
    "Obiettivo di riflessioni",
    "Esempio di riflessioni in corso",
  ],
  ru: [
    "Пример положительных отзывов",
    "Скрыть активность",
    "Цель по числу пройденных тестов",
    "Пример тестов в процессе",
  ],
  ar: [
    "مثال على الملاحظات الإيجابية",
    "إخفاء تحديث النشاط",
    "العدد المستهدف لإكمال الاختبار",
    "مثال على الاختبارات الجارية",
  ],
  ur: [
    "مثبت آرا کی مثال",
    "سرگرمی چھپائیں",
    "چیک اِنز کی تعداد کا ہدف",
    "جاری چیک اِنز کی مثال",
  ],
  bn: [
    "ইতিবাচক মতামতের উদাহরণ",
    "কার্যকলাপের আপডেট লুকান",
    "পর্যালোচনার সংখ্যার লক্ষ্য",
    "চলমান পর্যালোচনার উদাহরণ",
  ],
  zh: [
    "正面反馈示例",
    "隐藏活动提示",
    "反思次数目标",
    "正在进行的测试示例",
  ],
  ja: [
    "好意的なフィードバックの例",
    "利用状況を非表示",
    "チェックインの目標件数",
    "受検中の人数の例",
  ],
  ko: [
    "긍정적인 의견 예시",
    "활동 표시 숨기기",
    "체크인 목표 횟수",
    "진행 중인 체크인 예시",
  ],
  id: [
    "Contoh masukan positif",
    "Sembunyikan aktivitas",
    "Target jumlah refleksi",
    "Contoh refleksi yang sedang berlangsung",
  ],
  vi: [
    "Ví dụ về phản hồi tích cực",
    "Ẩn thông tin hoạt động",
    "Mục tiêu số lượt tự nhìn lại",
    "Ví dụ về lượt tự nhìn lại đang diễn ra",
  ],
  tr: [
    "Olumlu geri bildirim örneği",
    "Etkinliği gizle",
    "Tamamlanan değerlendirme hedefi",
    "Devam eden değerlendirme örneği",
  ],
  mr: [
    "सकारात्मक अभिप्रायाचे उदाहरण",
    "सक्रियतेची सूचना लपवा",
    "चाचण्यांच्या संख्येचे उद्दिष्ट",
    "सुरू असलेल्या चाचण्यांचे उदाहरण",
  ],
  ta: [
    "நேர்மறையான கருத்துகளின் எடுத்துக்காட்டு",
    "செயல்பாட்டைப் பற்றிய அறிவிப்பை மறை",
    "சுயசிந்தனை அமர்வுகளுக்கான இலக்கு",
    "நடந்துகொண்டிருக்கும் சோதனைகளின் எடுத்துக்காட்டு",
  ],
  te: [
    "సానుకూల అభిప్రాయాల ఉదాహరణ",
    "కార్యకలాప సమాచారాన్ని దాచండి",
    "స్వీయ పరిశీలనల సంఖ్య లక్ష్యం",
    "కొనసాగుతున్న పరీక్షల ఉదాహరణ",
  ],
};
export function activityCopy(language) {
  const [feedbackExample, dismiss, goal, activityExample] =
    rows[language] || rows.en;
  return { feedbackExample, dismiss, goal, activityExample };
}
