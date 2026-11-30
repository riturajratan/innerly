const rows={
 en:['Positive feedback responses','Hide activity update','Check-in milestone goal','Test data','taking the test now'],
 hi:['सकारात्मक प्रतिक्रियाएँ','गतिविधि अपडेट छिपाएँ','चेक-इन का लक्ष्य','परीक्षण डेटा','अभी टेस्ट दे रहे हैं'],
 es:['Comentarios positivos','Ocultar la actividad','Meta de reflexiones','Datos de prueba','haciendo el test ahora'],
 fr:['Avis positifs','Masquer l’activité','Objectif de bilans','Données de test','font le test en ce moment'],
 de:['Positive Rückmeldungen','Aktivität ausblenden','Ziel für abgeschlossene Check-ins','Testdaten','machen gerade den Test'],
 pt:['Comentários positivos','Ocultar atividade','Meta de reflexões','Dados de teste','fazendo o teste agora'],
 it:['Commenti positivi','Nascondi attività','Obiettivo di riflessioni','Dati di prova','stanno facendo il test'],
 ru:['Положительные отзывы','Скрыть активность','Цель по числу пройденных тестов','Тестовые данные','проходят тест сейчас'],
 ar:['ملاحظات إيجابية','إخفاء تحديث النشاط','العدد المستهدف لإكمال الاختبار','بيانات اختبارية','يجرون الاختبار الآن'],
 ur:['مثبت آرا','سرگرمی چھپائیں','چیک اِنز کی تعداد کا ہدف','آزمائشی ڈیٹا','ابھی ٹیسٹ دے رہے ہیں'],
 bn:['ইতিবাচক মতামত','কার্যকলাপের আপডেট লুকান','পর্যালোচনার সংখ্যার লক্ষ্য','পরীক্ষামূলক তথ্য','এখন টেস্ট দিচ্ছেন'],
 zh:['正面反馈','隐藏活动提示','反思次数目标','测试数据','人正在答题'],
 ja:['好意的なフィードバック','利用状況を非表示','チェックインの目標件数','テストデータ','人が受検中'],
 ko:['긍정적인 의견','활동 표시 숨기기','체크인 목표 횟수','테스트 데이터','명이 테스트 중'],
 id:['Masukan positif','Sembunyikan aktivitas','Target jumlah refleksi','Data uji','sedang mengikuti tes'],
 vi:['Phản hồi tích cực','Ẩn thông tin hoạt động','Mục tiêu số lượt tự nhìn lại','Dữ liệu thử nghiệm','đang làm bài kiểm tra'],
 tr:['Olumlu geri bildirimler','Etkinliği gizle','Tamamlanan değerlendirme hedefi','Test verisi','şu anda testi yapıyor'],
 mr:['सकारात्मक अभिप्राय','सक्रियतेची सूचना लपवा','चाचण्यांच्या संख्येचे उद्दिष्ट','प्रायोगिक आकडे','आत्ता चाचणी देत आहेत'],
 ta:['நேர்மறையான கருத்துகள்','செயல்பாட்டைப் பற்றிய அறிவிப்பை மறை','சுயசிந்தனை அமர்வுகளுக்கான இலக்கு','சோதனைத் தரவு','இப்போது சோதனையில் உள்ளனர்'],
 te:['సానుకూల అభిప్రాయాలు','కార్యకలాప సమాచారాన్ని దాచండి','స్వీయ పరిశీలనల సంఖ్య లక్ష్యం','పరీక్షా డేటా','ఇప్పుడు పరీక్ష చేస్తున్నారు'],
};
export function activityCopy(language){
 const [positiveFeedback,dismiss,goal,testData,takingTest]=rows[language]||rows.en;
 return {positiveFeedback,dismiss,goal,testData,takingTest};
}
