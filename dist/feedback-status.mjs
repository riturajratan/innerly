// Progress, unsuccessful verification, duplicate, short limit, daily limit.
const messages = {
 en: 'Checking for spam…|Verification failed. Please try again. Your message is still here.|We already received this message in the past 24 hours.|Too many attempts. Please try again in a minute.|This network has reached its 24-hour limit. Please try again later.',
 hi: 'स्पैम की जाँच हो रही है…|सत्यापन नहीं हो सका। आपका संदेश यहीं है। फिर कोशिश करें।|पिछले 24 घंटों में हमें यह संदेश मिल चुका है।|बहुत ज़्यादा प्रयास हुए हैं। एक मिनट बाद फिर कोशिश करें।|इस नेटवर्क की 24 घंटे की सीमा पूरी हो गई है। बाद में फिर कोशिश करें।',
 zh: '正在检查垃圾信息…|验证失败。消息仍在，请重试。|过去 24 小时内我们已收到这条消息。|尝试次数过多，请一分钟后重试。|此网络已达到 24 小时内的发送上限，请稍后重试。',
 es: 'Comprobando si hay spam…|La verificación falló. Tu mensaje sigue aquí. Vuelve a intentarlo.|Ya recibimos este mensaje en las últimas 24 horas.|Demasiados intentos. Vuelve a intentarlo en un minuto.|Esta red ha alcanzado el límite de 24 horas. Inténtalo más tarde.',
 fr: 'Vérification antispam…|La vérification a échoué. Votre message est toujours là. Réessayez.|Nous avons déjà reçu ce message au cours des dernières 24 heures.|Trop de tentatives. Réessayez dans une minute.|Ce réseau a atteint la limite sur 24 heures. Réessayez plus tard.',
 ar: 'جارٍ التحقق من الرسائل المزعجة…|تعذّر التحقق. رسالتك ما زالت هنا. حاول مرة أخرى.|تلقّينا هذه الرسالة خلال الساعات الـ 24 الماضية.|محاولات كثيرة جدًا. حاول مجددًا بعد دقيقة.|بلغت هذه الشبكة الحد المسموح به خلال 24 ساعة. حاول لاحقًا.',
 pt: 'Verificando se há spam…|A verificação falhou. Sua mensagem continua aqui. Tente novamente.|Já recebemos esta mensagem nas últimas 24 horas.|Muitas tentativas. Tente novamente em um minuto.|Esta rede atingiu o limite de 24 horas. Tente novamente mais tarde.',
 ru: 'Проверяем на спам…|Проверка не удалась. Ваше сообщение осталось здесь. Попробуйте ещё раз.|Мы уже получили это сообщение за последние 24 часа.|Слишком много попыток. Повторите через минуту.|Для этой сети достигнут лимит за 24 часа. Попробуйте позже.',
 id: 'Memeriksa spam…|Verifikasi gagal. Pesan Anda masih ada di sini. Coba lagi.|Kami sudah menerima pesan ini dalam 24 jam terakhir.|Terlalu banyak percobaan. Coba lagi dalam satu menit.|Jaringan ini telah mencapai batas 24 jam. Coba lagi nanti.',
 de: 'Spamprüfung läuft…|Die Prüfung ist fehlgeschlagen. Deine Nachricht ist noch da. Versuche es erneut.|Wir haben diese Nachricht in den letzten 24 Stunden bereits erhalten.|Zu viele Versuche. Versuche es in einer Minute erneut.|Dieses Netzwerk hat das Limit für 24 Stunden erreicht. Versuche es später erneut.',
 ja: 'スパムチェック中…|認証できませんでした。入力内容は残っています。もう一度お試しください。|このメッセージは過去24時間以内に受け取りました。|試行回数が多すぎます。1分後にもう一度お試しください。|このネットワークは24時間の送信上限に達しました。しばらくしてからお試しください。',
 tr: 'Spam kontrolü yapılıyor…|Doğrulama başarısız oldu. Mesajınız hâlâ burada. Lütfen tekrar deneyin.|Bu mesajı son 24 saat içinde zaten aldık.|Çok fazla deneme yaptınız. Bir dakika sonra tekrar deneyin.|Bu ağ 24 saatlik sınıra ulaştı. Lütfen daha sonra tekrar deneyin.',
 vi: 'Đang kiểm tra thư rác…|Xác minh không thành công. Tin nhắn của bạn vẫn còn ở đây. Vui lòng thử lại.|Chúng tôi đã nhận được tin nhắn này trong 24 giờ qua.|Bạn đã thử quá nhiều lần. Vui lòng thử lại sau một phút.|Mạng này đã đạt giới hạn trong 24 giờ. Vui lòng thử lại sau.',
 ko: '스팸 확인 중…|인증에 실패했습니다. 작성한 내용은 그대로 있으니 다시 시도해 주세요.|지난 24시간 동안 이미 받은 메시지입니다.|시도 횟수가 너무 많습니다. 1분 후 다시 시도해 주세요.|이 네트워크의 24시간 전송 한도에 도달했습니다. 나중에 다시 시도해 주세요.',
 it: 'Controllo antispam in corso…|Verifica non riuscita. Il messaggio è ancora qui. Riprova.|Abbiamo già ricevuto questo messaggio nelle ultime 24 ore.|Troppi tentativi. Riprova tra un minuto.|Questa rete ha raggiunto il limite per le 24 ore. Riprova più tardi.',
 bn: 'স্প্যাম পরীক্ষা করা হচ্ছে…|যাচাই করা যায়নি। আপনার বার্তা এখানেই আছে। আবার চেষ্টা করুন।|গত ২৪ ঘণ্টায় আমরা এই বার্তাটি আগেই পেয়েছি।|অনেকবার চেষ্টা করা হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।|এই নেটওয়ার্কে ২৪ ঘণ্টার সীমা পূর্ণ হয়েছে। পরে আবার চেষ্টা করুন।',
 ur: 'اسپام کی جانچ جاری ہے…|تصدیق نہیں ہو سکی۔ آپ کا پیغام یہیں ہے۔ دوبارہ کوشش کریں۔|ہمیں گزشتہ 24 گھنٹوں میں یہ پیغام پہلے ہی مل چکا ہے۔|بہت زیادہ کوششیں ہو چکی ہیں۔ ایک منٹ بعد دوبارہ کوشش کریں۔|یہ نیٹ ورک 24 گھنٹوں کی حد تک پہنچ گیا ہے۔ بعد میں دوبارہ کوشش کریں۔',
 mr: 'स्पॅम तपासत आहोत…|पडताळणी होऊ शकली नाही. तुमचा संदेश इथेच आहे. पुन्हा प्रयत्न करा.|गेल्या २४ तासांत आम्हाला हा संदेश आधीच मिळाला आहे.|खूप प्रयत्न झाले आहेत. एका मिनिटानंतर पुन्हा प्रयत्न करा.|या नेटवर्कची २४ तासांची मर्यादा गाठली आहे. नंतर पुन्हा प्रयत्न करा.',
 ta: 'தேவையற்ற செய்தியா எனச் சரிபார்க்கிறோம்…|சரிபார்க்க முடியவில்லை. உங்கள் செய்தி இங்கேயே உள்ளது. மீண்டும் முயலவும்.|கடந்த 24 மணிநேரத்தில் இந்தச் செய்தியை ஏற்கனவே பெற்றுள்ளோம்.|பல முறை முயன்றுள்ளீர்கள். ஒரு நிமிடம் கழித்து மீண்டும் முயலவும்.|இந்த நெட்வொர்க்கின் 24 மணிநேர வரம்பை எட்டிவிட்டீர்கள். பிறகு மீண்டும் முயலவும்.',
 te: 'స్పామ్ కోసం తనిఖీ చేస్తున్నాం…|ధృవీకరణ విఫలమైంది. మీ సందేశం ఇక్కడే ఉంది. మళ్లీ ప్రయత్నించండి.|గత 24 గంటల్లో ఈ సందేశం మాకు ఇప్పటికే అందింది.|చాలాసార్లు ప్రయత్నించారు. ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.|ఈ నెట్‌వర్క్‌కు 24 గంటల పరిమితి చేరుకుంది. తర్వాత మళ్లీ ప్రయత్నించండి.',
};
export function feedbackStatus(locale) {
  const [checking, failed, duplicate, limited, daily] = (messages[locale] || messages.en).split('|');
  return {checking, failed, duplicate, limited, daily};
}
