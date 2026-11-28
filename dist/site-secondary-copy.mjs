const keys=['reflect','journal','complete','recent','counts','charity','back','skip','large','pause','resume'];
const rows={
 en:'Self-reflection guide|Journaling prompts|check-ins completed|active in the last 5 min|Counts are based on visitors who allow analytics.|Mental-health charity|Back to top|Skip to content|Larger text|Pause motion|Resume motion',
 hi:'आत्मचिंतन की गाइड|डायरी लिखने के सवाल|पूरे हुए चेक-इन|पिछले 5 मिनट में सक्रिय|गिनती में वे लोग शामिल हैं जो एनालिटिक्स की अनुमति देते हैं।|मानसिक स्वास्थ्य चैरिटी|ऊपर जाएँ|मुख्य सामग्री पर जाएँ|बड़ा टेक्स्ट|एनिमेशन रोकें|एनिमेशन चालू करें',
 es:'Guía de autorreflexión|Preguntas para escribir en un diario|reflexiones completadas|con actividad en los últimos 5 min|Las cifras corresponden a visitas que permiten la analítica.|Organización benéfica de salud mental|Volver arriba|Ir al contenido|Texto más grande|Pausar el movimiento|Reanudar el movimiento',
 fr:'Guide de réflexion personnelle|Questions pour tenir un journal|bilans terminés|actifs au cours des 5 dernières min|Ces chiffres concernent les visiteurs qui autorisent la mesure d’audience.|Association de santé mentale|Retour en haut|Aller au contenu|Texte plus grand|Mettre les animations en pause|Reprendre les animations',
 de:'Leitfaden zur Selbstreflexion|Fragen für dein Tagebuch|abgeschlossene Reflexionen|in den letzten 5 Min. aktiv|Gezählt werden Besuche, die der Analyse zugestimmt haben.|Gemeinnützige Organisation für psychische Gesundheit|Nach oben|Zum Inhalt|Größerer Text|Animationen anhalten|Animationen fortsetzen',
 pt:'Guia de autorreflexão|Perguntas para escrever no diário|reflexões concluídas|com atividade nos últimos 5 min|Os números consideram visitantes que permitem a análise.|Instituição de caridade de saúde mental|Voltar ao topo|Ir para o conteúdo|Texto maior|Pausar animações|Retomar animações',
 it:'Guida all’autoriflessione|Spunti per il diario|riflessioni completate|attivi negli ultimi 5 min|I conteggi includono chi autorizza le analisi.|Ente benefico per la salute mentale|Torna in alto|Vai al contenuto|Testo più grande|Metti in pausa le animazioni|Riprendi le animazioni',
 ru:'Руководство по самоанализу|Вопросы для дневника|завершённых отчётов|активность за последние 5 мин|В подсчёт входят посетители, разрешившие аналитику.|Благотворительность в сфере психического здоровья|Наверх|К содержанию|Крупнее текст|Приостановить анимацию|Возобновить анимацию',
 ar:'دليل التأمل الذاتي|أسئلة للكتابة في اليوميات|جلسات مكتملة|نشطون خلال آخر 5 دقائق|تشمل الأرقام الزوار الذين يسمحون بالتحليلات.|جمعية خيرية للصحة النفسية|العودة إلى الأعلى|انتقل إلى المحتوى|تكبير النص|إيقاف الحركة مؤقتًا|استئناف الحركة',
 ur:'خود پر غور کرنے کی رہنمائی|ڈائری میں لکھنے کے سوالات|مکمل جائزے|گزشتہ 5 منٹ میں فعال|گنتی میں وہ لوگ شامل ہیں جو تجزیات کی اجازت دیتے ہیں۔|ذہنی صحت کی فلاحی تنظیم|اوپر جائیں|مواد پر جائیں|بڑا متن|حرکت روکیں|حرکت بحال کریں',
 bn:'আত্মপর্যালোচনার নির্দেশিকা|ডায়েরি লেখার প্রশ্ন|সম্পন্ন পর্যালোচনা|গত ৫ মিনিটে সক্রিয়|যাঁরা বিশ্লেষণের অনুমতি দেন তাঁদের তথ্য গণনা করা হয়।|মানসিক স্বাস্থ্যের দাতব্য সংস্থা|উপরে যান|মূল বিষয়বস্তুতে যান|বড় লেখা|অ্যানিমেশন থামান|অ্যানিমেশন চালু করুন',
 zh:'自我反思指南|写日记的提示问题|次反思已完成|过去 5 分钟内活跃|统计仅包含允许分析的访客。|心理健康慈善机构|返回顶部|跳到内容|放大文字|暂停动画|恢复动画',
 ja:'振り返りガイド|日記に書くための問い|回の振り返りが完了|過去5分間に利用|アクセス解析を許可した訪問者のみを集計しています。|メンタルヘルス慈善団体|ページの先頭へ|本文へ移動|文字を大きくする|アニメーションを一時停止|アニメーションを再開',
 ko:'자기 성찰 가이드|일기 쓰기 질문|완료한 성찰|최근 5분 동안 활동|집계는 분석을 허용한 방문자를 기준으로 합니다.|정신 건강 자선 단체|맨 위로|본문 바로가기|글자 크기 키우기|움직임 일시 중지|움직임 재개',
 id:'Panduan refleksi diri|Pertanyaan untuk jurnal|refleksi selesai|aktif dalam 5 menit terakhir|Angka mencakup pengunjung yang mengizinkan analitik.|Badan amal kesehatan mental|Kembali ke atas|Lewati ke konten|Teks lebih besar|Jeda animasi|Lanjutkan animasi',
 vi:'Hướng dẫn tự nhìn lại|Câu hỏi viết nhật ký|lượt tự nhìn lại đã hoàn thành|hoạt động trong 5 phút qua|Số liệu dựa trên những người cho phép phân tích.|Tổ chức từ thiện về sức khỏe tinh thần|Về đầu trang|Đến nội dung|Chữ lớn hơn|Tạm dừng chuyển động|Tiếp tục chuyển động',
 tr:'Kendini değerlendirme rehberi|Günlük yazma soruları|tamamlanan değerlendirme|son 5 dakikada etkin|Sayılar analize izin veren ziyaretçilere dayanır.|Ruh sağlığı yardım kuruluşu|Başa dön|İçeriğe geç|Büyük yazı|Hareketi duraklat|Hareketi sürdür',
 mr:'आत्मपरीक्षणासाठी मार्गदर्शक|डायरी लिहिण्यासाठी प्रश्न|पूर्ण आत्मपरीक्षणे|गेल्या ५ मिनिटांत सक्रिय|विश्लेषणाला परवानगी देणाऱ्यांचीच मोजणी होते.|मानसिक आरोग्य सेवाभावी संस्था|वर जा|मुख्य मजकुराकडे जा|मोठा मजकूर|अ‍ॅनिमेशन थांबवा|अ‍ॅनिमेशन पुन्हा सुरू करा',
 ta:'சுய சிந்தனை வழிகாட்டி|நாட்குறிப்பு எழுதுவதற்கான கேள்விகள்|முடிக்கப்பட்ட சுய சிந்தனைகள்|கடந்த 5 நிமிடங்களில் செயலில்|பகுப்பாய்வை அனுமதிப்பவர்களை மட்டுமே இந்த எண்ணிக்கை உள்ளடக்கும்.|மனநல தொண்டு நிறுவனம்|மேலே செல்க|உள்ளடக்கத்திற்குச் செல்க|பெரிய எழுத்து|அசைவை இடைநிறுத்து|அசைவைத் தொடரு',
 te:'స్వీయ పరిశీలన మార్గదర్శకం|డైరీ రాయడానికి ప్రశ్నలు|పూర్తయిన స్వీయ పరిశీలనలు|గత 5 నిమిషాల్లో క్రియాశీలం|విశ్లేషణకు అనుమతించిన సందర్శకులనే లెక్కిస్తాము.|మానసిక ఆరోగ్య సేవా సంస్థ|పైకి వెళ్లండి|ప్రధాన విషయానికి వెళ్లండి|పెద్ద అక్షరాలు|యానిమేషన్ ఆపండి|యానిమేషన్ కొనసాగించండి',
};
export function secondaryCopy(language){
 const parts=(rows[language]||rows.en).split('|');
 if(parts.length!==keys.length)throw new Error('Incomplete secondary labels for '+language);
 return Object.fromEntries(keys.map((key,i)=>[key,parts[i]]));
}
