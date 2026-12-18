import {canonicalLanguage} from './languages.mjs';

const keys=['home','reports','account','signIn','start','sample','areas','questions','languages','view','print','share','strengths','growth','sometimes','history','compare','date','language','feedback','privacy','terms','faq','how','guides','nextStep','close','loading','save','remove','analytics','creator'];
const rows={
 en:'Home|My reports|My account|Sign in|Start my check-in|Sample report|Areas|Questions|Languages|View report|Print / PDF|Share report|Strengths|Room to grow|Sometimes|Your answers|Compare check-ins|Date|Language|Feedback|Privacy policy|Terms of use|FAQs|How it works|Guides|One small next step|Close|Loading…|Save|Delete|Analytics preferences|What people say',
 hi:'होम|मेरी रिपोर्ट|मेरा खाता|साइन इन करें|अपना चेक-इन शुरू करें|उदाहरण रिपोर्ट|पहलू|सवाल|भाषाएँ|रिपोर्ट देखें|प्रिंट / PDF|रिपोर्ट साझा करें|मजबूतियाँ|बेहतरी की गुंजाइश|कभी-कभी|आपके जवाब|चेक-इन की तुलना करें|तारीख़|भाषा|राय दें|गोपनीयता नीति|उपयोग की शर्तें|अक्सर पूछे जाने वाले सवाल|यह कैसे काम करता है|गाइड|एक छोटा अगला कदम|बंद करें|लोड हो रहा है…|सेव करें|हटाएँ|एनालिटिक्स की पसंद|लोग क्या कहते हैं',
 es:'Inicio|Mis informes|Mi cuenta|Iniciar sesión|Empezar mi reflexión|Informe de ejemplo|Áreas|Preguntas|Idiomas|Ver informe|Imprimir / PDF|Compartir informe|Fortalezas|Aspectos por mejorar|A veces|Tus respuestas|Comparar reflexiones|Fecha|Idioma|Comentarios|Política de privacidad|Términos de uso|Preguntas frecuentes|Cómo funciona|Guías|Un pequeño paso|Cerrar|Cargando…|Guardar|Eliminar|Preferencias de analítica|Lo que opinan otras personas',
 fr:'Accueil|Mes rapports|Mon compte|Se connecter|Commencer ma réflexion|Exemple de rapport|Domaines|Questions|Langues|Voir le rapport|Imprimer / PDF|Partager le rapport|Points forts|Pistes de progression|Parfois|Vos réponses|Comparer les bilans|Date|Langue|Commentaires|Politique de confidentialité|Conditions d’utilisation|Questions fréquentes|Comment ça marche|Guides|Un petit pas|Fermer|Chargement…|Enregistrer|Supprimer|Préférences de mesure d’audience|Ce qu’en disent les utilisateurs',
 de:'Startseite|Meine Berichte|Mein Konto|Anmelden|Meine Reflexion starten|Beispielbericht|Bereiche|Fragen|Sprachen|Bericht ansehen|Drucken / PDF|Bericht teilen|Stärken|Entwicklungsmöglichkeiten|Manchmal|Deine Antworten|Reflexionen vergleichen|Datum|Sprache|Rückmeldung|Datenschutzerklärung|Nutzungsbedingungen|Häufige Fragen|So funktioniert es|Leitfäden|Ein kleiner nächster Schritt|Schließen|Wird geladen…|Speichern|Löschen|Analyseeinstellungen|Das sagen andere',
 pt:'Início|Meus relatórios|Minha conta|Entrar|Iniciar minha reflexão|Relatório de exemplo|Áreas|Perguntas|Idiomas|Ver relatório|Imprimir / PDF|Compartilhar relatório|Pontos fortes|Oportunidades de crescimento|Às vezes|Suas respostas|Comparar reflexões|Data|Idioma|Comentários|Política de privacidade|Termos de uso|Perguntas frequentes|Como funciona|Guias|Um pequeno próximo passo|Fechar|Carregando…|Salvar|Excluir|Preferências de análise|O que as pessoas dizem',
 it:'Inizio|I miei rapporti|Il mio account|Accedi|Inizia la mia riflessione|Rapporto di esempio|Aree|Domande|Lingue|Visualizza rapporto|Stampa / PDF|Condividi rapporto|Punti di forza|Aspetti da sviluppare|A volte|Le tue risposte|Confronta le riflessioni|Data|Lingua|Commenti|Informativa sulla privacy|Condizioni d’uso|Domande frequenti|Come funziona|Guide|Un piccolo passo|Chiudi|Caricamento…|Salva|Elimina|Preferenze di analisi|Cosa dicono le persone',
 ru:'Главная|Мои отчёты|Мой аккаунт|Войти|Начать самоанализ|Пример отчёта|Области|Вопросы|Языки|Открыть отчёт|Печать / PDF|Поделиться отчётом|Сильные стороны|Возможности для роста|Иногда|Ваши ответы|Сравнить результаты|Дата|Язык|Обратная связь|Политика конфиденциальности|Условия использования|Частые вопросы|Как это работает|Руководства|Один небольшой шаг|Закрыть|Загрузка…|Сохранить|Удалить|Настройки аналитики|Мнения пользователей',
 ar:'الرئيسية|تقاريري|حسابي|تسجيل الدخول|ابدأ التأمل الذاتي|نموذج تقرير|المجالات|الأسئلة|اللغات|عرض التقرير|طباعة / PDF|مشاركة التقرير|نقاط القوة|فرص للنمو|أحيانًا|إجاباتك|مقارنة التأملات|التاريخ|اللغة|الملاحظات|سياسة الخصوصية|شروط الاستخدام|الأسئلة الشائعة|طريقة الاستخدام|أدلة|خطوة صغيرة تالية|إغلاق|جارٍ التحميل…|حفظ|حذف|تفضيلات التحليلات|آراء المستخدمين',
 ur:'ہوم|میری رپورٹس|میرا اکاؤنٹ|سائن ان|خود پر غور شروع کریں|نمونہ رپورٹ|پہلو|سوالات|زبانیں|رپورٹ دیکھیں|پرنٹ / PDF|رپورٹ شیئر کریں|مضبوط پہلو|بہتری کی گنجائش|کبھی کبھی|آپ کے جواب|نتائج کا موازنہ|تاریخ|زبان|رائے|رازداری کی پالیسی|استعمال کی شرائط|عام سوالات|یہ کیسے کام کرتا ہے|رہنما مضامین|ایک چھوٹا اگلا قدم|بند کریں|لوڈ ہو رہا ہے…|محفوظ کریں|حذف کریں|تجزیات کی ترجیحات|لوگوں کی رائے',
 bn:'হোম|আমার রিপোর্ট|আমার অ্যাকাউন্ট|সাইন ইন|নিজেকে নিয়ে ভাবা শুরু করুন|নমুনা রিপোর্ট|ক্ষেত্র|প্রশ্ন|ভাষা|রিপোর্ট দেখুন|প্রিন্ট / PDF|রিপোর্ট শেয়ার করুন|শক্তির দিক|উন্নতির সুযোগ|মাঝেমধ্যে|আপনার উত্তর|রিপোর্ট তুলনা করুন|তারিখ|ভাষা|মতামত|গোপনীয়তা নীতি|ব্যবহারের শর্তাবলি|সাধারণ প্রশ্ন|কীভাবে কাজ করে|নির্দেশিকা|পরের একটি ছোট পদক্ষেপ|বন্ধ করুন|লোড হচ্ছে…|সংরক্ষণ করুন|মুছুন|বিশ্লেষণের পছন্দ|মানুষের মতামত',
 zh:'首页|我的报告|我的账户|登录|开始自我反思|示例报告|方面|问题|语言|查看报告|打印 / PDF|分享报告|优势|成长空间|有时|你的回答|比较记录|日期|语言|反馈|隐私政策|使用条款|常见问题|使用方法|指南|一个小小的下一步|关闭|正在加载…|保存|删除|分析偏好|用户怎么说',
 ja:'ホーム|マイレポート|アカウント|ログイン|振り返りを始める|サンプルレポート|分野|質問|言語|レポートを見る|印刷 / PDF|レポートを共有|強み|成長の余地|ときどき|あなたの回答|振り返りを比較|日付|言語|フィードバック|プライバシーポリシー|利用規約|よくある質問|使い方|ガイド|次の小さな一歩|閉じる|読み込み中…|保存|削除|アクセス解析の設定|利用者の声',
 ko:'홈|내 리포트|내 계정|로그인|자기 성찰 시작|예시 리포트|영역|질문|언어|리포트 보기|인쇄 / PDF|리포트 공유|강점|성장할 부분|때때로|나의 응답|기록 비교|날짜|언어|의견 보내기|개인정보 처리방침|이용 약관|자주 묻는 질문|이용 방법|가이드|작은 다음 단계|닫기|불러오는 중…|저장|삭제|분석 설정|이용자 후기',
 id:'Beranda|Laporan saya|Akun saya|Masuk|Mulai refleksi|Contoh laporan|Bidang|Pertanyaan|Bahasa|Lihat laporan|Cetak / PDF|Bagikan laporan|Kekuatan|Ruang untuk berkembang|Kadang-kadang|Jawaban Anda|Bandingkan refleksi|Tanggal|Bahasa|Masukan|Kebijakan privasi|Ketentuan penggunaan|Tanya jawab|Cara kerja|Panduan|Satu langkah kecil|Tutup|Memuat…|Simpan|Hapus|Preferensi analitik|Kata pengguna',
 vi:'Trang chủ|Báo cáo của tôi|Tài khoản của tôi|Đăng nhập|Bắt đầu tự nhìn lại|Báo cáo mẫu|Khía cạnh|Câu hỏi|Ngôn ngữ|Xem báo cáo|In / PDF|Chia sẻ báo cáo|Điểm mạnh|Điều có thể cải thiện|Đôi khi|Câu trả lời của bạn|So sánh các lần tự nhìn lại|Ngày|Ngôn ngữ|Góp ý|Chính sách quyền riêng tư|Điều khoản sử dụng|Câu hỏi thường gặp|Cách sử dụng|Hướng dẫn|Một bước nhỏ tiếp theo|Đóng|Đang tải…|Lưu|Xóa|Tùy chọn phân tích|Ý kiến người dùng',
 tr:'Ana sayfa|Raporlarım|Hesabım|Oturum aç|Kendini değerlendirmeye başla|Örnek rapor|Alanlar|Sorular|Diller|Raporu gör|Yazdır / PDF|Raporu paylaş|Güçlü yönler|Gelişim alanları|Bazen|Yanıtların|Değerlendirmeleri karşılaştır|Tarih|Dil|Geri bildirim|Gizlilik politikası|Kullanım koşulları|Sık sorulan sorular|Nasıl çalışır?|Rehberler|Sonraki küçük adım|Kapat|Yükleniyor…|Kaydet|Sil|Analiz tercihleri|Kullanıcı yorumları',
 mr:'मुखपृष्ठ|माझे अहवाल|माझे खाते|साइन इन करा|आत्मपरीक्षण सुरू करा|नमुना अहवाल|पैलू|प्रश्न|भाषा|अहवाल पाहा|प्रिंट / PDF|अहवाल शेअर करा|जमेच्या बाजू|सुधारणेची संधी|कधीकधी|तुमची उत्तरे|अहवालांची तुलना करा|तारीख|भाषा|अभिप्राय|गोपनीयता धोरण|वापराच्या अटी|वारंवार विचारलेले प्रश्न|हे कसे चालते|मार्गदर्शक|एक छोटे पुढचे पाऊल|बंद करा|लोड होत आहे…|जतन करा|हटवा|विश्लेषणाची प्राधान्ये|वापरकर्त्यांचे अनुभव',
 ta:'முகப்பு|என் அறிக்கைகள்|என் கணக்கு|உள்நுழை|சுய சிந்தனையைத் தொடங்கு|மாதிரி அறிக்கை|பகுதிகள்|கேள்விகள்|மொழிகள்|அறிக்கையைப் பாருங்கள்|அச்சிடு / PDF|அறிக்கையைப் பகிர்|பலங்கள்|வளர்ச்சிக்கான வாய்ப்புகள்|சில நேரங்களில்|உங்கள் பதில்கள்|பதிவுகளை ஒப்பிடுங்கள்|தேதி|மொழி|கருத்து|தனியுரிமைக் கொள்கை|பயன்பாட்டு விதிமுறைகள்|பொதுவான கேள்விகள்|இது எப்படி இயங்குகிறது|வழிகாட்டிகள்|அடுத்த சிறு படி|மூடு|ஏற்றுகிறது…|சேமி|நீக்கு|பகுப்பாய்வு விருப்பங்கள்|பயனர் கருத்துகள்',
 te:'హోమ్|నా నివేదికలు|నా ఖాతా|సైన్ ఇన్|స్వీయ పరిశీలన ప్రారంభించండి|నమూనా నివేదిక|అంశాలు|ప్రశ్నలు|భాషలు|నివేదిక చూడండి|ముద్రించండి / PDF|నివేదిక పంచుకోండి|బలాలు|మెరుగుపడే అవకాశాలు|కొన్నిసార్లు|మీ సమాధానాలు|నివేదికలను పోల్చండి|తేదీ|భాష|అభిప్రాయం|గోప్యతా విధానం|వినియోగ నిబంధనలు|తరచుగా అడిగే ప్రశ్నలు|ఇది ఎలా పనిచేస్తుంది|మార్గదర్శకాలు|తదుపరి చిన్న అడుగు|మూసివేయండి|లోడ్ అవుతోంది…|సేవ్ చేయండి|తొలగించండి|విశ్లేషణ ప్రాధాన్యాలు|వినియోగదారుల అభిప్రాయాలు',
};

const copy=Object.fromEntries(Object.entries(rows).map(([code,row])=>{
 const values=row.split('|');
 if(values.length!==keys.length)throw new Error('Incomplete website labels for '+code);
 return [code,Object.fromEntries(keys.map((key,i)=>[key,values[i]]))];
}));
export function siteCopy(language){
 const code=canonicalLanguage(language)||'en';
 return {...copy[code],code};
}
export function preferredSiteLanguage(search,stored,browser){
 return [search,stored,browser].map(canonicalLanguage).find(Boolean)||'en';
}
export function languageHref(path,language){
 const code=canonicalLanguage(language);
 if(!code||code==='en')return path;
 const url=new URL(path,'https://knowyourmind.ai');
 if(url.origin!=='https://knowyourmind.ai')return path;
 url.searchParams.set('lang',code);
 return url.pathname+url.search+url.hash;
}
