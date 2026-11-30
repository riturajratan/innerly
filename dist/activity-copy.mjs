const rows={
 en:['Positive feedback responses','Hide activity update','Taking the test now'],
 hi:['सकारात्मक प्रतिक्रियाएँ','गतिविधि अपडेट छिपाएँ','अभी टेस्ट दे रहे हैं'],
 es:['Comentarios positivos','Ocultar la actividad','Haciendo el test ahora'],
 fr:['Avis positifs','Masquer l’activité','Font le test en ce moment'],
 de:['Positive Rückmeldungen','Aktivität ausblenden','Machen gerade den Test'],
 pt:['Comentários positivos','Ocultar atividade','Fazendo o teste agora'],
 it:['Commenti positivi','Nascondi attività','Stanno facendo il test'],
 ru:['Положительные отзывы','Скрыть активность','Проходят тест сейчас'],
 ar:['ملاحظات إيجابية','إخفاء تحديث النشاط','يجرون الاختبار الآن'],
 ur:['مثبت آرا','سرگرمی چھپائیں','ابھی ٹیسٹ دے رہے ہیں'],
 bn:['ইতিবাচক মতামত','কার্যকলাপের আপডেট লুকান','এখন টেস্ট দিচ্ছেন'],
 zh:['正面反馈','隐藏活动提示','人正在测试'],
 ja:['好意的なフィードバック','利用状況を非表示','人が受検中'],
 ko:['긍정적인 의견','활동 표시 숨기기','명이 테스트 중'],
 id:['Masukan positif','Sembunyikan aktivitas','Sedang mengikuti tes'],
 vi:['Phản hồi tích cực','Ẩn thông tin hoạt động','Đang làm bài kiểm tra'],
 tr:['Olumlu geri bildirimler','Etkinliği gizle','Şu anda testi yapıyor'],
 mr:['सकारात्मक अभिप्राय','सक्रियतेची सूचना लपवा','आत्ता चाचणी देत आहेत'],
 ta:['நேர்மறையான கருத்துகள்','செயல்பாட்டைப் பற்றிய அறிவிப்பை மறை','இப்போது சோதனை செய்கின்றனர்'],
 te:['సానుకూల అభిప్రాయాలు','కార్యకలాప సమాచారాన్ని దాచండి','ఇప్పుడు పరీక్ష చేస్తున్నారు'],
};
export const activityCopy=language=>rows[language]||rows.en;

const exampleLabels={
 en:'Example figures',hi:'उदाहरण के आँकड़े',es:'Cifras de ejemplo',fr:'Chiffres illustratifs',
 de:'Beispielzahlen',pt:'Números ilustrativos',it:'Dati a titolo di esempio',ru:'Примерные данные',
 ar:'أرقام توضيحية',ur:'مثالی اعداد و شمار',bn:'উদাহরণস্বরূপ পরিসংখ্যান',zh:'示例数据',
 ja:'参考用の例示データ',ko:'예시 수치',id:'Angka ilustrasi',vi:'Số liệu minh họa',
 tr:'Örnek sayılar',mr:'उदाहरणार्थ आकडेवारी',ta:'எடுத்துக்காட்டு எண்ணிக்கைகள்',te:'ఉదాహరణ గణాంకాలు',
};
export const exampleLabel=language=>exampleLabels[language]||exampleLabels.en;
