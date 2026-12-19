// Cover, invitation to return, one report, two reports, open, retake.
const lines={
 en:['Your check-ins, in one place','What do your answers tell you?','Explore six of your answers with Sprout. Pick one small thing to try today.','See how you answered six questions across two check-ins. Pick one idea to try next.','Explore my answers','Take the test again'],
 hi:['आपकी सभी रिपोर्ट एक जगह','आपके जवाब क्या कहते हैं?','स्प्राउट के साथ अपने छह जवाब समझें। आज़माने के लिए एक छोटा कदम चुनें।','छह सवालों पर अपने दोनों जवाब साथ देखें। फिर एक छोटी सी चीज़ चुनें जो आप आज़माना चाहें।','अपने जवाब समझें','फिर से टेस्ट दें'],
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

// These six prompts stay tied to the first question in each area. They invite
// the reader to try something, without assuming why their response changed.
const moments={
 en:[
  ['When your mood shifts','Think of the last time your mood changed. Finish this sentence. “Just before that, I noticed…”'],
  ['When a mistake comes back','Imagine a friend made that mistake. What would you tell them? Try saying it to yourself, too.'],
  ['The pause before a reply','Try saying this out loud. “I need a moment to think before I answer.”'],
  ['A choice in front of you','Pick one decision. What could it mean for you? What could it mean for someone else?'],
  ['Two sides of a conversation','Next time you disagree, try asking “What matters most to you here?” before explaining your side.'],
  ['One way forward','Think of a problem you’d like to work on. What’s one part you could start in five minutes?']
 ],
 hi:[
  ['जब मन बदलता है','पिछली बार जब मन बदला था, उस पल को याद करें। इस वाक्य को पूरा करें। “उससे ठीक पहले मैंने गौर किया कि…”'],
  ['जब कोई गलती फिर याद आए','अगर किसी दोस्त से वही गलती होती, तो आप उससे क्या कहते? खुद से भी वही बात कहकर देखें।'],
  ['जवाब देने से पहले एक पल','बोलकर देखें, “जवाब देने से पहले मुझे थोड़ा सोचने का समय चाहिए।”'],
  ['एक फ़ैसला, किस पर क्या असर?','कोई एक फ़ैसला सोचें। उसका आप पर क्या असर पड़ सकता है? और किसी दूसरे पर?'],
  ['एक बात, दो नज़रिए','अगली बार असहमति हो तो अपनी बात कहने से पहले पूछकर देखें, “इसमें तुम्हारे लिए सबसे ज़रूरी क्या है?”'],
  ['आगे बढ़ने का एक रास्ता','एक मुश्किल के बारे में सोचें। उसके किस छोटे हिस्से पर आप पाँच मिनट में काम शुरू कर सकते हैं?']
 ]
};
export function historyMoment(locale,page){
 return moments[locale]?.[page];
}

// Compare the frequency itself. More frequent does not always mean better.
const changes={
 en:[
  'you could tell what changed your mood',
  'you found yourself replaying past mistakes',
  'you tried to pause before reacting in anger',
  'you considered who a decision might affect',
  'you tried to see the other side of a disagreement',
  'you could see a way forward with a difficult problem'
 ],
 hi:[
  'मन बदलने की वजह समझ में आई',
  'पुरानी गलतियाँ बार-बार मन में आईं',
  'गुस्से में कुछ कहने से पहले रुकने की कोशिश की',
  'सोचा कि फ़ैसले का असर किस पर पड़ेगा',
  'असहमति के समय दूसरे का नज़रिया समझने की कोशिश की',
  'मुश्किल में आगे का रास्ता दिखाई दिया'
 ]
};
export function frequencyChange(locale,page,previous,current){
 const phrase=changes[locale]?.[page];
 if(!phrase||previous===current)return null;
 const more=current>previous;
 if(locale==='hi')return `इस बार आपके जवाब के मुताबिक पहले से ${more?'ज़्यादा':'कम'} बार ${phrase}।`;
 return `This time, you said ${phrase} ${more?'more':'less'} often.`;
}
