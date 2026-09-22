import { Sloka, Language } from '../types';

export const SLOKA_DATA: Record<Language, Sloka[]> = {
    [Language.EN]: [
        { text: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥", translation: "O Lord with a curved trunk and a mighty body, brilliant as a million suns, please make all my endeavors free of obstacles, always.", meaning: "An invocation to Lord Ganesha to remove obstacles before any undertaking." },
        { text: "गुरुर्ब्रह्मा गुरुर्विष्णुर्गुरुर्देवो महेश्वरः ।\nगुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥", translation: "The Guru is Brahma, the Guru is Vishnu, the Guru is Maheshwara. The Guru is the absolute reality. Salutations to that revered Guru.", meaning: "This verse emphasizes the supreme importance of the Guru (teacher) in spiritual life, equating the Guru with the Hindu Trinity and the ultimate reality, Brahman." },
        { text: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥", translation: "You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.", meaning: "A central teaching from the Bhagavad Gita, advocating for selfless action (Nishkama Karma) without attachment to the results." }
    ],
    [Language.HI]: [
        { text: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥", translation: "हे घुमावदार सूंड और विशाल शरीर वाले भगवान, जो लाखों सूर्यों के समान प्रतिभाशाली हैं, कृपया मेरे सभी प्रयासों को हमेशा बाधाओं से मुक्त करें।", meaning: "किसी भी कार्य से पहले बाधाओं को दूर करने के लिए भगवान गणेश का आह्वान।" },
        { text: "गुरुर्ब्रह्मा गुरुर्विष्णुर्गुरुर्देवो महेश्वरः ।\nगुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥", translation: "गुरु ब्रह्मा हैं, गुरु विष्णु हैं, गुरु देव महेश्वर हैं। गुरु ही साक्षात परब्रह्म हैं, उन श्री गुरु को नमस्कार।", meaning: "यह श्लोक आध्यात्मिक जीवन में गुरु (शिक्षक) के सर्वोच्च महत्व पर जोर देता है, गुरु को हिंदू त्रिमूर्ति और अंतिम वास्तविकता, ब्रह्म के बराबर मानता है।" },
        { text: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥", translation: "तुम्हें अपने निर्धारित कर्तव्यों का पालन करने का अधिकार है, पर तुम कर्मों के फल के अधिकारी नहीं हो। तुम न तो कभी अपने आपको अपने कर्मों के फलों का कारण मानो, और न ही कर्म न करने में कभी आसक्त होओ।", meaning: "भगवद् गीता से एक केंद्रीय शिक्षण, जो परिणामों से लगाव के बिना निस्वार्थ कार्रवाई (निष्काम कर्म) की वकालत करता है।" }
    ],
    [Language.TE]: [
        { text: "వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ ।\nనిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా ॥", translation: "వక్రమైన తొండము, గొప్ప శరీరము గలవాడా, కోటి సూర్యుల కాంతితో సమానమైనవాడా, ఓ దేవా, నా పనులన్నింటిలో ఎల్లప్పుడూ ఆటంకాలు లేకుండా చేయి.", meaning: "ఏదైనా పని ప్రారంభించే ముందు ఆటంకాలను తొలగించడానికి వినాయకుడిని ప్రార్థించడం." },
        { text: "గురుర్బ్రహ్మా గురుర్విష్ణుర్గురుర్దేవో మహేశ్వరః ।\nగురుః సాక్షాత్ పరం బ్రహ్మ తస్మై శ్రీగురవే నమః ॥", translation: "గురువే బ్రహ్మ, గురువే విష్ణువు, గురువే మహేశ్వరుడు. గురువే సాక్షాత్తు పరబ్రహ్మ, అటువంటి శ్రీ గురువుకు నమస్కారములు.", meaning: "ఈ శ్లోకం ఆధ్యాత్మిక జీవితంలో గురువు యొక్క అత్యున్నత ప్రాముఖ్యతను నొక్కి చెబుతుంది, గురువును హిందూ త్రిమూర్తులు మరియు అంతిమ వాస్తవికత అయిన బ్రహ్మంతో సమానం చేస్తుంది." },
        { text: "కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన ।\nమా కర్మఫలహేతుర్భూర్మా తే సఙ్గోऽస్త్వకర్మణి ॥", translation: "నీకు కర్మలు చేయుటయందే అధికారము కలదు, కానీ కర్మ ఫలములయందు లేదు. నీవు కర్మ ఫలములకు కారణము కారాదు, మరియు కర్మలు చేయకుండా ఉండటంలో ఆసక్తి కలిగి ఉండరాదు.", meaning: "భగవద్గీత నుండి ఒక కేంద్ర బోధన, ఫలితాలపై ఆసక్తి లేకుండా నిస్వార్థ చర్యను (నిష్కామ కర్మ) సమర్థిస్తుంది." }
    ],
};
