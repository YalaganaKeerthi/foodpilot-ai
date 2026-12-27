export const VOICE_LANGUAGES = [
  {
    "value": "en",
    "label": "English",
    "locale": "en-IN"
  },
  {
    "value": "te",
    "label": "తెలుగు (Telugu)",
    "locale": "te-IN"
  },
  {
    "value": "hi",
    "label": "हिन्दी (Hindi)",
    "locale": "hi-IN"
  },
  {
    "value": "ta",
    "label": "தமிழ் (Tamil)",
    "locale": "ta-IN"
  },
  {
    "value": "kn",
    "label": "ಕನ್ನಡ (Kannada)",
    "locale": "kn-IN"
  },
  {
    "value": "ml",
    "label": "മലയാളം (Malayalam)",
    "locale": "ml-IN"
  },
  {
    "value": "bn",
    "label": "বাংলা (Bengali)",
    "locale": "bn-IN"
  },
  {
    "value": "mr",
    "label": "मराठी (Marathi)",
    "locale": "mr-IN"
  },
  {
    "value": "gu",
    "label": "ગુજરાતી (Gujarati)",
    "locale": "gu-IN"
  },
  {
    "value": "pa",
    "label": "ਪੰਜਾਬੀ (Punjabi)",
    "locale": "pa-IN"
  },
  {
    "value": "or",
    "label": "ଓଡ଼ିଆ (Odia)",
    "locale": "or-IN"
  },
  {
    "value": "ur",
    "label": "اردو (Urdu)",
    "locale": "ur-IN"
  }
]
export const AI_LANGUAGES = [{ value: 'auto' }, ...VOICE_LANGUAGES]
const available = new Set(VOICE_LANGUAGES.map(item=>item.value))
export const normalizeAILanguage = value => value === 'auto' || available.has(value) ? value : 'auto'
export const normalizeVoiceLanguage = value => available.has(value) ? value : 'en'
let preferences = { aiLanguage: 'auto', voiceLanguage: 'en' }
const scripts = [
  ['te', /\p{Script=Telugu}/u],
  ['hi', /\p{Script=Devanagari}/u],
  ['ta', /\p{Script=Tamil}/u],
  ['kn', /\p{Script=Kannada}/u],
  ['ml', /\p{Script=Malayalam}/u],
  ['bn', /\p{Script=Bengali}/u],
  ['gu', /\p{Script=Gujarati}/u],
  ['pa', /\p{Script=Gurmukhi}/u],
  ['or', /\p{Script=Oriya}/u],
  ['ur', /\p{Script=Arabic}/u],
]
export function syncLanguagePreferences(settings) {
  preferences = { aiLanguage: normalizeAILanguage(settings.aiLanguage), voiceLanguage: normalizeVoiceLanguage(settings.voiceLanguage) }
}
// Script detection cannot distinguish Hindi/Marathi or identify Romanized languages.
function detectScript(message='') {
  const letters=Array.from(String(message)).filter(ch=>/\p{L}/u.test(ch))
  let best='en', score=0
  for(const [language, pattern] of scripts) {
    const matches=letters.filter(ch=>pattern.test(ch)).length
    if(matches>score) {best=language;score=matches}
  }
  return best
}
export function resolveGenieLanguage(message = '', preference = preferences.aiLanguage) {
  if (available.has(preference)) return preference
  return detectScript(message)
}
export function resolveActionLanguage(messages) {
  if (preferences.aiLanguage !== 'auto') return preferences.aiLanguage
  for (let i=messages.length-1;i>=0;i--) {
    const m=messages[i]
    if (m.role==='assistant' && available.has(m.language)) return m.language
    if (m.role==='user') return resolveGenieLanguage(m.content || '', 'auto')
  }
  return 'en'
}
export function voiceLocale(value) {
  return VOICE_LANGUAGES.find(item => item.value===normalizeVoiceLanguage(value)).locale
}

const phrases = {
  "auto": [
    "Auto detect from text",
    "భాషను స్వయంచాలకంగా గుర్తించు",
    "भाषा अपने आप पहचानें",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text",
    "Auto detect from text"
  ],
  "aiPref": [
    "AI conversation language",
    "AI సంభాషణ భాష",
    "AI बातचीत की भाषा",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language",
    "AI conversation language"
  ],
  "aiPrefHint": [
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "ఆటో మద్దతు ఉన్న లిపులను గుర్తిస్తుంది. దేవనాగరికి హిందీ డిఫాల్ట్ (మరాఠీని స్వయంగా ఎంచుకోండి). మిశ్రమ లేదా రోమన్ లిపి కోసం భాషను ఎంచుకోండి. కొన్ని కార్డులు ఆంగ్లంలో ఉంటాయి.",
    "ऑटो समर्थित लिपियाँ पहचानता है। देवनागरी के लिए हिन्दी डिफ़ॉल्ट है (मराठी स्वयं चुनें)। मिश्रित या रोमन लिपि के लिए भाषा चुनें। कुछ कार्ड अंग्रेज़ी में रहेंगे।",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English.",
    "Auto detects supported scripts; Hindi is the default for Devanagari (select Marathi explicitly). Choose a language for mixed or Romanized text. Some cards stay in English."
  ],
  "voicePref": [
    "Voice input language",
    "వాయిస్ ఇన్‌పుట్ భాష",
    "वॉइस इनपुट की भाषा",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language",
    "Voice input language"
  ],
  "voiceHint": [
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "వాయిస్ ఇన్‌పుట్ సందేశాన్ని మాత్రమే నింపుతుంది. ఆడియోను మీ బ్రౌజర్ వాయిస్ సేవ ప్రాసెస్ చేయవచ్చు.",
    "वॉइस केवल ड्राफ्ट भरता है। ऑडियो आपके ब्राउज़र की स्पीच सेवा द्वारा संसाधित हो सकता है।",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider.",
    "Voice input fills the draft only. Audio may be processed by your browser's speech provider."
  ],
  "placeholder": [
    "Ask Genie anything about food…",
    "ఆహారం గురించి జీనీని అడగండి…",
    "खाने के बारे में जिनी से पूछें…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…",
    "Ask Genie anything about food…"
  ],
  "send": [
    "Send",
    "పంపండి",
    "भेजें",
    "Send",
    "Send",
    "Send",
    "Send",
    "Send",
    "Send",
    "Send",
    "Send",
    "Send"
  ],
  "processing": [
    "Processing",
    "ప్రాసెస్ చేస్తోంది",
    "प्रोसेस हो रहा है",
    "Processing",
    "Processing",
    "Processing",
    "Processing",
    "Processing",
    "Processing",
    "Processing",
    "Processing",
    "Processing"
  ],
  "characters": [
    "characters",
    "అక్షరాలు",
    "अक्षर",
    "characters",
    "characters",
    "characters",
    "characters",
    "characters",
    "characters",
    "characters",
    "characters",
    "characters"
  ],
  "enter": [
    "Enter to send · Shift + Enter for a new line",
    "పంపడానికి Enter · కొత్త లైన్ కోసం Shift + Enter",
    "भेजने के लिए Enter · नई पंक्ति के लिए Shift + Enter",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line",
    "Enter to send · Shift + Enter for a new line"
  ],
  "review": [
    "Always review ingredients and order details before confirming.",
    "నిర్ధారించే ముందు పదార్థాలు మరియు ఆర్డర్ వివరాలను పరిశీలించండి.",
    "पुष्टि से पहले सामग्री और ऑर्डर विवरण अवश्य जाँचें।",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming.",
    "Always review ingredients and order details before confirming."
  ],
  "startVoice": [
    "Start voice input",
    "వాయిస్ ఇన్‌పుట్ ప్రారంభించండి",
    "वॉइस इनपुट शुरू करें",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input",
    "Start voice input"
  ],
  "stopVoice": [
    "Stop voice input",
    "వాయిస్ ఇన్‌పుట్ ఆపండి",
    "वॉइस इनपुट रोकें",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input",
    "Stop voice input"
  ],
  "listening": [
    "Listening… speak now. Stop and review before sending.",
    "వింటోంది… ఇప్పుడు మాట్లాడండి. పంపే ముందు ఆపి పరిశీలించండి.",
    "सुन रहा है… अब बोलें। भेजने से पहले रोककर जाँचें।",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending.",
    "Listening… speak now. Stop and review before sending."
  ],
  "voiceUnsupported": [
    "Voice input is unavailable in this browser. You can still type your request.",
    "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. మీ అభ్యర్థనను టైప్ చేయవచ్చు.",
    "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। आप टाइप कर सकते हैं।",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request.",
    "Voice input is unavailable in this browser. You can still type your request."
  ],
  "voiceDenied": [
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి లేదా టైప్ చేయండి.",
    "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग्स में अनुमति दें या टाइप करें।",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead.",
    "Microphone access was denied. Enable it in browser settings or type instead."
  ],
  "voiceNoSpeech": [
    "No speech was detected. Try again or type your request.",
    "మాట వినబడలేదు. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.",
    "कोई आवाज़ नहीं मिली। फिर कोशिश करें या टाइप करें।",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request.",
    "No speech was detected. Try again or type your request."
  ],
  "voiceFailure": [
    "Voice recognition is unavailable right now. Try again or type instead.",
    "ప్రస్తుతం వాయిస్ గుర్తింపు అందుబాటులో లేదు. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.",
    "अभी वॉइस पहचान उपलब्ध नहीं है। फिर कोशिश करें या टाइप करें।",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead.",
    "Voice recognition is unavailable right now. Try again or type instead."
  ],
  "voiceReady": [
    "Review your transcript, edit if needed, then press Send.",
    "మీ సందేశాన్ని పరిశీలించి, అవసరమైతే మార్చి, పంపండి.",
    "लिखे हुए संदेश को जाँचें, ज़रूरत हो तो बदलें, फिर भेजें।",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send.",
    "Review your transcript, edit if needed, then press Send."
  ],
  "you": [
    "You",
    "మీరు",
    "आप",
    "You",
    "You",
    "You",
    "You",
    "You",
    "You",
    "You",
    "You",
    "You"
  ],
  "copy": [
    "Copy",
    "కాపీ",
    "कॉपी",
    "Copy",
    "Copy",
    "Copy",
    "Copy",
    "Copy",
    "Copy",
    "Copy",
    "Copy",
    "Copy"
  ],
  "copied": [
    "Copied",
    "కాపీ అయింది",
    "कॉपी हुआ",
    "Copied",
    "Copied",
    "Copied",
    "Copied",
    "Copied",
    "Copied",
    "Copied",
    "Copied",
    "Copied"
  ],
  "copyError": [
    "Unable to copy",
    "కాపీ చేయలేకపోయింది",
    "कॉपी नहीं हो सका",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy",
    "Unable to copy"
  ],
  "address": [
    "Please provide a valid delivery address before ordering.",
    "ఆర్డర్ చేసే ముందు సరైన డెలివరీ చిరునామాను ఇవ్వండి.",
    "ऑर्डर देने से पहले सही डिलीवरी पता दें।",
    "ஆர்டர் செய்வதற்கு முன் சரியான விநியோக முகவரியை வழங்கவும்.",
    "ಆರ್ಡರ್ ಮಾಡುವ ಮೊದಲು ಮಾನ್ಯವಾದ ವಿತರಣಾ ವಿಳಾಸ ನೀಡಿ.",
    "ഓർഡർ ചെയ്യുന്നതിന് മുമ്പ് സാധുവായ ഡെലിവറി വിലാസം നൽകുക.",
    "অর্ডার করার আগে একটি বৈধ ডেলিভারি ঠিকানা দিন।",
    "ऑर्डर करण्यापूर्वी वैध वितरण पत्ता द्या.",
    "ઓર્ડર કરતાં પહેલાં માન્ય ડિલિવરી સરનામું આપો.",
    "ਆਰਡਰ ਤੋਂ ਪਹਿਲਾਂ ਸਹੀ ਡਿਲੀਵਰੀ ਪਤਾ ਦਿਓ।",
    "ଅର୍ଡର କରିବା ପୂର୍ବରୁ ଏକ ବୈଧ ଡେଲିଭରି ଠିକଣା ଦିଅନ୍ତୁ।",
    "آرڈر دینے سے پہلے درست ڈیلیوری پتہ فراہم کریں۔"
  ],
  "previewFailed": [
    "Unable to prepare your order. Check your cart, budget and dietary preferences.",
    "మీ ఆర్డర్‌ను సిద్ధం చేయలేకపోయాను. కార్ట్, బడ్జెట్ మరియు ఆహార ప్రాధాన్యతలను తనిఖీ చేయండి.",
    "आपका ऑर्डर तैयार नहीं हो सका। कार्ट, बजट और आहार प्राथमिकताएँ जाँचें।",
    "ஆர்டரைத் தயாரிக்க முடியவில்லை. கூடை, செலவு வரம்பு மற்றும் உணவுத் தேர்வுகளைச் சரிபார்க்கவும்.",
    "ಆರ್ಡರ್ ಸಿದ್ಧಪಡಿಸಲಾಗಲಿಲ್ಲ. ಬುಟ್ಟಿ, ಬಜೆಟ್ ಮತ್ತು ಆಹಾರ ಆದ್ಯತೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "ഓർഡർ തയ്യാറാക്കാനായില്ല. കാർട്ട്, ബജറ്റ്, ഭക്ഷണ മുൻഗണനകൾ പരിശോധിക്കുക.",
    "অর্ডার প্রস্তুত করা যায়নি। কার্ট, বাজেট ও খাদ্য-পছন্দ পরীক্ষা করুন।",
    "ऑर्डर तयार करता आली नाही. कार्ट, बजेट आणि आहाराच्या पसंती तपासा.",
    "ઓર્ડર તૈયાર થઈ શક્યો નથી. કાર્ટ, બજેટ અને ખોરાકની પસંદગી તપાસો.",
    "ਆਰਡਰ ਤਿਆਰ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਾਰਟ, ਬਜਟ ਅਤੇ ਖਾਣੇ ਦੀ ਪਸੰਦ ਜਾਂਚੋ।",
    "ଅର୍ଡର ପ୍ରସ୍ତୁତ ହୋଇପାରିଲା ନାହିଁ। କାର୍ଟ, ବଜେଟ୍ ଓ ଖାଦ୍ୟ ପସନ୍ଦ ଯାଞ୍ଚ କରନ୍ତୁ।",
    "آرڈر تیار نہیں ہو سکا۔ کارٹ، بجٹ اور کھانے کی ترجیحات چیک کریں۔"
  ],
  "previewInvalid": [
    "Unable to verify the order preview.",
    "ఆర్డర్ ప్రివ్యూను ధృవీకరించలేకపోయాను.",
    "ऑर्डर प्रीव्यू सत्यापित नहीं हो सका।",
    "ஆர்டர் முன்னோட்டத்தைச் சரிபார்க்க முடியவில்லை.",
    "ಆರ್ಡರ್ ಪೂರ್ವವೀಕ್ಷಣೆಯನ್ನು ದೃಢೀಕರಿಸಲಾಗಲಿಲ್ಲ.",
    "ഓർഡർ പ്രിവ്യൂ പരിശോധിച്ച് ഉറപ്പാക്കാനായില്ല.",
    "অর্ডারের পূর্বরূপ যাচাই করা যায়নি।",
    "ऑर्डरचे पूर्वावलोकन पडताळता आले नाही.",
    "ઓર્ડરનું પૂર્વાવલોકન ચકાસી શકાયું નથી.",
    "ਆਰਡਰ ਦੀ ਪੂਰਵ-ਝਲਕ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋ ਸਕੀ।",
    "ଅର୍ଡର ପୂର୍ବାବଲୋକନ ଯାଞ୍ଚ ହୋଇପାରିଲା ନାହିଁ।",
    "آرڈر کے پیش منظر کی تصدیق نہیں ہو سکی۔"
  ],
  "previewReady": [
    "Your order preview is ready. Please review the details and explicitly confirm your order.",
    "మీ ఆర్డర్ ప్రివ్యూ సిద్ధంగా ఉంది. వివరాలను పరిశీలించి, ఆర్డర్‌ను స్పష్టంగా నిర్ధారించండి.",
    "आपका ऑर्डर प्रीव्यू तैयार है। विवरण जाँचें और ऑर्डर की स्पष्ट पुष्टि करें।",
    "ஆர்டர் முன்னோட்டம் தயார். விவரங்களைச் சரிபார்த்து ஆர்டரை வெளிப்படையாக உறுதிசெய்யவும்.",
    "ಆರ್ಡರ್ ಪೂರ್ವವೀಕ್ಷಣೆ ಸಿದ್ಧವಾಗಿದೆ. ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಆರ್ಡರ್ ಅನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ದೃಢೀಕರಿಸಿ.",
    "ഓർഡർ പ്രിവ്യൂ തയ്യാറാണ്. വിവരങ്ങൾ പരിശോധിച്ച് ഓർഡർ വ്യക്തമായി സ്ഥിരീകരിക്കുക.",
    "অর্ডারের পূর্বরূপ প্রস্তুত। বিস্তারিত দেখে স্পষ্টভাবে অর্ডার নিশ্চিত করুন।",
    "ऑर्डरचे पूर्वावलोकन तयार आहे. तपशील तपासा आणि ऑर्डरची स्पष्ट पुष्टी करा.",
    "ઓર્ડરનું પૂર્વાવલોકન તૈયાર છે. વિગતો તપાસો અને ઓર્ડરની સ્પષ્ટ પુષ્ટિ કરો.",
    "ਆਰਡਰ ਦੀ ਪੂਰਵ-ਝਲਕ ਤਿਆਰ ਹੈ। ਵੇਰਵੇ ਜਾਂਚ ਕੇ ਆਰਡਰ ਦੀ ਸਪਸ਼ਟ ਪੁਸ਼ਟੀ ਕਰੋ।",
    "ଅର୍ଡରର ପୂର୍ବାବଲୋକନ ପ୍ରସ୍ତୁତ। ବିବରଣୀ ଯାଞ୍ଚ କରି ଅର୍ଡର ସ୍ପଷ୍ଟ ଭାବେ ନିଶ୍ଚିତ କରନ୍ତୁ।",
    "آرڈر کا پیش منظر تیار ہے۔ تفصیلات چیک کر کے آرڈر کی واضح تصدیق کریں۔"
  ],
  "cancelId": [
    "Please provide the order ID you want to cancel.",
    "రద్దు చేయాలనుకున్న ఆర్డర్ ID ఇవ్వండి.",
    "जिस ऑर्डर को रद्द करना चाहते हैं उसका ID दें।",
    "ரத்து செய்ய வேண்டிய ஆர்டர் ஐடியை வழங்கவும்.",
    "ರದ್ದುಪಡಿಸಬೇಕಾದ ಆರ್ಡರ್ ಐಡಿ ನೀಡಿ.",
    "റദ്ദാക്കേണ്ട ഓർഡർ ഐഡി നൽകുക.",
    "যে অর্ডারটি বাতিল করতে চান তার আইডি দিন।",
    "रद्द करायच्या ऑर्डरचा आयडी द्या.",
    "જે ઓર્ડર રદ કરવો છે તેનો આઈડી આપો.",
    "ਰੱਦ ਕਰਨ ਵਾਲੇ ਆਰਡਰ ਦਾ ਆਈਡੀ ਦਿਓ।",
    "ବାତିଲ କରିବାକୁ ଚାହୁଁଥିବା ଅର୍ଡରର ଆଇଡି ଦିଅନ୍ତୁ।",
    "جس آرڈر کو منسوخ کرنا چاہتے ہیں اس کی آئی ڈی دیں۔"
  ],
  "orderUnavailable": [
    "Unable to retrieve the requested order.",
    "ఆర్డర్ వివరాలను పొందలేకపోయాను.",
    "अनुरोधित ऑर्डर नहीं मिल सका।",
    "கோரிய ஆர்டர் விவரங்களைப் பெற முடியவில்லை.",
    "ಕೋರಿದ ಆರ್ಡರ್ ವಿವರಗಳನ್ನು ಪಡೆಯಲಾಗಲಿಲ್ಲ.",
    "ആവശ്യപ്പെട്ട ഓർഡർ കണ്ടെത്താനായില്ല.",
    "অনুরোধ করা অর্ডারটি পাওয়া যায়নি।",
    "मागितलेली ऑर्डर मिळाली नाही.",
    "માગેલો ઓર્ડર મેળવી શકાયો નથી.",
    "ਮੰਗਿਆ ਆਰਡਰ ਨਹੀਂ ਮਿਲਿਆ।",
    "ଅନୁରୋଧ କରାଯାଇଥିବା ଅର୍ଡର ମିଳିଲା ନାହିଁ।",
    "مطلوبہ آرڈر نہیں مل سکا۔"
  ],
  "reviewCancel": [
    "Review this order and explicitly confirm cancellation using the button below.",
    "ఈ ఆర్డర్ వివరాలను పరిశీలించి, కింది బటన్‌తో రద్దును స్పష్టంగా నిర్ధారించండి.",
    "इस ऑर्डर को जाँचें और नीचे दिए बटन से रद्द करने की स्पष्ट पुष्टि करें।",
    "ஆர்டரைச் சரிபார்த்து கீழுள்ள பொத்தான் மூலம் ரத்துசெய்வதை உறுதிசெய்யவும்.",
    "ಆರ್ಡರ್ ಪರಿಶೀಲಿಸಿ ಕೆಳಗಿನ ಬಟನ್ ಬಳಸಿ ರದ್ದತಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ದೃಢೀಕರಿಸಿ.",
    "ഓർഡർ പരിശോധിച്ച് താഴെയുള്ള ബട്ടൺ വഴി റദ്ദാക്കൽ സ്ഥിരീകരിക്കുക.",
    "অর্ডারটি দেখে নিচের বোতাম দিয়ে বাতিল নিশ্চিত করুন।",
    "ऑर्डर तपासा व खालील बटणाने रद्द करण्याची स्पष्ट पुष्टी करा.",
    "ઓર્ડર તપાસો અને નીચેના બટનથી રદ કરવાની સ્પષ્ટ પુષ્ટિ કરો.",
    "ਆਰਡਰ ਜਾਂਚੋ ਅਤੇ ਹੇਠਾਂ ਦਿੱਤੇ ਬਟਨ ਨਾਲ ਰੱਦ ਕਰਨ ਦੀ ਸਪਸ਼ਟ ਪੁਸ਼ਟੀ ਕਰੋ।",
    "ଅର୍ଡର ଯାଞ୍ଚ କରି ତଳେ ଥିବା ବଟନ୍ ଦ୍ୱାରା ବାତିଲ ନିଶ୍ଚିତ କରନ୍ତୁ।",
    "آرڈر کا جائزہ لیں اور نیچے کے بٹن سے منسوخی کی واضح تصدیق کریں۔"
  ],
  "notEligible": [
    "This order is not currently eligible for cancellation.",
    "ఈ ఆర్డర్ ప్రస్తుతం రద్దు చేయడానికి అర్హం కాదు.",
    "यह ऑर्डर फिलहाल रद्द करने के योग्य नहीं है।",
    "இந்த ஆர்டரை தற்போது ரத்து செய்ய முடியாது.",
    "ಈ ಆರ್ಡರ್ ಅನ್ನು ಈಗ ರದ್ದುಪಡಿಸಲಾಗುವುದಿಲ್ಲ.",
    "ഈ ഓർഡർ ഇപ്പോൾ റദ്ദാക്കാൻ കഴിയില്ല.",
    "এই অর্ডারটি এখন বাতিল করা যাবে না।",
    "ही ऑर्डर सध्या रद्द करता येत नाही.",
    "આ ઓર્ડર હાલમાં રદ કરી શકાતો નથી.",
    "ਇਹ ਆਰਡਰ ਇਸ ਵੇਲੇ ਰੱਦ ਨਹੀਂ ਹੋ ਸਕਦਾ।",
    "ଏହି ଅର୍ଡର ବର୍ତ୍ତମାନ ବାତିଲ ହୋଇପାରିବ ନାହିଁ।",
    "یہ آرڈر فی الحال منسوخ نہیں کیا جا سکتا۔"
  ],
  "selectDish": [
    "Please select Add to Cart on a recommended dish.",
    "సిఫార్సు చేసిన వంటకంపై Add to Cart ఎంచుకోండి.",
    "सिफारिश किए गए व्यंजन पर Add to Cart चुनें।",
    "பரிந்துரைக்கப்பட்ட உணவில் கூடை சேர்க்கும் பொத்தானைத் தேர்ந்தெடுக்கவும்.",
    "ಶಿಫಾರಸು ಮಾಡಿದ ಆಹಾರವನ್ನು ಬುಟ್ಟಿಗೆ ಸೇರಿಸುವ ಬಟನ್ ಆಯ್ಕೆಮಾಡಿ.",
    "ശുപാർശ ചെയ്ത ഭക്ഷണത്തിൽ കാർട്ടിലേക്ക് ചേർക്കാനുള്ള ബട്ടൺ തിരഞ്ഞെടുക്കുക.",
    "প্রস্তাবিত খাবারে কার্টে যোগ করার বোতামটি নির্বাচন করুন।",
    "सुचवलेल्या पदार्थावर कार्टमध्ये जोडा हे बटण निवडा.",
    "ભલામણ કરેલી વાનગી પર કાર્ટમાં ઉમેરવાનું બટન પસંદ કરો.",
    "ਸੁਝਾਏ ਖਾਣੇ ਉੱਤੇ ਕਾਰਟ ਵਿੱਚ ਜੋੜਨ ਦਾ ਬਟਨ ਚੁਣੋ।",
    "ପରାମର୍ଶ ଦିଆଯାଇଥିବା ଖାଦ୍ୟରେ କାର୍ଟକୁ ଯୋଡ଼ିବା ବଟନ୍ ବାଛନ୍ତୁ।",
    "تجویز کردہ کھانے پر کارٹ میں شامل کرنے کا بٹن منتخب کریں۔"
  ],
  "orderId": [
    "Please provide your order ID.",
    "మీ ఆర్డర్ ID ఇవ్వండి.",
    "कृपया ऑर्डर ID दें।",
    "உங்கள் ஆர்டர் ஐடியை வழங்கவும்.",
    "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆರ್ಡರ್ ಐಡಿ ನೀಡಿ.",
    "നിങ്ങളുടെ ഓർഡർ ഐഡി നൽകുക.",
    "আপনার অর্ডার আইডি দিন।",
    "कृपया ऑर्डर आयडी द्या.",
    "કૃપા કરીને ઓર્ડર આઈડી આપો.",
    "ਕਿਰਪਾ ਕਰਕੇ ਆਰਡਰ ਆਈਡੀ ਦਿਓ।",
    "ଦୟାକରି ଅର୍ଡର ଆଇଡି ଦିଅନ୍ତୁ।",
    "براہ کرم آرڈر آئی ڈی دیں۔"
  ],
  "help": [
    "I can help you find food, explore restaurants and manage orders.",
    "ఆహారం, రెస్టారెంట్లు వెతకడానికి మరియు ఆర్డర్లను నిర్వహించడానికి సహాయపడగలను.",
    "मैं खाना, रेस्टोरेंट खोजने और ऑर्डर प्रबंधित करने में मदद कर सकता हूँ।",
    "உணவு, உணவகங்களைத் தேடவும் ஆர்டர்களை நிர்வகிக்கவும் உதவுவேன்.",
    "ಆಹಾರ, ರೆಸ್ಟೋರೆಂಟ್ ಹುಡುಕಲು ಮತ್ತು ಆರ್ಡರ್ ನಿರ್ವಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.",
    "ഭക്ഷണം, റെസ്റ്റോറന്റുകൾ കണ്ടെത്താനും ഓർഡറുകൾ കൈകാര്യം ചെയ്യാനും സഹായിക്കാം.",
    "খাবার ও রেস্তোরাঁ খুঁজতে এবং অর্ডার পরিচালনা করতে সাহায্য করতে পারি।",
    "अन्न, रेस्टॉरंट शोधणे आणि ऑर्डर व्यवस्थापित करण्यात मी मदत करू शकतो.",
    "ખોરાક અને રેસ્ટોરન્ટ શોધવામાં અને ઓર્ડર સંભાળવામાં મદદ કરી શકું છું.",
    "ਖਾਣਾ, ਰੈਸਟੋਰੈਂਟ ਲੱਭਣ ਅਤੇ ਆਰਡਰ ਸੰਭਾਲਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ।",
    "ଖାଦ୍ୟ ଓ ରେଷ୍ଟୁରାଣ୍ଟ ଖୋଜିବା ଏବଂ ଅର୍ଡର ପରିଚାଳନାରେ ସାହାଯ୍ୟ କରିପାରିବି।",
    "کھانا اور ریستوران تلاش کرنے اور آرڈرز سنبھالنے میں مدد کر سکتا ہوں۔"
  ],
  "clarify": [
    "Could you clarify your request? You can specify a dish, budget, delivery time, or order ID.",
    "మీ అభ్యర్థనను మరింత స్పష్టంగా చెప్పగలరా? వంటకం, బడ్జెట్, డెలివరీ సమయం లేదా ఆర్డర్ ID ఇవ్వండి.",
    "क्या आप अनुरोध स्पष्ट कर सकते हैं? व्यंजन, बजट, डिलीवरी समय या ऑर्डर ID बताएँ।",
    "கோரிக்கையைத் தெளிவுபடுத்தவும்: உணவு, செலவு வரம்பு, விநியோக நேரம் அல்லது ஆர்டர் ஐடி.",
    "ಕೋರಿಕೆಯನ್ನು ಸ್ಪಷ್ಟಪಡಿಸಿ: ಆಹಾರ, ಬಜೆಟ್, ವಿತರಣಾ ಸಮಯ ಅಥವಾ ಆರ್ಡರ್ ಐಡಿ.",
    "ആവശ്യം വ്യക്തമാക്കുക: വിഭവം, ബജറ്റ്, ഡെലിവറി സമയം അല്ലെങ്കിൽ ഓർഡർ ഐഡി.",
    "অনুরোধটি স্পষ্ট করুন: খাবার, বাজেট, ডেলিভারির সময় বা অর্ডার আইডি।",
    "विनंती स्पष्ट करा: पदार्थ, बजेट, वितरण वेळ किंवा ऑर्डर आयडी.",
    "વિનંતી સ્પષ્ટ કરો: વાનગી, બજેટ, ડિલિવરી સમય અથવા ઓર્ડર આઈડી.",
    "ਬੇਨਤੀ ਸਪਸ਼ਟ ਕਰੋ: ਖਾਣਾ, ਬਜਟ, ਡਿਲੀਵਰੀ ਸਮਾਂ ਜਾਂ ਆਰਡਰ ਆਈਡੀ।",
    "ଅନୁରୋଧ ସ୍ପଷ୍ଟ କରନ୍ତୁ: ଖାଦ୍ୟ, ବଜେଟ୍, ଡେଲିଭରି ସମୟ କିମ୍ବା ଅର୍ଡର ଆଇଡି।",
    "درخواست واضح کریں: کھانا، بجٹ، ڈیلیوری کا وقت یا آرڈر آئی ڈی۔"
  ],
  "requestFailed": [
    "I could not complete your request. Please try again.",
    "మీ అభ్యర్థనను పూర్తి చేయలేకపోయాను. మళ్లీ ప్రయత్నించండి.",
    "आपका अनुरोध पूरा नहीं हो सका। फिर प्रयास करें।",
    "கோரிக்கையை நிறைவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "ಕೋರಿಕೆ ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "ആവശ്യം പൂർത്തിയാക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
    "অনুরোধটি সম্পূর্ণ করা যায়নি। আবার চেষ্টা করুন।",
    "विनंती पूर्ण करता आली नाही. पुन्हा प्रयत्न करा.",
    "વિનંતી પૂર્ણ થઈ શકી નથી. ફરી પ્રયાસ કરો.",
    "ਬੇਨਤੀ ਪੂਰੀ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    "ଅନୁରୋଧ ପୂରଣ ହୋଇପାରିଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    "درخواست مکمل نہیں ہو سکی۔ دوبارہ کوشش کریں۔"
  ],
  "results": [
    "I found {count} food options matching your saved preferences and requested filters. Review the declared allergens before ordering.",
    "మీ సేవ్ చేసిన ప్రాధాన్యతలు మరియు శోధన ఫిల్టర్లకు సరిపోయే {count} ఆహార ఎంపికలు దొరికాయి. ఆర్డర్ ముందు పేర్కొన్న అలర్జీ కారకాలను పరిశీలించండి.",
    "आपकी सहेजी प्राथमिकताओं और फ़िल्टर से मेल खाते {count} भोजन विकल्प मिले। ऑर्डर से पहले सूचीबद्ध एलर्जी कारक जाँचें।",
    "சேமித்த தேர்வுகள் மற்றும் தேடல் வடிகட்டிகளுக்கு ஏற்ப {count} உணவுகள் கிடைத்தன. ஆர்டருக்கு முன் குறிப்பிடப்பட்ட ஒவ்வாமைக் காரணிகளைச் சரிபார்க்கவும்.",
    "ಉಳಿಸಿದ ಆದ್ಯತೆಗಳು ಮತ್ತು ಹುಡುಕಾಟದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ {count} ಆಹಾರಗಳು ಸಿಕ್ಕಿವೆ. ಆರ್ಡರ್ ಮೊದಲು ತಿಳಿಸಿರುವ ಅಲರ್ಜಿ ಕಾರಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "സേവ് ചെയ്ത മുൻഗണനകളും തിരച്ചിൽ ഫിൽട്ടറുകളും അനുസരിച്ച് {count} ഭക്ഷണങ്ങൾ കണ്ടെത്തി. ഓർഡറിനു മുമ്പ് രേഖപ്പെടുത്തിയ അലർജി കാരകങ്ങൾ പരിശോധിക്കുക.",
    "সংরক্ষিত পছন্দ ও ফিল্টারের সঙ্গে মেলে এমন {count}টি খাবার পাওয়া গেছে। অর্ডারের আগে উল্লেখিত অ্যালার্জির উপাদান পরীক্ষা করুন।",
    "जतन केलेल्या पसंती आणि फिल्टरशी जुळणारे {count} पदार्थ सापडले. ऑर्डरपूर्वी नमूद केलेले ॲलर्जीकारक घटक तपासा.",
    "સાચવેલી પસંદગીઓ અને ફિલ્ટર સાથે મેળ ખાતી {count} વાનગીઓ મળી છે. ઓર્ડર પહેલાં જણાવેલા એલર્જીકારક ઘટકો તપાસો.",
    "ਸੰਭਾਲੀ ਪਸੰਦ ਅਤੇ ਫਿਲਟਰਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੇ {count} ਖਾਣੇ ਮਿਲੇ ਹਨ। ਆਰਡਰ ਤੋਂ ਪਹਿਲਾਂ ਦੱਸੇ ਐਲਰਜੀ ਵਾਲੇ ਤੱਤ ਜਾਂਚੋ।",
    "ସଞ୍ଚିତ ପସନ୍ଦ ଓ ଫିଲ୍ଟର ସହ ମେଳ ଖାଉଥିବା {count}ଟି ଖାଦ୍ୟ ମିଳିଛି। ଅର୍ଡର ପୂର୍ବରୁ ଉଲ୍ଲେଖିତ ଆଲର୍ଜି କାରକ ଯାଞ୍ଚ କରନ୍ତୁ।",
    "محفوظ ترجیحات اور فلٹرز کے مطابق {count} کھانے ملے ہیں۔ آرڈر سے پہلے درج شدہ الرجی والے اجزا چیک کریں۔"
  ],
  "noDishes": [
    "No matching dishes were found in the returned search results. Try adjusting your search.",
    "శోధన ఫలితాల్లో సరిపోయే వంటకాలు దొరకలేదు. మీ శోధన మార్చి ప్రయత్నించండి.",
    "खोज परिणामों में मेल खाते व्यंजन नहीं मिले। खोज बदलकर प्रयास करें।",
    "பொருந்தும் உணவு கிடைக்கவில்லை. தேடலை மாற்றி முயற்சிக்கவும்.",
    "ಹೊಂದುವ ಆಹಾರ ಸಿಗಲಿಲ್ಲ. ಹುಡುಕಾಟ ಬದಲಿಸಿ ಪ್ರಯತ್ನಿಸಿ.",
    "പൊരുത്തപ്പെടുന്ന വിഭവങ്ങൾ കണ്ടെത്താനായില്ല. തിരച്ചിൽ മാറ്റി ശ്രമിക്കുക.",
    "মেলে এমন খাবার পাওয়া যায়নি। অনুসন্ধান বদলে চেষ্টা করুন।",
    "जुळणारे पदार्थ आढळले नाहीत. शोध बदलून प्रयत्न करा.",
    "મેળ ખાતી વાનગીઓ મળી નથી. શોધ બદલીને પ્રયાસ કરો.",
    "ਮੇਲ ਖਾਂਦਾ ਖਾਣਾ ਨਹੀਂ ਮਿਲਿਆ। ਖੋਜ ਬਦਲ ਕੇ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    "ମେଳ ଖାଉଥିବା ଖାଦ୍ୟ ମିଳିଲା ନାହିଁ। ଖୋଜା ବଦଳାଇ ଚେଷ୍ଟା କରନ୍ତୁ।",
    "مماثل کھانے نہیں ملے۔ تلاش بدل کر کوشش کریں۔"
  ],
  "noRestaurants": [
    "No matching restaurants were found.",
    "సరిపోయే రెస్టారెంట్లు దొరకలేదు.",
    "मेल खाते रेस्टोरेंट नहीं मिले।",
    "பொருந்தும் உணவகங்கள் கிடைக்கவில்லை.",
    "ಹೊಂದುವ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಸಿಗಲಿಲ್ಲ.",
    "പൊരുത്തപ്പെടുന്ന റെസ്റ്റോറന്റുകൾ ലഭിച്ചില്ല.",
    "মেলে এমন রেস্তোরাঁ পাওয়া যায়নি।",
    "जुळणारी रेस्टॉरंट आढळली नाहीत.",
    "મેળ ખાતા રેસ્ટોરન્ટ મળ્યાં નથી.",
    "ਮੇਲ ਖਾਂਦੇ ਰੈਸਟੋਰੈਂਟ ਨਹੀਂ ਮਿਲੇ।",
    "ମେଳ ଖାଉଥିବା ରେଷ୍ଟୁରାଣ୍ଟ ମିଳିଲା ନାହିଁ।",
    "مماثل ریستوران نہیں ملے۔"
  ],
  "rating": [
    "Rating",
    "రేటింగ్",
    "रेटिंग",
    "மதிப்பீடு",
    "ರೇಟಿಂಗ್",
    "റേറ്റിങ്",
    "রেটিং",
    "रेटिंग",
    "રેટિંગ",
    "ਰੇਟਿੰਗ",
    "ରେଟିଂ",
    "ریٹنگ"
  ],
  "name": [
    "Name",
    "పేరు",
    "नाम",
    "பெயர்",
    "ಹೆಸರು",
    "പേര്",
    "নাম",
    "नाव",
    "નામ",
    "ਨਾਮ",
    "ନାମ",
    "نام"
  ],
  "city": [
    "City",
    "నగరం",
    "शहर",
    "நகரம்",
    "ನಗರ",
    "നഗരം",
    "শহর",
    "शहर",
    "શહેર",
    "ਸ਼ਹਿਰ",
    "ସହର",
    "شہر"
  ],
  "diet": [
    "Diet",
    "ఆహార ప్రాధాన్యత",
    "आहार",
    "உணவுத் தேர்வு",
    "ಆಹಾರ ಆದ್ಯತೆ",
    "ഭക്ഷണ മുൻഗണന",
    "খাদ্য-পছন্দ",
    "आहाराची पसंती",
    "ખોરાકની પસંદગી",
    "ਖਾਣੇ ਦੀ ਪਸੰਦ",
    "ଖାଦ୍ୟ ପସନ୍ଦ",
    "کھانے کی ترجیح"
  ],
  "allergens": [
    "Allergens",
    "అలర్జీ కారకాలు",
    "एलर्जी कारक",
    "ஒவ்வாமைக் காரணிகள்",
    "ಅಲರ್ಜಿ ಕಾರಕಗಳು",
    "അലർജി കാരകങ്ങൾ",
    "অ্যালার্জির উপাদান",
    "ॲलर्जीकारक घटक",
    "એલર્જીકારક ઘટકો",
    "ਐਲਰਜੀ ਵਾਲੇ ਤੱਤ",
    "ଆଲର୍ଜି କାରକ",
    "الرجی والے اجزا"
  ],
  "none": [
    "None specified",
    "పేర్కొనలేదు",
    "कोई निर्दिष्ट नहीं",
    "குறிப்பிடப்படவில்லை",
    "ನಿರ್ದಿಷ್ಟಪಡಿಸಿಲ್ಲ",
    "വ്യക്തമാക്കിയിട്ടില്ല",
    "উল্লেখ নেই",
    "नमूद नाही",
    "જણાવેલ નથી",
    "ਦੱਸਿਆ ਨਹੀਂ ਗਿਆ",
    "ଉଲ୍ଲେଖ ନାହିଁ",
    "درج نہیں"
  ],
  "budget": [
    "Budget",
    "బడ్జెట్",
    "बजट",
    "செலவு வரம்பு",
    "ಬಜೆಟ್",
    "ബജറ്റ്",
    "বাজেট",
    "बजेट",
    "બજેટ",
    "ਬਜਟ",
    "ବଜେଟ୍",
    "بجٹ"
  ],
  "total": [
    "Total",
    "మొత్తం",
    "कुल",
    "மொத்தம்",
    "ಒಟ್ಟು",
    "ആകെ",
    "মোট",
    "एकूण",
    "કુલ",
    "ਕੁੱਲ",
    "ମୋଟ",
    "کل"
  ],
  "eta": [
    "Estimated delivery: {minutes} minutes",
    "అంచనా డెలివరీ: {minutes} నిమిషాలు",
    "अनुमानित डिलीवरी: {minutes} मिनट",
    "மதிப்பிடப்பட்ட விநியோகம்: {minutes} நிமிடங்கள்",
    "ಅಂದಾಜು ವಿತರಣೆ: {minutes} ನಿಮಿಷಗಳು",
    "ഡെലിവറി കണക്കാക്കിയ സമയം: {minutes} മിനിറ്റ്",
    "আনুমানিক ডেলিভারি: {minutes} মিনিট",
    "अंदाजे वितरण: {minutes} मिनिटे",
    "અંદાજિત ડિલિવરી: {minutes} મિનિટ",
    "ਅਨੁਮਾਨਿਤ ਡਿਲੀਵਰੀ: {minutes} ਮਿੰਟ",
    "ଆନୁମାନିକ ଡେଲିଭରି: {minutes} ମିନିଟ୍",
    "متوقع ڈیلیوری: {minutes} منٹ"
  ],
  "emptyCart": [
    "Your cart is currently empty.",
    "మీ కార్ట్ ప్రస్తుతం ఖాళీగా ఉంది.",
    "आपका कार्ट अभी खाली है।",
    "உங்கள் கூடை காலியாக உள்ளது.",
    "ನಿಮ್ಮ ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ.",
    "നിങ്ങളുടെ കാർട്ട് ഇപ്പോൾ കാലിയാണ്.",
    "আপনার কার্ট এখন খালি।",
    "तुमचे कार्ट सध्या रिकामे आहे.",
    "તમારું કાર્ટ હાલમાં ખાલી છે.",
    "ਤੁਹਾਡਾ ਕਾਰਟ ਇਸ ਵੇਲੇ ਖਾਲੀ ਹੈ।",
    "ଆପଣଙ୍କ କାର୍ଟ ବର୍ତ୍ତମାନ ଖାଲି।",
    "آپ کا کارٹ فی الحال خالی ہے۔"
  ],
  "tracking": [
    "Here is the latest recorded status of your order.",
    "మీ ఆర్డర్ యొక్క తాజా నమోదైన స్థితి ఇది.",
    "यह आपके ऑर्डर की नवीनतम दर्ज स्थिति है।",
    "உங்கள் ஆர்டரின் சமீபத்திய பதிவுசெய்யப்பட்ட நிலை இதோ.",
    "ನಿಮ್ಮ ಆರ್ಡರ್‌ನ ಇತ್ತೀಚಿನ ದಾಖಲಾದ ಸ್ಥಿತಿ ಇಲ್ಲಿದೆ.",
    "നിങ്ങളുടെ ഓർഡറിന്റെ ഏറ്റവും പുതിയ രേഖപ്പെടുത്തിയ നില ഇതാണ്.",
    "আপনার অর্ডারের সর্বশেষ নথিভুক্ত অবস্থা এখানে।",
    "तुमच्या ऑर्डरची सर्वात अलीकडील नोंदवलेली स्थिती ही आहे.",
    "તમારા ઓર્ડરની છેલ્લી નોંધાયેલી સ્થિતિ અહીં છે.",
    "ਇਹ ਤੁਹਾਡੇ ਆਰਡਰ ਦੀ ਸਭ ਤੋਂ ਨਵੀਂ ਦਰਜ ਸਥਿਤੀ ਹੈ।",
    "ଆପଣଙ୍କ ଅର୍ଡରର ସଦ୍ୟତମ ରେକର୍ଡ ହୋଇଥିବା ସ୍ଥିତି ଏହା।",
    "یہ آپ کے آرڈر کی تازہ ترین درج شدہ حالت ہے۔"
  ],
  "processed": [
    "Your request has been processed.",
    "మీ అభ్యర్థన ప్రాసెస్ చేయబడింది.",
    "आपका अनुरोध प्रोसेस हो गया है।",
    "உங்கள் கோரிக்கை செயலாக்கப்பட்டது.",
    "ನಿಮ್ಮ ಕೋರಿಕೆಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗಿದೆ.",
    "നിങ്ങളുടെ അഭ്യർത്ഥന പ്രോസസ് ചെയ്തു.",
    "আপনার অনুরোধ প্রক্রিয়া করা হয়েছে।",
    "तुमच्या विनंतीवर प्रक्रिया झाली आहे.",
    "તમારી વિનંતી પર પ્રક્રિયા થઈ છે.",
    "ਤੁਹਾਡੀ ਬੇਨਤੀ ਪ੍ਰਕਿਰਿਆ ਵਿੱਚੋਂ ਲੰਘ ਗਈ ਹੈ।",
    "ଆପଣଙ୍କ ଅନୁରୋଧ ପ୍ରକ୍ରିୟାକରଣ ହୋଇଛି।",
    "آپ کی درخواست پر کارروائی ہوئی ہے۔"
  ],
  "notPlaced": [
    "Order not placed. Your cart remains unchanged.",
    "ఆర్డర్ చేయబడలేదు. మీ కార్ట్ మారలేదు.",
    "ऑर्डर नहीं दिया गया। आपका कार्ट अपरिवर्तित है।",
    "ஆர்டர் செய்யப்படவில்லை. கூடை மாறவில்லை.",
    "ಆರ್ಡರ್ ಮಾಡಲಾಗಿಲ್ಲ. ಬುಟ್ಟಿ ಬದಲಾಗಿಲ್ಲ.",
    "ഓർഡർ ചെയ്തിട്ടില്ല. കാർട്ട് മാറിയിട്ടില്ല.",
    "অর্ডার করা হয়নি। কার্ট অপরিবর্তিত রয়েছে।",
    "ऑर्डर दिलेली नाही. कार्ट बदललेले नाही.",
    "ઓર્ડર આપ્યો નથી. કાર્ટ બદલાયું નથી.",
    "ਆਰਡਰ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ। ਕਾਰਟ ਨਹੀਂ ਬਦਲਿਆ।",
    "ଅର୍ଡର ହୋଇନାହିଁ। କାର୍ଟ ବଦଳିନାହିଁ।",
    "آرڈر نہیں دیا گیا۔ کارٹ تبدیل نہیں ہوا۔"
  ],
  "extra": [
    "This order requires an additional acknowledgement. Please review the current preview and use its confirmation controls.",
    "ఈ ఆర్డర్‌కు అదనపు అంగీకారం అవసరం. ప్రివ్యూను పరిశీలించి నిర్ధారణ నియంత్రణలను ఉపయోగించండి.",
    "इस ऑर्डर के लिए अतिरिक्त सहमति चाहिए। प्रीव्यू जाँचकर पुष्टि के नियंत्रण उपयोग करें।",
    "கூடுதல் ஒப்புதல் தேவை. தற்போதைய முன்னோட்டத்தைச் சரிபார்த்து அதன் உறுதிப்படுத்தல் கட்டுப்பாடுகளைப் பயன்படுத்தவும்.",
    "ಹೆಚ್ಚುವರಿ ಒಪ್ಪಿಗೆ ಅಗತ್ಯ. ಪ್ರಸ್ತುತ ಪೂರ್ವವೀಕ್ಷಣೆ ಪರಿಶೀಲಿಸಿ ಅದರ ದೃಢೀಕರಣ ನಿಯಂತ್ರಣಗಳನ್ನು ಬಳಸಿ.",
    "അധിക സമ്മതം ആവശ്യമാണ്. നിലവിലെ പ്രിവ്യൂ പരിശോധിച്ച് സ്ഥിരീകരണ നിയന്ത്രണങ്ങൾ ഉപയോഗിക്കുക.",
    "অতিরিক্ত সম্মতি প্রয়োজন। বর্তমান পূর্বরূপ দেখে তার নিশ্চিতকরণ নিয়ন্ত্রণ ব্যবহার করুন।",
    "अतिरिक्त संमती आवश्यक आहे. सध्याचे पूर्वावलोकन तपासा आणि त्यातील पुष्टीकरण नियंत्रण वापरा.",
    "વધારાની સંમતિ જરૂરી છે. હાલનું પૂર્વાવલોકન તપાસો અને તેના પુષ્ટિ નિયંત્રણો વાપરો.",
    "ਵਾਧੂ ਸਹਿਮਤੀ ਦੀ ਲੋੜ ਹੈ। ਮੌਜੂਦਾ ਪੂਰਵ-ਝਲਕ ਜਾਂਚੋ ਅਤੇ ਉਸ ਦੇ ਪੁਸ਼ਟੀ ਕੰਟਰੋਲ ਵਰਤੋ।",
    "ଅତିରିକ୍ତ ସମ୍ମତି ଆବଶ୍ୟକ। ବର୍ତ୍ତମାନର ପୂର୍ବାବଲୋକନ ଯାଞ୍ଚ କରି ନିଶ୍ଚିତକରଣ ନିୟନ୍ତ୍ରଣ ବ୍ୟବହାର କରନ୍ତୁ।",
    "اضافی رضامندی درکار ہے۔ موجودہ پیش منظر چیک کریں اور اس کے تصدیقی کنٹرول استعمال کریں۔"
  ],
  "placed": [
    "Your explicitly confirmed order was placed.",
    "మీరు స్పష్టంగా నిర్ధారించిన ఆర్డర్ చేయబడింది.",
    "आपका स्पष्ट रूप से पुष्टि किया गया ऑर्डर दिया गया।",
    "நீங்கள் வெளிப்படையாக உறுதிசெய்த ஆர்டர் செய்யப்பட்டது.",
    "ನೀವು ಸ್ಪಷ್ಟವಾಗಿ ದೃಢೀಕರಿಸಿದ ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ.",
    "നിങ്ങൾ വ്യക്തമായി സ്ഥിരീകരിച്ച ഓർഡർ നൽകി.",
    "আপনার স্পষ্টভাবে নিশ্চিত করা অর্ডারটি দেওয়া হয়েছে।",
    "तुम्ही स्पष्टपणे पुष्टी केलेली ऑर्डर दिली गेली आहे.",
    "તમે સ્પષ્ટપણે પુષ્ટિ કરેલો ઓર્ડર આપવામાં આવ્યો છે.",
    "ਤੁਹਾਡੇ ਵੱਲੋਂ ਸਪਸ਼ਟ ਤੌਰ 'ਤੇ ਪੁਸ਼ਟੀ ਕੀਤਾ ਆਰਡਰ ਦਿੱਤਾ ਗਿਆ ਹੈ।",
    "ଆପଣ ସ୍ପଷ୍ଟ ଭାବେ ନିଶ୍ଚିତ କରିଥିବା ଅର୍ଡର ହୋଇଛି।",
    "آپ کا واضح طور پر تصدیق کردہ آرڈر دیا گیا ہے۔"
  ],
  "placeUnverified": [
    "Order placement could not be verified. Review the execution result and order status.",
    "ఆర్డర్ చేయబడిందో ధృవీకరించలేకపోయాను. అమలు ఫలితం మరియు ఆర్డర్ స్థితి పరిశీలించండి.",
    "ऑर्डर की पुष्टि सत्यापित नहीं हो सकी। टूल परिणाम और स्थिति जाँचें।",
    "ஆர்டர் செய்யப்பட்டதைச் சரிபார்க்க முடியவில்லை. கருவி முடிவையும் ஆர்டர் நிலையையும் பாருங்கள்.",
    "ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಲಾಗಲಿಲ್ಲ. ಟೂಲ್ ಫಲಿತಾಂಶ ಮತ್ತು ಆರ್ಡರ್ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.",
    "ഓർഡർ നൽകിയെന്ന് ഉറപ്പാക്കാനായില്ല. ടൂൾ ഫലവും ഓർഡർ നിലയും പരിശോധിക്കുക.",
    "অর্ডার দেওয়া হয়েছে কি না যাচাই করা যায়নি। টুলের ফল ও অর্ডারের অবস্থা দেখুন।",
    "ऑर्डर दिली गेल्याची पडताळणी झाली नाही. साधनाचा निकाल आणि ऑर्डरची स्थिती तपासा.",
    "ઓર્ડર આપવામાં આવ્યો છે કે નહીં તે ચકાસી શકાયું નથી. ટૂલનું પરિણામ અને ઓર્ડરની સ્થિતિ તપાસો.",
    "ਆਰਡਰ ਦਿੱਤਾ ਗਿਆ ਹੈ ਜਾਂ ਨਹੀਂ, ਜਾਂਚ ਨਹੀਂ ਸਕੇ। ਟੂਲ ਦਾ ਨਤੀਜਾ ਅਤੇ ਆਰਡਰ ਦੀ ਸਥਿਤੀ ਜਾਂਚੋ।",
    "ଅର୍ଡର ହୋଇଛି କି ନାହିଁ ଯାଞ୍ଚ ହୋଇପାରିଲା ନାହିଁ। ଟୁଲ୍ ଫଳାଫଳ ଓ ଅର୍ଡର ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ।",
    "آرڈر دیے جانے کی تصدیق نہیں ہو سکی۔ ٹول کا نتیجہ اور آرڈر کی حالت چیک کریں۔"
  ],
  "actionFailed": [
    "Unable to complete this operation.",
    "ఈ చర్యను పూర్తి చేయలేకపోయాను.",
    "यह कार्रवाई पूरी नहीं हो सकी।",
    "செயலை நிறைவேற்ற முடியவில்லை.",
    "ಕಾರ್ಯ ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ.",
    "പ്രവർത്തനം പൂർത്തിയാക്കാനായില്ല.",
    "কাজটি সম্পূর্ণ করা যায়নি।",
    "कार्य पूर्ण करता आले नाही.",
    "કાર્ય પૂર્ણ થઈ શક્યું નથી.",
    "ਕਾਰਵਾਈ ਪੂਰੀ ਨਹੀਂ ਹੋ ਸਕੀ।",
    "କାର୍ଯ୍ୟ ପୂରଣ ହୋଇପାରିଲା ନାହିଁ।",
    "کارروائی مکمل نہیں ہو سکی۔"
  ],
  "added": [
    "{name} has been added to your cart.",
    "{name} మీ కార్ట్‌కు జోడించబడింది।",
    "{name} आपके कार्ट में जोड़ दिया गया है।",
    "{name} உங்கள் கூடையில் சேர்க்கப்பட்டது.",
    "{name} ನಿಮ್ಮ ಬುಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ.",
    "{name} നിങ്ങളുടെ കാർട്ടിൽ ചേർത്തു.",
    "{name} আপনার কার্টে যোগ হয়েছে।",
    "{name} तुमच्या कार्टमध्ये जोडले आहे.",
    "{name} તમારા કાર્ટમાં ઉમેરાયું છે.",
    "{name} ਤੁਹਾਡੇ ਕਾਰਟ ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ ਹੈ।",
    "{name} ଆପଣଙ୍କ କାର୍ଟକୁ ଯୋଡ଼ାଯାଇଛି।",
    "{name} آپ کے کارٹ میں شامل کر دیا گیا ہے۔"
  ],
  "confirmCompleted": [
    "The order confirmation request has completed.",
    "ఆర్డర్ నిర్ధారణ అభ్యర్థన పూర్తయింది.",
    "ऑर्डर पुष्टि का अनुरोध पूरा हुआ।",
    "ஆர்டர் உறுதிப்படுத்தல் கோரிக்கை முடிந்தது.",
    "ಆರ್ಡರ್ ದೃಢೀಕರಣ ಕೋರಿಕೆ ಪೂರ್ಣಗೊಂಡಿದೆ.",
    "ഓർഡർ സ്ഥിരീകരണ അഭ്യർത്ഥന പൂർത്തിയായി.",
    "অর্ডার নিশ্চিতকরণের অনুরোধ সম্পূর্ণ হয়েছে।",
    "ऑर्डर पुष्टीकरणाची विनंती पूर्ण झाली.",
    "ઓર્ડરની પુષ્ટિ કરવાની વિનંતી પૂર્ણ થઈ છે.",
    "ਆਰਡਰ ਪੁਸ਼ਟੀ ਦੀ ਬੇਨਤੀ ਪੂਰੀ ਹੋ ਗਈ।",
    "ଅର୍ଡର ନିଶ୍ଚିତକରଣ ଅନୁରୋଧ ପୂରଣ ହୋଇଛି।",
    "آرڈر کی تصدیق کی درخواست مکمل ہوئی۔"
  ],
  "refreshed": [
    "Order status refreshed.",
    "ఆర్డర్ స్థితి నవీకరించబడింది.",
    "ऑर्डर की स्थिति अपडेट हुई।",
    "ஆர்டர் நிலை புதுப்பிக்கப்பட்டது.",
    "ಆರ್ಡರ್ ಸ್ಥಿತಿ ನವೀಕರಿಸಲಾಗಿದೆ.",
    "ഓർഡർ നില പുതുക്കി.",
    "অর্ডারের অবস্থা হালনাগাদ করা হয়েছে।",
    "ऑर्डरची स्थिती अद्ययावत झाली.",
    "ઓર્ડરની સ્થિતિ અપડેટ થઈ છે.",
    "ਆਰਡਰ ਦੀ ਸਥਿਤੀ ਅੱਪਡੇਟ ਹੋ ਗਈ।",
    "ଅର୍ଡର ସ୍ଥିତି ଅପଡେଟ୍ ହୋଇଛି।",
    "آرڈر کی حالت اپ ڈیٹ ہوئی۔"
  ],
  "cancelCompleted": [
    "The cancellation request has completed.",
    "రద్దు అభ్యర్థన పూర్తయింది.",
    "रद्द करने का अनुरोध पूरा हुआ।",
    "ரத்து கோரிக்கை முடிந்தது.",
    "ರದ್ದತಿ ಕೋರಿಕೆ ಪೂರ್ಣಗೊಂಡಿದೆ.",
    "റദ്ദാക്കൽ അഭ്യർത്ഥന പൂർത്തിയായി.",
    "বাতিলের অনুরোধ সম্পূর্ণ হয়েছে।",
    "रद्द करण्याची विनंती पूर्ण झाली.",
    "રદ કરવાની વિનંતી પૂર્ણ થઈ છે.",
    "ਰੱਦ ਕਰਨ ਦੀ ਬੇਨਤੀ ਪੂਰੀ ਹੋ ਗਈ।",
    "ବାତିଲ ଅନୁରୋଧ ପୂରଣ ହୋଇଛି।",
    "منسوخی کی درخواست مکمل ہوئی۔"
  ],
  "chatError": [
    "Unable to process your request. Please try again.",
    "మీ అభ్యర్థన ప్రాసెస్ చేయలేకపోయాను. మళ్లీ ప్రయత్నించండి.",
    "आपका अनुरोध प्रोसेस नहीं हो सका। फिर प्रयास करें।",
    "கோரிக்கையைச் செயலாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "ಕೋರಿಕೆ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "അഭ്യർത്ഥന പ്രോസസ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
    "অনুরোধ প্রক্রিয়া করা যায়নি। আবার চেষ্টা করুন।",
    "विनंतीवर प्रक्रिया करता आली नाही. पुन्हा प्रयत्न करा.",
    "વિનંતી પર પ્રક્રિયા થઈ શકી નથી. ફરી પ્રયાસ કરો.",
    "ਬੇਨਤੀ ਪ੍ਰਕਿਰਿਆ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    "ଅନୁରୋଧ ପ୍ରକ୍ରିୟାକରଣ ହୋଇପାରିଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    "درخواست پر کارروائی نہیں ہو سکی۔ دوبارہ کوشش کریں۔"
  ],
  "balanced": [
    "Smart Balance preserves the original order of the matching options.",
    "స్మార్ట్ బ్యాలెన్స్ సరిపోయే ఎంపికల అసలు క్రమాన్ని ఉంచుతుంది.",
    "स्मार्ट बैलेंस मेल खाते विकल्पों का मूल क्रम बनाए रखता है।",
    "பொருந்தும் உணவுகளின் அசல் வரிசை பாதுகாக்கப்பட்டது.",
    "ಹೊಂದುವ ಆಯ್ಕೆಗಳ ಮೂಲ ಕ್ರಮ ಉಳಿಸಲಾಗಿದೆ.",
    "പൊരുത്തപ്പെടുന്ന തിരഞ്ഞെടുപ്പുകളുടെ ആദ്യ ക്രമം നിലനിർത്തി.",
    "মিলে যাওয়া খাবারের মূল ক্রম বজায় রাখা হয়েছে।",
    "जुळणाऱ्या पर्यायांचा मूळ क्रम कायम ठेवला आहे.",
    "મેળ ખાતી પસંદગીઓનો મૂળ ક્રમ જાળવ્યો છે.",
    "ਮੇਲ ਖਾਂਦੀਆਂ ਚੋਣਾਂ ਦਾ ਅਸਲੀ ਕ੍ਰਮ ਰੱਖਿਆ ਗਿਆ ਹੈ।",
    "ମେଳ ଖାଉଥିବା ବିକଳ୍ପର ମୂଳ କ୍ରମ ରଖାଯାଇଛି।",
    "مماثل انتخاب کی اصل ترتیب برقرار رکھی گئی ہے۔"
  ],
  "explain": [
    "{mode}: ranked returned matching options by {metric}. First option: {name}{details}.",
    "{mode}: సరిపోయే ఎంపికలు {metric} ఆధారంగా క్రమబద్ధీకరించబడ్డాయి. మొదటి ఎంపిక: {name}{details}.",
    "{mode}: मेल खाते विकल्प {metric} के अनुसार क्रमबद्ध हैं। पहला विकल्प: {name}{details}।",
    "{mode}: {metric} அடிப்படையில் வரிசைப்படுத்தப்பட்டது. முதல் தேர்வு: {name}{details}.",
    "{mode}: {metric} ಆಧಾರದಲ್ಲಿ ಕ್ರಮಗೊಳಿಸಲಾಗಿದೆ. ಮೊದಲ ಆಯ್ಕೆ: {name}{details}.",
    "{mode}: {metric} അനുസരിച്ച് ക്രമപ്പെടുത്തി. ആദ്യ തിരഞ്ഞെടുപ്പ്: {name}{details}.",
    "{mode}: {metric} অনুযায়ী সাজানো হয়েছে। প্রথম পছন্দ: {name}{details}।",
    "{mode}: {metric} नुसार क्रम लावला आहे. पहिला पर्याय: {name}{details}.",
    "{mode}: {metric} પ્રમાણે ક્રમમાં ગોઠવ્યું. પ્રથમ પસંદગી: {name}{details}.",
    "{mode}: {metric} ਦੇ ਆਧਾਰ 'ਤੇ ਕ੍ਰਮਬੱਧ। ਪਹਿਲੀ ਚੋਣ: {name}{details}।",
    "{mode}: {metric} ଅନୁସାରେ ସଜାଯାଇଛି। ପ୍ରଥମ ବିକଳ୍ପ: {name}{details}।",
    "{mode}: {metric} کے مطابق ترتیب دی گئی۔ پہلا انتخاب: {name}{details}۔"
  ],
  "missing": [
    "{mode}: {metric} is unavailable; retained original matching order.",
    "{mode}: {metric} అందుబాటులో లేదు; అసలు క్రమాన్ని ఉంచాను.",
    "{mode}: {metric} उपलब्ध नहीं है; मूल क्रम बनाए रखा।",
    "{mode}: {metric} கிடைக்கவில்லை; அசல் வரிசை பாதுகாக்கப்பட்டது.",
    "{mode}: {metric} ಲಭ್ಯವಿಲ್ಲ; ಮೂಲ ಕ್ರಮ ಉಳಿಸಲಾಗಿದೆ.",
    "{mode}: {metric} ലഭ്യമല്ല; ആദ്യ ക്രമം നിലനിർത്തി.",
    "{mode}: {metric} পাওয়া যায়নি; মূল ক্রম বজায় রাখা হয়েছে।",
    "{mode}: {metric} उपलब्ध नाही; मूळ क्रम कायम ठेवला आहे.",
    "{mode}: {metric} ઉપલબ્ધ નથી; મૂળ ક્રમ જાળવ્યો છે.",
    "{mode}: {metric} ਉਪਲਬਧ ਨਹੀਂ; ਅਸਲੀ ਕ੍ਰਮ ਰੱਖਿਆ ਗਿਆ ਹੈ।",
    "{mode}: {metric} ଉପଲବ୍ଧ ନାହିଁ; ମୂଳ କ୍ରମ ରଖାଯାଇଛି।",
    "{mode}: {metric} دستیاب نہیں؛ اصل ترتیب برقرار رکھی گئی۔"
  ],
  "priceMetric": [
    "listed price",
    "పేర్కొన్న ధర",
    "सूचीबद्ध कीमत",
    "பட்டியல் விலை",
    "ಪಟ್ಟಿಯ ಬೆಲೆ",
    "ലിസ്റ്റിലെ വില",
    "তালিকাভুক্ত মূল্য",
    "नोंदवलेली किंमत",
    "સૂચિમાં દર્શાવેલી કિંમત",
    "ਸੂਚੀ ਵਿੱਚ ਕੀਮਤ",
    "ତାଲିକାଭୁକ୍ତ ମୂଲ୍ୟ",
    "درج شدہ قیمت"
  ],
  "etaMetric": [
    "estimated delivery time",
    "అంచనా డెలివరీ సమయం",
    "अनुमानित डिलीवरी समय",
    "மதிப்பிடப்பட்ட விநியோக நேரம்",
    "ಅಂದಾಜು ವಿತರಣಾ ಸಮಯ",
    "കണക്കാക്കിയ ഡെലിവറി സമയം",
    "আনুমানিক ডেলিভারির সময়",
    "अंदाजे वितरण वेळ",
    "અંદાજિત ડિલિવરી સમય",
    "ਅਨੁਮਾਨਿਤ ਡਿਲੀਵਰੀ ਸਮਾਂ",
    "ଆନୁମାନିକ ଡେଲିଭରି ସମୟ",
    "متوقع ڈیلیوری کا وقت"
  ],
  "ratingMetric": [
    "listed rating",
    "పేర్కొన్న రేటింగ్",
    "सूचीबद्ध रेटिंग",
    "பட்டியல் மதிப்பீடு",
    "ಪಟ್ಟಿಯ ರೇಟಿಂಗ್",
    "ലിസ്റ്റിലെ റേറ്റിങ്",
    "তালিকাভুক্ত রেটিং",
    "नोंदवलेले रेटिंग",
    "સૂચિમાં દર્શાવેલું રેટિંગ",
    "ਸੂਚੀ ਵਿੱਚ ਰੇਟਿੰਗ",
    "ତାଲିକାଭୁକ୍ତ ରେଟିଂ",
    "درج شدہ ریٹنگ"
  ],
  "budgetMode": [
    "Budget Saver",
    "బడ్జెట్ సేవర్",
    "बजट सेवर",
    "செலவு சிக்கனம்",
    "ಬಜೆಟ್ ಉಳಿತಾಯ",
    "ബജറ്റ് ലാഭം",
    "বাজেট সাশ্রয়",
    "बजेट बचत",
    "બજેટ બચત",
    "ਬਜਟ ਬਚਤ",
    "ବଜେଟ୍ ସଞ୍ଚୟ",
    "بجٹ کی بچت"
  ],
  "expressMode": [
    "Express Delivery",
    "వేగవంతమైన డెలివరీ",
    "एक्सप्रेस डिलीवरी",
    "விரைவு விநியோகம்",
    "ತ್ವರಿತ ವಿತರಣೆ",
    "വേഗത്തിലുള്ള ഡെലിവറി",
    "দ্রুত ডেলিভারি",
    "जलद वितरण",
    "ઝડપી ડિલિવરી",
    "ਤੇਜ਼ ਡਿਲੀਵਰੀ",
    "ଦ୍ରୁତ ଡେଲିଭରି",
    "تیز ڈیلیوری"
  ],
  "ratedMode": [
    "Top Rated",
    "అత్యధిక రేటింగ్",
    "टॉप रेटेड",
    "சிறந்த மதிப்பீடு",
    "ಉತ್ತಮ ರೇಟಿಂಗ್",
    "മികച്ച റേറ്റിങ്",
    "সেরা রেটিং",
    "सर्वोत्तम रेटिंग",
    "શ્રેષ્ઠ રેટિંગ",
    "ਸਭ ਤੋਂ ਵਧੀਆ ਰੇਟਿੰਗ",
    "ସର୍ବୋତ୍ତମ ରେଟିଂ",
    "بہترین ریٹنگ"
  ],
  "readAloud": [
    "Read aloud",
    "చదివి వినిపించు",
    "पढ़कर सुनाएँ",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud",
    "Read aloud"
  ],
  "stopReading": [
    "Stop reading",
    "చదవడం ఆపు",
    "पढ़ना रोकें",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading",
    "Stop reading"
  ],
  "speechUnavailable": [
    "No matching reading voice is available on this device.",
    "ఈ పరికరంలో సరిపోయే చదివే వాయిస్ అందుబాటులో లేదు.",
    "इस डिवाइस पर उपयुक्त पढ़ने की आवाज़ उपलब्ध नहीं है।",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device.",
    "No matching reading voice is available on this device."
  ],
  "speechFailed": [
    "Unable to read this reply aloud.",
    "ఈ జవాబును చదివి వినిపించలేకపోయాను.",
    "इस उत्तर को पढ़कर नहीं सुना सके।",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud.",
    "Unable to read this reply aloud."
  ],
  "voiceUnsupportedLocale": [
    "Voice language availability depends on your browser and device.",
    "వాయిస్ భాషల లభ్యత మీ బ్రౌజర్ మరియు పరికరంపై ఆధారపడి ఉంటుంది.",
    "वॉइस भाषा की उपलब्धता आपके ब्राउज़र और डिवाइस पर निर्भर है।",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device.",
    "Voice language availability depends on your browser and device."
  ]
}

export function genieText(language, key, values = {}) {
  const index = VOICE_LANGUAGES.findIndex(item=>item.value===language)
  const template = phrases[key]?.[index] || phrases[key]?.[0] || key
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''))
}
export function localizedModelReply(reply, language, intent) {
  if (typeof reply === 'string' && reply.trim()) {
    const expected=language==='mr'?'hi':language
    if(detectScript(reply)===expected) return reply
  }
  return genieText(language, intent === 'clarify' ? 'clarify' : 'help')
}
export function localizeActionMessage(language, message) {
  const keys = {
    'The order confirmation request has completed.':'confirmCompleted',
    'Here is the latest recorded order status.':'tracking',
    'Order status refreshed.':'refreshed',
    'The cancellation request has completed.':'cancelCompleted',
  }
  if (keys[message]) return genieText(language, keys[message])
  const added=message.match(/^(.*?) has been added to your cart\.$/)
  return added ? genieText(language,'added',{name:added[1]}) : message
}
