// Text shared by the application, standalone pages and the language menu.
const rows={
 en:'Choose a language|Search languages|No matching languages.|Built with ❤️ by|Main navigation|Footer|Examples of thoughts|A side profile with thoughts flowing through rings and back out.|Check-in information|Pricing|Get help',
 hi:'भाषा चुनें|भाषा खोजें|कोई भाषा नहीं मिली।|❤️ के साथ बनाया है|मुख्य नेविगेशन|पृष्ठ का अंत|विचारों के उदाहरण|एक चेहरे की रूपरेखा, जिसमें विचारों की लहरें गोल घेरों से होकर गुज़रती हैं।|आत्मचिंतन की जानकारी|कीमतें|सहायता लें',
 zh:'选择语言|搜索语言|没有匹配的语言。|用 ❤️ 制作，来自|主导航|页脚|思绪示例|侧面人像，思绪穿过圆环向外流动。|自我反思说明|价格|获取帮助',
 es:'Elige un idioma|Buscar idiomas|No se encontraron idiomas.|Hecho con ❤️ por|Navegación principal|Pie de página|Ejemplos de pensamientos|Un rostro de perfil con pensamientos que fluyen a través de unos aros y vuelven a salir.|Información sobre la reflexión|Precios|Obtener ayuda',
 fr:'Choisir une langue|Rechercher une langue|Aucune langue trouvée.|Créé avec ❤️ par|Navigation principale|Pied de page|Exemples de pensées|Un visage de profil et des pensées qui traversent des anneaux et en ressortent.|Informations sur le bilan|Tarifs|Obtenir de l’aide',
 de:'Sprache wählen|Sprache suchen|Keine passende Sprache gefunden.|Mit ❤️ entwickelt von|Hauptnavigation|Fußzeile|Beispiele für Gedanken|Ein Gesicht im Profil, dessen Gedanken durch Ringe und wieder hinausfließen.|Hinweise zur Selbstreflexion|Preise|Hilfe erhalten',
 ar:'اختر لغة|ابحث عن لغة|لا توجد لغة مطابقة.|صُنع بحب ❤️ من قِبل|التنقل الرئيسي|تذييل الصفحة|أمثلة على الأفكار|وجه من الجانب وأفكار تنساب عبر حلقات ثم تخرج منها.|معلومات عن التأمل الذاتي|الأسعار|الحصول على مساعدة',
 ur:'زبان منتخب کریں|زبان تلاش کریں|کوئی زبان نہیں ملی۔|❤️ کے ساتھ پیشکش از|مرکزی رہنمائی|صفحے کا نچلا حصہ|خیالات کی مثالیں|چہرے کا ایک رخ اور حلقوں سے گزر کر باہر نکلتے خیالات۔|خود پر غور کرنے کی معلومات|قیمتیں|مدد حاصل کریں',
 bn:'ভাষা বেছে নিন|ভাষা খুঁজুন|মিল আছে এমন ভাষা পাওয়া যায়নি।|ভালোবাসা দিয়ে তৈরি ❤️ নির্মাতা|প্রধান নেভিগেশন|পৃষ্ঠার নিচের অংশ|চিন্তার উদাহরণ|পাশ থেকে দেখা মুখ। চিন্তাগুলো কয়েকটি বৃত্তের ভেতর দিয়ে বাইরে বেরিয়ে আসছে।|আত্মপর্যালোচনার তথ্য|মূল্যতালিকা|সহায়তা নিন',
 pt:'Escolha um idioma|Pesquisar idiomas|Nenhum idioma encontrado.|Feito com ❤️ por|Navegação principal|Rodapé|Exemplos de pensamentos|Um rosto de perfil com pensamentos que passam por anéis e voltam a sair.|Informações sobre a reflexão|Preços|Obter ajuda',
 ru:'Выберите язык|Поиск языка|Язык не найден.|С ❤️ от|Основная навигация|Нижняя часть страницы|Примеры мыслей|Лицо в профиль и мысли, проходящие сквозь кольца и выходящие наружу.|О самоанализе|Цены|Помощь',
 id:'Pilih bahasa|Cari bahasa|Tidak ada bahasa yang cocok.|Dibuat dengan ❤️ oleh|Navigasi utama|Kaki halaman|Contoh pikiran|Wajah dari samping dengan pikiran yang mengalir melewati lingkaran lalu keluar lagi.|Informasi refleksi diri|Harga|Dapatkan bantuan',
 ja:'言語を選択|言語を検索|一致する言語はありません。|❤️ を込めて制作|メインナビゲーション|フッター|思考の例|横顔と、いくつもの輪を通り抜けて外へ流れる思考。|振り返りについて|料金|サポート',
 mr:'भाषा निवडा|भाषा शोधा|जुळणारी भाषा सापडली नाही.|प्रेमाने बनवले ❤️ निर्माते|मुख्य मार्गदर्शक मेनू|पानाचा तळ|विचारांची उदाहरणे|बाजूने दिसणारा चेहरा आणि वर्तुळांमधून बाहेर पडणारे विचार.|आत्मचिंतनाची माहिती|किमती|मदत मिळवा',
 te:'భాషను ఎంచుకోండి|భాషను వెతకండి|సరిపోలే భాష కనుగొనబడలేదు.|ప్రేమతో రూపొందించినవారు ❤️|ప్రధాన నావిగేషన్|పేజీ దిగువ భాగం|ఆలోచనల ఉదాహరణలు|పక్క నుంచి కనిపించే ముఖం, వలయాల గుండా బయటకు ప్రవహించే ఆలోచనలు.|ఆత్మపరిశీలన సమాచారం|ధరలు|సహాయం పొందండి',
 tr:'Dil seçin|Dil ara|Eşleşen dil bulunamadı.|❤️ ile hazırlayan|Ana gezinme|Sayfa altı|Düşünce örnekleri|Yandan görünen bir yüz ve halkaların içinden geçip dışarı akan düşünceler.|Öz değerlendirme bilgileri|Fiyatlar|Yardım alın',
 ta:'மொழியைத் தேர்ந்தெடுக்கவும்|மொழியைத் தேடவும்|பொருந்தும் மொழி இல்லை.|அன்புடன் உருவாக்கியவர் ❤️|முதன்மை வழிசெலுத்தல்|பக்க அடிக்குறிப்பு|எண்ணங்களின் எடுத்துக்காட்டுகள்|பக்கவாட்டில் தெரியும் முகமும் வளையங்கள் வழியாக வெளியே பாயும் எண்ணங்களும்.|சுய சிந்தனை பற்றிய தகவல்|விலைகள்|உதவி பெறவும்',
 vi:'Chọn ngôn ngữ|Tìm ngôn ngữ|Không tìm thấy ngôn ngữ phù hợp.|Được tạo với ❤️ bởi|Điều hướng chính|Chân trang|Ví dụ về suy nghĩ|Một khuôn mặt nhìn nghiêng với những suy nghĩ chảy qua các vòng tròn rồi thoát ra.|Thông tin về tự nhìn nhận|Bảng giá|Nhận trợ giúp',
 ko:'언어 선택|언어 검색|일치하는 언어가 없습니다.|❤️를 담아 제작한 곳|주요 탐색|페이지 하단|생각의 예시|옆모습과 여러 고리를 지나 밖으로 흘러나오는 생각들.|자기 성찰 안내|요금|도움 받기',
 it:'Scegli una lingua|Cerca una lingua|Nessuna lingua trovata.|Creato con ❤️ da|Navigazione principale|Piè di pagina|Esempi di pensieri|Un viso di profilo con pensieri che attraversano gli anelli e ne escono.|Informazioni sulla riflessione|Prezzi|Assistenza'
};

export function interfaceCopy(language){
 const [choose,search,empty,credit,nav,footer,examples,alt,info,pricing,help]=(rows[language]||rows.en).split('|');
 return {choose,search,empty,credit,nav,footer,examples,alt,info,pricing,help};
}

export function localizeCredit(doc,language){
 const link=doc.querySelector('.kym-credit a');
 if(link)link.parentNode.replaceChildren(interfaceCopy(language).credit+' ',link);
}
