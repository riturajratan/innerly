// Cover, invitation to return, one report, two reports, open, retake.
const lines={
 en:['Your story, one check‑in at a time.','What would you say today?','Look back at one question from each area with Sprout. Which answer still feels like you?','Revisit one question from each area with Sprout. See what changed between two check-ins and what stayed the same.','Open my story','Take the test again'],
 hi:['हर बार, आपकी कहानी का एक नया पन्ना।','आज आप क्या जवाब देंगे?','स्प्राउट के साथ हर पहलू का एक सवाल फिर देखें। कौन सा जवाब आज भी सही लगता है?','स्प्राउट के साथ छह सवाल पलटकर देखें। दोनों बार आपने क्या कहा और आज भी क्या सही लगता है?','मेरी कहानी खोलें','फिर से टेस्ट दें'],
 es:['Tu historia, una reflexión a la vez.','¿Qué responderías hoy?','Repasa con Sprout una pregunta de cada área. ¿Qué respuesta aún te representa?','Recorre seis preguntas con Sprout. ¿Qué respondiste cada vez y qué sigue siendo cierto para ti?','Abrir mi historia','Repetir el test'],
 fr:['Votre histoire au fil des bilans.','Que répondriez-vous aujourd’hui ?','Reprenez une question par thème avec Sprout. Quelle réponse vous ressemble encore ?','Retrouvez six questions avec Sprout. Comparez vos deux réponses et voyez ce qui vous ressemble encore.','Ouvrir mon histoire','Refaire le test'],
 de:['Deine Geschichte mit jedem Check-in.','Was würdest du heute sagen?','Schau mit Sprout auf eine Frage pro Bereich zurück. Welche Antwort passt noch zu dir?','Sieh dir mit Sprout sechs Fragen an. Wie hast du beide Male geantwortet und was trifft noch zu?','Meine Geschichte öffnen','Test wiederholen'],
 pt:['Sua história, uma reflexão por vez.','O que você responderia hoje?','Reveja com Sprout uma pergunta de cada área. Qual resposta ainda combina com você?','Reveja seis perguntas com Sprout. O que você respondeu nas duas vezes e o que ainda faz sentido?','Abrir minha história','Refazer o teste'],
 it:['La tua storia, una riflessione alla volta.','Cosa risponderesti oggi?','Rileggi con Sprout una domanda per area. Quale risposta ti rispecchia ancora?','Rivedi sei domande con Sprout. Come hai risposto le due volte e cosa senti ancora tuo?','Apri la mia storia','Ripeti il test'],
 ru:['Ваша история с каждой новой записью.','Как бы вы ответили сегодня?','Вернитесь со Спраутом к одному вопросу из каждой темы. Какой ответ всё ещё вам близок?','Вернитесь со Спраутом к шести вопросам. Как вы ответили оба раза и что вам всё ещё близко?','Открыть мою историю','Пройти тест ещё раз'],
 ar:['قصتك مع كل تأمل جديد.','كيف ستجيب اليوم؟','راجع مع سبراوت سؤالاً من كل مجال. أي إجابة لا تزال تعبّر عنك؟','راجع ستة أسئلة مع سبراوت. كيف أجبت في المرتين وما الذي لا يزال يعبّر عنك؟','افتح قصتي','أعد الاختبار'],
 ur:['ہر بار آپ کی کہانی کا ایک نیا صفحہ۔','آج آپ کیا جواب دیں گے؟','اسپراؤٹ کے ساتھ ہر پہلو کا ایک سوال دیکھیں۔ کون سا جواب اب بھی آپ کی عکاسی کرتا ہے؟','اسپراؤٹ کے ساتھ چھ سوال دیکھیں۔ آپ نے دونوں بار کیا کہا اور آج بھی کیا درست لگتا ہے؟','میری کہانی کھولیں','دوبارہ ٹیسٹ دیں'],
 zh:['每一次回顾，都是你的故事。','今天你会怎么回答？','和小芽一起回顾每个方面的一道题。哪个答案仍然符合现在的你？','和小芽一起回顾六道题。两次分别是怎么回答的？哪些答案现在依然贴切？','打开我的故事','再次测试'],
 bn:['প্রতিবার আপনার গল্পের নতুন পাতা।','আজ কী উত্তর দেবেন?','স্প্রাউটের সঙ্গে প্রতি বিভাগ থেকে একটি প্রশ্ন দেখুন। কোন উত্তরটি এখনও মেলে?','স্প্রাউটের সঙ্গে ছয়টি প্রশ্ন আবার দেখুন। দুবার কী উত্তর দিয়েছিলেন আর আজও কী মেলে?','আমার গল্প খুলুন','আবার পরীক্ষা দিন'],
 id:['Kisahmu dalam setiap refleksi.','Apa jawabanmu hari ini?','Tinjau satu pertanyaan per aspek bersama Sprout. Jawaban mana yang masih sesuai?','Lihat kembali enam pertanyaan bersama Sprout. Apa jawabanmu di kedua kesempatan dan apa yang masih sesuai?','Buka kisah saya','Ulangi tes'],
 ja:['振り返るたびに、あなたの物語が続きます。','今日ならどう答えますか？','スプラウトと各分野から一問ずつ振り返りましょう。今も当てはまる答えはありますか？','スプラウトと六つの質問を振り返りましょう。二回の答えを見て、今も当てはまるのはどれですか？','私の物語を開く','もう一度受ける'],
 mr:['प्रत्येक वेळी तुमच्या गोष्टीचं नवं पान.','आज तुम्ही काय उत्तर द्याल?','स्प्राउटसोबत प्रत्येक विभागातील एक प्रश्न पुन्हा पाहा. कोणतं उत्तर आजही पटतं?','स्प्राउटसोबत सहा प्रश्न पुन्हा पाहा. दोन्ही वेळची उत्तरं पाहून आजही काय पटतं ते बघा.','माझी गोष्ट उघडा','पुन्हा चाचणी द्या'],
 te:['ప్రతిసారీ మీ కథలో కొత్త పేజీ.','ఈ రోజు మీ సమాధానం ఏమిటి?','స్ప్రౌట్‌తో ప్రతి విభాగంలో ఒక ప్రశ్నను మళ్లీ చూడండి. ఏ సమాధానం ఇప్పటికీ సరిపోతుంది?','స్ప్రౌట్‌తో ఆరు ప్రశ్నలు మళ్లీ చూడండి. రెండుసార్లూ ఏమని జవాబిచ్చారు? ఇప్పటికీ ఏది సరిపోతుంది?','నా కథను తెరవండి','మళ్లీ పరీక్ష రాయండి'],
 tr:['Her değerlendirmede hikâyenin yeni bir sayfası.','Bugün ne yanıt verirdin?','Sprout ile her alandan bir soruya dön. Hangi yanıt hâlâ seni yansıtıyor?','Sprout ile altı soruya dön. İki seferde ne yanıt verdin ve hangileri hâlâ sana uyuyor?','Hikâyemi aç','Testi tekrarla'],
 ta:['ஒவ்வொரு முறையும் உங்கள் கதையில் புதிய பக்கம்.','இன்று என்ன பதில் சொல்வீர்கள்?','ஸ்பிரவுட்டுடன் ஒவ்வொரு பகுதியிலும் ஒரு கேள்வியை மீண்டும் பாருங்கள். எந்தப் பதில் இன்றும் பொருந்துகிறது?','ஸ்பிரவுட்டுடன் ஆறு கேள்விகளைப் பாருங்கள். இரு முறையும் என்ன பதில் சொன்னீர்கள்? இன்றும் எது பொருந்துகிறது?','என் கதையைத் திறக்கவும்','மீண்டும் தேர்வு செய்யவும்'],
 vi:['Câu chuyện của bạn qua mỗi lần nhìn lại.','Hôm nay bạn sẽ trả lời thế nào?','Cùng Sprout xem lại một câu hỏi ở mỗi phần. Câu trả lời nào vẫn đúng với bạn?','Cùng Sprout xem lại sáu câu hỏi. Bạn đã trả lời thế nào trong hai lần và điều gì vẫn đúng?','Mở câu chuyện của tôi','Làm lại bài'],
 ko:['돌아볼 때마다 이어지는 나의 이야기.','오늘이라면 어떻게 답할까요?','스프라우트와 함께 각 영역의 질문을 하나씩 살펴보세요. 지금도 나와 맞는 답은 무엇인가요?','스프라우트와 함께 여섯 가지 질문을 돌아보세요. 두 번의 답변 중 지금도 나와 맞는 것은 무엇인가요?','내 이야기 열기','다시 검사하기']
};

export function historyCopy(locale){
 const [cover,returning,one,two,open,again]=lines[locale]||lines.en;
 return {cover,returning,one,two,open,again};
}

// Invite reflection without assigning a direction to a change in frequency.
const prompts={
 en:['Same answer both times. Does it still fit today?','Two different answers. What feels different today?'],
 hi:['दोनों बार वही जवाब। क्या आज भी यही सही लगता है?','दो अलग जवाब। आज क्या अलग लगता है?'],
 es:['La misma respuesta ambas veces. ¿Aún te representa?','Dos respuestas distintas. ¿Qué sientes diferente hoy?'],
 fr:['Même réponse les deux fois. Vous correspond-elle encore ?','Deux réponses différentes. Que ressentez-vous de différent aujourd’hui ?'],
 de:['Zweimal dieselbe Antwort. Passt sie heute noch?','Zwei verschiedene Antworten. Was fühlt sich heute anders an?'],
 pt:['A mesma resposta nas duas vezes. Ainda combina com você?','Duas respostas diferentes. O que parece diferente hoje?'],
 it:['La stessa risposta entrambe le volte. Ti rispecchia ancora?','Due risposte diverse. Cosa senti di diverso oggi?'],
 ru:['Оба раза один ответ. Он вам всё ещё близок?','Два разных ответа. Что ощущается иначе сегодня?'],
 ar:['الإجابة نفسها في المرتين. هل تناسبك اليوم؟','إجابتان مختلفتان. ما الذي يبدو مختلفًا اليوم؟'],
 ur:['دونوں بار ایک ہی جواب۔ کیا یہ اب بھی درست لگتا ہے؟','دو مختلف جواب۔ آج کیا مختلف لگتا ہے؟'],
 zh:['两次的答案相同。今天还符合你的情况吗？','两次的答案不同。今天感觉有什么不一样？'],
 bn:['দুবারই একই উত্তর। আজও কি তা মেলে?','দুটি আলাদা উত্তর। আজ কী আলাদা লাগছে?'],
 id:['Dua kali menjawab sama. Masih sesuai hari ini?','Dua jawaban berbeda. Apa yang terasa berbeda hari ini?'],
 ja:['二回とも同じ答えです。今も当てはまりますか？','二回の答えが違います。今日は何が違うと感じますか？'],
 mr:['दोन्ही वेळा एकच उत्तर. आजही ते पटतं का?','दोन वेगळी उत्तरं. आज काय वेगळं वाटतं?'],
 te:['రెండుసార్లూ ఒకే జవాబు. ఈ రోజూ సరిపోతుందా?','రెండు వేర్వేరు జవాబులు. ఈ రోజు ఏది భిన్నంగా అనిపిస్తోంది?'],
 tr:['İki yanıt da aynı. Bugün hâlâ sana uyuyor mu?','İki farklı yanıt. Bugün ne farklı geliyor?'],
 ta:['இரு முறையும் ஒரே பதில். இன்றும் அது பொருந்துகிறதா?','இரண்டு வெவ்வேறு பதில்கள். இன்று எது வித்தியாசமாக உணரப்படுகிறது?'],
 vi:['Hai lần cùng một câu trả lời. Hôm nay còn đúng không?','Hai câu trả lời khác nhau. Hôm nay bạn thấy gì khác?'],
 ko:['두 답이 같아요. 지금도 맞나요?','두 답이 달라요. 오늘은 어떤 점이 다르게 느껴지나요?']
};
export function historyPrompt(locale,from,to){
 if(to===undefined)return historyCopy(locale).returning;
 return (prompts[locale]||prompts.en)[Number(from!==to)];
}
