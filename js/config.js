/* =====================================================================
   💗 BIRTHDAY SURPRISE — CONFIG FILE 💗
   ---------------------------------------------------------------------
   Ithe sagla text, photos, questions ani letter edit karu shakto.
   Everything you might want to personalise lives in this one file.

   ✏️  = Please check / edit this before sharing the link with her.

   Tips:
   - Text madhe navin line pahije asel tar "\n" vapra.
   - Quotes (") chya aat text thev. Text madhe " pahije asel tar \" lihi.
   - Each item ends with a comma ( , ). Don't delete the commas!
   ===================================================================== */

window.CONFIG = {
  /* ---------------- Basic details ---------------- */
  herName: "Sayali",                 // Tichi naav (nav bar madhe disto)
  fromName: "Tujha Pagal 💗",          // ✏️ Letter cha shevti signature
  birthday: { day: 12, month: 12 },  // 12 December

  // Tap kelyavar yenare chote cute sounds (pop, chime, kiss...). Nako asel tar false kar.
  sounds: true,

  /* ---------------- 1. Opening screen ---------------- */
  intro: {
    chip: "💌 Sayaliiii, he fakt tujhyasathi ahe",
    title: "Hey Beautiful! 💗",
    line1: "Mala tula ek surprise dyaycha ahe...",
    line2: "Pan tyasathi tula ek choti goshta karavi lagel!",
    task: "Ya heart la 3 vela tap kar 👇",
    taskSteps: ["Ajun don vela! 🥺", "Last time! 💓", "Yay! Ready ahes ka majhya princess? 🥹"],
    button: "Open Your Surprise ❤️"
  },

  /* ---------------- 2. Hero ---------------- */
  hero: {
    script: "Happy Birthday, Sayali",
    title: "My Princess! 🎂",
    subtitle: "12 December – A Day Made Special Because You Were Born.",
    cakeHint: "Cake var tap kar, wish maag ani candles fuk! 🕯️",
    wishHint: "Dole band kar, ek wish maag... 🤫✨ ani parat tap kar!",
    cakeDone: "Yayyy! 🎉 Tujhi wish nakki puri honar 💗",
    relight: "Punha light kar 🕯️",
    cta: "Let's Begin Our Journey 💗",
    // Hero madhle side photos (desktop var distat)
    photos: ["assets/photos/thumbs/16.jpg", "assets/photos/thumbs/10.jpg"]
  },

  /* ---------------- 3. Rose ---------------- */
  rose: {
    eyebrow: "For You 🌹",
    title: "Ek rose tuzyasathi... 🌹",
    subtitle: "Karanki tujhya smile peksha beautiful kahi nahi.",
    acceptButton: "Accept My Rose ❤️",
    kissButton: "Give Me One Kiss 😘",
    acceptedMessage: "Ha bouquet fakt tujhyasathi 💐\nPan khara sangu? Ya saglya roses peksha tu jast sundar ahes — majhya life madhla saglyat sundar phool tuch ahes! 🌹",
    kiss: {
      title: "Mwahhh! 😘",
      message: "Ek kiss ka? Majhyakadun tula unlimited kisses! 💋",
      more: "Ajun ek! 🙈",
      close: "Thik ahe, bas 💗",
      // "Ajun ek" dabla ki he messages kramane distat
      replies: [
        "Ajun ek? Ghe! 😘",
        "Bas ka? Ajun ghe na! 💋",
        "Greedy princess! 😂❤️",
        "Okay okay... ajun ek, special wala 😚",
        "Ata baki che bhetlyavar, promise! 🤭💗"
      ]
    }
  },

  /* ---------------- 4. Gallery ----------------
     Navin photo add karaycha asel tar:
       { src: "assets/photos/18.jpg", caption: "Tumcha caption 💗" },
     (photo assets/photos folder madhe thev — file naav lowercase/uppercase barobar match kar)
     (thumb, w, h optional ahet) */
  gallery: {
    eyebrow: "Memories 📸",
    title: "Our Little World ❤️",
    subtitle: "Pratyek photo madhye ek vegli story ahe...",
    photos: [
      { src: "assets/photos/17.jpg", thumb: "assets/photos/thumbs/17.jpg", w: 924, h: 1600, caption: "Sunset, beach ani apan... ekdum movie scene 🌅🎬" },
      { src: "assets/photos/1.jpg",  thumb: "assets/photos/thumbs/1.jpg",  w: 945, h: 1069, caption: "Paani thanda hota, pan tujhi mithi ekdum warm 💦🤗" },
      { src: "assets/photos/16.jpg", thumb: "assets/photos/thumbs/16.jpg", w: 900, h: 1600, caption: "Tu traditional madhye = pure magic 💙✨" },
      { src: "assets/photos/3.webp", thumb: "assets/photos/thumbs/3.webp", w: 720, h: 1280, caption: "Saree madhye tu = majha heart out! 😍" },
      { src: "assets/photos/8.jpg",  thumb: "assets/photos/thumbs/8.jpg",  w: 903, h: 1600, caption: "Paus, hug ani tu... ajun kay pahije? 🌧️❤️" },
      { src: "assets/photos/13.jpg", thumb: "assets/photos/thumbs/13.jpg", w: 1600, h: 900, caption: "Phool tujhya kesat, ani tu majhya manat 🌸" },
      { src: "assets/photos/4.jpg",  thumb: "assets/photos/thumbs/4.jpg",  w: 900, h: 1600, caption: "Dhag, dongar ani tu... perfect frame ☁️⛰️" },
      { src: "assets/photos/7.jpg",  thumb: "assets/photos/thumbs/7.jpg",  w: 977, h: 1600, caption: "Ashich ghatt pakdun thevin, kayam 🤗💗" },
      { src: "assets/photos/10.jpg", thumb: "assets/photos/thumbs/10.jpg", w: 900, h: 1600, caption: "Majhi cute pout queen ✌️👑" },
      { src: "assets/photos/6.jpg",  thumb: "assets/photos/thumbs/6.jpg",  w: 1280, h: 720, caption: "Raat kitihi andhari aso, tu majha chandra ahes 🌙" },
      { src: "assets/photos/14.jpg", thumb: "assets/photos/thumbs/14.jpg", w: 900, h: 1600, caption: "Tujhya mithit majha safe place ahe 🏡💞" },
      { src: "assets/photos/12.jpg", thumb: "assets/photos/thumbs/12.jpg", w: 1600, h: 900, caption: "Hirvya nisargat pan majha favourite view tuch 🌿" },
      { src: "assets/photos/2.jpg",  thumb: "assets/photos/thumbs/2.jpg",  w: 899, h: 1599, caption: "Tu sobat asli ki majha hasu thambatach nahi 😂❤️" },
      { src: "assets/photos/9.jpg",  thumb: "assets/photos/thumbs/9.jpg",  w: 1280, h: 720, caption: "Majhe gaal fakt tujhyasathi reserved ahet 😂😘" },
      { src: "assets/photos/11.jpg", thumb: "assets/photos/thumbs/11.jpg", w: 900, h: 1600, caption: "Ya pout var mi kadhicha fida ahe 😘" },
      { src: "assets/photos/5.jpg",  thumb: "assets/photos/thumbs/5.jpg",  w: 1599, h: 899, caption: "Random raste, pan sobat majhi favourite person 💕" },
      { src: "assets/photos/15.jpg", thumb: "assets/photos/thumbs/15.jpg", w: 1600, h: 900, caption: "Night walks + tu = majhi favourite therapy ✨" }
    ]
  },

  /* ---------------- 5. Apla chhota moment (stickman animation) ----------------
     Me (stickman) yeto, tila rose deto ani forehead var kiss karto 🌹😘
     captions = khali yenare 6 lines (kramane) */
  scene: {
    eyebrow: "A Little Moment 🎬",
    title: "Ek Chhoti Si Goshta... 🎬",
    subtitle: "Bagh, me kasa yeto tujhyakade... 🙈💗",
    boyLabel: "Me 😎",
    girlLabel: "Sayali 👑",
    boySays: "Happy Birthday, Sayali! 🌹",
    girlSays: "Awww 🥹💗",
    kissSays: "Mwah! 😘",
    captions: [
      "Ek sundar mulgi... majhi Sayali ✨",
      "Ani ek pagal mulga tichyakade yetoy... 🚶‍♂️💨",
      "Pathi kahitari lapavlay... 🤭",
      "Ha rose fakt tujhyasathi, princess! 🌹",
      "Ani ek halkasa forehead kiss... 😘",
      "Me ❤️ Sayali — Forever & Always 💑"
    ],
    replay: "Punha bagh 🔁"
  },

  /* ---------------- 6. Games ---------------- */
  games: {
    eyebrow: "Game Time 🎮",
    title: "Chal, thoda khelu ya! 🎮",
    subtitle: "Saha cute games — ani pratyek game madhe ek surprise! 😉",

    /* GAME — Memory Match (apale photos jodaycha game)
       photos: 6 photos (thumbs) — badlayche asel tar ithe path badla */
    memory: {
      tab: "🧠 Memory Match",
      title: "Memory Match — Apale Photos 📸",
      intro: "Cards ulat kar ani same photos chi jodi lav! Kiti moves madhe jinkshil? 😉",
      photos: [
        "assets/photos/thumbs/17.jpg",
        "assets/photos/thumbs/16.jpg",
        "assets/photos/thumbs/8.jpg",
        "assets/photos/thumbs/10.jpg",
        "assets/photos/thumbs/14.jpg",
        "assets/photos/thumbs/4.jpg"
      ],
      matchReplies: ["Jodi jamli! 💑", "Perfect pair! 😍", "Ekdum match! 💗", "Apalya sarkhi jodi! 🥹"],
      winTitle: "Perfect Match! 💑",
      winText: "Sagle pairs jodle — {moves} moves madhe! Apli jodi pan ashich perfect ahe 🥹💗",
      againButton: "Punha khel 🔁"
    },

    /* GAME — Love Word Jumble (akshar jodun shabd banav)
       word = CAPITAL madhe, hint = chota clue. Navin words add karu shakto. */
    words: {
      tab: "🔤 Word Jumble",
      title: "Love Word Jumble 🔤",
      intro: "Akshar kramane tap kar ani barobar shabd banav! Adaklis tar 💡 Hint dab.",
      list: [
        { word: "SAYALI",   hint: "Majhya life madhli saglyat special vyakti 👑" },
        { word: "PREM",     hint: "Je mala tujhyavar ahe... infinite 💗" },
        { word: "PRINCESS", hint: "Tu majhi... 👸" },
        { word: "FOREVER",  hint: "Apan kiti vel sobat rahnar? ♾️" },
        { word: "BIRTHDAY", hint: "Aajcha divas special ka ahe? 🎂" },
        { word: "KISS",     hint: "Forehead var milto... 😘" }
      ],
      hintButton: "💡 Hint",
      clearButton: "↺ Clear",
      rightReplies: ["Barobar! 🥳", "Ekdum correct! 💯", "Hushaar majhi princess! 😍"],
      wrongReply: "Oops! Punha try kar 😜",
      endTitle: "Sagle shabd sodavle! 🎉",
      endText: "Ani ha shevtcha shabd lakshat thev: SAYALI + ME = FOREVER 💗",
      againButton: "Punha khel 🔁"
    },

    /* GAME 1 — How well do you know me?
       answer = barobar option cha number (0 pasun suru: pahila option = 0, dusra = 1 ...)
       ✏️ = he answer tumhi swata check kara! */
    quiz: {
      tab: "💭 Quiz",
      title: "How Well Do You Know Me? 🤔",
      intro: "Baghu ya, tu mala kiti olakhtes! 😏",
      questions: [
        { q: "Majha favourite colour konta? 🎨", options: ["Black 🖤", "Blue 💙", "White 🤍", "Pink 🩷"], answer: 0 },          // ✏️
        { q: "Mala saglyat jast kay avadta? 😋", options: ["Biryani 🍛", "Jhop 😴", "Tu 😍", "Cricket 🏏"], answer: 2 },
        { q: "Apan doghe ekatra kuthe jayla avdel? 🗺️", options: ["Beach 🏖️", "Mountains ⛰️", "Long Drive 🚗", "Kuthe pan — fakt tu sobat pahije ❤️"], answer: 3 },
        { q: "Kon jast cute ahe? Me ki Tu? 🥰", options: ["Tu 😎", "Me 👑"], answer: 1, right: "Barobar! Tuch jast cute ahes 🥹", wrong: "Aww thank you! Pan answer chukla — TUCH jast cute ahes 😤❤️" },
        { q: "Kon jast attitude dakhavta? 😏", options: ["Tu 😤", "Me 💅", "Doghe pan 😂"], answer: 1, right: "Haha! Shevti accept kela 😂❤️", wrong: "Khota! Attitude queen tuch ahes 💅😂" },
        { q: "Bhandan zala tar pahila sorry kon bolto? 🙊", options: ["Tu 🙇‍♂️", "Me 🙇‍♀️"], answer: 0 },                    // ✏️
        { q: "Mala tujhi saglyat jast kay avadte? 💗", options: ["Smile 😊", "Eyes 👀", "Pagalpan 🤪", "Sagla kahi ❤️"], answer: 3 },
        { q: "Majha favourite food konta? 🍕", options: ["Pizza 🍕", "Biryani 🍛", "Pav Bhaji 🥘", "Momos 🥟"], answer: 1 },     // ✏️
        { q: "Mi tula divsatun kiti vela athavto? 💭", options: ["Ekda 🙄", "10 vela 🤔", "100 vela 😳", "Pratyek second ❤️"], answer: 3 },
        { q: "Majhyasathi saglyat special person kon? 🥹", options: ["Majha phone 📱", "Majhe mitra 👬", "Tu 💖", "Majhi jhop 😴"], answer: 2 }
      ],
      rightReplies: ["Barobar! 😍", "Ekdum correct! 💯", "Wah! Tu mala khup chan olakhtes 🥹", "Perfect answer! 💗"],
      wrongReplies: ["Arey! Itka pan mahit nahi? 😤😂", "Chuk! Punishment: ek hug 🤗", "Nahi ga! 🙈", "Hmm... thoda laksh de na 😜"],
      results: [
        { min: 10, title: "Soulmate Level Unlocked! 💍", text: "10/10! Tu mala majhyapeksha jast olakhtes 🥹💗" },
        { min: 7,  title: "Khup Chan! 😍", text: "Almost perfect! Baki che answers mi tula kaan madhe sangen 😘" },
        { min: 4,  title: "Hmm... Not Bad! 😏", text: "Ajun thoda vel majhyasobat ghalav... mag 10/10 nakki! 😜❤️" },
        { min: 0,  title: "Kay re baba! 😂", text: "Kahi harkat nahi, tu majhi ahes he mahit ahe na — bas! Punha khel 😘" }
      ]
    },

    /* GAME 2 — Catch the hearts */
    catchHearts: {
      tab: "💗 Catch Hearts",
      title: "Catch The Hearts! ❤️",
      intro: "30 seconds madhe jitke hearts pakadta yetil titke pakad! 💗\n✨ Gold heart = +3   •   💔 Broken heart = −2",
      seconds: 30,
      winScore: 25,
      startButton: "Start Game 💗",
      againButton: "Punha khel 🔁",
      winTitle: "Tu jinklis! 🏆💗",
      winText: "Itke sagle hearts pakadle... pan majha heart tar tu already pakadla ahes! 😍",
      loseTitle: "Chan khelis! 🥰",
      loseText: "Score kahi pan aso — majha heart tar kayam tujhach ahe 💗"
    },

    /* GAME 3 — Unlock my love letter
       answer = barobar option cha number (0 pasun). ✏️ tumchya prashnanpramane badla. */
    unlock: {
      tab: "💌 Love Lock",
      title: "Unlock My Love Letter 💌",
      intro: "3 locks ahet 🔒 — teen cute prashnanchi barobar uttara de, ani secret letter unlock kar!",
      questions: [
        { q: "Mi tula saglyat jast kay mhanto? 👑", options: ["Princess 👑", "Pagal 🤪", "Babu 🍼", "Cutie 🥰"], answer: 0 },        // ✏️
        { q: "Majha heart kunacha ahe? 💗", options: ["Majha! 🥹", "Tujha swatacha 😎", "Biryani cha 🍛"], answer: 0 },
        { q: "Aaj konacha birthday ahe? 🎂", options: ["Tujha 😎", "Majha! 👑", "Kunacha nahi 🙈"], answer: 1 }
      ],
      wrongReply: "Nahi ga! Punha try kar 😜",
      secretTitle: "Unlocked! 🔓💗",
      secretMessage: "Yayyy! Tu majha heart unlock kelas! 🥳\n\nPan khara sangu? Te tar pahilyapasunach tujhach hota... 🥹\n\nTujhyasathi kahihi — kadhihi — kuthehi. ❤️",
      againButton: "Lock again 🔁"
    },

    /* GAME 4 — This or That
       his: "a" kiva "b" lihila tar game shevti "match %" dakhavto. Rikama ("") thevla tar nahi. ✏️ */
    thisOrThat: {
      tab: "⚖️ This or That",
      title: "This or That — Couple Edition 💑",
      intro: "Pratyek round madhe ek nivad! Bagh tujhe choices kay sangtat... 😉",
      pairs: [
        { a: { emoji: "🚗", label: "Long Drive" },  b: { emoji: "🎬", label: "Movie Night" }, his: "" },
        { a: { emoji: "🤗", label: "Hug" },         b: { emoji: "😘", label: "Kiss" },        his: "" },
        { a: { emoji: "🌊", label: "Beach" },       b: { emoji: "⛰️", label: "Mountains" },   his: "" },
        { a: { emoji: "🍦", label: "Ice Cream" },   b: { emoji: "🍫", label: "Chocolate" },   his: "" },
        { a: { emoji: "❤️", label: "Cuddles" },     b: { emoji: "🛍️", label: "Shopping" },    his: "" },
        { a: { emoji: "🌅", label: "Sunrise" },     b: { emoji: "🌇", label: "Sunset" },      his: "" },
        { a: { emoji: "☕", label: "Chai" },        b: { emoji: "🧋", label: "Cold Coffee" }, his: "" },
        { a: { emoji: "🌧️", label: "Paus" },        b: { emoji: "❄️", label: "Thandi" },      his: "" }
      ],
      endTitle: "Tujhe choices = Apale next plans! 😍",
      endText: "Ya saglya goshti apan sobat karuyaat... promise! 🤞💗",
      againButton: "Punha khel 🔁"
    }
  },

  /* ---------------- 7. Love letter ---------------- */
  letter: {
    eyebrow: "Just For You 💌",
    title: "Ek Secret Goshta Sangaychi Ahe...",
    subtitle: "Envelope ughad... majha heart ithe ahe 💗",
    button: "Open My Heart ❤️",
    message:
      "Hey my love...\n\n" +
      "Tula mahit ahe ka, tu majhya life madhye ahes hech majhyasathi khup special ahe.\n\n" +
      "Tujha smile, tujha pagalpan, tuzha cute attitude ani tujhya sobatche chote chote moments... sagla khup special ahe.\n\n" +
      "Mi perfect nasel, pan tuzyasobat pratyek moment beautiful banvaycha majha prayatna asel.\n\n" +
      "Aaj tuzha birthday ahe, pan gift mala milala ahe... KARAN TU MAJHYA LIFE MADHYE AHES!\n\n" +
      "Always keep smiling, my princess.\n" +
      "Happy Birthday once again!\n\n" +
      "I LOVE YOU SO MUCH! ❤️",
    signature: "Forever tujha"
  },

  /* ---------------- 8. Gift ---------------- */
  gift: {
    eyebrow: "One More Thing 🎁",
    title: "Ajun ek gift baki ahe...",
    subtitle: "Box var tap kar kiva button dab 👇",
    button: "Unwrap Your Gift 🎁",
    message: "Majhyakadun tujhyasathi ek chotasa gift: majhe sagle hugs, sagle smiles ani majha pura vel — fakt tujhyasathi! 🎁💗",
    popup: "Tu majhyasathi gift nahi... TU MAJHA FAVOURITE PERSON AHES! ❤️",
    couponsTitle: "Tujhe Love Coupons 🎟️",
    couponsHint: "Coupon var tap kar ani redeem kar! Screenshot kadhun mala pathav 😘",
    // ✏️ Tumhala je promise karayche te coupons ithe lihi
    coupons: [
      { emoji: "🤗", title: "Unlimited Hugs", text: "Kadhihi, kuthehi redeem kar!" },
      { emoji: "🍕", title: "Food Date", text: "Tujhya avadichya jaagi, majhyakadun treat!" },
      { emoji: "🎬", title: "Movie Night", text: "Movie tujhya choice cha — no complaints 🤐" },
      { emoji: "😤", title: "Bhandan Maaf", text: "Ek bhandan, no questions asked 😂" },
      { emoji: "🚗", title: "Long Drive", text: "Tu fakt bol — gaadi tayar ahe!" },
      { emoji: "👑", title: "Princess Day", text: "Poorna divas — tu boss, mi tujha assistant 😌" }
    ],
    redeemed: "Redeemed ✅ Screenshot pathav 😘"
  },

  /* ---------------- 9. Grand finale ---------------- */
  finale: {
    title: "Happy Birthday, My Forever Favourite Person! ❤️",
    line1: "Tu hasat raha, khush raha... karan tuzha smile majhya sathi saglyat precious ahe.",
    line2: "I LOVE YOU IN EVERY UNIVERSE! 💗",
    button: "One Last Surprise? 🥹",
    surprisePhoto: "assets/photos/17.jpg",
    surpriseCaption: "Me & My Forever 💗",
    surpriseMessage:
      "Ani ho... ajun ek goshta 🥹\n\n" +
      "Ha website fakt code nahi ahe — ha majha prem ahe, pratyek line madhe, pratyek pixel madhe.\n\n" +
      "Tu majha aaj ahes, majha udya ahes, ani majha forever ahes.\n\n" +
      "Promise kar — ashich hasat rahshil, ashich pagalpan karshil, ani ashich majhyavar prem karshil. ❤️\n\n" +
      "Happy Birthday, majhi Princess Sayali! 🎂👑",
    replay: "Punha suruvatipasun 🔁",
    close: "Close 💗"
  },

  footer: "Made with 💗 only for you · 12.12"
};
