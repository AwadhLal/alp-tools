import { BRAND_INFO, getActiveTools } from '@alp-tools/shared';

export const FAQ_UI_COPY = {
  en: {
    badge: 'Help Center',
    title: 'Frequently Asked Questions',
    subtitle:
      'Find clear, accurate answers about ALP Tools utilities, file privacy, 5 MB upload limits, AI quotas, accounts, and support.',
    searchPlaceholder: 'Search questions or keywords (e.g. privacy, PDF, 5 MB, AI)...',
    searchAriaLabel: 'Search frequently asked questions',
    clearSearch: 'Clear',
    allCategory: 'All Questions',
    showingCount: (count, total) => `Showing ${count} of ${total} questions`,
    emptyTitle: 'No matching questions found',
    emptyDescription: 'Try another keyword or clear your category filter to browse all questions.',
    resetFilters: 'Show All Questions',
    supportTitle: 'Still need help?',
    supportDescription:
      'Send a bug report, tool suggestion, or general inquiry through our contact form or check subsystem status.',
    contactCta: 'Contact Support',
    statusCta: 'View System Status',
  },
  hi: {
    badge: 'सहायता केंद्र',
    title: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
    subtitle:
      'ALP Tools के उपयोग, फ़ाइल गोपनीयता, 5 MB अपलोड सीमा, AI कोटा, खाता सुरक्षा और सहायता से जुड़े सटीक उत्तर पढ़ें।',
    searchPlaceholder: 'प्रश्न या कीवर्ड खोजें (जैसे privacy, PDF, 5 MB, AI)...',
    searchAriaLabel: 'अक्सर पूछे जाने वाले प्रश्न खोजें',
    clearSearch: 'साफ़ करें',
    allCategory: 'सभी प्रश्न',
    showingCount: (count, total) => `${total} में से ${count} प्रश्न दिख रहे हैं`,
    emptyTitle: 'कोई मिलता-जुलता प्रश्न नहीं मिला',
    emptyDescription: 'कृपया कोई अन्य शब्द खोजें या सभी प्रश्न देखने के लिए फ़िल्टर रीसेट करें।',
    resetFilters: 'सभी प्रश्न दिखाएँ',
    supportTitle: 'क्या आपको अभी भी सहायता चाहिए?',
    supportDescription:
      'बग रिपोर्ट करने, नया टूल सुझाने या सहायता के लिए हमारे संपर्क पेज पर संदेश भेजें या सिस्टम स्टेटस देखें।',
    contactCta: 'सपोर्ट से संपर्क करें',
    statusCta: 'सिस्टम स्टेटस देखें',
  },
};

export function getFaqData(lang = 'en') {
  const isHi = String(lang).startsWith('hi');
  const activeCount = getActiveTools().length;
  const maxMb = 5;

  const categories = [
    { id: 'general', name: isHi ? 'सामान्य' : 'General' },
    { id: 'account', name: isHi ? 'खाता और प्रमाणीकरण' : 'Account and Authentication' },
    { id: 'pdf-image', name: isHi ? 'PDF और इमेज टूल्स' : 'PDF and Image Tools' },
    { id: 'ai', name: isHi ? 'AI टूल्स' : 'AI Tools' },
    { id: 'privacy', name: isHi ? 'गोपनीयता और सुरक्षा' : 'Privacy and Security' },
    { id: 'payments', name: isHi ? 'भुगतान और प्लान्स' : 'Payments and Plans' },
    { id: 'support', name: isHi ? 'तकनीकी सहायता' : 'Technical Support' },
  ];

  const items = isHi
    ? [
        // General (6)
        {
          id: 'what-is-alp',
          category: 'general',
          q: 'ALP Tools क्या है?',
          a: `ALP Tools एक ऑल-इन-वन डिजिटल यूटिलिटी प्लेटफ़ॉर्म है जो ${BRAND_INFO.tagline} के उद्देश्य से PDF, इमेज, छात्र गणना, डेवलपर, दैनिक उपयोगिता, बिज़नेस और AI टूल्स को एक वेबसाइट पर उपलब्ध कराता है।`,
        },
        {
          id: 'who-can-use',
          category: 'general',
          q: 'ALP Tools का उपयोग कौन कर सकता है?',
          a: 'छात्र, डेवलपर्स, पेशेवर, छोटे व्यवसाय और सामान्य इंटरनेट उपयोगकर्ता इसका उपयोग कर सकते हैं। अधिकांश ब्राउज़र-साइड टूल्स बिना लॉगिन के तुरंत चलते हैं।',
        },
        {
          id: 'is-free',
          category: 'general',
          q: 'क्या ALP Tools मुफ़्त है?',
          a: 'हाँ। सभी बुनियादी क्लाइंट-साइड टूल्स, कैलकुलेटर, PDF/इमेज टूल्स और डेवलपर यूटिलिटीज़ Free टियर में बिना किसी भुगतान के उपलब्ध हैं। AI टूल्स के लिए लॉगिन और दैनिक सीमा लागू होती है।',
        },
        {
          id: 'how-many-tools',
          category: 'general',
          q: 'प्लेटफ़ॉर्म पर कुल कितने टूल्स उपलब्ध हैं?',
          a: `वर्तमान में सात श्रेणियों (PDF, Image, Student, Developer, Daily Utility, Business और AI) में ${activeCount} सक्रिय टूल्स उपलब्ध हैं।`,
        },
        {
          id: 'when-launched',
          category: 'general',
          q: 'ALP Tools कब लॉन्च हुआ था?',
          a: `ALP Tools को आधिकारिक रूप से ${BRAND_INFO.launchDate} (Version ${BRAND_INFO.initialVersion}) को सार्वजनिक रूप से लॉन्च किया गया था।`,
        },
        {
          id: 'who-developed',
          category: 'general',
          q: 'ALP Tools को किसने विकसित किया है?',
          a: `ALP Tools की स्थापना और विकास भारत में ${BRAND_INFO.founderName} द्वारा किया गया है।`,
        },

        // Account and Authentication (6)
        {
          id: 'is-registration-required',
          category: 'account',
          q: 'क्या टूल्स उपयोग करने के लिए रजिस्ट्रेशन ज़रूरी है?',
          a: 'नहीं। क्लाइंट-साइड PDF, इमेज, छात्र, डेवलपर और दैनिक कैलकुलेटर टूल्स बिना खाते के उपयोग किए जा सकते हैं। पसंदीदा टूल्स सेव करने, इतिहास देखने, बिज़नेस रिकॉर्ड रखने और AI टूल्स चलाने के लिए लॉगिन आवश्यक है।',
        },
        {
          id: 'how-create-account',
          category: 'account',
          q: 'मैं नया खाता कैसे बना सकता हूँ?',
          a: 'Sign Up (/register) पेज पर जाएँ, अपना नाम, ईमेल और कम से कम 8 अक्षरों का पासवर्ड दर्ज करें, शर्तों से सहमत हों और Create Account पर क्लिक करें। ईमेल सेवा सक्रिय होने पर सत्यापन लिंक भेजा जाता है।',
        },
        {
          id: 'sign-in-google',
          category: 'account',
          q: 'क्या मैं Google से साइन इन कर सकता हूँ?',
          a: 'हाँ, जब सर्वर पर Google OAuth कॉन्फ़िगर होता है, तब Login और Register पेज पर Continue with Google बटन सक्रिय रहता है और सत्यापित ईमेल के साथ PKCE लॉगिन करता है।',
        },
        {
          id: 'reset-password',
          category: 'account',
          q: 'मैं अपना पासवर्ड कैसे रीसेट कर सकता हूँ?',
          a: 'लॉगिन पेज पर Forgot password? (/forgot-password) चुनें और अपना पंजीकृत ईमेल दर्ज करें। यदि खाता सक्रिय है और ईमेल सेवा उपलब्ध है, तो समयबद्ध वन-टाइम रीसेट लिंक भेजा जाएगा।',
        },
        {
          id: 'manage-account',
          category: 'account',
          q: 'मैं अपने खाते और सेशन को कैसे मैनेज कर सकता हूँ?',
          a: 'लॉगिन के बाद Dashboard में Profile & Data (/dashboard/profile) से प्रोफ़ाइल अपडेट व JSON डेटा एक्सपोर्ट कर सकते हैं, और Security & Sessions (/dashboard/security) से सक्रिय डिवाइस सेशन या पासवर्ड बदल सकते हैं।',
        },
        {
          id: 'what-is-mfa',
          category: 'account',
          q: 'टू-फैक्टर ऑथेंटिकेशन (2FA / TOTP MFA) क्या है?',
          a: 'यह ऑथेंटिकेटर ऐप आधारित 6-अंकीय सुरक्षा सत्यापन और 8 वन-टाइम रिकवरी कोड प्रदान करता है। सामान्य उपयोगकर्ताओं के लिए यह सुरक्षा विकल्प है, जबकि ADMIN और SUPER_ADMIN खातों के लिए अनिवार्य है।',
        },

        // PDF and Image Tools (6)
        {
          id: 'supported-formats',
          category: 'pdf-image',
          q: 'कौन-कौन से फ़ाइल फ़ॉर्मेट सपोर्ट किए जाते हैं?',
          a: 'टूल के अनुसार .pdf, .jpg/.jpeg, .png और .webp फ़ॉर्मेट सपोर्ट किए जाते हैं। प्रत्येक टूल पेज पर स्वीकार्य MIME फ़ॉर्मेट और आकार सीमा स्पष्ट रूप से दिखाई जाती है।',
        },
        {
          id: 'max-upload-size',
          category: 'pdf-image',
          q: 'अधिकतम फ़ाइल अपलोड सीमा कितनी है?',
          a: `फ़ाइल प्रोसेसिंग टूल्स पर वर्तमान अधिकतम सीमा प्रति फ़ाइल ${maxMb} MB रखी गई है ताकि तेज़ प्रोसेसिंग और फ्री-टियर सर्वर स्थिरता बनी रहे।`,
        },
        {
          id: 'how-compress-pdf',
          category: 'pdf-image',
          q: 'मैं PDF फ़ाइल को कैसे कम्प्रेस कर सकता हूँ?',
          a: 'Compress PDF (/tools/pdf/compress-pdf) खोलें, 5 MB तक की PDF अपलोड करें, Low/Medium/High विकल्प चुनें और परिणाम डाउनलोड करें। टूल वास्तविक मूल और नए आकार का अंतर दिखाता है।',
        },
        {
          id: 'protect-unlock-pdf',
          category: 'pdf-image',
          q: 'क्या मैं PDF पर पासवर्ड लगा या हटा सकता हूँ?',
          a: 'हाँ। Protect PDF (/tools/pdf/protect-pdf) AES-256 एन्क्रिप्शन जोड़ता है और Unlock PDF (/tools/pdf/unlock-pdf) सही अधिकृत पासवर्ड देने पर पासवर्ड हटाता है। पासवर्ड कभी सेव या लॉग नहीं किए जाते।',
        },
        {
          id: 'how-bg-remover',
          category: 'pdf-image',
          q: 'बैकग्राउंड रिमूवर कैसे काम करता है?',
          a: 'Background Remover (/tools/image/background-remover) आइसोलेटेड प्रोसेसिंग वर्कर में u2netp.onnx सेगमेंटेशन मॉडल का उपयोग करके पारदर्शी RGBA PNG बनाता है। मेमोरी सीमा के लिए 3072 px से बड़ी छवियाँ अनुपात में स्केल की जाती हैं।',
        },
        {
          id: 'why-processing-fail',
          category: 'pdf-image',
          q: 'मेरी फ़ाइल प्रोसेसिंग क्यों फेल हो रही है?',
          a: `सामान्य कारणों में ${maxMb} MB से बड़ी फ़ाइल, गलत फ़ाइल सिग्नेचर, Merge/Split/Compress में पहले से पासवर्ड-सुरक्षित PDF देना, गलत पासवर्ड, या फ्री-टियर सर्वर के कोल्ड स्टार्ट में अधिक समय लगना शामिल है।`,
        },

        // AI Tools (5)
        {
          id: 'how-ai-works',
          category: 'ai',
          q: 'AI टूल्स कैसे काम करते हैं?',
          a: 'आपकी स्पष्ट गोपनीयता सहमति के बाद आपका इनपुट HTTPS के माध्यम से बैकएंड API पर भेजा जाता है, जो कॉन्फ़िगर किए गए Gemini API (gemini-3.5-flash-lite) से उत्तर प्राप्त करता है। API कुंजी कभी ब्राउज़र में उजागर नहीं होती।',
        },
        {
          id: 'are-ai-free',
          category: 'ai',
          q: 'क्या AI टूल्स मुफ़्त हैं?',
          a: 'हाँ, लॉगिन किए हुए Free उपयोगकर्ता दैनिक कोटा सीमा के भीतर सभी 8 AI टूल्स का मुफ़्त उपयोग कर सकते हैं।',
        },
        {
          id: 'ai-daily-limits',
          category: 'ai',
          q: 'क्या AI टूल्स पर दैनिक उपयोग सीमा (Quota) है?',
          a: 'हाँ। वर्तमान में प्रति दिन Free प्लान पर 15, Pro पर 150 और Business प्लान पर 500 AI अनुरोधों की सीमा है, साथ ही प्रति मिनट 15 अनुरोध की रेट लिमिट लागू है।',
        },
        {
          id: 'why-ai-unavailable',
          category: 'ai',
          q: 'कोई AI टूल अस्थायी रूप से अनुपलब्ध क्यों हो सकता है?',
          a: 'यदि आपका दैनिक AI कोटा समाप्त हो गया हो, रेट लिमिट लागू हो गई हो, या अपस्ट्रीम Gemini प्रदाता पर अस्थायी भार/कोटा सीमा हो, तो अनुरोध रुक सकता है।',
        },
        {
          id: 'ai-accuracy',
          category: 'ai',
          q: 'क्या AI द्वारा जनरेट किए गए परिणाम हमेशा सटीक होते हैं?',
          a: 'नहीं। AI ड्राफ्ट, अनुवाद, ग्रामर सुधार और रिज़्यूमे विश्लेषण केवल सहायक अनुमान हैं (आधिकारिक ATS स्कोर या कानूनी/पेशेवर सलाह नहीं)। उपयोग से पहले हमेशा समीक्षा करें।',
        },

        // Privacy and Security (5)
        {
          id: 'files-uploaded-server',
          category: 'privacy',
          q: 'क्या मेरी फ़ाइलें सर्वर पर अपलोड होती हैं?',
          a: 'यह टूल के प्रकार पर निर्भर करता है। प्रत्येक टूल पेज पर साफ़ लिखा होता है कि वह ब्राउज़र में स्थानीय रूप से चलता है या सर्वर प्रोसेसिंग का उपयोग करता है। केवल Compress/Protect/Unlock PDF, Background Remover, Business क्लाउड सेव और AI प्रॉम्प्ट सर्वर पर भेजे जाते हैं।',
        },
        {
          id: 'which-tools-local',
          category: 'privacy',
          q: 'कौन से टूल्स फ़ाइलों को स्थानीय रूप से ब्राउज़र में प्रोसेस करते हैं?',
          a: 'PDF Merge, Split, Rotate, JPG to PDF, PDF to JPG, Image Compressor, Resizer, Cropper, Converter, Passport Photo Maker, Signature Resizer, Image to Text (OCR), सभी छात्र/डेवलपर टूल्स और कैलकुलेटर सीधे आपके ब्राउज़र में चलते हैं।',
        },
        {
          id: 'file-retention',
          category: 'privacy',
          q: 'अपलोड की गई फ़ाइलें सर्वर पर कितने समय तक रखी जाती हैं?',
          a: 'आइसोलेटेड वर्कर अस्थायी डायरेक्टरी प्रोसेसिंग पूरी होते ही तुरंत हटा दी जाती है। PDF पासवर्ड और कच्चे AI प्रॉम्प्ट लॉग में सेव नहीं किए जाते। सेशन और उपयोग लॉग TTL इंडेक्स से स्वतः समाप्त होते हैं।',
        },
        {
          id: 'how-info-protected',
          category: 'privacy',
          q: 'मेरी व्यक्तिगत जानकारी की सुरक्षा कैसे की जाती है?',
          a: 'HTTPS ट्रांसपोर्ट, bcrypt पासवर्ड हैशिंग, HttpOnly रीफ़्रेश कुकीज़, CSRF हेडर जांच, AES-256-GCM एन्क्रिप्टेड MFA सीक्रेट्स और प्रत्येक निजी रिकॉर्ड पर उपयोगकर्ता-स्तरीय स्वामित्व जांच लागू है।',
        },
        {
          id: 'account-deletion',
          category: 'privacy',
          q: 'मैं अपने खाते या डेटा को हटाने का अनुरोध कैसे कर सकता हूँ?',
          a: 'आप लॉगिन करके Dashboard → Profile (/dashboard/profile) से अपना डेटा JSON के रूप में डाउनलोड कर सकते हैं और Security (/dashboard/security) से स्वयं अपना खाता स्थायी रूप से डिलीट कर सकते हैं, या Contact पेज से संपर्क कर सकते हैं।',
        },

        // Payments and Plans (5)
        {
          id: 'free-vs-premium',
          category: 'payments',
          q: 'Free और प्रीमियम प्लान्स में क्या अंतर है?',
          a: 'Free (₹0/माह) में सभी क्लाइंट-साइड टूल्स और 15 AI अनुरोध/दिन मिलते हैं; Pro (₹99/माह) में 150 AI अनुरोध/दिन और विज्ञापन-मुक्त अनुभव परिभाषित है; Business (₹299/माह) में 500 AI अनुरोध/दिन व पूर्ण Business Workspace रिपोर्टिंग परिभाषित है।',
        },
        {
          id: 'payment-methods',
          category: 'payments',
          q: 'कौन-से भुगतान तरीके सपोर्ट किए जाते हैं?',
          a: 'भुगतान एकीकरण के लिए Razorpay का उपयोग किया जाता है, जो वर्तमान में केवल टेस्ट मोड (Test Mode) में संचालित है। लाइव वाणिज्यिक भुगतान अभी सक्रिय नहीं हैं।',
        },
        {
          id: 'how-upgrade',
          category: 'payments',
          q: 'मैं अपना प्लान कैसे अपग्रेड कर सकता हूँ?',
          a: 'लॉगिन करने के बाद Pricing (/pricing) पेज देखें। लाइव चेकआउट केवल तभी सक्रिय किया जाएगा जब भुगतान नीतियों और वेबहुक सत्यापन को अंतिम स्वीकृति मिल जाएगी।',
        },
        {
          id: 'failed-payment',
          category: 'payments',
          q: 'यदि कोई भुगतान असफल हो जाए तो क्या होता है?',
          a: 'असफल भुगतान से कोई प्लान सक्रिय नहीं होता। दोहरी कटौती या त्रुटि होने पर कृपया अपनी ऑर्डर आईडी के साथ Contact (/contact) पेज पर संपर्क करें।',
        },
        {
          id: 'refund-policy',
          category: 'payments',
          q: 'रिफ़ंड पॉलिसी क्या है?',
          a: 'कृपया Refund Policy (/refund-policy) पेज पढ़ें। ड्राफ्ट नीति में सब्सक्रिप्शन रद्दीकरण और दोहरे/गलत शुल्क की समीक्षा शामिल है; अंतिम वाणिज्यिक समय-सीमा लाइव भुगतान शुरू होने से पहले तय की जाएगी।',
        },

        // Technical Support (6)
        {
          id: 'why-slow',
          category: 'support',
          q: 'वेबसाइट या कोई टूल धीरे क्यों लोड हो रहा है?',
          a: 'मुफ़्त होस्टिंग पर बैकएंड और वर्कर सेवाएँ 15 मिनट निष्क्रिय रहने पर स्लीप मोड में चली जाती हैं, जिससे पहले अनुरोध पर लगभग 30–60 सेकंड का कोल्ड स्टार्ट लग सकता है। बड़े ब्राउज़र WASM/PDF टूल्स भी पहली बार खुलने पर एसेट लोड करते हैं।',
        },
        {
          id: 'supported-browsers',
          category: 'support',
          q: 'कौन-से वेब ब्राउज़र सपोर्ट किए जाते हैं?',
          a: 'JavaScript, Canvas, Web Crypto और WebAssembly सपोर्ट करने वाले आधुनिक Chrome, Firefox, Edge और Safari के नवीनतम संस्करण।',
        },
        {
          id: 'mobile-support',
          category: 'support',
          q: 'क्या मैं मोबाइल फ़ोन पर ALP Tools का उपयोग कर सकता हूँ?',
          a: 'हाँ। इंटरफ़ेस मोबाइल, टैबलेट और डेस्कटॉप स्क्रीन के लिए रिस्पॉन्सिव है और PWA के रूप में इंस्टॉल किया जा सकता है। बड़े फ़ाइल कार्यों की गति आपके फ़ोन की RAM पर निर्भर करती है।',
        },
        {
          id: 'report-bug',
          category: 'support',
          q: 'मैं किसी बग की रिपोर्ट कैसे करूँ?',
          a: 'Contact (/contact) पेज पर टूल का नाम, ब्राउज़र विवरण और समस्या लिखकर भेजें। आप पहले System Status (/status) पर सेवाओं की स्थिति भी देख सकते हैं।',
        },
        {
          id: 'request-tool',
          category: 'support',
          q: 'मैं नया टूल जोड़ने का अनुरोध कैसे कर सकता हूँ?',
          a: 'Contact (/contact) पेज के माध्यम से अपने आवश्यक टूल का विवरण और उपयोग केस भेजें।',
        },
        {
          id: 'contact-support',
          category: 'support',
          q: 'मैं सपोर्ट टीम से कैसे संपर्क कर सकता हूँ?',
          a: 'आप Contact Us (/contact) फ़ॉर्म भरकर या वहाँ प्रदर्शित आधिकारिक सपोर्ट ईमेल के माध्यम से सीधे संपर्क कर सकते हैं।',
        },
      ]
    : [
        // General (6)
        {
          id: 'what-is-alp',
          category: 'general',
          q: 'What is ALP Tools?',
          a: `ALP Tools (${BRAND_INFO.tagline}) is an all-in-one digital utility platform bringing PDF, image, student, developer, daily utility, business, and AI tools together on one website.`,
        },
        {
          id: 'who-can-use',
          category: 'general',
          q: 'Who can use ALP Tools?',
          a: 'Students, developers, professionals, small businesses, and everyday web users can use ALP Tools directly from desktop or mobile browsers.',
        },
        {
          id: 'is-free',
          category: 'general',
          q: 'Is ALP Tools free?',
          a: 'Yes. All client-side tools, calculators, PDF/image utilities, and developer tools are free to use on the Free tier without a paid subscription. Signed-in AI requests are subject to daily limits.',
        },
        {
          id: 'how-many-tools',
          category: 'general',
          q: 'How many tools are available?',
          a: `ALP Tools currently offers ${activeCount} active tools across seven categories: PDF, Image, Student, Developer, Daily Utility, Business, and AI.`,
        },
        {
          id: 'when-launched',
          category: 'general',
          q: 'When was ALP Tools launched?',
          a: `ALP Tools was officially launched on ${BRAND_INFO.launchDate} with Version ${BRAND_INFO.initialVersion} (Initial Public Release).`,
        },
        {
          id: 'who-developed',
          category: 'general',
          q: 'Who developed ALP Tools?',
          a: `ALP Tools is founded and developed by ${BRAND_INFO.founderName} in ${BRAND_INFO.countryOfOrigin}.`,
        },

        // Account and Authentication (6)
        {
          id: 'is-registration-required',
          category: 'account',
          q: 'Is registration required?',
          a: 'No registration is needed for browser-side tools and calculators. An account is required to save favorites, sync tool history, store Business Workspace records, or run AI tools.',
        },
        {
          id: 'how-create-account',
          category: 'account',
          q: 'How do I create an account?',
          a: 'Open the Sign Up (/register) page, enter your full name, email, and an 8+ character password, accept the Terms & Privacy Policy, and submit. When email delivery is active, a verification link is sent to your inbox.',
        },
        {
          id: 'sign-in-google',
          category: 'account',
          q: 'Can I sign in with Google?',
          a: 'Yes. When Google OAuth credentials are configured on the server, the Continue with Google button is enabled on /login and /register using PKCE and verified email checks.',
        },
        {
          id: 'reset-password',
          category: 'account',
          q: 'How do I reset my password?',
          a: 'Click Forgot password? on /login (or go to /forgot-password) and submit your email. If a matching active account exists and email delivery is configured, a one-time expiring reset link is emailed.',
        },
        {
          id: 'manage-account',
          category: 'account',
          q: 'How do I manage my account?',
          a: 'Sign in to access your Dashboard: update your profile or export your data in JSON at /dashboard/profile, and update passwords, revoke active device sessions, or delete your account at /dashboard/security.',
        },
        {
          id: 'what-is-mfa',
          category: 'account',
          q: 'What is two-factor authentication?',
          a: 'ALP Tools implements RFC-compatible TOTP authenticator app MFA plus 8 hashed one-time recovery codes. Users can enroll from /dashboard/security, and TOTP MFA is mandatory for ADMIN and SUPER_ADMIN accounts.',
        },

        // PDF and Image Tools (6)
        {
          id: 'supported-formats',
          category: 'pdf-image',
          q: 'What file formats are supported?',
          a: 'Depending on the tool, ALP Tools supports PDF (.pdf) and common image formats (.jpg/.jpeg, .png, .webp). Every tool displays its accepted MIME types directly above the upload area.',
        },
        {
          id: 'max-upload-size',
          category: 'pdf-image',
          q: 'What is the maximum upload size?',
          a: `To ensure fast responses and reliable performance on free-tier infrastructure, file processing tools enforce a ${maxMb} MB per-file upload limit.`,
        },
        {
          id: 'how-compress-pdf',
          category: 'pdf-image',
          q: 'How do I compress a PDF?',
          a: `Open Compress PDF (/tools/pdf/compress-pdf), upload an unencrypted PDF up to ${maxMb} MB, select Low, Medium, or High compression, and download the output along with the exact original vs. processed byte comparison.`,
        },
        {
          id: 'protect-unlock-pdf',
          category: 'pdf-image',
          q: 'Can I protect or unlock a PDF?',
          a: 'Yes. Protect PDF (/tools/pdf/protect-pdf) applies AES-256 encryption using your chosen password, and Unlock PDF (/tools/pdf/unlock-pdf) removes encryption when you supply the valid authorized password. Passwords are never stored or logged.',
        },
        {
          id: 'how-bg-remover',
          category: 'pdf-image',
          q: 'How does background removal work?',
          a: 'Background Remover (/tools/image/background-remover) runs the u2netp.onnx segmentation model in the isolated processing worker to output a transparent RGBA PNG (images larger than 3072 px are proportionally resized to fit free-tier memory).',
        },
        {
          id: 'why-processing-fail',
          category: 'pdf-image',
          q: 'Why is my file processing failing?',
          a: `Common reasons include files larger than ${maxMb} MB, invalid file signatures, uploading an already-encrypted PDF to Merge/Split/Rotate/Compress, entering an incorrect PDF password, or a free-tier worker waking from sleep (~30–60s).`,
        },

        // AI Tools (5)
        {
          id: 'how-ai-works',
          category: 'ai',
          q: 'How do AI tools work?',
          a: 'After you confirm privacy consent, only the text you submit is sent over HTTPS to our backend API, which calls the configured Gemini API model (gemini-3.5-flash-lite). API keys remain strictly on the backend.',
        },
        {
          id: 'are-ai-free',
          category: 'ai',
          q: 'Are AI tools free?',
          a: 'Yes. Signed-in Free tier users can access all 8 AI tools within the daily request quota.',
        },
        {
          id: 'ai-daily-limits',
          category: 'ai',
          q: 'Are there daily usage limits?',
          a: 'Yes. Daily AI quotas are 15 requests/day on the Free plan, 150/day on Pro, and 500/day on Business, alongside a 15 requests/minute per-IP rate limit and upstream Gemini free-tier quota limits.',
        },
        {
          id: 'why-ai-unavailable',
          category: 'ai',
          q: 'Why is an AI tool temporarily unavailable?',
          a: 'AI requests can stop temporarily if your daily quota is exhausted, the per-minute rate limit is triggered, or the upstream Gemini provider hits a temporary outage or free-tier quota cap.',
        },
        {
          id: 'ai-accuracy',
          category: 'ai',
          q: 'Are AI-generated results always accurate?',
          a: 'No. AI-generated drafts, grammar edits, translations, and heuristic resume scores are assistive estimates—not guaranteed employer ATS results or legal/professional advice—and should always be reviewed.',
        },

        // Privacy and Security (5)
        {
          id: 'files-uploaded-server',
          category: 'privacy',
          q: 'Are my files uploaded to a server?',
          a: 'Only tools labeled as requiring server processing upload payloads over HTTPS: Compress PDF, Protect PDF, Unlock PDF, Background Remover, optional Business Workspace cloud saves, and AI text prompts. Client-side tools do not upload your files.',
        },
        {
          id: 'which-tools-local',
          category: 'privacy',
          q: 'Which tools process files locally?',
          a: 'Merge PDF, Split PDF, Rotate PDF, JPG to PDF, PDF to JPG, Image Compressor, Resizer, Cropper, Converter, Passport Photo Maker, Signature Resizer, Image to Text (OCR), all Student & Developer tools, and Utility calculators run locally in your browser.',
        },
        {
          id: 'file-retention',
          category: 'privacy',
          q: 'How long are uploaded files retained?',
          a: 'Isolated worker jobs run inside ephemeral temporary directories that are deleted immediately upon completion. PDF passwords and raw AI prompts are never stored in logs, and database sessions/tokens/usage logs expire automatically via TTL indexes.',
        },
        {
          id: 'how-info-protected',
          category: 'privacy',
          q: 'How is my personal information protected?',
          a: 'ALP Tools uses HTTPS, bcrypt password hashing, AES-256-GCM encryption for TOTP secrets, HttpOnly refresh cookies, CSRF headers, per-user MongoDB resource ownership checks, and magic-byte file verification.',
        },
        {
          id: 'account-deletion',
          category: 'privacy',
          q: 'How can I request account or data deletion?',
          a: 'Signed-in users can export all account data as JSON on /dashboard/profile and permanently delete their account on /dashboard/security, or submit a request via /contact.',
        },

        // Payments and Plans (5)
        {
          id: 'free-vs-premium',
          category: 'payments',
          q: 'What is the difference between Free and Premium plans?',
          a: 'Free (₹0/month) covers all client-side tools and 15 AI requests/day; Pro (₹99/month) defines 150 AI requests/day and an ad-free experience; Business (₹299/month) defines 500 AI requests/day and full Business Workspace & CSV reporting.',
        },
        {
          id: 'payment-methods',
          category: 'payments',
          q: 'Which payment methods are supported?',
          a: 'Payment integration uses Razorpay for INR transactions. Currently, Razorpay is configured in Test Mode only and live commercial payments are not activated.',
        },
        {
          id: 'how-upgrade',
          category: 'payments',
          q: 'How can I upgrade my plan?',
          a: 'View plans at /pricing after signing in. Live paid upgrades remain paused until Razorpay live mode, verified webhook configuration, and final billing policies are approved by the owner.',
        },
        {
          id: 'failed-payment',
          category: 'payments',
          q: 'What happens if a payment fails?',
          a: 'Failed payments never activate a paid plan. Subscriptions activate only after verified server-side payment signatures or webhooks. If you notice a duplicate or erroneous charge once live checkout launches, contact us via /contact with your order ID.',
        },
        {
          id: 'refund-policy',
          category: 'payments',
          q: 'What is the refund policy?',
          a: 'Please review /refund-policy. The draft policy covers subscription cancellation and review of duplicate, incorrect, or failed technical charges; final commercial refund windows are pending owner approval prior to live paid launch.',
        },

        // Technical Support (6)
        {
          id: 'why-slow',
          category: 'support',
          q: 'Why is the website or a tool loading slowly?',
          a: 'Hosted backend and worker services run on free-tier instances that sleep after 15 minutes of inactivity, causing an initial ~30–60 second cold-start wake delay. Heavy client-side tools (such as PDF to JPG or OCR) also load WASM/worker assets on first open.',
        },
        {
          id: 'supported-browsers',
          category: 'support',
          q: 'Which browsers are supported?',
          a: 'Modern versions of Chrome, Firefox, Microsoft Edge, and Safari with JavaScript, Canvas, Web Crypto, and WebAssembly enabled.',
        },
        {
          id: 'mobile-support',
          category: 'support',
          q: 'Can I use ALP Tools on mobile?',
          a: 'Yes. The entire interface is responsive down to 320 px viewports and supports PWA installation, though heavy PDF/image tasks remain bounded by your device RAM.',
        },
        {
          id: 'report-bug',
          category: 'support',
          q: 'How can I report a bug?',
          a: 'Submit details (tool URL, browser, and steps to reproduce) on /contact. You can also check /status to see live backend and worker availability.',
        },
        {
          id: 'request-tool',
          category: 'support',
          q: 'How can I request a new tool?',
          a: 'Send your tool idea and workflow requirements through the form on /contact.',
        },
        {
          id: 'contact-support',
          category: 'support',
          q: 'How can I contact support?',
          a: 'Visit /contact to send a message directly to the support queue or email the support address displayed there.',
        },
      ];

  return {
    copy: FAQ_UI_COPY[isHi ? 'hi' : 'en'],
    categories,
    items,
  };
}
