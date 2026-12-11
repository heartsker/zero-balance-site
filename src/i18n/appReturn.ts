import type { Locale } from '../lib/siteConfig';

type AppReturnCopy = {
  title: string;
  detail: string;
  invitation: string;
  notify: string;
  email: string;
  saving: string;
  saved: string;
  error: string;
};

export const appReturnCopy: Record<Locale, AppReturnCopy> = {
  en: {
    title: 'Zero Balance is temporarily unavailable on the App Store',
    detail: 'We’re doing everything we can to bring the app back as soon as possible.',
    invitation: 'Leave your email and we’ll let you know when the app is back.',
    notify: 'Notify me',
    email: 'Email address',
    saving: 'Saving…',
    saved: 'We’ll email you when Zero Balance is back.',
    error: 'We couldn’t save your email. Please try again.',
  },
  ru: {
    title: 'Zero Balance временно недоступно в App Store',
    detail: 'Мы делаем всё возможное, чтобы как можно скорее вернуть приложение.',
    invitation: 'Оставьте email, и мы напишем вам, когда приложение вернётся.',
    notify: 'Сообщить мне',
    email: 'Электронная почта',
    saving: 'Сохраняем…',
    saved: 'Мы напишем вам, когда Zero Balance снова станет доступно.',
    error: 'Не удалось сохранить email. Попробуйте ещё раз.',
  },
  ar: {
    title: 'تطبيق Zero Balance غير متاح مؤقتًا في App Store',
    detail: 'نبذل قصارى جهدنا لإتاحة التطبيق مجددًا في أقرب وقت ممكن.',
    invitation: 'اترك بريدك الإلكتروني وسنخبرك عند عودة التطبيق.',
    notify: 'أخبرني',
    email: 'البريد الإلكتروني',
    saving: 'جارٍ الحفظ…',
    saved: 'سنرسل لك رسالة عند عودة Zero Balance.',
    error: 'تعذر حفظ بريدك الإلكتروني. حاول مرة أخرى.',
  },
  de: {
    title: 'Zero Balance ist vorübergehend nicht im App Store verfügbar',
    detail: 'Wir tun alles dafür, dass die App so schnell wie möglich wieder verfügbar ist.',
    invitation: 'Hinterlasse deine E-Mail-Adresse. Wir melden uns, sobald die App wieder da ist.',
    notify: 'Benachrichtigen',
    email: 'E-Mail-Adresse',
    saving: 'Wird gespeichert…',
    saved: 'Wir schicken dir eine E-Mail, sobald Zero Balance wieder verfügbar ist.',
    error: 'Deine E-Mail-Adresse konnte nicht gespeichert werden. Versuch es bitte erneut.',
  },
  es: {
    title: 'Zero Balance no está disponible temporalmente en el App Store',
    detail: 'Estamos haciendo todo lo posible para que la app vuelva cuanto antes.',
    invitation: 'Deja tu correo y te avisaremos cuando la app vuelva a estar disponible.',
    notify: 'Avisarme',
    email: 'Correo electrónico',
    saving: 'Guardando…',
    saved: 'Te enviaremos un correo cuando vuelva Zero Balance.',
    error: 'No pudimos guardar tu correo. Inténtalo de nuevo.',
  },
  fr: {
    title: 'Zero Balance est temporairement indisponible sur l’App Store',
    detail: 'Nous faisons tout notre possible pour que l’application revienne au plus vite.',
    invitation: 'Laissez votre adresse e-mail et nous vous préviendrons à son retour.',
    notify: 'Me prévenir',
    email: 'Adresse e-mail',
    saving: 'Enregistrement…',
    saved: 'Nous vous enverrons un e-mail dès le retour de Zero Balance.',
    error: 'Impossible d’enregistrer votre adresse e-mail. Réessayez.',
  },
  hi: {
    title: 'Zero Balance फ़िलहाल App Store पर उपलब्ध नहीं है',
    detail: 'हम ऐप को जल्द से जल्द वापस लाने की पूरी कोशिश कर रहे हैं।',
    invitation: 'अपना ईमेल पता दें। ऐप के वापस आने पर हम आपको बताएँगे।',
    notify: 'मुझे बताएँ',
    email: 'ईमेल पता',
    saving: 'सेव हो रहा है…',
    saved: 'Zero Balance के वापस आने पर हम आपको ईमेल करेंगे।',
    error: 'आपका ईमेल सेव नहीं हो सका। कृपया फिर से कोशिश करें।',
  },
  it: {
    title: 'Zero Balance non è disponibile al momento sull’App Store',
    detail: 'Stiamo facendo il possibile per rendere di nuovo disponibile l’app al più presto.',
    invitation: 'Lascia la tua email e ti avviseremo quando l’app tornerà disponibile.',
    notify: 'Avvisami',
    email: 'Indirizzo email',
    saving: 'Salvataggio…',
    saved: 'Ti scriveremo quando Zero Balance tornerà disponibile.',
    error: 'Non siamo riusciti a salvare la tua email. Riprova.',
  },
  ja: {
    title: 'Zero Balanceは一時的にApp Storeで入手できません',
    detail: 'できるだけ早くアプリを再公開できるよう取り組んでいます。',
    invitation: 'メールアドレスを登録すると、アプリの再公開時にお知らせします。',
    notify: '通知を受け取る',
    email: 'メールアドレス',
    saving: '保存中…',
    saved: 'Zero Balanceが再公開されたらメールでお知らせします。',
    error: 'メールアドレスを保存できませんでした。もう一度お試しください。',
  },
  ko: {
    title: 'App Store에서 Zero Balance를 일시적으로 이용할 수 없습니다',
    detail: '앱을 최대한 빨리 다시 이용하실 수 있도록 최선을 다하고 있습니다.',
    invitation: '이메일 주소를 남겨 주시면 앱을 다시 이용할 수 있을 때 알려 드리겠습니다.',
    notify: '알림 받기',
    email: '이메일 주소',
    saving: '저장 중…',
    saved: 'Zero Balance를 다시 이용할 수 있을 때 이메일로 알려 드리겠습니다.',
    error: '이메일 주소를 저장하지 못했습니다. 다시 시도해 주세요.',
  },
  'pt-BR': {
    title: 'O Zero Balance está temporariamente indisponível na App Store',
    detail: 'Estamos fazendo o possível para trazer o app de volta o quanto antes.',
    invitation: 'Deixe seu e-mail e avisaremos quando o app voltar.',
    notify: 'Quero receber o aviso',
    email: 'Endereço de e-mail',
    saving: 'Salvando…',
    saved: 'Enviaremos um e-mail quando o Zero Balance voltar.',
    error: 'Não foi possível salvar seu e-mail. Tente novamente.',
  },
  tr: {
    title: 'Zero Balance geçici olarak App Store’da kullanılamıyor',
    detail: 'Uygulamayı en kısa sürede geri getirmek için elimizden geleni yapıyoruz.',
    invitation: 'E-posta adresini bırak, uygulama geri döndüğünde sana haber verelim.',
    notify: 'Bana haber ver',
    email: 'E-posta adresi',
    saving: 'Kaydediliyor…',
    saved: 'Zero Balance geri döndüğünde sana e-posta göndereceğiz.',
    error: 'E-posta adresin kaydedilemedi. Lütfen tekrar dene.',
  },
};
