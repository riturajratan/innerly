// Labels shared by the free report, My Reports and the private checkout.
const rows={
 en:'Free summary|Buy full report|Purchased|Included in your subscription|Inside the full report|Private test|Continue only if Paddle shows $0.',
 hi:'मुफ़्त सारांश|पूरी रिपोर्ट खरीदें|खरीदी गई|आपकी सदस्यता में शामिल|पूरी रिपोर्ट के अंदर|निजी परीक्षण|Paddle पर $0 दिखने पर ही आगे बढ़ें।',
 zh:'免费摘要|购买完整报告|已购买|已包含在订阅中|完整报告内容|私人测试|仅当 Paddle 显示 $0 时才继续。',
 es:'Resumen gratuito|Comprar el informe completo|Comprado|Incluido en tu suscripción|En el informe completo|Prueba privada|Continúa solo si Paddle muestra $0.',
 fr:'Résumé gratuit|Acheter le rapport complet|Acheté|Inclus dans votre abonnement|Dans le rapport complet|Test privé|Continuez uniquement si Paddle affiche $0.',
 ar:'ملخص مجاني|شراء التقرير الكامل|تم الشراء|مشمول في اشتراكك|داخل التقرير الكامل|اختبار خاص|تابع فقط إذا ظهر مبلغ $0 في Paddle.',
 bn:'বিনামূল্যে সারাংশ|সম্পূর্ণ রিপোর্ট কিনুন|কেনা হয়েছে|আপনার সাবস্ক্রিপশনে অন্তর্ভুক্ত|সম্পূর্ণ রিপোর্টে যা আছে|ব্যক্তিগত পরীক্ষা|Paddle-এ $0 দেখালেই এগিয়ে যান।',
 pt:'Resumo gratuito|Comprar relatório completo|Comprado|Incluído na sua assinatura|No relatório completo|Teste privado|Continue apenas se o Paddle mostrar $0.',
 ru:'Бесплатная сводка|Купить полный отчёт|Оплачено|Входит в подписку|В полном отчёте|Закрытое тестирование|Продолжайте, только если в Paddle указано $0.',
 ur:'مفت خلاصہ|مکمل رپورٹ خریدیں|خرید لی گئی|آپ کی رکنیت میں شامل ہے|مکمل رپورٹ میں کیا ہے|نجی آزمائش|صرف تب آگے بڑھیں جب Paddle میں $0 دکھائی دے۔',
 id:'Ringkasan gratis|Beli laporan lengkap|Sudah dibeli|Termasuk dalam langganan Anda|Isi laporan lengkap|Uji coba pribadi|Lanjutkan hanya jika Paddle menampilkan $0.',
 de:'Kostenlose Übersicht|Vollständigen Bericht kaufen|Gekauft|Im Abo enthalten|Im vollständigen Bericht|Privater Test|Fahre nur fort, wenn Paddle $0 anzeigt.',
 ja:'無料の要約|完全版を購入|購入済み|サブスクリプションに含まれます|完全版の内容|非公開テスト|Paddle に $0 と表示された場合のみ続行してください。',
 mr:'मोफत सारांश|संपूर्ण अहवाल खरेदी करा|खरेदी केली आहे|तुमच्या सदस्यत्वात समाविष्ट|संपूर्ण अहवालात काय आहे|खाजगी चाचणी|Paddle वर $0 दिसत असल्यासच पुढे जा.',
 te:'ఉచిత సారాంశం|పూర్తి నివేదికను కొనండి|కొనుగోలు చేశారు|మీ సభ్యత్వంలో భాగం|పూర్తి నివేదికలో ఏముంది|ప్రైవేట్ పరీక్ష|Paddleలో $0 కనిపిస్తేనే కొనసాగండి.',
 tr:'Ücretsiz özet|Tam raporu satın al|Satın alındı|Aboneliğinize dahil|Tam raporun içeriği|Özel test|Yalnızca Paddle $0 gösteriyorsa devam edin.',
 ta:'இலவசச் சுருக்கம்|முழு அறிக்கையை வாங்கவும்|வாங்கப்பட்டது|உங்கள் சந்தாவில் அடங்கும்|முழு அறிக்கையின் உள்ளடக்கம்|தனிப்பட்ட சோதனை|Paddle இல் $0 காட்டப்பட்டால் மட்டுமே தொடரவும்.',
 vi:'Tóm tắt miễn phí|Mua báo cáo đầy đủ|Đã mua|Đã bao gồm trong gói đăng ký|Nội dung báo cáo đầy đủ|Kiểm tra riêng|Chỉ tiếp tục nếu Paddle hiển thị $0.',
 ko:'무료 요약|전체 보고서 구매|구매 완료|구독에 포함됨|전체 보고서 내용|비공개 테스트|Paddle에 $0가 표시될 때만 계속하세요.',
 it:'Riepilogo gratuito|Acquista il rapporto completo|Acquistato|Incluso nel tuo abbonamento|Nel rapporto completo|Test privato|Continua solo se Paddle mostra $0.'
};
export function gateCopy(locale){
 const [free,buy,purchased,subscription,inside,test,verifyZero]=(rows[locale]||rows.en).split('|');
 return {free,buy,purchased,subscription,inside,test,verifyZero};
}
