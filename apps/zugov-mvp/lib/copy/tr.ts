import type { Copy } from "./en";

/**
 * The same strings as lib/copy/en.ts, in Turkish.
 *
 * Typed against the English object, so a key missing here does not compile.
 * The three Turkish writing rules in DESIGN-RULES.md section 5 apply to every
 * line and are enforced by tests/design.test.ts.
 */

export const tr: Copy = {
  app: {
    title: "ZuGov",
    tagline: "Topluluklar için gizli ve doğrulanabilir karar altyapısı",
    description:
      "ZuGov her üyenin gerçekten ne istediğini kaydeder, uzun önerileri kaynak gösteren açık kaynak bir modelle özetler ve aynı pusulaları dokuz ayrı sayım kuralıyla karşılaştırır.",
    language: "Dil",
    sourceCode: "Kaynak kodu",
  },

  wallet: {
    signInWithoutWallet: "Hesapsız devam et",
    signingIn: "Giriş yapılıyor",
    localAccountNote: "bu cihazda oluşturuldu",
    signOut: "Çıkış",
    walletConnect: "Cüzdan bağla",
    walletConnecting: "Cüzdan açılıyor",
    walletSign: "İmzala ve gir",
    walletSigning: "Cüzdanında onayla",
    walletSignatureExplanation:
      "Cüzdanın bir imza isteyecek. Bu bir işlem değildir, zincire hiçbir şey yazılmaz ve ücret ödemezsin. İmza yalnızca cüzdanın sana ait olduğunu kanıtlar.",
    noWalletExplanation:
      "Bu kimlik yalnızca bu tarayıcıda tutulur ve para taşımaz. Tarayıcı verisi silinirse kimlik de gider. Başka bir cihazdan da girmek istiyorsan e-posta ya da Google kullan.",
    connectFirst: "Önce cüzdanını bağla.",
    declined: "İmzayı reddettin.",
    failed: "Giriş tamamlanamadı.",
  },

  auth: {
    google: "Google ile devam et",
    or: "ya da",
    emailLabel: "E-posta adresi",
    emailPlaceholder: "ad@ornek.org",
    sendCode: "Kod gönder",
    sendingCode: "Gönderiliyor",
    codeLabel: "Altı haneli kod",
    codeSentTo: (email: string) => `${email} adresine bir kod gönderildi. On dakika geçerli.`,
    enter: "Giriş yap",
    entering: "Giriş yapılıyor",
    useDifferentEmail: "Başka bir adres kullan",
    otherWays: "Diğer giriş yolları",
    fewerWays: "Daha az seçenek",
    privacyNote:
      "E-posta adresin yalnızca giriş için kullanılır. Oyun bu adresten türetilen bir kimliğin altına kaydedilir ve e-posta hiçbir pusulanın yanına yazılmaz.",
    methodEmail: "e-posta ile giriş yapıldı",
    methodGoogle: "Google ile giriş yapıldı",
    invalidEmail: "Bu bir e-posta adresine benzemiyor.",
    tooSoon: "Az önce bir kod gönderildi. Yenisini istemek için bir dakika bekle.",
    mailNotConfigured: "E-posta ile giriş bu sunucuda henüz kurulmadı.",
    mailFailed: "Kod gönderilemedi. Bir dakika sonra yeniden dene.",
    wrongCode: "Kod doğru değil.",
    expiredCode: "Kodun süresi doldu. Yeni bir kod iste.",
    tooManyAttempts: "Çok fazla yanlış deneme oldu. Yeni bir kod iste.",
    googleNotConfigured: "Google ile giriş bu sunucuda henüz kurulmadı.",
    googleFailed: "Google ile giriş tamamlanamadı.",
    googleUnverified: "Google bu e-posta adresini doğrulamamış, bu yüzden girişte kullanılamıyor.",
    backendDown: "Yönetişim arka ucu yanıt vermedi, oturum açılamadı.",
    mailSubject: (code: string) => `ZuGov giriş kodun: ${code}`,
    mailBody: (code: string) =>
      `ZuGov giriş kodun ${code}.\n\nKod on dakika geçerli. Bu kodu sen istemediysen bu iletiyi dikkate alma.`,
  },

  access: {
    signInFirst: "Önce giriş yap.",
    notYourBallot: "Bir tercih yalnızca giriş yapmış hesap adına kaydedilebilir.",
    cannotVote: "Bu topluluktaki üyeliğin oy vermeye açık değil.",
    cannotOpen: "Bu topluluktaki üyeliğin karar açmaya izin vermiyor.",
  },

  modelBadge: {
    checking: "model durumu okunuyor",
    serverSuffix: "bu topluluğun sunucusunda",
    fallback: "çalışan model yok, özetler metinden alınan cümlelerdir",
    checkFailed: "kontrol edilemedi",
  },

  home: {
    heading: "Ne istediğini kendi cümlelerinle söyle. Sayım sonra gelir.",
    intro:
      "Bir topluluk karar alırken iki şeyi kaybeder: neyin neden önerildiğini ve kimin gerçekten ne istediğini. ZuGov ikisini de kaydeder. Sayım kuralı en son takılır ve kimse yeniden oy vermeden değiştirilebilir.",
    signInTitle: "Giriş",
    communitiesTitle: "Topluluklar",
    communitiesHint: "Bir topluluğa gir, kararlarını gör, kendi kararını aç.",
    howTitle: "Bir karar nasıl işler",
    how: [
      {
        term: "Öneri senin için okunur",
        body: "Uzun öneriler ve eklenen dosyalar açık kaynak bir modelle özetlenir. Özetin her satırı metinde dayandığı bölümü gösterir. Böylece özete güvenmek zorunda kalmaz, kendin kontrol edersin.",
      },
      {
        term: "Ne istediğini bir kez söylersin",
        body: "Her seçenek için olsun, olmasın ya da fark etmez dersin ve hangisinin senin için en önemli olduğunu işaretlersin. İstersen kendi cümlelerinle yazar, çıkan taslağı düzeltirsin.",
      },
      {
        term: "Kural açıkta seçilir",
        body: "Aynı pusulalar dokuz ayrı kuralla sayılır. Kural değişince kazanan da değişiyorsa sonuç sayfası bunu sonuç kesinleşmeden önce söyler.",
      },
    ],
    rulesTitle: "Sayım kuralları",
    rulesHint: "Her biri, kayda geçen aynı tercihlerin farklı bir okumasıdır.",
    facts: {
      localTerm: "Dışarıdan yapay zeka hizmeti yok",
      localBody:
        "Model açık kaynaktır ve bu topluluğun kendi sunucusunda çalışır. İstersen kendi tarayıcında da çalıştırabilirsin. Öneriler ve tercihler bir yapay zeka şirketine gönderilmez.",
      noAiVoteTerm: "Yapay zekanın oyu yok",
      noAiVoteBody: "Özet çıkarır, taslak hazırlar. Sayıma girmez ve senin onayın olmadan hiçbir şey kaydedilmez.",
      ruleChangesTerm: "Sonuç denetlenebilir",
      ruleChangesBody: "Her karar, bütün pusulaların yer aldığı isimsiz bir makbuz yayımlar. İsteyen kendi makinesinde yeniden sayar.",
    },
  },

  communityList: {
    loadFailed: "Topluluklar yüklenemedi.",
    backendDown: (detail: string) => `Yönetişim arka ucu çalışmıyor olabilir. ${detail}`,
    empty: "Henüz topluluk yok.",
    typeUnion: "birlik",
    typeCommunity: "topluluk",
    subCommunitySuffix: ", alt topluluk",
    approvalRequiredSuffix: ", katılım onaya bağlı",
    openSuffix: ", katılıma açık",
    loadFailedGeneric: "Yüklenemedi.",
  },

  communityRoom: {
    backToCommunities: "Topluluklar",
    notFound: "Topluluk bulunamadı.",
    signedOutHint: "Kararları görebilirsin. Katılmak ve oy vermek için giriş yap.",
    memberOfCommunityPrefix: "Bu toplulukta",
    memberTierFallback: "üyesin",
    canVoteSuffix: ", oy verebilirsin",
    cannotVoteSuffix: ", oy veremezsin",
    canCreateProposalsSuffix: ", karar açabilirsin",
    pendingApproval: "Katılım talebin onay bekliyor.",
    notAMember: "Bu topluluğun üyesi değilsin.",
    approvalOnly: "Katılım onaya bağlı.",
    join: "Katıl",
    joining: "Katılıyor",
    joinFailed: "Katılınamadı.",
    decisionsTitle: "Kararlar",
    openDecision: "Karar aç",
    noDecisions: "Bu toplulukta henüz karar yok.",
    tierCannotCreate: (tierLabel: string) =>
      `Bu toplulukta ${tierLabel} kademesindesin ve bu kademe karar açamıyor. Üyelik yönetme yetkisi olan biri kademeni yükseltebilir.`,
    participantCount: "katılımcı",
  },

  decisionPage: {
    backToDecisions: "Kararlar",
    seeResult: "Sonuca bak",
    participantCount: "katılımcı",
  },

  groundingPanel: {
    readingText: "Okunuyor",
    whatDoesTheTextSay: "Metin ne diyor?",
    notInRationale: "Gerekçede geçmiyor.",
    questioning: "Sorgulanıyor",
    auditSixQuestions: "Altı soruyla sorgula",
    generationFailed: "Üretilemedi.",
    unknownError: "Bilinmeyen hata.",
  },

  summary: {
    title: "Kaynaklı özet",
    proposalText: "Öneri metni",
    passages: (count: number) => `${count} bölüm`,
    summarise: "Özetle",
    summariseOnDevice: "Bu tarayıcıda özetle",
    working: (done: number, total: number) => `${total} parçadan ${done}. okunuyor`,
    stop: "Durdur",
    downloadNote: (megabytes: number) =>
      `Yaklaşık ${megabytes} MB büyüklüğünde açık kaynak bir model tarayıcına bir kez indirilir. Sonrasında metin bu cihazdan çıkmaz.`,
    downloading: (percent: number) => `Model indiriliyor, yüzde ${percent}`,
    noWebGpu: "Bu tarayıcı cihazda model çalıştıramıyor. Bilgisayarda güncel bir Chrome, Edge ya da Safari çalıştırabilir.",
    deviceFailed: "Model bu tarayıcıda başlatılamadı.",
    source: (passage: number) => `Kaynak: ${passage}. bölüm`,
    showSource: "Kaynağı göster",
    empty: "Bu parçadaki hiçbir satır metindeki bir cümleye bağlanamadı, bu yüzden bir şey gösterilmiyor.",
    coverage: (read: number, total: number) => `${total} bölümden ${read} tanesi okundu`,
    extractNote: "Çalışan bir model yok. Bunlar metinden olduğu gibi alınan cümlelerdir.",
    byServer: (model: string) => `${model}, bu topluluğun sunucusunda`,
    byDevice: (model: string) => `${model}, bu tarayıcıda`,
    byExtract: "metinden alıntı, model yok",
    droppedNote: (count: number) => `Model metinde bir cümle gösteremediği için ${count} satır özete alınmadı.`,
    failed: "Özet çıkarılamadı.",
  },

  documents: {
    label: "Dosyalar",
    hint: "PDF, Word, metin ya da Markdown, her biri en fazla 10 MB. Özet kaynak gösterebilsin diye dosyalar metne çevrilir.",
    add: "Dosya ekle",
    remove: "kaldır",
    uploading: (name: string) => `${name} okunuyor`,
    tooLarge: "Bu dosya 10 MB sınırını aşıyor.",
    unsupported: "Yalnızca PDF, Word (.docx), metin ve Markdown dosyaları okunabiliyor.",
    unreadable: "Bu dosyadan metin okunamadı. Taranmış bir PDF metin katmanı taşımaz.",
    tooMany: "Bir karara en fazla sekiz dosya eklenebilir.",
    failed: (name: string) => `${name} eklenemedi.`,
  },

  decisionFlow: {
    stepLabels: ["Öneri", "Seçenekler", "Önem", "Onay"],
    supportSteps: {
      for: "Olsun",
      neutral: "Fark etmez",
      against: "Olmasın",
    },
    signInToParticipate: "Katılmak için giriş yap",
    cannotVoteTitle: "Bu toplulukta oy veremezsin",
    cannotVoteHint: "Üyelik kademen oy vermeye açık değil.",
    start: "Başla",
    writeInsteadOfMarking: "Tek tek işaretlemek yerine kendi cümlelerinle yaz",
    whatDoYouThink: "Ne düşünüyorsun?",
    writePlaceholder: "Neyi istiyorsun, neyi istemiyorsun.",
    reading: "Okunuyor",
    mark: "İşaretle",
    cancel: "Vazgeç",
    mostImportantQuestion: "Hangisi senin için en önemli?",
    proceed: "Devam",
    back: "Geri",
    yourVoteSays: "Oyun şunu söylüyor",
    alreadyVoted: "Bu hesapla daha önce oy verdin. Bu oy öncekinin yerine geçer.",
    saving: "Kaydediliyor",
    confirm: "Onaylıyorum",
    next: "Sonraki",
    cannotAccept: "Bunu kabul edemem.",
    readFailed: "Okunamadı.",
    saveFailed: "Kaydedilemedi.",
    unknownError: "Bilinmeyen hata.",
  },

  newDecision: {
    back: "Geri",
    heading: "Karar aç",
    titleLabel: "Karar başlığı",
    titlePlaceholder: "Ortak alanın bütçesi nereye gitsin?",
    bodyLabel: "Gerekçe metni",
    bodyPlaceholder: "Neden karar veriyoruz, hangi kısıtlar var, hangi bilgi elimizde yok.",
    optionsLabel: "Seçenekler",
    optionPlaceholder: (index: number) => `Seçenek ${index}`,
    addOption: "seçenek ekle",
    ruleLabel: "Sayım kuralı",
    ruleHint:
      "Şimdi seçtiğin kural kesin değil. Herkes tercihini bir kez yazar, kuralı sonra değiştirirsen kimsenin yeniden oy vermesi gerekmez.",
    opening: "Açılıyor",
    open: "Kararı aç",
    openFailed: "Karar açılamadı.",
    unknownError: "Bilinmeyen hata.",
  },

  result: {
    backToDecision: "Karara dön",
    participantCount: "katılımcı",
    noResultYetTitle: "Henüz sonuç yok",
    noResultYetHint: "İlk tercih kaydedildiğinde sonuç ve kural karşılaştırması burada belirir.",
    byRule: (mechanismName: string) => `${mechanismName} kuralına göre`,
    noWinner: "Öne çıkan seçenek yok",
    closeContest: "İlk iki seçenek çok yakın. Bu sonuç kesinleşmiş sayılmaz.",
    redLinesTitle: "Kırmızı çizgiler",
    redLineCount: (count: number) => ` için ${count} kişi kabul edemeyeceğini söyledi.`,
    verdictTitle: {
      robust: "Kararı oda verdi",
      leaning: "Sonuç ayakta ama tartışmalı",
      contested: "Kararı kural veriyor",
    },
    verdictBody: {
      robust: (count: number) => `${count} sayım kuralının hepsi aynı seçeneği seçiyor.`,
      leaning: "Kuralların çoğu aynı sonuca çıkıyor, biri ayrışıyor.",
      contested: "Kuralı değiştirmek kazananı değiştiriyor. Bunu konuşmadan sonucu kesinleştirme.",
    },
    currentRule: "şu anki kural",
    noWinnerShort: "kazanan çıkmadı",
    verifyTitle: "Bu sonucu kendin doğrula",
    verifyBody: "Makbuzda pusulaların hepsi var, isimler yok. İndir, kendi makinende say, imzayı karşılaştır. Bize güvenmen gerekmiyor.",
    signatureLabel: "imza",
    openReceipt: "Makbuzu aç",
  },

  grounding: {
    /** Reader-facing label for each of the six audit questions. Not sent to the model. */
    auditQuestions: {
      assumptions: "Bu önerinin işe yaraması için hangi varsayımların doğru çıkması gerekiyor?",
      baseRates: "Benzer kararlar geçmişte hangi sıklıkla tuttu? Karşılaştırma noktası ne?",
      counterarguments: "Buna karşı çıkan en güçlü argüman ne?",
      reversibility: "Kötü giderse geri dönmek ne kadar kolay, maliyeti ne?",
      affectedParties: "Karardan doğrudan ve dolaylı olarak kimler etkileniyor?",
      precedents: "Hangi emsal ya da benzer vaka incelenmeli?",
    },
  },
};
