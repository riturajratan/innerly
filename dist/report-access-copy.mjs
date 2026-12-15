// Used by both the free summary and the public pricing page.
const copy={
 en:['Your check-in summary','View full report','Download PDF','Your summary is free. Choose a plan to read the full report and download the PDF.','This report','Monthly','Yearly'],
 hi:['आपके चेक-इन का सारांश','पूरी रिपोर्ट देखें','PDF डाउनलोड करें','सारांश मुफ़्त है। पूरी रिपोर्ट पढ़ने और PDF डाउनलोड करने के लिए प्लान चुनें।','यह रिपोर्ट','मासिक','सालाना'],
 es:['Tu resumen','Ver informe completo','Descargar PDF','El resumen es gratis. Elige un plan para leer el informe completo y descargar el PDF.','Este informe','Mensual','Anual'],
 fr:['Votre résumé','Voir le rapport complet','Télécharger le PDF','Le résumé est gratuit. Choisissez une formule pour lire le rapport complet et télécharger le PDF.','Ce rapport','Mensuel','Annuel'],
 de:['Deine Übersicht','Vollständigen Bericht lesen','PDF herunterladen','Die Übersicht ist kostenlos. Wähle einen Tarif für den vollständigen Bericht und den PDF-Download.','Dieser Bericht','Monatlich','Jährlich'],
 it:['Il tuo riepilogo','Leggi il report completo','Scarica PDF','Il riepilogo è gratuito. Scegli un piano per leggere il report completo e scaricare il PDF.','Questo report','Mensile','Annuale'],
 pt:['Seu resumo','Ver relatório completo','Baixar PDF','O resumo é gratuito. Escolha um plano para ler o relatório completo e baixar o PDF.','Este relatório','Mensal','Anual'],
 zh:['你的概览','查看完整报告','下载 PDF','摘要免费。请选择方案以阅读完整报告并下载 PDF。','本次报告','每月','每年'],
 ja:['結果の概要','レポート全文を見る','PDF をダウンロード','概要は無料です。レポート全文の閲覧と PDF のダウンロードにはプランを選択してください。','このレポート','月額','年額'],
 ko:['내 요약','전체 보고서 보기','PDF 다운로드','요약은 무료입니다. 전체 보고서를 읽고 PDF를 다운로드하려면 요금제를 선택하세요.','이 보고서','월간','연간'],
 ru:['Ваш обзор','Открыть полный отчёт','Скачать PDF','Краткий обзор бесплатный. Выберите тариф, чтобы прочитать полный отчёт и скачать PDF.','Этот отчёт','Ежемесячно','Ежегодно'],
 ar:['ملخصك','عرض التقرير الكامل','تنزيل PDF','الملخص مجاني. اختر خطة لقراءة التقرير الكامل وتنزيل ملف PDF.','هذا التقرير','شهريًا','سنويًا'],
 bn:['আপনার সারাংশ','সম্পূর্ণ রিপোর্ট দেখুন','PDF ডাউনলোড করুন','সারাংশ বিনামূল্যে। সম্পূর্ণ রিপোর্ট পড়তে ও PDF ডাউনলোড করতে একটি প্ল্যান বেছে নিন।','এই রিপোর্ট','মাসিক','বার্ষিক'],
 ur:['آپ کا خلاصہ','مکمل رپورٹ دیکھیں','PDF ڈاؤن لوڈ کریں','خلاصہ مفت ہے۔ مکمل رپورٹ پڑھنے اور PDF ڈاؤن لوڈ کرنے کے لیے پلان منتخب کریں۔','یہ رپورٹ','ماہانہ','سالانہ'],
 id:['Ringkasan Anda','Lihat laporan lengkap','Unduh PDF','Ringkasan gratis. Pilih paket untuk membaca laporan lengkap dan mengunduh PDF.','Laporan ini','Bulanan','Tahunan'],
 mr:['तुमचा सारांश','संपूर्ण अहवाल पहा','PDF डाउनलोड करा','सारांश मोफत आहे. संपूर्ण अहवाल वाचण्यासाठी आणि PDF डाउनलोड करण्यासाठी प्लॅन निवडा.','हा अहवाल','मासिक','वार्षिक'],
 te:['మీ సారాంశం','పూర్తి నివేదిక చూడండి','PDF డౌన్‌లోడ్ చేయండి','సారాంశం ఉచితం. పూర్తి నివేదిక చదవడానికి, PDF డౌన్‌లోడ్ చేయడానికి ప్లాన్ ఎంచుకోండి.','ఈ నివేదిక','నెలకు','సంవత్సరానికి'],
 ta:['உங்கள் சுருக்கம்','முழு அறிக்கையைப் பார்க்க','PDF பதிவிறக்குக','சுருக்கம் இலவசம். முழு அறிக்கையைப் படிக்கவும் PDF பதிவிறக்கவும் ஒரு திட்டத்தைத் தேர்வு செய்யவும்.','இந்த அறிக்கை','மாதாந்திரம்','ஆண்டு'],
 tr:['Özetiniz','Tam raporu görüntüle','PDF indir','Özet ücretsizdir. Tam raporu okumak ve PDF indirmek için bir plan seçin.','Bu rapor','Aylık','Yıllık'],
 vi:['Tóm tắt của bạn','Xem báo cáo đầy đủ','Tải PDF','Bản tóm tắt miễn phí. Chọn gói để đọc toàn bộ báo cáo và tải PDF.','Báo cáo này','Hàng tháng','Hàng năm']
};
export function accessCopy(language){
 const [summary,view,download,caption,once,monthly,yearly]=copy[language]||copy.en;
 return {summary,view,download,caption,once,monthly,yearly};
}
