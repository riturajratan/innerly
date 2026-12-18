// The before/after values, area names and practices come from the workbook.
const copy={
 en:['What changed','What stayed the same','Try a step','Choose a group to revisit your answers with Sprout. Pick any question for a small practice you can try.','See the six-area charts','Two check-ins can offer clues. Only you can say what fits.'],
 hi:['क्या बदला','क्या वैसा ही रहा','एक कदम आज़माएँ','स्प्राउट के साथ अपने जवाब देखने के लिए एक समूह चुनें। किसी भी सवाल से जुड़ा छोटा अभ्यास आज़माएँ।','छह पहलुओं के चार्ट देखें','दो बार के जवाब कुछ संकेत दे सकते हैं। क्या सही लगता है, यह आप तय करें।'],
 fr:['Ce qui a changé','Ce qui reste pareil','Un pas à essayer','Choisissez un groupe pour relire vos réponses avec Sprout. Chaque question propose un petit exercice.','Graphiques des six thèmes','Deux bilans donnent des pistes. À vous de voir ce qui vous correspond.'],
 es:['Lo que cambió','Lo que sigue igual','Prueba un paso','Elige un grupo para revisar tus respuestas con Sprout. Cada pregunta tiene una práctica breve.','Gráficos de las seis áreas','Dos reflexiones pueden darte pistas. Tú decides qué encaja contigo.'],
 de:['Verändert','Gleich geblieben','Etwas ausprobieren','Wähle eine Gruppe und sieh dir deine Antworten mit Sprout an. Zu jeder Frage gibt es eine kleine Übung.','Diagramme der sechs Bereiche','Zwei Check-ins geben Hinweise. Du entscheidest, was zu dir passt.'],
 pt:['O que mudou','O que ficou igual','Um passo para tentar','Escolha um grupo para rever suas respostas com Sprout. Cada pergunta tem uma pequena prática.','Gráficos das seis áreas','Duas reflexões podem dar pistas. Você decide o que faz sentido.'],
 it:['Cosa è cambiato','Cosa è rimasto uguale','Prova un passo','Scegli un gruppo per rivedere le risposte con Sprout. Ogni domanda ha un piccolo esercizio.','Grafici delle sei aree','Due riflessioni possono dare indizi. Decidi tu cosa ti rispecchia.'],
 ru:['Что изменилось','Что осталось прежним','Попробовать шаг','Выберите группу и посмотрите ответы со Спраутом. У каждого вопроса есть небольшое упражнение.','Графики шести тем','Две записи могут дать подсказки. Вам решать, что вам подходит.'],
 ar:['ما تغيّر','ما بقي كما هو','جرّب خطوة','اختر مجموعة لمراجعة إجاباتك مع سبراوت. لكل سؤال تمرين صغير.','رسوم المجالات الستة','قد تمنحك الإجابتان بعض الإشارات. أنت من يحدّد ما يناسبك.'],
 ur:['کیا بدلا','کیا وہی رہا','ایک قدم آزمائیں','اسپراؤٹ کے ساتھ جواب دیکھنے کے لیے ایک گروپ چنیں۔ ہر سوال کے لیے ایک چھوٹی مشق ہے۔','چھ پہلوؤں کے چارٹ','دو جائزے اشارے دے سکتے ہیں۔ آپ طے کریں کیا مناسب ہے۔'],
 zh:['有变化','保持不变','试一小步','选择一组，和小芽一起回顾答案。每个问题都有一个小练习。','查看六个方面的图表','两次记录可以提供线索。是否符合你的情况，由你判断。'],
 bn:['যা বদলেছে','যা একই আছে','এক ধাপ চেষ্টা করুন','স্প্রাউটের সঙ্গে উত্তর দেখতে একটি দল বাছুন। প্রতি প্রশ্নে একটি ছোট অনুশীলন আছে।','ছয়টি বিভাগের চার্ট','দুটি পর্যালোচনা ইঙ্গিত দিতে পারে। কী মেলে তা আপনি ঠিক করুন।'],
 id:['Yang berubah','Yang tetap sama','Coba satu langkah','Pilih kelompok untuk meninjau jawaban bersama Sprout. Ada latihan kecil untuk tiap pertanyaan.','Grafik enam aspek','Dua refleksi bisa memberi petunjuk. Kamu yang menentukan apa yang sesuai.'],
 ja:['変わった答え','同じ答え','試せる一歩','グループを選んでスプラウトと答えを振り返りましょう。各質問に小さな練習があります。','六つの分野のグラフ','二回の記録は手がかりです。何が自分に合うかはあなたが決められます。'],
 mr:['काय बदललं','काय तसंच राहिलं','एक पाऊल टाका','स्प्राउटसोबत उत्तरं पाहण्यासाठी एक गट निवडा. प्रत्येक प्रश्नासाठी एक छोटा सराव आहे.','सहा विभागांचे आलेख','दोन नोंदी संकेत देऊ शकतात. काय पटतं ते तुम्ही ठरवा.'],
 te:['మారినవి','అలాగే ఉన్నవి','ఒక అడుగు వేయండి','స్ప్రౌట్‌తో సమాధానాలు చూడటానికి ఒక సమూహం ఎంచుకోండి. ప్రతి ప్రశ్నకూ ఒక చిన్న సాధన ఉంది.','ఆరు విభాగాల చార్టులు','రెండు నమోదులు సూచనలు ఇవ్వవచ్చు. మీకు సరిపోయేది మీరే నిర్ణయించండి.'],
 tr:['Değişenler','Aynı kalanlar','Bir adım dene','Yanıtlarını Sprout ile gözden geçirmek için bir grup seç. Her soru için küçük bir alıştırma var.','Altı alanın grafikleri','İki değerlendirme ipucu verebilir. Sana neyin uyduğuna sen karar verirsin.'],
 ta:['மாறியவை','மாறாதவை','ஒரு படி முயலுங்கள்','ஸ்பிரவுட்டுடன் பதில்களைப் பார்க்க ஒரு குழுவைத் தேர்ந்தெடுக்கவும். ஒவ்வொரு கேள்விக்கும் ஒரு சிறு பயிற்சி உள்ளது.','ஆறு பகுதிகளின் வரைபடங்கள்','இரு பதிவுகள் குறிப்புகளைத் தரலாம். எது பொருந்தும் என்பதை நீங்களே முடிவு செய்யுங்கள்.'],
 vi:['Điều đã đổi','Điều vẫn vậy','Thử một bước','Chọn một nhóm để xem lại câu trả lời cùng Sprout. Mỗi câu hỏi có một bài tập nhỏ.','Biểu đồ sáu phần','Hai lần nhìn lại có thể cho bạn gợi ý. Bạn quyết định điều gì phù hợp.'],
 ko:['달라진 답변','같은 답변','한 걸음 시도하기','그룹을 골라 스프라우트와 답을 다시 보세요. 각 질문에 짧은 연습이 있어요.','여섯 영역 그래프','두 기록은 단서가 될 수 있어요. 무엇이 맞는지는 직접 판단하세요.']
};
export function comparisonCopy(locale){
 const [changed,same,step,intro,charts,note]=copy[locale]||copy.en;
 return {changed,same,step,intro,charts,note};
}

// Describe the wording of the actual statement, including negative statements.
// A higher frequency is never assumed to mean improvement.
const topics=[
 'recognising what caused a change in your feelings','distinguishing feelings from facts in a decision','feeling unsure why you reacted strongly',
 'recognising how the past shapes a reaction','reflecting on a disagreement','checking the facts before drawing conclusions',
 'revisiting past mistakes','considering another perspective','blaming yourself after a mistake',
 'being open to changing your mind','expecting the worst','trying another approach',
 'pausing when angry','regretting a reaction when upset','allowing an uncomfortable feeling without needing to fix it right away',
 'struggling to focus after an upset','doing something to feel calmer','expressing hurt without blaming someone',
 'considering how a decision might affect others','regretting a quick decision','delaying a choice for fear of getting it wrong',
 'taking steps towards a goal despite uncertainty','finding it hard to reconsider a choice','making choices that reflect your priorities',
 'trying to understand another point of view','defending yourself before listening','saying what you need even when it feels uncomfortable',
 'guessing someone’s motives without asking','acknowledging a mistake that hurt someone','saying no to an uncomfortable request',
 'finding a way forward with a difficult problem','worrying about things outside your control','adjusting when plans change',
 'finding it hard to care for yourself under stress','feeling comfortable asking for help','trying to learn from a setback'
];
export function changeLine(item,previous){
 const direction=item.value>previous?'more':'less';
 return `You reported ${topics[item.index]} ${direction} often this time. What, if anything, felt different?`;
}
