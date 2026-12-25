/* Study Go から作ったファイル（tools/make-sg.mjs）。手で直さない */
/* Study Go — core utilities (RNG, formatting, answer checking, storage) */
var SG = (typeof window !== 'undefined' ? (window.SG = window.SG || {}) : (globalThis.SG = globalThis.SG || {}));
(function (SG) {
  'use strict';

  // ---------- seeded random ----------
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makeR(seed) {
    const r = mulberry32(seed >>> 0);
    const R = {
      f: r,
      int: (a, b) => a + Math.floor(r() * (b - a + 1)),
      pick: arr => arr[Math.floor(r() * arr.length)],
      chance: p => r() < p,
      shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
      nz: (a, b) => { let v; do { v = R.int(a, b); } while (v === 0); return v; },
      sample: (arr, k) => R.shuffle(arr).slice(0, k),
      sign: () => (r() < 0.5 ? -1 : 1)
    };
    return R;
  }
  const rnd = makeR((Date.now() ^ (Math.random() * 1e9)) >>> 0); // non-seeded for play-time

  // ---------- math helpers ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const MINUS = '−';
  // number for display (− sign)
  const N = n => (n < 0 ? MINUS + Math.abs(n) : String(n));
  // number in parentheses if negative
  const P = n => (n < 0 ? '(' + MINUS + Math.abs(n) + ')' : String(n));
  // decimal display (avoid float noise)
  const D = (n, k) => { const v = +(+n).toFixed(k === undefined ? 6 : k); return N(v); };

  // fraction object
  function F(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  // fraction display string. markup ⟦a|b⟧ renders stacked
  function fd(n, d) {
    const f = F(n, d);
    if (f.d === 1) return N(f.n);
    return (f.n < 0 ? MINUS : '') + '⟦' + Math.abs(f.n) + '|' + f.d + '⟧';
  }
  // fraction answer string a/b
  function fa(n, d) {
    const f = F(n, d);
    if (f.d === 1) return String(f.n);
    return f.n + '/' + f.d;
  }
  // coefficient times variable, as display. coef may be fraction {n,d}
  function term(c, v, first) {
    if (c === 0) return '';
    const neg = c < 0, a = Math.abs(c);
    const coef = (a === 1 && v) ? '' : String(a);
    if (first) return (neg ? MINUS : '') + coef + v;
    return (neg ? ' ' + MINUS + ' ' : ' + ') + coef + v;
  }
  // expression from [[coef,var],...]
  function ex(terms) {
    let s = '';
    terms.forEach(([c, v]) => { if (c === 0) return; s += term(c, v, s === ''); });
    return s === '' ? '0' : s;
  }
  // squared variable helper
  const SQ = '²', CU = '³';

  // simplify sqrt: returns {k, r} with k√r
  function sqrtSimp(n) {
    let k = 1, r = n;
    for (let i = 2; i * i <= r; i++) { while (r % (i * i) === 0) { r /= i * i; k *= i; } }
    return { k, r };
  }
  function sqrtStr(n) { // display of √n simplified
    const s = sqrtSimp(n);
    if (s.r === 1) return String(s.k);
    return (s.k === 1 ? '' : s.k) + '√' + s.r;
  }

  // ---------- answer normalisation ----------
  const KATA = /[ァ-ヶ]/g;
  const toHira = s => s.replace(KATA, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

  function normMath(s) {
    s = String(s).replace(/\^/g, '');
    s = s.normalize('NFKC').toLowerCase();
    s = s.replace(/[−ー－‐–—―]/g, '-').replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[，、]/g, ',').replace(/\s+/g, '');
    s = s.replace(/≦|≤/g, '<=').replace(/≧|≥/g, '>=');
    s = s.replace(/(\d)(cm2|cm3|cm|km|m2|m|度|個|通り|人|回|枚|分|秒|g|円|本|倍|l|ml|歳|年後|日|時間|点|匹|ページ|番目|kg)$/, '$1');
    s = s.replace(/°/g, '').replace(/[。]$/, '');
    s = s.replace(/^\+/, '');
    return s;
  }
  const CONTR = {
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not',
    "wasn't": 'was not', "weren't": 'were not', "can't": 'can not', 'cannot': 'can not', "won't": 'will not',
    "haven't": 'have not', "hasn't": 'has not', "i'm": 'i am', "you're": 'you are', "she's": 'she is', "he's": 'he is',
    "it's": 'it is', "we're": 'we are', "they're": 'they are', "that's": 'that is', "mustn't": 'must not',
    "shouldn't": 'should not', "couldn't": 'could not', "wouldn't": 'would not', "i'll": 'i will', "you'll": 'you will',
    "he'll": 'he will', "she'll": 'she will', "we'll": 'we will', "they'll": 'they will', "what's": 'what is',
    "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "there's": 'there is',
    "let's": 'let us', "where's": 'where is', "who's": 'who is', "i'd": 'i would'
  };
  function normEn(s) {
    s = String(s).normalize('NFKC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"');
    s = s.replace(/[.,!?;:"]/g, ' ').replace(/\s+/g, ' ').trim();
    s = s.split(' ').map(w => CONTR[w] || w).join(' ');
    return s;
  }
  function normJa(s, kana) {
    s = String(s).normalize('NFKC').replace(/[\s　。、「」『』・]/g, '');
    if (kana) s = toHira(s);
    return s;
  }
  function norm(s, inp) {
    if (inp === 'en') return normEn(s);
    if (inp === 'kana') return normJa(s, true);
    if (inp === 'ja') return normJa(s, false);
    return normMath(s);
  }
  function splitSet(s) {
    const out = [];
    s.split(',').forEach(p => {
      p = p.replace(/^[a-z]=/, '');
      if (!p) return;
      if (p[0] === '±') { out.push(p.slice(1), '-' + p.slice(1)); }
      else out.push(p);
    });
    return out.sort().join(',');
  }
  function splitXY(s) {
    s = s.replace(/^\(|\)$/g, '');
    const parts = s.split(',').filter(Boolean);
    const vars = ['x', 'y', 'z'];
    return parts.map((p, i) => (/^[a-z]=/.test(p) ? p : vars[i] + '=' + p)).sort().join(',');
  }
  // check a user answer against a question
  const UNIT_RE = /(g\/cm3|kg\/m3|g\/m3|n\/m2|hpa|pa|kwh|wh|km\/h|km\/s|m\/s|cm\/s|ma|kj|j|w|v|a|ω|ohm|n|c|%|kg|mg|g|cm3|cm2|cm|mm|km|m|秒後|秒間|秒|分間|分の1|分|時間|時|倍|回|個|hz|ml|l|度|年|日|光年|万km|億km|人|本|ppm|個体)$/;
  const numEq = (a, b) => { if (!/^-?\d+(\.\d+)?$/.test(a) || !/^-?\d+(\.\d+)?$/.test(b)) return false; return Math.abs(parseFloat(a) - parseFloat(b)) < 1e-9; };
  function check(q, user) {
    const inp = q.inp || 'math';
    let u = norm(user, inp);
    if (inp === 'num') { u = u.replace(/^約/, '').replace(UNIT_RE, '').replace(/^約/, ''); }
    if (!u) return false;
    if (inp === 'num') { for (const a of [ascii(q.a)].concat(q.acc || [])) { const na = norm(a, inp); if (u === na || numEq(u, na)) return true; } return false; }
    const acc = [ascii(q.a)].concat(q.acc || []);
    for (const a of acc) {
      const na = norm(a, inp);
      if (u === na) return true;
      if (inp === 'math') {
        if (q.cmp === 'set' && splitSet(u) === splitSet(na)) return true;
        if (q.cmp === 'xy' && splitXY(u) === splitXY(na)) return true;
        if (u.replace(/^[a-z]=/, '') === na.replace(/^[a-z]=/, '') && !q.cmp) return true;
      }
    }
    return false;
  }

  // ---------- html ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // light markup for trusted question text: ⟦a|b⟧ fraction, 〔x〕 underline, **b** bold, a⃗ vector, newline
  function fmt(s) {
    let h = esc(s == null ? '' : s);
    h = h.replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
    h = h.replace(/〔([^〕]*)〕/g, '<span class="ul">$1</span>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // ベクトル a⃗・AB⃗：矢印の記号はフォントによって出ないので、CSS で矢印をかく
    h = h.replace(/([A-Z]{2}|[a-z])\u20D7/g, '<span class="vec">$1</span>');
    h = h.replace(/\n/g, '<br>');
    return h;
  }
  // plain text version of a question string (for compare / tts)
  const plain = s => String(s).replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '$1/$2').replace(/[〔〕]/g, '').replace(/\*\*/g, '');
  // ascii-ish version for answer checking: fractions with operators get parentheses
  const wrapP = t => (/[\s+−\-±]/.test(t.trim().replace(/^[−\-]/, '')) ? '(' + t + ')' : t);
  const ascii = s => String(s).replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, (m, a, b) => wrapP(a) + '/' + wrapP(b)).replace(/[〔〕]/g, '').replace(/\*\*/g, '');

  // ---------- dates ----------
  const pad = n => String(n).padStart(2, '0');
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
  function addDays(k, n) { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
  function fmtDur(ms, withSec) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    if (withSec) return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
    if (h) return h + '時間' + (m ? m + '分' : '');
    return m + '分';
  }
  function fmtClock(ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  Object.assign(SG, {
    hashStr, makeR, rnd, gcd, lcm, MINUS, N, P, D, F, fd, fa, term, ex, SQ, CU, sqrtSimp, sqrtStr,
    norm, normMath, normEn, normJa, toHira, check, esc, fmt, plain, ascii,
    dayKey, parseDay, addDays, daysBetween, fmtDur, fmtClock, pad
  });
})(SG);

/* Study Go — 自由英作文の採点（条件チェック＋正確度） */
(function (SG) {
  'use strict';
  const set = s => new Set(s.trim().split(/\s+/));

  // ---------- 中学英語の単語（原形・基本形） ----------
  const FUNC = `a an the and or but so because if when while before after until till since though although than as at by for from in into of off on onto out over to up with without about above across against along among around behind below beside between beyond down during except inside near outside past through toward towards under within upon
  i me my mine myself you your yours yourself yourselves he him his himself she her hers herself it its itself we us our ours ourselves they them their theirs themselves this that these those who whom whose which what where when why how there here not no yes all any some every each both either neither none one ones other others another such same own many much more most few fewer less least little lot lots very too also just only even still already yet ever never always usually often sometimes once twice again soon later now then today tonight tomorrow yesterday ago maybe perhaps really quite rather almost enough else together away back forward home abroad anyway however therefore instead please hello hi bye goodbye thanks okay ok oh wow well like
  be am is are was were been being do does did done doing have has had having can could will would shall should may might must let
  zero two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million first second third fourth fifth sixth seventh eighth ninth tenth twelfth twentieth half percent`;
  const NOUN = `time day week month year hour minute morning afternoon evening night noon weekend holiday vacation season spring summer fall autumn winter monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december birthday future past present date century moment
  person people man men woman women boy girl child children baby kid family father mother dad mom mum parent brother sister grandfather grandmother grandma grandpa grandparent uncle aunt cousin son daughter husband wife friend classmate teacher student doctor nurse pilot player singer artist scientist engineer farmer police officer chef driver writer volunteer neighbor neighbour member team captain leader host guest visitor tourist stranger fan hero king queen prince princess everyone everybody someone somebody anyone anybody nobody nothing something anything everything staff clerk worker coach athlete designer programmer astronaut vet veterinarian lawyer firefighter actor actress president
  school class classroom lesson subject english japanese math mathematics science history music art homework test exam club gym library desk chair pencil pen notebook textbook book dictionary blackboard bag uniform rule grade junior high elementary university college report speech contest festival trip excursion graduation ceremony question answer word sentence language culture study course schedule event activity
  house room kitchen bedroom bathroom garden yard park station airport hospital shop store supermarket restaurant cafe museum zoo aquarium temple shrine castle city town village country world earth place street road bridge river lake sea ocean beach mountain hill forest island area center centre building hotel office factory farm field stadium theater theatre cinema post bank church tower japan america australia canada china korea india france germany italy spain england britain brazil egypt kyoto tokyo osaka hokkaido okinawa nara hiroshima fuji asia europe africa side
  thing car bus train bike bicycle plane airplane ship boat taxi phone smartphone computer internet tablet camera television tv radio video game movie picture photo letter email message card gift money ticket map watch clock table bed door window wall floor box ball bat racket guitar piano violin drum song dance story news newspaper magazine comic manga anime toy clothes shirt shoe hat cap jacket umbrella key cup glass bottle plate dish food water tea coffee milk juice rice bread breakfast lunch dinner meal sushi ramen curry pizza hamburger sandwich salad soup cake cookie chocolate ice cream fruit apple banana orange strawberry vegetable tomato potato carrot egg meat fish chicken beef pork sugar salt snack candy noodle bento onigiri tempura
  animal dog cat bird horse cow pig rabbit bear lion tiger elephant monkey panda whale dolphin insect tree flower plant leaf grass sun moon star sky cloud rain snow wind weather air light fire energy nature environment pollution garbage trash plastic paper climate temperature
  idea dream goal plan way reason problem point example opinion experience memory life health peace war love hope fun job work hobby interest sport soccer baseball basketball tennis volleyball swimming badminton running skiing skating judo kendo karate practice match tournament race skill chance power information knowledge mind heart body head hand eye ear face hair leg foot feet arm voice name number color colour size shape kind type part end beginning top bottom middle front advice help support effort success mistake difference technology society community nation government law right safety danger accident trouble damage disaster earthquake typhoon e-book ebook screen data result cost price rest sleep habit lifestyle stress smile tear treasure memory ability character personality challenge chance view sound noise speed space system service product brand gift message thanks luck trouble meaning matter fact truth secret topic theme purpose`;
  const VERB = `accept act add agree allow answer appear arrive ask attend become begin believe belong borrow break bring build buy call carry catch celebrate change cheer choose clean climb close collect come communicate compare continue cook copy cost count create cross cry cut dance decide deliver depend describe design destroy develop die discover discuss do draw dream drink drive drop eat encourage end enjoy enter escape exchange excite expect experience explain fall feel fight fill find finish fix fly follow forget forgive get give go graduate grow guess happen hate have hear help hide hit hold hope hurry hurt imagine improve increase introduce invent invite join jump keep kill know laugh learn leave lend let lie like listen live look lose love make marry mean meet miss move need notice open order paint pass pay pick plan plant play practice practise prefer prepare protect pull push put rain reach read realize realise recycle reduce relax remember repeat reply respect rest return reuse ride ring rise run save say see sell send serve set shake share shine shop shout show sing sit skate ski sleep smell smile snow solve sound speak spend stand start stay steal stop study succeed support surprise swim take talk taste teach tell thank think throw touch travel try turn understand use visit wait wake walk want wash waste watch wear win wish wonder work worry write check choose spend train relax belong cover throw guide raise wake vote fail pray hang seem receive arrive solve`;
  const ADJ = `good bad big small large long short tall high low new old young great nice beautiful pretty cute cool kind friendly happy sad glad sorry angry tired sleepy hungry thirsty sick ill fine busy free easy difficult hard soft simple important necessary useful helpful interesting interested exciting excited boring bored surprising surprised amazing wonderful fantastic famous popular favorite favourite special different same similar real true false right wrong correct clean dirty quiet noisy loud fast slow quick early late near far close full empty rich poor expensive cheap safe dangerous healthy strong weak heavy light dark bright warm hot cold fresh delicious sweet bitter spicy whole main local foreign international traditional modern natural public private open closed ready able careful careless clever smart wise funny serious lucky unlucky convenient comfortable uncomfortable possible impossible several various certain sure afraid alone alive dead perfect terrible horrible excellent major elderly sunny rainy cloudy snowy windy colorful colourful peaceful wonderful unique useful usual unusual nervous proud brave gentle polite honest active shy calm crowded fun green blue red yellow white black brown pink purple gray grey golden physical mental social global digital electric online daily`;
  const MORE = `last next page note emergency experiment battery patient cherry countryside review seafood pet glove kangaroo koala dear deer smell lake event action sweets firework fireworks kimono yukata souvenir soba udon tofu matcha jam novel poem poster project presentation diary calendar comedy drama concert band chorus orchestra brass festival parade marathon volunteer recycling plastic bottle bag tablet bread pasta steak grape peach melon lemon onion cabbage corn bean beans soy miso natto tuna salmon shrimp octopus squid noodles dessert sweets pie pudding candy gum nut garden balcony sofa towel soap toothbrush mirror shelf stairs elevator roof ceiling fence gate pool playground beach coast valley desert jungle volcano planet universe galaxy rocket robot ai smartphone app application website blog keyboard mouse printer battery charger cable message chat video channel podcast sticker luggage passport ticket tour guide hotel airport flight pilot seat menu bill coin wallet price sale discount customer staff manager company business shop owner interview resume career skill license
  explain introduce suggest recommend realize decide prepare arrange organize search check grow raise feed water cut wipe sweep vacuum fold iron hang dry trust thank apologize promise forgive admire respect support cheer encourage inspire motivate achieve fail pass score lose gain earn spend save borrow lend rent own manage lead follow obey hope wish pray care worry
  cure cancer solar vaccine drone predict medical chore mars`;
  const BIG = `ability absent according activity actor address adult advanced adventure afraid ahead aim alarm album alike aloud alright amount ancient angle ankle announce annoy ant anxious anyway apart apply argue army arrange arrow article ashamed aside asleep attack attention attract audience author average avoid awake award aware awful background bake bakery balance balloon bamboo bar barber basket bath bathe battle beard beat beauty bee beg behave belief bell belt bench bend benefit berry bet bill billion biology birth biscuit bit bite blank blanket blind block blood blossom blow board boil bone boot border boss bow bowl brain branch brave breath breathe brick brief brilliant broad brush bubble bucket budget bug burn bury bush butter butterfly button cage calculate calm campaign camping cancel candle capital career carpet cartoon case cash cause cave cell cent central chain chalk champion channel chapter character charge charity chart chase cheat cheek cheerful cheese chemistry chest chief chin chip choice circle citizen claim clap classic clay clear click client cliff clinic cloth coast coat code collection column comb comfort common communication compete competition complain complete condition confident confuse congratulations connect consider contact contain contest conversation corner cotton cough couple courage court crash crazy creature credit crew crime crop crowd crown cruel cultural cupboard curious current curtain custom cycle deaf deal death debate decision deep degree delay delight demand dentist deny depth deserve desire destination detail detective device diamond diet dinosaur direct direction director disappear disease distance divide dizzy document doll dollar double doubt downstairs downtown dozen dress dry duck dust duty eager eagle earn earring ease east eastern economy edge education effect elbow electricity entrance envelope equal equipment eraser error essay eventually evidence exact examine except exercise exhibition exit expensive expert explore export express expression extra extremely fail fair faith familiar fancy fare fashion fat fault fear feather feature fee female figure final finger firm fit flag flame flat flavor flavour float flood flour flow flu focus fog folk following fond forecast former fortune fox frame freedom freeze fridge frightened frog front frozen fry fuel function fund furniture gallery gap garage gas general generation gesture ghost giant giraffe glue goat god gold golf goods grab gram grammar grand graph grateful grave greet ground group guard guilty habit hall handle handsome harbor harm harmony headache heal heat heaven height helmet highway hike hint hire hole holy honey honor hook horror hostel housework huge human humid humor hunt ideal identity ignore illness image immediately importance impress impression include income indeed independent indoor industry inform injure injury ink instance instruction instrument intelligent intend invention iron item jeans jewel jewelry joke journey joy judge jump junk justice kick kilometer kingdom kiss knee knife knock label lady land landscape lane laptop latest laundry lawn layer lazy league lean leather lecture lens level lid lift limit link lip liquid list liter litter loan lock lonely loose loss lottery lovely machine magic mail male mall manner mark market mask mass master mat material measure medal medicine medium melt mention mess metal method midnight mild mind minor mix model monster mood moral motor mouth movement mud muscle mushroom musician mystery nail narrow native naughty navy neat neck necklace negative nephew nest net network niece nose novel obey object offer official oil opposite option ordinary organization origin original outdoor oven owl pack package pain painting pair palace pale pan pants paragraph pardon parking particular partner party passenger passion path patience pattern pause pear penguin pepper perform performance perfume period permission personal phrase pick picnic piece pile pill pin pipe pity platform pleasant pleased pleasure plenty pocket poet poison pole polite pond pop population port position positive pot pound pour poverty powder practical precious press pressure pretend prevent previous pride print prison prize process produce profession professor profit program progress proper prove provide pump punish pupil purse puzzle quality quantity quarter queue quiz rail rainbow range rare rate raw react reality receipt receive recent recipe record recover rectangle refrigerator refuse region regular relationship relative release religion remain remind remote remove repair replace request require rescue research reserve resource respond responsibility retire rhythm riddle risk rival rob rock role roll root rope rose rough round route row royal rub rubbish rude ruin ruler rush safety sail sailor salary sand satisfy sauce sausage scale scare scarf scene scenery scholarship scissors score scream sculpture seat secretary section security seed seek seem seldom select selfish semester sense sensitive separate servant session setting settle shade shadow shallow shame sharp shell shelter shift shock shoot shore shoulder shower shut sight sign signal silent silk silly silver sincerely single sink site situation skin skirt slice slide slim slip slope smoke smooth snake sneakers sock soil soldier solid solution sore soul sour source south southern spare spell spider spirit split spoon spot spray square stage stair stamp standard statue steady steam steel steep stick sticky stiff stomach stone storm straight strange stream strength stretch strict string stripe structure stuff style subway success sudden suit suitcase sum sunrise sunset sunshine supper supply surf surface surround survey survive suspect swallow sweat sweater switch symbol tail talent tank tap task tax teamwork teammate teenager telephone tent term terrible terrific text thick thief thin thread throat tidy tie tight tiny tip tire title toast toe toilet tomb tongue tool tooth total tough track trade tradition traffic tragedy trap treat trend trial triangle trick trophy tropical truck tube tune tunnel turtle twin ugly underground unless upset upstairs urban urgent useless valley valuable value vase vegetarian vehicle version victim victory view violent visa vision vocabulary volume vote wage waist wallet wardrobe warn wave wealth weapon web wedding weekday weigh weight welcome west western wet wheel whisper whistle wide wild wing wire witch wolf wood wool worm worth wound wrap wrist yell yoga youth zone milky snowboarding snowboard hot spring springs anywhere somewhere everywhere nowhere cheer cheerful seem`;
  const ADV = `well slowly quickly carefully easily happily really actually finally especially probably certainly suddenly recently usually generally clearly simply exactly hard fast early late together abroad outside inside everywhere somewhere anywhere nowhere online forever someday also`;
  // 不規則変化（原形 → [過去形, 過去分詞]）
  const IRR = {
    be: ['was', 'been'], become: ['became', 'become'], begin: ['began', 'begun'], break: ['broke', 'broken'], bring: ['brought', 'brought'], build: ['built', 'built'], buy: ['bought', 'bought'], catch: ['caught', 'caught'], choose: ['chose', 'chosen'], come: ['came', 'come'], cost: ['cost', 'cost'], cut: ['cut', 'cut'], do: ['did', 'done'], draw: ['drew', 'drawn'], drink: ['drank', 'drunk'], drive: ['drove', 'driven'], eat: ['ate', 'eaten'], fall: ['fell', 'fallen'], feel: ['felt', 'felt'], fight: ['fought', 'fought'], find: ['found', 'found'], fly: ['flew', 'flown'], forget: ['forgot', 'forgotten'], get: ['got', 'gotten'], give: ['gave', 'given'], go: ['went', 'gone'], grow: ['grew', 'grown'], have: ['had', 'had'], hear: ['heard', 'heard'], hide: ['hid', 'hidden'], hit: ['hit', 'hit'], hold: ['held', 'held'], hurt: ['hurt', 'hurt'], keep: ['kept', 'kept'], know: ['knew', 'known'], leave: ['left', 'left'], lend: ['lent', 'lent'], let: ['let', 'let'], lose: ['lost', 'lost'], make: ['made', 'made'], mean: ['meant', 'meant'], meet: ['met', 'met'], pay: ['paid', 'paid'], put: ['put', 'put'], read: ['read', 'read'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'], rise: ['rose', 'risen'], run: ['ran', 'run'], say: ['said', 'said'], see: ['saw', 'seen'], sell: ['sold', 'sold'], send: ['sent', 'sent'], set: ['set', 'set'], shake: ['shook', 'shaken'], shine: ['shone', 'shone'], show: ['showed', 'shown'], sing: ['sang', 'sung'], sit: ['sat', 'sat'], sleep: ['slept', 'slept'], speak: ['spoke', 'spoken'], spend: ['spent', 'spent'], stand: ['stood', 'stood'], steal: ['stole', 'stolen'], swim: ['swam', 'swum'], take: ['took', 'taken'], teach: ['taught', 'taught'], tell: ['told', 'told'], think: ['thought', 'thought'], throw: ['threw', 'thrown'], understand: ['understood', 'understood'], wake: ['woke', 'woken'], wear: ['wore', 'worn'], win: ['won', 'won'], write: ['wrote', 'written'], hang: ['hung', 'hung'], lie: ['lay', 'lain']
  };
  const IRR_ADJ = { good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], many: ['more', 'most'], much: ['more', 'most'], little: ['less', 'least'], far: ['farther', 'farthest'] };
  const IRR_PL = { child: 'children', man: 'men', woman: 'women', foot: 'feet', tooth: 'teeth', mouse: 'mice', person: 'people', fish: 'fish', sheep: 'sheep' };
  const EXTRA = `can't won't don't doesn't didn't isn't aren't wasn't weren't haven't hasn't hadn't couldn't wouldn't shouldn't mustn't i'm you're he's she's it's we're they're that's there's here's what's who's where's let's i'll you'll he'll she'll we'll they'll it'll i've you've we've they've i'd you'd he'd she'd we'd they'd cannot better best worse worst more most less least farther further children men women feet teeth mice people`;

  const D = new Set();
  [FUNC, NOUN, VERB, ADJ, ADV, EXTRA, MORE, BIG].forEach(s => set(s).forEach(w => D.add(w)));
  Object.entries(IRR).forEach(([b, f]) => { D.add(b); f.forEach(x => D.add(x)); });
  const VB = set(VERB); Object.keys(IRR).forEach(b => VB.add(b));
  const AD = set(ADJ);
  const PAST2BASE = {}; Object.entries(IRR).forEach(([b, [p, pp]]) => { if (p !== b) PAST2BASE[p] = b; if (pp !== b) PAST2BASE[pp] = PAST2BASE[pp] || b; });
  const VOW = /^[aeiou]/;

  // ---------- inflection ----------
  const DOUBLE_EXTRA = set('begin forget prefer admit occur refer control regret permit travel');
  const cvc = b => b.length <= 4 && /[^aeiou][aeiou][^aeiouwxy]$/.test(b) && !/^(open|visit|enter|listen|happen)$/.test(b);
  function inflect(b, suf) {
    if (suf === 's') {
      if (b === 'have') return 'has'; if (b === 'be') return 'is';
      if (/(s|sh|ch|x|z|o)$/.test(b) && b !== 'piano' && b !== 'photo') return b + 'es';
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies';
      return b + 's';
    }
    if (suf === 'ed') {
      if (/e$/.test(b)) return b + 'd';
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
      if (cvc(b) || DOUBLE_EXTRA.has(b)) return b + b.slice(-1) + 'ed';
      return b + 'ed';
    }
    if (suf === 'ing') {
      if (/ie$/.test(b)) return b.slice(0, -2) + 'ying';
      if (/[^eoy]e$/.test(b) && b !== 'be') return b.slice(0, -1) + 'ing';
      if (cvc(b) || DOUBLE_EXTRA.has(b)) return b + b.slice(-1) + 'ing';
      return b + 'ing';
    }
    if (suf === 'er' || suf === 'est') {
      if (/e$/.test(b)) return b + (suf === 'er' ? 'r' : 'st');
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'i' + suf;
      if (cvc(b)) return b + b.slice(-1) + suf;
      return b + suf;
    }
    return b + suf;
  }
  const longAdj = b => b.length >= 7 || /(ful|ous|ing|ive|ed|ble|ant|ent|al|ic|less)$/.test(b);

  // 単語の判定 → {ok:true} / {ok:false, kind, fix}
  function checkWord(w) {
    if (D.has(w) || /^\d/.test(w) || w.length === 1) return { ok: true };
    const base = w.replace(/'s$|s'$/, '');
    if (base !== w && (D.has(base) || checkWord(base).ok)) return { ok: true };
    // 不規則動詞に -ed をつけた形
    const m = w.match(/^(.+?)(ed|d)$/);
    if (m) {
      for (const b of [m[1], m[1] + 'e', m[1].replace(/(.)\1$/, '$1')]) {
        if (IRR[b] && IRR[b][0] !== b + 'ed') return { ok: false, kind: 'irr', fix: IRR[b][0], base: b };
      }
    }
    // 複数形の不規則
    for (const [b, pl] of Object.entries(IRR_PL)) if (w === b + 's' || w === b + 'es') return { ok: false, kind: 'pl', fix: pl, base: b };
    // 比較級・最上級
    const mc = w.match(/^(.+?)(er|est|r|st)$/);
    if (mc) {
      const suf = mc[2].replace(/^(r|st)$/, x => (x === 'r' ? 'er' : 'est'));
      for (const b of [mc[1], mc[1] + 'e', mc[1].replace(/i$/, 'y'), mc[1].replace(/(.)\1$/, '$1')]) {
        if (IRR_ADJ[b] && AD.has(b) || IRR_ADJ[b] && b === 'much') return { ok: false, kind: 'cmp', fix: IRR_ADJ[b][suf === 'er' ? 0 : 1], base: b };
        if (AD.has(b)) {
          if (longAdj(b)) return { ok: false, kind: 'more', fix: (suf === 'er' ? 'more ' : 'most ') + b, base: b };
          if (inflect(b, suf) === w) return { ok: true };
          return { ok: false, kind: 'spell', fix: inflect(b, suf), base: b };
        }
      }
    }
    // 規則変化（-s / -ed / -ing / -er / -ly など）
    const tries = [];
    const add = (b, suf) => tries.push([b, suf]);
    let x;
    if ((x = w.match(/^(.+)ies$/))) add(x[1] + 'y', 's');
    if ((x = w.match(/^(.+)es$/))) add(x[1], 's');
    if ((x = w.match(/^(.+)s$/))) add(x[1], 's');
    if ((x = w.match(/^(.+)ied$/))) add(x[1] + 'y', 'ed');
    if ((x = w.match(/^(.+)ed$/))) { add(x[1], 'ed'); add(x[1] + 'e', 'ed'); add(x[1].replace(/(.)\1$/, '$1'), 'ed'); }
    if ((x = w.match(/^(.+)d$/))) add(x[1], 'ed');
    if ((x = w.match(/^(.+)ying$/))) add(x[1] + 'ie', 'ing');
    if ((x = w.match(/^(.+)ing$/))) { add(x[1], 'ing'); add(x[1] + 'e', 'ing'); add(x[1].replace(/(.)\1$/, '$1'), 'ing'); }
    if ((x = w.match(/^(.+)ily$/))) add(x[1] + 'y', 'ly');
    if ((x = w.match(/^(.+)ly$/))) { add(x[1], 'ly'); add(x[1] + 'le', 'ly'); }
    if ((x = w.match(/^(.+)ally$/))) add(x[1], 'ly');
    if ((x = w.match(/^(.+)(ful|less|ness|ment|er|or|ist|ion|ation|y)$/))) { add(x[1], x[2]); add(x[1] + 'e', x[2]); add(x[1].replace(/(.)\1$/, '$1'), x[2]); add(x[1].replace(/i$/, 'y'), x[2]); }
    let verbFix = null;
    for (const [b, suf] of tries) {
      if (!D.has(b)) continue;
      if (VB.has(b) && (suf === 's' || suf === 'ed' || suf === 'ing')) {
        if (suf === 'ed' && IRR[b] && IRR[b][0] !== inflect(b, 'ed')) { verbFix = verbFix || { ok: false, kind: 'irr', fix: IRR[b][0], base: b }; continue; }
        if (inflect(b, suf) === w || (suf === 's' && b + 's' === w && !/[^aeiou]y$/.test(b)) || (b === 'travel' && (w === 'traveled' || w === 'traveling'))) return { ok: true };
        verbFix = verbFix || { ok: false, kind: 'spell', fix: inflect(b, suf), base: b };
        continue;
      }
      return { ok: true };
    }
    if (verbFix) return verbFix;
    // スペルミス候補
    const near = nearest(w);
    if (near) return { ok: false, kind: 'spell', fix: near };
    return { ok: true, unknown: true };
  }
  // Damerau（OSA）距離
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let rowMin = 1e9;
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v; if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  const DL = [...D].filter(w => /^[a-z]+$/.test(w) && w.length >= 2);
  function nearest(w) {
    if (w.length < 3) return null;
    const max = w.length <= 4 ? 1 : 2;
    let best = null, bd = max + 1;
    for (const c of DL) { const v = dist(w, c, max); if (v < bd || (v === bd && best && Math.abs(c.length - w.length) < Math.abs(best.length - w.length))) { bd = v; best = c; } }
    return bd <= max ? best : null;
  }

  // ---------- tokenize ----------
  const EXP = { "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "don't": ['do', 'not'], "doesn't": ['does', 'not'], "didn't": ['did', 'not'], "isn't": ['is', 'not'], "aren't": ['are', 'not'], "wasn't": ['was', 'not'], "weren't": ['were', 'not'], "haven't": ['have', 'not'], "hasn't": ['has', 'not'], "couldn't": ['could', 'not'], "wouldn't": ['would', 'not'], "shouldn't": ['should', 'not'], "mustn't": ['must', 'not'], "i'm": ['i', 'am'], "you're": ['you', 'are'], "we're": ['we', 'are'], "they're": ['they', 'are'], "he's": ['he', 'is'], "she's": ['she', 'is'], "it's": ['it', 'is'], "that's": ['that', 'is'], "there's": ['there', 'is'], "let's": ['let', 'us'], "i'll": ['i', 'will'], "you'll": ['you', 'will'], "we'll": ['we', 'will'], "they'll": ['they', 'will'], "he'll": ['he', 'will'], "she'll": ['she', 'will'], "it'll": ['it', 'will'], "i've": ['i', 'have'], "you've": ['you', 'have'], "we've": ['we', 'have'], "they've": ['they', 'have'] };
  const NOAPOS = { dont: "don't", doesnt: "doesn't", didnt: "didn't", cant: "can't", wont: "won't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", havent: "haven't", hasnt: "hasn't", couldnt: "couldn't", shouldnt: "shouldn't", im: "i'm", ive: "i've", thats: "that's", whats: "what's", lets: "let's", youre: "you're", theyre: "they're" };
  function sentences(text) {
    const t = String(text).replace(/[’‘`]/g, "'").replace(/\r/g, '');
    const parts = []; const re = /[^.!?\n]+[.!?]*/g; let m;
    while ((m = re.exec(t))) { const s = m[0].trim(); if (s) parts.push(s); }
    return parts.map(s => {
      const raw = s.match(/[A-Za-z]+(?:'[A-Za-z]+)*|\d+(?:[.,]\d+)?/g) || [];
      const toks = [];
      raw.forEach((r, k) => { let lw = r.toLowerCase(); if (NOAPOS[lw]) lw = NOAPOS[lw]; (EXP[lw] || [lw]).forEach(x => toks.push({ w: x, o: r, k })); });
      return { s, raw, toks, end: /[.!?]$/.test(s) };
    });
  }

  // ---------- grammar ----------
  const SUBJ3 = set('he she it');
  const SUBJ_PL = set('i you we they');
  const MODAL = set('can could will would should must may might shall');
  const DOAUX = set('do does did');
  const TO_V = set('want wants wanted like likes liked need needs needed hope hopes hoped decide decides decided try tries tried plan plans planned going used able have has had would love loves loved began begin start started learn learned forget forgot remember remembered wish');
  const NOT_AFTER_BE = set('like love live open close clean free work rest dream plan help fun need cut set hit fly');
  const POSS = set('my his her our their your');
  const SING_N = set('father mother brother sister friend teacher dog cat grandfather grandmother uncle aunt family town city school country');
  const AN_OK = set('hour honest honor honour');
  const A_OK = set('uniform university unique useful usual user european one once unit union');
  const baseOf3s = w => { if (w === 'has') return 'have'; if (w === 'does') return 'do'; if (w === 'goes') return 'go'; if (w === 'is') return 'be'; let b; if (/ies$/.test(w) && VB.has(b = w.slice(0, -3) + 'y')) return b; if (/es$/.test(w) && VB.has(b = w.slice(0, -2))) return b; if (/s$/.test(w) && VB.has(b = w.slice(0, -1))) return b; return null; };
  const isPast = w => !!PAST2BASE[w] || (/ed$/.test(w) && (VB.has(w.slice(0, -2)) || VB.has(w.slice(0, -1)) || VB.has(w.slice(0, -3) + 'y') || VB.has(w.slice(0, -3))));
  const isBase = w => VB.has(w);
  function adjBase(w, suf) {
    if (!w.endsWith(suf)) return null; const st = w.slice(0, -suf.length);
    for (const b of [st, st.slice(0, -1), st + 'e', st.replace(/i$/, 'y')]) if (b && AD.has(b) && inflect(b, suf) === w) return b;
    return null;
  }

  function grammar(sts, issues, mark) {
    sts.forEach((S, si) => {
      const T = S.toks; if (!T.length) return;
      // 文頭の大文字
      const first = S.raw[0];
      if (first && /^[a-z]/.test(first) && first !== 'i') { issues.push({ t: 'cap', m: '文の最初は大文字で書こう', s: first }); mark(si, 0); }
      // 文末のピリオド
      if (!S.end && T.length >= 2) { issues.push({ t: 'punct', m: '文の終わりにピリオド（.）や ? をつけよう', s: '…' + S.raw.slice(-2).join(' ') }); mark(si, S.raw.length - 1); }
      for (let k = 0; k < T.length; k++) {
        const a = T[k], b = T[k + 1], c = T[k + 2];
        // i は大文字
        if (a.w === 'i' && a.o === 'i') { issues.push({ t: 'cap', m: '「I（わたしは）」はいつも大文字', s: a.o }); mark(si, a.k); }
        if (!b) continue;
        // 同じ単語のくり返し
        if (a.w === b.w && a.k !== b.k && !/^(that|very|had|ha)$/.test(a.w)) { issues.push({ t: 'gram', m: `同じ単語「${b.o}」が2回続いているよ`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // a / an
        if (a.w === 'a' && VOW.test(b.w) && !A_OK.has(b.w) && !/^(u[nb]i|eu|one|use)/.test(b.w)) { issues.push({ t: 'gram', m: `母音で始まる語の前は「an」：an ${b.o}`, s: a.o + ' ' + b.o }); mark(si, a.k); }
        if (a.w === 'an' && !VOW.test(b.w) && !AN_OK.has(b.w)) { issues.push({ t: 'gram', m: `子音で始まる語の前は「a」：a ${b.o}`, s: a.o + ' ' + b.o }); mark(si, a.k); }
        // 主語と be 動詞
        const prev = T[k - 1] ? T[k - 1].w : '';
        if (a.w === 'i' && (b.w === 'is' || b.w === 'are')) { issues.push({ t: 'gram', m: '主語が I のときは「am / was」', s: a.o + ' ' + b.o }); mark(si, b.k); }
        if ((a.w === 'you' || a.w === 'we' || a.w === 'they') && (b.w === 'is' || b.w === 'am' || (b.w === 'was' && prev !== 'if'))) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは「are / were」`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        if (SUBJ3.has(a.w) && (b.w === 'are' || b.w === 'am' || (b.w === 'were' && prev !== 'if' && prev !== 'wish'))) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは「is / was」`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        if (SUBJ3.has(a.w) && b.w === 'do' && !(c && c.w === 'you')) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは do ではなく does（否定は doesn't）`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // 三単現
        if (SUBJ3.has(a.w) && isBase(b.w) && !MODAL.has(b.w) && !DOAUX.has(b.w) && b.w !== 'be' && !(T[k - 1] && /^(let|make|made|help|helps|see|saw|watch|hear|heard)$/.test(T[k - 1].w))) {
          issues.push({ t: 'gram', m: `主語が ${a.o} のとき、現在の文では動詞に s をつけよう：${inflect(b.w, 's')}`, s: a.o + ' ' + b.o }); mark(si, b.k);
        }
        if (POSS.has(a.w) && SING_N.has(b.w) && c && isBase(c.w) && !MODAL.has(c.w) && !DOAUX.has(c.w) && !/^(and|or)$/.test(c.w) && c.w !== 'be' && T[k + 3] && !/^(and|or)$/.test(T[k + 3].w)) {
          issues.push({ t: 'gram', m: `主語が「${a.o} ${b.o}」（3人称単数）なので、動詞に s をつけよう：${inflect(c.w, 's')}`, s: `${a.o} ${b.o} ${c.o}` }); mark(si, c.k);
        }
        if (SUBJ_PL.has(a.w) && baseOf3s(b.w) && b.w !== 'is' && !(a.w === 'you' && prev === 'thank')) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは s をつけない：${baseOf3s(b.w) === 'have' ? 'have' : baseOf3s(b.w)}`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // 助動詞の後は原形
        if (MODAL.has(a.w)) {
          let n = b, nk = k + 1; if (n.w === 'not' && T[k + 2]) { n = T[k + 2]; nk = k + 2; }
          if (n.w === 'to') { issues.push({ t: 'gram', m: `${a.o} の後に to はいらないよ`, s: a.o + ' ' + n.o }); mark(si, n.k); }
          else if ((baseOf3s(n.w) && n.w !== 'is') || isPast(n.w) && !isBase(n.w) || /ing$/.test(n.w) && VB.has(n.w.replace(/ing$/, ''))) {
            const bb = baseOf3s(n.w) || PAST2BASE[n.w] || n.w.replace(/(ing|ied|ed|d)$/, '');
            issues.push({ t: 'gram', m: `${a.o} の後は動詞の原形：${a.o} ${VB.has(bb) ? bb : '（原形）'}`, s: a.o + ' ' + n.o }); mark(si, n.k);
          } else if (n.w === 'is' || n.w === 'am' || n.w === 'are' || n.w === 'was' || n.w === 'were') { issues.push({ t: 'gram', m: `${a.o} の後は be（原形）：${a.o} be`, s: a.o + ' ' + n.o }); mark(si, n.k); }
          void nk;
        }
        // do / does / did の後は原形
        if (DOAUX.has(a.w) && k > 0) {
          let n = b; if ((n.w === 'not' || SUBJ_PL.has(n.w) || SUBJ3.has(n.w)) && T[k + 2]) n = T[k + 2];
          if (n !== b || b.w === 'not') {
            if ((isPast(n.w) && !isBase(n.w)) || (baseOf3s(n.w) && n.w !== 'is' && VB.has(baseOf3s(n.w)) && n !== b)) { const bb = baseOf3s(n.w) || PAST2BASE[n.w] || n.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `${a.o} の後は動詞の原形：${bb}`, s: a.o + ' … ' + n.o }); mark(si, n.k); }
          }
        }
        if (DOAUX.has(a.w) && k === 0 && c && (SUBJ_PL.has(b.w) || SUBJ3.has(b.w)) && ((isPast(c.w) && !isBase(c.w)) || (baseOf3s(c.w) && c.w !== 'is'))) {
          const bb = baseOf3s(c.w) || PAST2BASE[c.w] || c.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `疑問文の ${a.o} の後は動詞の原形：${bb}`, s: `${a.o} ${b.o} ${c.o}` }); mark(si, c.k);
        }
        // want to など to の後は原形
        if (a.w === 'to' && T[k - 1] && TO_V.has(T[k - 1].w) && !(T[k - 1].w === 'used' && false)) {
          if ((isPast(b.w) && !isBase(b.w)) || (baseOf3s(b.w) && b.w !== 'is')) { const bb = baseOf3s(b.w) || PAST2BASE[b.w] || b.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `to の後は動詞の原形：to ${bb}`, s: `to ${b.o}` }); mark(si, b.k); }
        }
        // be動詞＋一般動詞の原形
        if (/^(am|is|are|was|were)$/.test(a.w) && isBase(b.w) && !NOT_AFTER_BE.has(b.w) && !AD.has(b.w) && !(c && c.w === 'to') && b.w !== 'be') {
          issues.push({ t: 'gram', m: `be動詞（${a.o}）と一般動詞（${b.o}）が並んでいるよ（${b.o}ing か、be動詞をとる）`, s: a.o + ' ' + b.o }); mark(si, b.k);
        }
        // more + 比較級
        if ((a.w === 'more' && (adjBase(b.w, 'er') || b.w === 'better' || b.w === 'worse')) || (a.w === 'most' && (adjBase(b.w, 'est') || b.w === 'best' || b.w === 'worst'))) {
          issues.push({ t: 'gram', m: `「${a.o} ${b.o}」は比較の形が二重になっているよ。${a.o} をとろう`, s: a.o + ' ' + b.o }); mark(si, a.k);
        }
      }
    });
  }

  // ---------- conditions ----------
  const COND = {
    sent: c => ({ label: `${c.n}文以上で書く`, test: (A) => [A.nSent >= c.n, `${A.nSent}文`] }),
    words: c => ({ label: `${c.n}語以上で書く`, test: (A) => [A.nWords >= c.n, `${A.nWords}語`] }),
    use: c => ({ label: c.label || `「${c.w[0]}」を使う`, test: (A) => { const hit = c.w.some(w => new RegExp(`(^|[^a-z'])${w.toLowerCase().replace(/ /g, '\\s+')}(?![a-z])`, 'i').test(A.text)); return [hit, hit ? '使えている' : '見つからない']; } }),
    reason: () => ({ label: '理由を書く（because / so など）', test: (A) => { const hit = /\b(because|so|that's why|that is why|the reason|first|for example|since)\b/i.test(A.text); return [hit, hit ? '書けている' : '理由の表現が見つからない']; } }),
    opinion: () => ({ label: '自分の考えを書く（I think など）', test: (A) => { const hit = /\b(i think|i don't think|i do not think|in my opinion|i agree|i disagree|i believe|i want|i like|i prefer|i would like|i'd like|i'd rather|i hope)\b/i.test(A.text); return [hit, hit ? '書けている' : '考えを表す表現が見つからない']; } }),
    side: c => ({ label: c.label, test: (A) => { const hit = c.w.some(w => new RegExp(`\\b${w}\\b`, 'i').test(A.text)); return [hit, hit ? '立場がわかる' : '立場が書かれていない']; } }),
    past: c => ({ label: `過去形を${c.n || 2}回以上使う`, test: (A) => { const n = A.toks.filter(t => isPast(t.w) || t.w === 'was' || t.w === 'were').length; return [n >= (c.n || 2), `${n}回`]; } }),
    future: () => ({ label: '未来の表現（will / be going to）を使う', test: (A) => { const hit = /\b(will|going to|'ll)\b/i.test(A.text) || /\b(i|you|he|she|we|they|it)'ll\b/i.test(A.text); return [hit, hit ? '使えている' : '見つからない']; } }),
    comp: () => ({ label: '比較の表現（〜er than / more 〜 than / better）を使う', test: (A) => { const hit = /\b([a-z]+er|more [a-z]+|better|worse|less [a-z]+) than\b/i.test(A.text) || /\b(the )?(best|most [a-z]+|[a-z]+est)\b/i.test(A.text) && /\b(best|most|est)\b/i.test(A.text); return [hit, hit ? '使えている' : '見つからない']; } }),
    ask: () => ({ label: '相手への質問を1つ入れる', test: (A) => { const hit = /\?/.test(A.text); return [hit, hit ? '入っている' : '？の文がない']; } }),
    topic: c => ({ label: c.label || 'テーマに合った内容', test: (A) => { const hit = c.w.some(w => new RegExp(`\\b${w}`, 'i').test(A.text)); return [hit, hit ? 'OK' : 'テーマの語が見つからない']; } })
  };

  // 採点
  function grade(q, text) {
    text = String(text || '');
    const ja = (text.match(/[぀-ヿ㐀-鿿！-～]/g) || []).length;
    const sts = sentences(text.replace(/[぀-ヿ㐀-鿿]+/g, ' '));
    const toks = []; sts.forEach(S => S.toks.forEach(t => toks.push(t)));
    const words = []; sts.forEach((S, si) => S.raw.forEach((r, k) => words.push({ si, k, r })));
    const nWords = words.length;
    const seen = new Set(); let nSent = 0;
    sts.forEach(S => { const key = S.raw.join(' ').toLowerCase(); if (S.raw.length >= 2 && !seen.has(key)) { seen.add(key); nSent++; } });
    const dup = sts.filter(S => S.raw.length >= 2).length - nSent;
    const issues = []; const bad = new Set();
    const mark = (si, k) => bad.add(si + ':' + k);
    // spelling / word forms
    sts.forEach((S, si) => S.raw.forEach((r, k) => {
      const lw = r.toLowerCase().replace(/^'+|'+$/g, '');
      if (/^\d/.test(lw)) return;
      const startCap = k === 0;
      const isCap = /^[A-Z]/.test(r);
      if (isCap && !startCap && !D.has(lw)) return; // 固有名詞
      if (NOAPOS[lw] && lw !== 'lets') { issues.push({ t: 'spell', m: `アポストロフィ（'）をつけよう → ${NOAPOS[lw].replace(/^i'/, "I'")}`, s: r }); mark(si, k); return; }
      const res = checkWord(lw);
      if (res.ok) return;
      if (isCap && startCap && res.kind === 'spell' && !(lw.length >= 5 && dist(lw, res.fix.split(' ').pop(), 1) <= 1)) return;
      const msg = { irr: `「${res.base}」は不規則動詞。過去形は ${res.fix}`, pl: `「${res.base}」の複数形は ${res.fix}`, cmp: `「${res.base}」の比較級・最上級は ${res.fix}`, more: `長い形容詞は「${res.fix}」の形にしよう`, spell: `つづりを確認しよう → ${res.fix}` }[res.kind];
      issues.push({ t: res.kind === 'spell' ? 'spell' : 'gram', m: msg, s: r });
      mark(si, k);
    }));
    grammar(sts, issues, mark);
    if (ja) issues.unshift({ t: 'ja', m: '日本語が入っているよ。英語だけで書こう', s: '' });
    if (dup > 0) issues.push({ t: 'dup', m: `同じ文が${dup}回くり返されているよ（文の数に数えない）`, s: '' });
    let acc = nWords ? Math.round((nWords - bad.size) / nWords * 100) : 0;
    if (ja) acc = Math.max(0, acc - Math.min(40, ja * 2));
    if (nWords < 5) acc = Math.min(acc, 40);
    const A = { text: text, toks, nWords, nSent };
    const conds = [{ label: '英語で書く', ok: !ja && nWords > 0, detail: ja ? '日本語が入っている' : 'OK' }].concat((q.conds || []).map(c => { const d = COND[c.k](c); const [ok, detail] = d.test(A); return { label: d.label, ok, detail }; }));
    const okConds = conds.every(c => c.ok);
    return { acc, conds, okConds, ok: okConds && acc >= 80, issues: issues.slice(0, 12), nIssues: issues.length, nWords, nSent, wrongWords: bad.size };
  }
  const condLabels = q => (q.conds || []).map(c => COND[c.k](c).label);
  function counts(text) { const sts = sentences(text); let w = 0, s = 0; const seen = new Set(); sts.forEach(S => { w += S.raw.length; const key = S.raw.join(' ').toLowerCase(); if (S.raw.length >= 2 && !seen.has(key)) { seen.add(key); s++; } }); return { w, s }; }

  SG.essay = { grade, condLabels, counts, checkWord, _dict: D };
})(SG);

/* Study Go — figure renderer (SVG). Specs are plain objects produced by question generators. */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const r1 = v => Math.round(v * 10) / 10;
  const isVar = t => /^[xyzａ-ｚ]$|^x$|\?/.test(t) || t === 'x' || t === 'y';

  function txt(x, y, s, cls, anchor) {
    return `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${anchor || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  }
  function wrap(vb, body, label) {
    return `<svg class="fig-svg" viewBox="${vb.map(r1).join(' ')}" role="img" aria-label="${esc(label || '図')}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }
  function labelCls(s) { return /^[a-z]$/i.test(s) && !/^[A-Z]$/.test(s) ? 'ft fx' : (/x|y|\?/.test(s) && s.length <= 3 ? 'ft fx' : 'ft'); }

  // ---------- generic polygon figure ----------
  // spec: {t:'poly', P:{A:[x,y]}, S:['AB',...], L:{AB:'6'}, A:[['B','A','C','50°']], R:[['C','A','B']], T:{AB:1}, C:{c:[x,y], r:..}, dash:['AD'], hide:['O'], par:['AB','DC']}
  function poly(sp) {
    const P = sp.P, keys = Object.keys(P);
    const pt = k => P[k];
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    keys.forEach(k => { const [x, y] = P[k]; minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
    if (sp.C) { const [cx, cy] = sp.C.c, r = sp.C.r; minX = Math.min(minX, cx - r); maxX = Math.max(maxX, cx + r); minY = Math.min(minY, cy - r); maxY = Math.max(maxY, cy + r); }
    const cx0 = keys.reduce((s, k) => s + P[k][0], 0) / keys.length, cy0 = keys.reduce((s, k) => s + P[k][1], 0) / keys.length;
    let b = '';
    if (sp.C) b += `<circle cx="${sp.C.c[0]}" cy="${sp.C.c[1]}" r="${sp.C.r}" class="fl"/>`;
    (sp.S || []).forEach(s => {
      const [a, c] = [pt(s[0]), pt(s[1])];
      const dash = (sp.dash || []).includes(s) ? ' fd' : '';
      b += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" class="fl${dash}"/>`;
    });
    (sp.X || []).forEach(l => { b += `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" class="fl${l[4] ? ' fd' : ''}"/>`; });
    // tick marks (equal segments)
    Object.entries(sp.T || {}).forEach(([s, n]) => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * 5;
        const px = mx + ux * o, py = my + uy * o;
        b += `<line x1="${r1(px + nx * 6)}" y1="${r1(py + ny * 6)}" x2="${r1(px - nx * 6)}" y2="${r1(py - ny * 6)}" class="fl ftk"/>`;
      }
    });
    // parallel arrows
    (sp.par || []).forEach(s => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      b += `<polyline points="${r1(mx - ux * 6 + nx * 5)},${r1(my - uy * 6 + ny * 5)} ${r1(mx)},${r1(my)} ${r1(mx - ux * 6 - nx * 5)},${r1(my - uy * 6 - ny * 5)}" class="fl" fill="none"/>`;
    });
    // right angle marks
    (sp.R || []).forEach(([v, p1, p2]) => {
      const o = pt(v), a = pt(p1), c = pt(p2);
      const u1 = norm2(a[0] - o[0], a[1] - o[1]), u2 = norm2(c[0] - o[0], c[1] - o[1]);
      const s = 12;
      b += `<polyline points="${r1(o[0] + u1[0] * s)},${r1(o[1] + u1[1] * s)} ${r1(o[0] + u1[0] * s + u2[0] * s)},${r1(o[1] + u1[1] * s + u2[1] * s)} ${r1(o[0] + u2[0] * s)},${r1(o[1] + u2[1] * s)}" class="fl" fill="none"/>`;
    });
    // angle arcs + labels
    (sp.A || []).forEach(([v, p1, p2, label, rad]) => {
      const o = pt(v), a = pt(p1), c = pt(p2);
      const u1 = norm2(a[0] - o[0], a[1] - o[1]), u2 = norm2(c[0] - o[0], c[1] - o[1]);
      const r = rad || 18;
      const s1 = [o[0] + u1[0] * r, o[1] + u1[1] * r], s2 = [o[0] + u2[0] * r, o[1] + u2[1] * r];
      const cross = u1[0] * u2[1] - u1[1] * u2[0];
      b += `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>`;
      let bx = u1[0] + u2[0], by = u1[1] + u2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      const d = r + 14 + Math.max(0, label.length - 3) * 3;
      b += txt(o[0] + bx * d, o[1] + by * d, label, isVar(label) ? 'ft fx' : 'ft fs');
      minX = Math.min(minX, o[0] + bx * d - 14); maxX = Math.max(maxX, o[0] + bx * d + 14);
      minY = Math.min(minY, o[1] + by * d - 10); maxY = Math.max(maxY, o[1] + by * d + 10);
    });
    // side labels
    Object.entries(sp.L || {}).forEach(([s, label]) => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      let nx = -dy / L, ny = dx / L;
      // point outward from centroid (or from spec.in)
      const ref = sp.in && sp.in[s] ? -1 : 1;
      if ((mx - cx0) * nx + (my - cy0) * ny < 0) { nx = -nx; ny = -ny; }
      nx *= ref; ny *= ref;
      const d = 13 + label.length * 2.2;
      const x = mx + nx * d, y = my + ny * d;
      b += txt(x, y, label, isVar(label) ? 'ft fx' : 'ft fs');
      minX = Math.min(minX, x - 16); maxX = Math.max(maxX, x + 16); minY = Math.min(minY, y - 10); maxY = Math.max(maxY, y + 10);
    });
    // point labels
    keys.forEach(k => {
      if ((sp.hide || []).includes(k)) return;
      const [x, y] = P[k];
      let dx = x - cx0, dy = y - cy0; const l = Math.hypot(dx, dy) || 1;
      dx /= l; dy /= l;
      if (sp.lp && sp.lp[k]) { dx = sp.lp[k][0]; dy = sp.lp[k][1]; }
      const lx = x + dx * 14, ly = y + dy * 14;
      b += `<circle cx="${x}" cy="${y}" r="2.2" class="fp"/>` + txt(lx, ly, k, 'ft fv');
      minX = Math.min(minX, lx - 10); maxX = Math.max(maxX, lx + 10); minY = Math.min(minY, ly - 10); maxY = Math.max(maxY, ly + 10);
    });
    const pad = 8;
    return wrap([minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2], b, sp.label);
  }
  function norm2(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

  // ---------- parallel lines cut by a transversal ----------
  // spec: {t:'par', th: angle(deg) of transversal (up-ray from right ray), marks:[{l:0|1,pos:'ur'|'ul'|'ll'|'lr',label}], names:['ℓ','m']}
  function par(sp) {
    const W = 320, H = 210, y0 = 70, y1 = 150;
    const th = sp.th * Math.PI / 180;
    const ux = Math.cos(th), uy = -Math.sin(th); // up-ray
    const x0 = 165 - (y1 - y0) / 2 * (ux / -uy) * 0, X0 = 150;
    const k = (y1 - y0) / (-uy); // distance along ray between lines
    const p0 = [X0 + 0, y0], p1 = [X0 - ux * k, y1];
    let b = '';
    b += `<line x1="20" y1="${y0}" x2="${W - 20}" y2="${y0}" class="fl"/>`;
    b += `<line x1="20" y1="${y1}" x2="${W - 20}" y2="${y1}" class="fl"/>`;
    const ext = 55;
    b += `<line x1="${r1(p0[0] + ux * ext)}" y1="${r1(p0[1] + uy * ext)}" x2="${r1(p1[0] - ux * ext)}" y2="${r1(p1[1] - uy * ext)}" class="fl"/>`;
    b += txt(W - 12, y0 - 10, (sp.names || ['ℓ', 'm'])[0], 'ft fi') + txt(W - 12, y1 - 10, (sp.names || ['ℓ', 'm'])[1], 'ft fi');
    (sp.marks || []).forEach(m => {
      const o = m.l === 0 ? p0 : p1;
      const rays = { r: [1, 0], l: [-1, 0], u: [ux, uy], d: [-ux, -uy] };
      const v1 = rays[m.pos[1]], v2 = rays[m.pos[0] === 'u' ? 'u' : 'd'];
      const r = 20;
      const s1 = [o[0] + v1[0] * r, o[1] + v1[1] * r], s2 = [o[0] + v2[0] * r, o[1] + v2[1] * r];
      const cross = v1[0] * v2[1] - v1[1] * v2[0];
      b += `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>`;
      let bx = v1[0] + v2[0], by = v1[1] + v2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      b += txt(o[0] + bx * 36, o[1] + by * 36, m.label, isVar(m.label) ? 'ft fx' : 'ft fs');
    });
    return wrap([0, 0, W, H], b, sp.label || '平行線と角');
  }

  // ---------- wedge between parallel lines ----------
  function wedge(sp) {
    const W = 320, H = 200, y0 = 40, y1 = 160;
    const P = [110, 100];
    const A = [230, y0], B = [230, y1];
    let b = `<line x1="40" y1="${y0}" x2="${W - 20}" y2="${y0}" class="fl"/><line x1="40" y1="${y1}" x2="${W - 20}" y2="${y1}" class="fl"/>`;
    b += `<line x1="${A[0]}" y1="${A[1]}" x2="${P[0]}" y2="${P[1]}" class="fl"/><line x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}" class="fl"/>`;
    b += txt(W - 12, y0 - 10, 'ℓ', 'ft fi') + txt(W - 12, y1 - 10, 'm', 'ft fi');
    const arc = (o, v1, v2, label, d) => {
      const r = 20, s1 = [o[0] + v1[0] * r, o[1] + v1[1] * r], s2 = [o[0] + v2[0] * r, o[1] + v2[1] * r];
      const cross = v1[0] * v2[1] - v1[1] * v2[0];
      let bx = v1[0] + v2[0], by = v1[1] + v2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      return `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>` + txt(o[0] + bx * (d || 36), o[1] + by * (d || 36), label, isVar(label) ? 'ft fx' : 'ft fs');
    };
    b += arc(A, [-1, 0], norm2(P[0] - A[0], P[1] - A[1]), sp.a);
    b += arc(B, [-1, 0], norm2(P[0] - B[0], P[1] - B[1]), sp.b);
    b += arc(P, norm2(A[0] - P[0], A[1] - P[1]), norm2(B[0] - P[0], B[1] - P[1]), sp.x, 34);
    return wrap([0, 0, W, H], b, 'くさび形の角');
  }

  // ---------- coordinate graph ----------
  // spec: {t:'graph', r:[xmin,xmax,ymin,ymax], fns:[{k:'lin',a,b}|{k:'inv',a}|{k:'quad',a}], pts:[{x,y,n}], step}
  function graph(sp) {
    const [x0, x1, y0, y1] = sp.r || [-6, 6, -6, 6];
    const W = 300, H = Math.round(300 * (y1 - y0) / (x1 - x0));
    const pad = 22;
    const sx = x => pad + (x - x0) / (x1 - x0) * (W - pad * 2);
    const sy = y => pad + (y1 - y) / (y1 - y0) * (H - pad * 2);
    let b = '';
    const st = sp.step || 1;
    for (let x = Math.ceil(x0); x <= x1; x += st) b += `<line x1="${r1(sx(x))}" y1="${r1(sy(y0))}" x2="${r1(sx(x))}" y2="${r1(sy(y1))}" class="fg"/>`;
    for (let y = Math.ceil(y0); y <= y1; y += st) b += `<line x1="${r1(sx(x0))}" y1="${r1(sy(y))}" x2="${r1(sx(x1))}" y2="${r1(sy(y))}" class="fg"/>`;
    b += `<line x1="${r1(sx(x0))}" y1="${r1(sy(0))}" x2="${r1(sx(x1) + 8)}" y2="${r1(sy(0))}" class="fl" marker-end="url(#ah)"/>`;
    b += `<line x1="${r1(sx(0))}" y1="${r1(sy(y0))}" x2="${r1(sx(0))}" y2="${r1(sy(y1) - 8)}" class="fl" marker-end="url(#ah)"/>`;
    b += txt(sx(x1) + 4, sy(0) + 13, 'x', 'ft fi') + txt(sx(0) + 12, sy(y1) - 6, 'y', 'ft fi') + txt(sx(0) - 9, sy(0) + 11, 'O', 'ft fs');
    const lab = sp.lab || 5;
    for (let x = Math.ceil(x0); x <= x1; x++) if (x !== 0 && x % lab === 0) b += txt(sx(x), sy(0) + 12, String(x).replace('-', '−'), 'ft ftiny');
    for (let y = Math.ceil(y0); y <= y1; y++) if (y !== 0 && y % lab === 0) b += txt(sx(0) - 12, sy(y), String(y).replace('-', '−'), 'ft ftiny');
    b += `<clipPath id="gclip${sp.id || ''}"><rect x="${pad}" y="${pad}" width="${W - pad * 2}" height="${H - pad * 2}"/></clipPath><g clip-path="url(#gclip${sp.id || ''})">`;
    (sp.fns || []).forEach(fn => {
      let d = '';
      const N = 160;
      if (fn.k === 'inv') {
        [[x0, -0.05], [0.05, x1]].forEach(([a, c]) => {
          let seg = '';
          for (let i = 0; i <= N; i++) {
            const x = a + (c - a) * i / N; if (Math.abs(x) < 0.04) continue;
            const y = fn.a / x; if (y < y0 - 5 || y > y1 + 5) { continue; }
            seg += (seg ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(y));
          }
          d += seg;
        });
      } else {
        for (let i = 0; i <= N; i++) {
          const x = x0 + (x1 - x0) * i / N;
          const y = fn.k === 'lin' ? fn.a * x + (fn.b || 0) : fn.a * x * x;
          d += (i ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(Math.max(y0 - 20, Math.min(y1 + 20, y))));
        }
      }
      b += `<path d="${d}" class="fc${fn.c ? ' fc' + fn.c : ''}"/>`;
    });
    b += '</g>';
    (sp.pts || []).forEach(p => {
      b += `<circle cx="${r1(sx(p.x))}" cy="${r1(sy(p.y))}" r="3.6" class="fpt"/>`;
      if (p.n) b += txt(sx(p.x) + (p.dx || 12), sy(p.y) + (p.dy || -10), p.n, 'ft fv');
    });
    (sp.labels || []).forEach(p => { b += txt(sx(p.x), sy(p.y), p.n, 'ft fs'); });
    const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fah"/></marker></defs>`;
    return wrap([0, 0, W, H], defs + b, sp.label || 'グラフ');
  }

  // ---------- box plot ----------
  function box(sp) {
    const W = 320, H = 120, pad = 24;
    const lo = sp.lo, hi = sp.hi;
    const sx = v => pad + (v - lo) / (hi - lo) * (W - pad * 2);
    let b = '';
    const step = sp.step || 10;
    for (let v = lo; v <= hi; v += step) {
      b += `<line x1="${r1(sx(v))}" y1="18" x2="${r1(sx(v))}" y2="82" class="fg"/>` + txt(sx(v), 98, String(v), 'ft ftiny');
    }
    const y = 50;
    b += `<line x1="${r1(sx(sp.min))}" y1="${y}" x2="${r1(sx(sp.q1))}" y2="${y}" class="fl"/><line x1="${r1(sx(sp.q3))}" y1="${y}" x2="${r1(sx(sp.max))}" y2="${y}" class="fl"/>`;
    b += `<line x1="${r1(sx(sp.min))}" y1="${y - 10}" x2="${r1(sx(sp.min))}" y2="${y + 10}" class="fl"/><line x1="${r1(sx(sp.max))}" y1="${y - 10}" x2="${r1(sx(sp.max))}" y2="${y + 10}" class="fl"/>`;
    b += `<rect x="${r1(sx(sp.q1))}" y="${y - 18}" width="${r1(sx(sp.q3) - sx(sp.q1))}" height="36" class="fbx"/>`;
    b += `<line x1="${r1(sx(sp.q2))}" y1="${y - 18}" x2="${r1(sx(sp.q2))}" y2="${y + 18}" class="fl fmed"/>`;
    if (sp.unit) b += txt(W - 4, 112, sp.unit, 'ft ftiny', 'end');
    return wrap([0, 0, W, H], b, '箱ひげ図');
  }

  function table(sp) {
    let h = '<div class="fig-table"><table><thead><tr>' + sp.head.map(c => `<th>${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    sp.rows.forEach(r => { h += '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>'; });
    return h + '</tbody></table></div>';
  }

  // dice / coin / ball illustration (simple)
  function balls(sp) {
    let b = '', x = 20;
    const W = Math.max(160, 30 + (sp.r + sp.w + (sp.b || 0)) * 30);
    b += `<path d="M10,30 Q10,95 ${W / 2},100 Q${W - 10},95 ${W - 10},30" class="fl" fill="none"/>`;
    const list = [].concat(Array(sp.r).fill('r'), Array(sp.w).fill('w'), Array(sp.b || 0).fill('b'));
    list.forEach((c, i) => { b += `<circle cx="${25 + i * 28}" cy="68" r="11" class="fball fball-${c}"/>`; });
    return wrap([0, 0, W, 110], b, '袋の中の玉');
  }


  // ---------- science figures ----------
  // 回路 spec: {t:'circuit', k:'series'|'parallel', R:['10Ω','20Ω'], E:'6V', A:true, V:0|1}
  function circuit(sp) {
    const W = 300, H = 190; let b = '';
    const res = (x, y, lab, vert) => (vert ? `<rect x="${x - 9}" y="${y - 22}" width="18" height="44" rx="2" class="fl" style="fill:var(--bg2)"/>` + txt(x + 26, y, lab, 'ft fs') : `<rect x="${x - 24}" y="${y - 9}" width="48" height="18" rx="2" class="fl" style="fill:var(--bg2)"/>` + txt(x, y - 20, lab, 'ft fs'));
    const meter = (x, y, ch) => `<circle cx="${x}" cy="${y}" r="13" class="fl" style="fill:var(--bg2)"/>` + txt(x, y + 1, ch, 'ft');
    const R = sp.R || ['R₁', 'R₂'];
    if (sp.k === 'parallel') {
      b += `<polyline points="40,40 40,165 260,165 260,40" class="fl" fill="none"/>`;
      b += `<line x1="40" y1="40" x2="90" y2="40" class="fl"/><line x1="210" y1="40" x2="260" y2="40" class="fl"/>`;
      b += `<polyline points="90,40 90,22 210,22 210,40" class="fl" fill="none"/><polyline points="90,40 90,88 210,88 210,40" class="fl" fill="none"/>`;
      b += res(150, 22, R[0]) + res(150, 88, R[1]);
      b += `<circle cx="90" cy="40" r="3" class="fpt"/><circle cx="210" cy="40" r="3" class="fpt"/>`;
    } else {
      b += `<rect x="40" y="40" width="220" height="125" class="fl" fill="none"/>`;
      b += res(105, 40, R[0]) + (R[1] ? res(195, 40, R[1]) : '');
    }
    // battery (bottom center)
    b += `<line x1="138" y1="165" x2="162" y2="165" style="stroke:var(--bg2);stroke-width:4"/><line x1="143" y1="150" x2="143" y2="180" class="fl"/><line x1="157" y1="157" x2="157" y2="173" class="fl" style="stroke-width:3.4"/>`;
    b += txt(150, 140, sp.E || '電源', 'ft fs') + txt(135, 186, '+', 'ft ftiny') + txt(166, 186, '−', 'ft ftiny');
    if (sp.A) b += meter(40, 102, 'A');
    return wrap([0, 0, W, H + 6], b, sp.k === 'parallel' ? '並列回路の図' : '直列回路の図');
  }
  // 凸レンズ spec: {t:'lens', d: 物体の位置（焦点距離の何倍か）}
  function lens(sp) {
    const W = 320, H = 150, cx = 160, cy = 80, f = 46; let b = '';
    b += `<line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" class="fl fd"/>`;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="58" class="fl" style="fill:var(--ac-soft)"/>`;
    [-2, -1, 1, 2].forEach(k => { const x = cx + k * f; b += `<line x1="${x}" y1="${cy - 4}" x2="${x}" y2="${cy + 4}" class="fl"/>` + txt(x, cy + 15, Math.abs(k) === 1 ? '焦点' : '2倍', 'ft ftiny'); });
    if (sp.d) { const x = cx - sp.d * f; b += `<line x1="${x}" y1="${cy}" x2="${x}" y2="${cy - 34}" class="fl" style="stroke:var(--ac);stroke-width:2.6"/><path d="M${x - 6},${cy - 26} L${x},${cy - 36} L${x + 6},${cy - 26}" class="fl" style="stroke:var(--ac)" fill="none"/>` + txt(x, cy - 46, '物体', 'ft fs'); }
    b += txt(cx, 12, '凸レンズ', 'ft fs');
    return wrap([0, 0, W, H], b, '凸レンズと物体の位置');
  }
  // グラフ spec: {t:'xy', xl, yl, xmax, ymax, xs, ys, pts:[[x,y]], line:true}
  function xy(sp) {
    const W = 300, H = 210, pl = 44, pb = 36, pt = 14, pr = 14; const iw = W - pl - pr, ih = H - pt - pb;
    const X = v => pl + v / sp.xmax * iw, Y = v => pt + ih - v / sp.ymax * ih;
    let b = '';
    for (let v = 0; v <= sp.xmax + 1e-9; v += sp.xs) b += `<line x1="${r1(X(v))}" y1="${pt}" x2="${r1(X(v))}" y2="${pt + ih}" class="fg"/>` + txt(X(v), pt + ih + 12, String(+v.toFixed(2)), 'ft ftiny');
    for (let v = 0; v <= sp.ymax + 1e-9; v += sp.ys) b += `<line x1="${pl}" y1="${r1(Y(v))}" x2="${pl + iw}" y2="${r1(Y(v))}" class="fg"/>` + txt(pl - 8, Y(v), String(+v.toFixed(2)), 'ft ftiny', 'end');
    b += `<line x1="${pl}" y1="${pt + ih}" x2="${pl + iw}" y2="${pt + ih}" class="fl"/><line x1="${pl}" y1="${pt}" x2="${pl}" y2="${pt + ih}" class="fl"/>`;
    b += txt(pl + iw / 2, H - 6, sp.xl, 'ft fs') + `<text x="12" y="${pt + ih / 2}" class="ft fs" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 12 ${pt + ih / 2})">${esc(sp.yl)}</text>`;
    const P = sp.pts || [];
    if (sp.line && P.length) b += `<polyline points="${P.map(p => r1(X(p[0])) + ',' + r1(Y(p[1]))).join(' ')}" class="fc" fill="none"/>`;
    P.forEach(p => { b += `<circle cx="${r1(X(p[0]))}" cy="${r1(Y(p[1]))}" r="3.6" class="fpt"/>`; });
    return wrap([0, 0, W, H], b, sp.label || 'グラフ');
  }
  // 公転の図 spec: {t:'orbit', lab:['A','B','C','D'], c:'太陽', o:'地球', sub:['春分','夏至',...]}
  function orbit(sp) {
    const W = 300, H = 230, cx = 150, cy = 115, rx = 110, ry = 82; let b = '';
    b += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="fl fd"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="20" style="fill:var(--warn);opacity:.9"/>` + txt(cx, cy, sp.c || '太陽', 'ft fs');
    const lab = sp.lab || ['A', 'B', 'C', 'D'];
    const n = lab.length;
    lab.forEach((l, k) => {
      const a = Math.PI / 2 - k * 2 * Math.PI / n; // A: 手前（下）から反時計回り（公転の向き）
      const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      b += `<circle cx="${r1(x)}" cy="${r1(y)}" r="9" style="fill:var(--c-ma)"/>` + txt(x + (Math.cos(a) * 22), y + (Math.sin(a) * 18), l, 'ft fv');
    });
    b += `<path d="M${cx + rx - 4},${cy - 18} l4,-12 l6,10" class="fl" fill="none"/>`;
    b += txt(cx, 12, '北極側から見た図（反時計回りに公転）', 'ft ftiny');
    return wrap([0, 0, W, H], b, '公転の図');
  }

  function render(sp) {
    if (!sp) return '';
    try {
      switch (sp.t) {
        case 'poly': return poly(sp);
        case 'par': return par(sp);
        case 'wedge': return wedge(sp);
        case 'graph': return graph(sp);
        case 'box': return box(sp);
        case 'table': return table(sp);
        case 'balls': return balls(sp);
        case 'circuit': return circuit(sp);
        case 'lens': return lens(sp);
        case 'xy': return xy(sp);
        case 'orbit': return orbit(sp);
        default: return (SG.fig.ext && SG.fig.ext[sp.t]) ? SG.fig.ext[sp.t](sp) : '';
      }
    } catch (e) { return ''; }
  }

  // ---- convenience builders used by generators ----
  const FIG = {
    tri(o) { // o: {V:['A','B','C'], ang:{A:'50°'}, side:{AB:'6'}, shape}
      const shapes = {
        std: { A: [110, 20], B: [20, 170], C: [230, 170] },
        right: { A: [40, 20], B: [40, 170], C: [240, 170] },
        iso: { A: [130, 20], B: [40, 170], C: [220, 170] }
      };
      const base = shapes[o.shape || 'std'];
      const V = o.V || ['A', 'B', 'C'];
      const P = {}; P[V[0]] = base.A; P[V[1]] = base.B; P[V[2]] = base.C;
      const sp = { t: 'poly', P, S: [V[0] + V[1], V[1] + V[2], V[2] + V[0]], L: o.side || {}, A: [], R: [], T: o.tick || {} };
      Object.entries(o.ang || {}).forEach(([k, label]) => {
        const others = V.filter(v => v !== k);
        sp.A.push([k, others[0], others[1], label]);
      });
      if (o.right) { const others = V.filter(v => v !== o.right); sp.R.push([o.right, others[0], others[1]]); }
      if (o.ext) { // exterior angle at third vertex, extend from V1 through V2
        const B = P[V[1]], C = P[V[2]];
        const D = [C[0] + 70, C[1]];
        sp.P = Object.assign({}, P, { D });
        sp.S.push(V[2] + 'D');
        sp.hide = ['D'];
        sp.A.push([V[2], V[0], 'D', o.ext]);
      }
      return sp;
    }
  };

  SG.fig = { render, FIG };
})(SG);

/* Study Go — 社会の図（地図・雨温図・地図記号・三権分立・年表など）
   地図は経度・緯度の概略の座標から描く「略地図」。正確な測量図ではない。 */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const r1 = v => Math.round(v * 10) / 10;
  const txt = (x, y, s, cls, anchor) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${anchor || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  const svg = (W, H, body, label, cls) => `<svg class="fig-svg ${cls || ''}" viewBox="0 0 ${r1(W)} ${r1(H)}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // ---------------- 地図データ（[経度, 緯度] の列） ----------------
  const P = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };

  // 本州：日本海側（西→東）と太平洋側（東→西）。'B1' などは地方の境目
  const HN = [[130.92, 33.95], [131.4, 34.42], [132.1, 34.9], [132.65, 35.42], [133.05, 35.57], [133.6, 35.5], [134.2, 35.54], ['B6', 134.45, 35.62], [135.1, 35.75], [135.35, 35.5], ['B4', 135.5, 35.52], [136.0, 35.65], [136.05, 35.95], [136.15, 36.25], [136.4, 36.45], [136.65, 36.65], [136.75, 36.95], [136.75, 37.25], [137.35, 37.5], [136.95, 37.05], [137.2, 36.75], [137.6, 36.95], [137.85, 37.05], [138.25, 37.17], [138.55, 37.37], [139.05, 37.92], [139.45, 38.25], ['B1', 139.55, 38.55], [139.83, 38.92], [140.0, 39.4], [140.05, 39.72], [139.72, 39.95], [140.0, 40.2], [140.0, 40.65], [140.35, 41.25], [140.75, 40.85], [141.15, 41.25], [140.9, 41.52], [141.45, 41.43]];
  const HP = [[141.4, 41.0], [141.4, 40.7], [141.53, 40.52], [141.8, 40.2], [141.97, 39.64], [141.9, 39.27], [141.6, 38.9], [141.5, 38.3], [141.05, 38.3], [140.95, 38.15], [140.97, 37.75], [141.03, 37.4], [140.9, 37.05], ['B2', 140.8, 36.88], [140.65, 36.6], [140.58, 36.3], [140.65, 35.95], [140.87, 35.7], [140.4, 35.4], [140.25, 35.1], [139.85, 34.9], [139.85, 35.0], [139.95, 35.3], [140.1, 35.6], [139.8, 35.65], [139.65, 35.45], [139.63, 35.15], [139.5, 35.3], [139.15, 35.25], ['B3', 139.12, 35.15], [139.08, 35.1], [139.15, 34.85], [138.85, 34.6], [138.75, 34.85], [138.85, 35.08], [138.65, 35.12], [138.45, 34.95], [138.22, 34.6], [137.75, 34.65], [137.0, 34.58], [137.25, 34.75], [137.05, 34.85], [136.9, 34.7], [136.85, 35.05], ['B5', 136.7, 35.05], [136.62, 34.95], [136.52, 34.72], [136.55, 34.6], [136.85, 34.48], [136.85, 34.3], [136.5, 34.2], [136.2, 34.07], [135.98, 33.72], [135.77, 33.45], [135.37, 33.73], [135.15, 33.9], [135.15, 34.25], [135.4, 34.65], [135.2, 34.68], [134.95, 34.65], [134.65, 34.78], ['B7', 134.35, 34.72], [133.95, 34.6], [133.75, 34.48], [133.35, 34.45], [133.2, 34.4], [132.45, 34.35], [132.2, 34.15], [132.1, 33.95], [131.55, 34.0], [131.25, 33.95], [130.97, 33.93]];
  const J1 = [139.3, 36.95];
  const BD = {
    TC: [[139.85, 38.2], [139.8, 37.7], [139.5, 37.3]], // 東北｜中部（B1→J1）
    TK: [[139.8, 37.0], [140.3, 36.95]], // J1→B2（東北｜関東）
    KC: [[138.7, 36.75], [138.55, 36.35], [138.75, 35.95], [139.0, 35.6]], // J1→B3（関東｜中部）
    CK: [[135.85, 35.5], [136.25, 35.65], [136.45, 35.35], [136.55, 35.15]], // B4→B5（中部｜近畿）
    KG: [[134.4, 35.2], [134.35, 35.0]] // B6→B7（近畿｜中国）
  };
  const pt = e => (typeof e[0] === 'string' ? [e[1], e[2]] : e);
  const at = (arr, m) => arr.findIndex(e => e[0] === m);
  const seg = (arr, a, b) => arr.slice(a === null ? 0 : at(arr, a), b === null ? arr.length : at(arr, b) + 1).map(pt);
  const rev = a => a.slice().reverse();
  const HON = HN.concat(HP).map(pt);
  const JP = {
    hok: P([140.1, 41.42, 140.12, 41.87, 139.85, 42.45, 140.0, 42.6, 140.5, 42.98, 140.4, 43.35, 141.0, 43.2, 141.3, 43.25, 141.63, 43.95, 141.67, 44.88, 141.68, 45.42, 141.94, 45.52, 142.6, 44.95, 143.35, 44.36, 144.27, 44.02, 144.67, 43.92, 145.33, 44.34, 145.2, 44.02, 145.13, 43.66, 145.58, 43.33, 145.82, 43.38, 144.85, 43.05, 144.38, 42.98, 143.32, 42.28, 143.25, 41.93, 142.77, 42.17, 141.6, 42.63, 140.97, 42.32, 140.85, 42.47, 140.37, 42.52, 140.27, 42.25, 140.58, 42.1, 140.8, 42.03, 141.17, 41.82, 140.73, 41.77, 140.42, 41.6]),
    shi: P([132.0, 33.34, 132.42, 33.46, 132.7, 33.85, 132.78, 34.0, 133.0, 34.08, 133.18, 33.92, 133.3, 33.97, 133.65, 34.12, 133.8, 34.3, 134.05, 34.35, 134.4, 34.23, 134.62, 34.2, 134.58, 34.05, 134.7, 33.88, 134.4, 33.6, 134.18, 33.25, 133.55, 33.52, 133.3, 33.38, 133.0, 33.0, 133.02, 32.72, 132.7, 32.92, 132.55, 33.22, 132.4, 33.3]),
    kyu: P([130.97, 33.93, 131.0, 33.7, 131.2, 33.6, 131.72, 33.6, 131.5, 33.3, 131.65, 33.25, 131.9, 33.25, 131.95, 32.95, 131.68, 32.58, 131.62, 32.4, 131.45, 31.92, 131.38, 31.6, 131.33, 31.37, 131.1, 31.48, 130.95, 31.2, 130.66, 31.0, 130.75, 31.4, 130.55, 31.6, 130.62, 31.35, 130.65, 31.2, 130.55, 31.15, 130.3, 31.27, 130.2, 31.5, 130.2, 31.85, 130.38, 32.2, 130.6, 32.5, 130.62, 32.78, 130.43, 33.03, 130.4, 33.15, 130.28, 33.2, 130.15, 33.1, 130.1, 32.95, 130.05, 32.85, 130.2, 32.85, 130.37, 32.78, 130.25, 32.58, 130.2, 32.72, 130.1, 32.75, 129.76, 32.57, 129.82, 32.75, 129.7, 33.0, 129.72, 33.17, 129.55, 33.37, 129.75, 33.38, 129.88, 33.48, 129.97, 33.45, 130.2, 33.6, 130.4, 33.6, 130.55, 33.85, 130.8, 33.92]),
    sado: P([138.2, 38.3, 138.55, 38.32, 138.5, 37.8, 138.22, 37.86]),
    awaji: P([134.85, 34.62, 135.02, 34.58, 134.75, 34.2, 134.68, 34.35]),
    tsushima: P([129.25, 34.7, 129.48, 34.66, 129.3, 34.1, 129.2, 34.3]),
    etorofu: P([146.55, 44.4, 147.2, 44.75, 148.0, 45.2, 148.9, 45.5, 148.6, 45.25, 147.6, 44.85, 147.0, 44.45]),
    kunashiri: P([145.4, 43.75, 145.75, 44.15, 146.25, 44.45, 146.5, 44.4, 145.95, 43.95, 145.55, 43.6]),
    shikotan: P([146.6, 43.75, 146.92, 43.86, 146.85, 43.68]),
    habomai: P([145.9, 43.42, 146.12, 43.48, 146.08, 43.38]),
    okinawa: P([127.65, 26.08, 127.95, 26.45, 128.27, 26.85, 128.32, 26.75, 127.95, 26.3, 127.88, 26.15, 127.72, 26.08])
  };
  JP.reg = {
    chg: seg(HN, null, 'B6').concat(BD.KG, seg(HP, 'B7', null)),
    kin: seg(HN, 'B6', 'B4').concat(BD.CK, seg(HP, 'B5', 'B7'), rev(BD.KG)),
    chu: seg(HN, 'B4', 'B1').concat(BD.TC, [J1], BD.KC, seg(HP, 'B3', 'B5'), rev(BD.CK)),
    toh: seg(HN, 'B1', null).concat(seg(HP, null, 'B2'), rev(BD.TK), [J1], rev(BD.TC)),
    kan: seg(HP, 'B2', 'B3').concat(rev(BD.KC), [J1], BD.TK)
  };
  const JREG = [['hok', '北海道地方'], ['toh', '東北地方'], ['kan', '関東地方'], ['chu', '中部地方'], ['kin', '近畿地方'], ['chg', '中国地方'], ['shi', '四国地方'], ['kyu', '九州地方']];

  // 東アジア
  const EA = {
    nk: P([124.35, 40.05, 125.3, 40.6, 126.2, 41.3, 127.0, 41.75, 128.1, 42.0, 129.3, 42.4, 130.0, 42.85, 130.68, 42.3, 130.4, 42.25, 129.8, 41.75, 129.7, 40.85, 129.2, 40.65, 128.55, 40.0, 127.6, 39.8, 127.45, 39.15, 128.35, 38.62, 127.5, 38.3, 127.0, 38.05, 126.55, 37.75, 125.9, 37.85, 125.7, 38.03, 125.2, 37.95, 124.75, 38.1, 125.1, 38.6, 125.4, 38.72, 125.05, 39.15, 124.85, 39.55]),
    sk: P([126.55, 37.75, 127.0, 38.05, 127.5, 38.3, 128.35, 38.62, 128.6, 38.2, 128.9, 37.75, 129.12, 37.5, 129.4, 37.0, 129.55, 36.05, 129.4, 35.5, 129.05, 35.1, 128.5, 34.9, 127.75, 34.75, 127.0, 34.5, 126.35, 34.8, 126.45, 35.5, 126.65, 35.98, 126.15, 36.75, 126.65, 37.0, 126.6, 37.45, 126.45, 37.7]),
    jeju: P([126.15, 33.3, 126.5, 33.52, 126.95, 33.45, 126.8, 33.22, 126.3, 33.2]),
    cn: P([110, 50, 134.5, 50, 134.0, 47.0, 133.2, 45.9, 133.1, 45.1, 132.0, 44.9, 131.1, 44.0, 131.25, 43.4, 130.6, 42.9, 130.68, 42.3, 130.0, 42.85, 129.3, 42.4, 128.1, 42.0, 127.0, 41.75, 126.2, 41.3, 125.3, 40.6, 124.35, 40.05, 123.3, 39.75, 122.2, 39.4, 121.25, 38.8, 121.95, 39.6, 122.2, 40.4, 121.4, 40.9, 120.5, 40.25, 119.6, 39.9, 118.9, 39.2, 117.75, 38.95, 117.9, 38.3, 118.95, 37.75, 119.3, 37.1, 119.9, 37.4, 121.4, 37.55, 122.65, 37.4, 122.4, 36.9, 120.35, 36.05, 119.5, 35.4, 119.35, 34.7, 120.3, 33.9, 120.9, 32.6, 121.85, 31.8, 121.95, 31.1, 121.0, 30.6, 121.9, 29.95, 121.6, 28.8, 120.9, 27.9, 119.6, 26.0, 110, 26]),
    ru: P([134.5, 50, 134.0, 47.0, 133.2, 45.9, 133.1, 45.1, 132.0, 44.9, 131.1, 44.0, 131.25, 43.4, 130.6, 42.9, 130.68, 42.3, 130.8, 42.65, 131.9, 43.1, 132.9, 42.8, 134.0, 43.3, 135.15, 43.6, 136.0, 44.3, 137.0, 45.0, 138.0, 46.2, 138.5, 47.0, 139.5, 48.3, 140.3, 50]),
    sakhalin: P([141.95, 45.9, 141.82, 46.7, 142.05, 47.7, 142.2, 49.0, 142.9, 49.0, 143.1, 47.7, 143.5, 46.95, 143.45, 46.1, 142.6, 46.6])
  };

  // 世界
  const W = {
    na: P([-168, 65.6, -163, 67, -166.8, 68.3, -163, 69.7, -156.8, 71.3, -148.5, 70.3, -141, 69.6, -135, 69.3, -128, 70.2, -120, 69.5, -110, 68, -100, 67.8, -95, 68.5, -87, 67, -82, 69.5, -90, 64, -94, 59, -92.5, 57, -85, 55.3, -82.3, 52.9, -80, 51.3, -79, 54.5, -77, 58, -77.5, 62.5, -73, 62.2, -70, 61, -65, 60.3, -64, 58, -61.5, 56, -57, 53.5, -56, 51.5, -59, 48.5, -64, 49, -66, 50.2, -60, 46.2, -63.5, 44.6, -66, 43.8, -70.2, 43.6, -70.6, 41.5, -74, 40.5, -75.5, 38.5, -76, 37, -75.5, 35.2, -77.9, 34, -81, 32, -81.4, 30.3, -80.1, 26.5, -80.4, 25.2, -81.8, 26.4, -82.7, 28, -84, 30, -86.5, 30.4, -89.4, 29, -91.5, 29.5, -94, 29.6, -97.2, 27.6, -97.5, 25, -97.8, 22.3, -96.1, 19.2, -94.5, 18.2, -92, 18.6, -90.5, 19.8, -90.4, 21.1, -87, 21.5, -87.5, 19, -88.3, 16.3, -85, 15.9, -83.2, 15, -83.7, 11, -83.2, 10, -81.5, 9.0, -79.5, 9.6, -77.5, 8.6, -77.3, 8.2, -78.2, 7.5, -80, 7.4, -82, 8.2, -85.8, 10.0, -87.6, 13.2, -91.5, 14, -94.5, 16.2, -98, 16.3, -99.9, 16.85, -105.5, 20.5, -106.4, 23.2, -109, 25.8, -112.5, 29.5, -114.7, 31.6, -112.5, 27.5, -110.3, 24.1, -109.4, 23, -112.1, 24.8, -114.2, 28, -115.8, 30.4, -117.1, 32.5, -118.4, 34, -120.6, 34.5, -122.5, 37.7, -124.2, 40.4, -124.5, 42.8, -124, 46.3, -124.7, 48.4, -123, 49, -127.5, 50.8, -130, 54.3, -133, 57, -136.5, 58.2, -140, 59.7, -145, 60.5, -148, 60.5, -151.5, 59.2, -154, 58, -157, 57, -162, 55.2, -164.5, 54.5, -161, 56.5, -157.5, 58.7, -162, 59.8, -165, 61, -166, 62.5, -164, 63.5, -161, 64.5, -166, 64.6]),
    gl: P([-73, 78, -66, 81, -40, 83, -20, 82, -18, 77, -22, 70, -32, 68, -40, 65, -43, 60, -48, 61, -52, 65, -54, 69, -57, 74, -66, 76.5]),
    baffin: P([-80, 73.7, -71, 71, -64, 67, -63, 65.5, -66, 63, -72, 63.5, -78, 64.5, -73, 67.5, -80, 69.5, -88, 70.5, -87, 73]),
    victoria: P([-118, 73, -104, 73, -101, 69.7, -108, 68.8, -117, 69.3, -119, 71.3]),
    ellesmere: P([-90, 76.5, -78, 76.8, -72, 78.5, -62, 82, -75, 83, -90, 81.5, -95, 78.5]),
    devon: P([-92, 75.5, -81, 74.5, -80, 76.2, -89, 76.8]),
    sa: P([-77.3, 8.0, -75.5, 10.5, -71.5, 12.4, -68, 10.5, -62, 10.6, -60, 8.3, -55, 5.9, -51.5, 4.3, -50, 1, -48.5, -1.2, -44, -2.5, -39.5, -3, -35.2, -5.4, -35, -9, -38.5, -13, -39, -17.6, -41, -22, -44.5, -23.3, -48.5, -26, -48.8, -28.5, -52.5, -33.5, -57, -35.3, -58, -38.5, -62, -39, -65, -41, -64, -42.5, -67.5, -46, -65.8, -47.8, -68.5, -50.5, -68.4, -53, -70, -54.8, -74, -52, -75.5, -48, -73.5, -42, -73.5, -37, -71.5, -30, -70.3, -23, -70.3, -18.3, -75.5, -15, -77.2, -12, -79.5, -7.5, -81.2, -5.5, -80.5, -2.5, -80, 0.8, -78.8, 1.8, -77.5, 4, -77.4, 7]),
    eu: P([-5.6, 36.0, -9.0, 37.0, -9.5, 38.8, -8.8, 41.5, -9.3, 43.0, -8.0, 43.7, -1.8, 43.4, -1.2, 46.0, -2.5, 47.3, -4.8, 48.4, -3.0, 48.8, -1.6, 48.6, -1.9, 49.7, -1.2, 49.4, 0.1, 49.5, 1.5, 50.1, 1.85, 50.95, 3.2, 51.35, 4.5, 52.2, 4.75, 52.95, 6.8, 53.45, 8.5, 53.55, 8.6, 54.5, 8.1, 55.5, 8.15, 56.6, 10.6, 57.75, 10.5, 57.2, 10.2, 56.2, 9.8, 55.0, 10.0, 54.5, 11.0, 54.0, 12.5, 54.4, 14.2, 53.9, 16.5, 54.5, 18.6, 54.6, 19.9, 54.9, 21.1, 55.7, 21.0, 56.8, 22.6, 57.6, 24.1, 57.0, 23.5, 58.3, 23.4, 59.0, 24.7, 59.45, 28.0, 59.5, 30.2, 59.9, 29.0, 60.2, 26.9, 60.5, 22.9, 59.8, 21.4, 60.9, 21.3, 62.3, 21.5, 63.2, 24.5, 64.8, 25.4, 65.0, 24.2, 65.8, 22.15, 65.6, 21.0, 64.5, 20.3, 63.8, 19.0, 63.4, 17.9, 62.6, 17.2, 61.7, 18.9, 60.1, 18.5, 59.3, 16.6, 58.0, 16.6, 57.3, 15.6, 56.2, 14.2, 55.4, 12.9, 55.4, 12.7, 56.05, 11.9, 57.7, 11.2, 58.9, 10.6, 59.9, 10.2, 59.0, 8.0, 58.1, 5.6, 58.8, 5.0, 60.4, 5.1, 62.0, 6.2, 62.5, 8.0, 63.1, 10.4, 63.5, 11.0, 64.9, 12.5, 66.0, 14.4, 67.3, 16.0, 68.5, 18.9, 69.7, 23.0, 70.6, 25.8, 71.1, 28.5, 70.9, 31.0, 70.3, 33.0, 69.3, 36.5, 69.0, 41.0, 67.5, 44.0, 68.4, 46.5, 67.8, 53.5, 68.5, 58.8, 68.9, 61.0, 69.7, 66.0, 68.8, 63.5, 66.5, 60.0, 63.5, 59.3, 60.0, 59.5, 56.0, 59.0, 53.0, 58.6, 51.2, 55.0, 51.5, 51.4, 51.2, 51.6, 49.5, 51.9, 47.1, 49.5, 46.3, 48.0, 45.8, 47.3, 45.0, 47.6, 43.5, 47.5, 43.0, 48.6, 41.85, 46.0, 42.6, 44.5, 42.75, 42.45, 43.35, 40.0, 43.4, 38.6, 44.4, 37.8, 44.7, 36.6, 45.3, 35.4, 45.0, 34.2, 44.5, 33.5, 44.6, 32.5, 45.4, 33.0, 46.0, 31.8, 46.6, 30.7, 46.5, 30.0, 45.8, 29.7, 45.2, 28.65, 44.2, 27.9, 43.2, 27.5, 42.5, 28.0, 41.6, 29.0, 41.2, 28.0, 41.0, 27.0, 40.9, 26.6, 40.4, 26.2, 40.05, 25.9, 40.85, 24.4, 40.9, 22.9, 40.6, 22.6, 40.0, 23.0, 39.3, 24.0, 38.15, 24.0, 37.65, 23.1, 37.9, 23.2, 36.45, 22.4, 36.4, 21.7, 36.8, 21.3, 37.6, 21.6, 38.2, 21.0, 38.6, 20.2, 39.5, 19.4, 40.4, 19.45, 41.3, 18.5, 42.4, 16.5, 43.5, 15.2, 44.0, 14.4, 45.3, 13.6, 45.1, 13.7, 45.65, 12.3, 45.25, 12.4, 44.4, 13.6, 43.6, 14.5, 42.2, 16.2, 41.9, 17.1, 41.1, 18.5, 40.15, 17.9, 40.0, 17.2, 40.45, 16.6, 39.7, 17.1, 39.0, 16.1, 38.0, 15.65, 38.0, 16.0, 38.6, 15.8, 39.5, 15.6, 40.05, 14.9, 40.3, 14.25, 40.8, 13.0, 41.25, 12.3, 41.75, 11.1, 42.4, 10.5, 42.95, 10.3, 43.5, 9.8, 44.1, 8.9, 44.4, 7.5, 43.8, 7.25, 43.7, 6.0, 43.1, 5.3, 43.3, 4.3, 43.45, 3.2, 43.0, 3.2, 42.3, 2.2, 41.4, 0.8, 40.7, -0.3, 39.45, 0.2, 38.75, -0.5, 38.35, -0.75, 37.6, -2.2, 36.7, -3.5, 36.7, -4.4, 36.7, -5.35, 36.15]),
    gb: P([-5.7, 50.1, 1.4, 51.2, 1.75, 52.6, 0.3, 53.4, -1.5, 55.0, -2.0, 55.9, -3.1, 58.6, -5.0, 58.6, -6.2, 56.7, -5.6, 55.3, -3.0, 54.0, -3.0, 53.4, -4.7, 52.8, -5.2, 51.7, -3.0, 51.4, -4.5, 51.1]),
    ie: P([-6.0, 52.2, -6.0, 54.0, -5.6, 54.6, -7.3, 55.4, -8.5, 54.5, -10.0, 54.2, -9.5, 53.0, -10.3, 51.9, -9.5, 51.5]),
    is: P([-24, 65.5, -22, 66.4, -15, 66.5, -13.5, 65.2, -18, 63.4, -22.7, 63.8]),
    nz2: P([52.5, 71.4, 56, 70.6, 58.5, 72.8, 62.5, 74.5, 68.5, 76.9, 65, 77, 58, 75.5, 55, 73.5, 53, 72.5]),
    sval: P([11, 78.5, 16, 80, 22, 80.3, 27, 79.5, 22, 77.5, 16, 77]),
    sic: P([12.4, 38.1, 15.6, 38.3, 15.1, 36.7, 12.6, 37.6]),
    as: P([66.0, 68.8, 68.5, 68.3, 69.0, 73.0, 73.0, 71.5, 75.0, 72.6, 80.0, 72.0, 82.0, 73.6, 87.0, 74.5, 95.0, 76.0, 104.3, 77.7, 107.0, 76.8, 112.0, 74.0, 113.5, 73.5, 126.5, 73.3, 129.0, 72.0, 132.0, 71.5, 139.0, 72.3, 147.0, 72.3, 152.0, 70.9, 159.0, 70.8, 161.0, 69.6, 170.0, 69.9, 176.0, 69.8, 180.0, 68.9, 180.0, 65.2, 178.5, 64.6, 177.5, 62.5, 173.5, 61.8, 170.0, 60.0, 166.0, 60.4, 163.5, 59.9, 163.0, 58.0, 162.0, 56.2, 160.0, 54.3, 158.6, 52.9, 156.7, 51.0, 156.0, 52.7, 155.5, 55.5, 156.0, 57.8, 158.3, 59.0, 155.0, 59.3, 151.0, 59.6, 146.0, 59.4, 143.2, 59.4, 140.5, 57.8, 138.0, 56.5, 137.5, 54.7, 139.0, 54.2, 141.4, 53.3, 141.0, 52.9, 141.4, 52.2, 140.5, 50.0, 140.4, 48.5, 138.5, 47.0, 137.0, 45.6, 135.2, 43.8, 133.2, 42.8, 131.9, 43.1, 130.7, 42.3, 129.8, 41.75, 129.7, 40.85, 129.2, 40.65, 128.55, 40.0, 127.6, 39.8, 127.45, 39.15, 128.35, 38.62, 128.6, 38.2, 128.9, 37.75, 129.12, 37.5, 129.4, 37.0, 129.55, 36.05, 129.4, 35.5, 129.05, 35.1, 128.5, 34.9, 127.75, 34.75, 127.0, 34.5, 126.35, 34.8, 126.45, 35.5, 126.65, 35.98, 126.15, 36.75, 126.65, 37.0, 126.6, 37.45, 126.45, 37.7, 125.9, 37.85, 125.7, 38.03, 125.2, 37.95, 124.75, 38.1, 125.1, 38.6, 125.4, 38.72, 125.05, 39.15, 124.85, 39.55, 124.35, 40.05, 123.3, 39.75, 122.2, 39.4, 121.25, 38.8, 121.95, 39.6, 122.2, 40.4, 121.4, 40.9, 120.5, 40.25, 119.6, 39.9, 118.9, 39.2, 117.75, 38.95, 117.9, 38.3, 118.95, 37.75, 119.3, 37.1, 119.9, 37.4, 121.4, 37.55, 122.65, 37.4, 122.4, 36.9, 120.35, 36.05, 119.5, 35.4, 119.35, 34.7, 120.3, 33.9, 120.9, 32.6, 121.85, 31.8, 121.95, 31.1, 121.0, 30.6, 121.9, 29.95, 121.6, 28.8, 120.9, 27.9, 119.6, 26.0, 118.6, 24.7, 118.1, 24.45, 116.7, 23.35, 115.4, 22.75, 114.2, 22.3, 113.6, 22.2, 112.0, 21.7, 110.4, 21.2, 110.15, 20.25, 109.7, 21.4, 109.1, 21.45, 108.0, 21.5, 106.7, 20.8, 106.0, 19.9, 105.8, 18.9, 106.5, 17.6, 107.6, 16.5, 108.2, 16.05, 109.0, 14.5, 109.45, 12.9, 109.2, 11.6, 108.0, 10.8, 107.1, 10.4, 106.6, 9.8, 105.15, 8.6, 104.8, 9.7, 104.4, 10.4, 103.5, 10.6, 102.9, 11.8, 102.3, 12.2, 100.9, 12.7, 100.5, 13.5, 100.0, 13.2, 99.95, 12.5, 99.2, 10.4, 99.9, 9.2, 100.4, 7.3, 101.3, 6.9, 102.2, 6.2, 103.4, 4.6, 103.4, 3.0, 104.25, 1.4, 103.5, 1.3, 101.4, 2.8, 100.4, 4.2, 100.3, 5.4, 100.1, 6.4, 98.3, 7.9, 98.6, 10.0, 98.3, 12.5, 97.6, 16.5, 96.2, 16.8, 95.4, 15.8, 94.3, 16.0, 94.6, 18.0, 93.6, 19.5, 92.4, 20.7, 91.8, 22.4, 90.5, 22.1, 89.0, 21.7, 87.0, 20.8, 86.4, 19.9, 85.0, 19.3, 83.3, 17.7, 82.3, 16.6, 80.3, 15.5, 80.3, 13.1, 79.8, 11.5, 79.85, 10.3, 79.0, 9.3, 77.55, 8.1, 76.3, 9.9, 75.4, 11.8, 74.85, 12.9, 73.8, 15.5, 72.9, 18.9, 72.6, 21.2, 72.2, 21.7, 70.0, 20.9, 69.0, 22.3, 70.2, 22.9, 68.5, 23.6, 67.0, 24.8, 64.5, 25.3, 62.3, 25.1, 58.9, 25.5, 57.3, 25.8, 56.3, 27.1, 54.4, 26.6, 52.5, 27.4, 50.8, 28.9, 50.1, 30.1, 48.5, 30.0, 48.0, 29.4, 48.9, 27.6, 50.15, 26.4, 50.8, 25.5, 51.3, 26.1, 51.6, 25.3, 51.6, 24.6, 52.5, 24.2, 54.4, 24.45, 55.3, 25.3, 56.1, 26.2, 56.35, 24.9, 57.5, 23.8, 58.6, 23.6, 59.8, 22.5, 58.8, 20.5, 57.8, 19.0, 56.3, 17.9, 55.0, 17.0, 52.2, 15.6, 49.1, 14.5, 47.0, 13.5, 45.0, 12.8, 43.45, 12.65, 42.95, 14.8, 42.7, 16.5, 41.5, 18.0, 40.4, 19.8, 39.15, 21.5, 38.5, 23.2, 37.2, 25.0, 36.3, 26.5, 35.1, 28.0, 34.95, 29.5, 34.6, 28.6, 34.25, 27.75, 33.5, 28.6, 32.55, 29.95, 32.3, 31.25, 34.25, 31.3, 34.75, 32.1, 35.0, 33.0, 35.5, 33.9, 35.8, 35.0, 35.9, 35.9, 36.2, 36.6, 34.6, 36.8, 33.4, 36.2, 32.3, 36.2, 30.6, 36.8, 29.3, 36.3, 28.0, 36.8, 27.3, 37.8, 27.1, 38.4, 26.6, 39.5, 26.2, 40.05, 27.0, 40.4, 28.0, 40.4, 29.0, 41.0, 30.5, 41.1, 31.5, 41.3, 33.3, 42.0, 35.15, 42.0, 36.3, 41.3, 38.5, 40.95, 39.7, 41.0, 41.6, 41.6, 41.6, 42.1, 40.0, 43.4, 42.45, 43.35, 44.5, 42.75, 46.0, 42.6, 48.6, 41.85, 49.5, 40.6, 50.3, 40.4, 49.4, 40.2, 49.0, 39.0, 48.9, 38.4, 49.5, 37.5, 50.5, 37.0, 51.5, 36.8, 53.5, 36.9, 54.0, 37.4, 53.9, 38.9, 53.0, 40.0, 52.8, 41.5, 52.4, 42.5, 51.3, 43.2, 51.2, 43.6, 50.5, 44.5, 51.3, 44.6, 53.0, 45.5, 53.2, 46.5, 51.9, 47.1, 51.6, 49.5, 51.4, 51.2, 55.0, 51.5, 58.6, 51.2, 59.0, 53.0, 59.5, 56.0, 59.3, 60.0, 60.0, 63.5, 63.5, 66.5]),
    chuk: P([-180, 68.9, -175, 67.5, -170, 66.2, -172, 64.4, -177, 65.3, -180, 65.2]),
    sakh: P([141.95, 45.9, 141.82, 46.7, 142.05, 47.7, 142.2, 49.5, 142.0, 51.5, 142.6, 54.3, 143.2, 52.5, 143.1, 49.0, 144.7, 48.65, 143.4, 47.0, 143.45, 46.1]),
    tw: P([120.1, 23.0, 121.0, 25.2, 122.0, 25.0, 120.8, 21.9]),
    hai: P([108.6, 19.2, 110.5, 20.1, 111.0, 19.6, 109.5, 18.2]),
    luzon: P([120.0, 18.5, 122.2, 18.5, 121.6, 15.5, 124.0, 12.5, 123.0, 13.0, 120.6, 14.3, 119.8, 16.3]),
    mind: P([122.0, 7.0, 125.4, 9.8, 126.6, 7.3, 125.5, 5.6, 123.5, 7.8]),
    bor: P([109.0, 1.5, 110.3, 1.7, 113.0, 3.2, 115.5, 5.2, 117.0, 7.0, 119.3, 5.3, 118.0, 4.9, 117.9, 1.1, 116.6, -1.5, 116.2, -3.9, 114.6, -3.6, 111.8, -3.0, 110.1, -2.8, 109.0, -0.2]),
    sum: P([95.3, 5.6, 97.5, 5.2, 100.4, 2.2, 103.7, -1.0, 106.0, -3.2, 105.9, -5.8, 104.5, -5.9, 101.3, -2.7, 98.7, 1.7, 95.2, 3.0]),
    jav: P([105.2, -6.8, 106.8, -6.1, 108.3, -6.3, 110.4, -6.9, 112.7, -7.2, 114.4, -7.7, 114.6, -8.6, 111.0, -8.2, 108.0, -7.8, 105.4, -6.8]),
    sul: P([119.4, -5.5, 120.0, 0.5, 121.0, 1.3, 124.9, 1.5, 120.9, 0.6, 121.3, -1.0, 123.3, -0.8, 121.5, -1.9, 122.8, -4.7, 121.0, -2.7, 120.4, -5.6]),
    sl: P([79.9, 6.0, 80.6, 5.9, 81.9, 7.5, 80.2, 9.8, 79.8, 8.0]),
    af: P([32.3, 31.25, 29.9, 31.2, 25.2, 31.6, 20.1, 32.1, 19.0, 30.3, 15.5, 31.5, 13.2, 32.9, 10.2, 33.7, 11.1, 35.5, 11.1, 36.9, 9.9, 37.3, 3.0, 36.8, -2.0, 35.1, -5.9, 35.8, -6.8, 34.0, -9.6, 30.4, -13.0, 27.7, -17.05, 20.8, -16.0, 19.0, -17.5, 14.7, -16.7, 12.5, -15.0, 11.0, -13.3, 9.0, -11.5, 6.9, -7.5, 4.4, -2.0, 4.8, 2.0, 6.3, 4.5, 6.3, 6.0, 4.3, 8.5, 4.5, 9.5, 3.9, 9.6, 2.0, 9.3, -0.5, 12.0, -5.0, 13.2, -8.8, 12.0, -15.0, 13.0, -21.0, 14.5, -22.9, 15.2, -27.0, 17.0, -29.5, 18.4, -33.9, 20.0, -34.8, 25.6, -34.0, 28.0, -32.7, 31.0, -29.9, 32.6, -26.0, 35.5, -24.0, 34.8, -19.8, 36.8, -17.9, 40.5, -15.0, 40.5, -10.5, 39.3, -6.8, 39.7, -4.0, 41.5, -1.7, 43.0, 0.5, 45.3, 2.0, 48.0, 5.0, 51.2, 10.5, 51.3, 11.8, 49.0, 11.2, 44.0, 10.4, 43.2, 11.5, 42.0, 14.0, 39.5, 15.5, 37.2, 19.6, 35.6, 23.1, 33.5, 26.5, 32.55, 29.95]),
    mad: P([49.3, -12.0, 50.4, -15.5, 49.4, -17.5, 47.1, -25.0, 45.1, -25.5, 43.7, -22.0, 44.3, -16.2, 47.1, -15.0]),
    au: P([113.4, -22.0, 114.1, -21.8, 116.8, -20.6, 121.0, -19.5, 122.2, -18.0, 124.0, -16.3, 126.8, -13.8, 129.5, -14.9, 130.8, -12.4, 132.6, -11.5, 136.0, -12.0, 136.8, -12.3, 135.7, -15.0, 139.5, -17.4, 141.6, -15.0, 141.6, -12.5, 142.5, -10.7, 143.5, -14.0, 145.5, -16.9, 149.0, -21.0, 153.0, -25.2, 153.6, -28.6, 152.5, -32.0, 151.2, -33.9, 150.0, -37.5, 147.0, -38.5, 144.9, -38.1, 141.0, -38.0, 139.5, -36.6, 138.5, -35.0, 137.6, -33.5, 136.0, -34.8, 135.0, -33.0, 131.0, -31.5, 126.0, -32.3, 124.0, -33.5, 119.5, -34.4, 117.8, -35.1, 115.0, -34.3, 115.7, -32.0, 114.9, -29.0, 113.2, -26.0, 114.2, -24.0]),
    tas: P([144.6, -40.7, 148.3, -40.9, 147.9, -43.2, 146.0, -43.6, 145.2, -42.0]),
    nzn: P([172.7, -34.4, 174.8, -36.9, 178.5, -37.7, 177.0, -39.6, 176.8, -40.4, 174.8, -41.3, 174.6, -39.9, 173.8, -39.3, 174.6, -37.5]),
    nzs: P([172.7, -40.5, 174.2, -41.7, 173.0, -43.5, 171.2, -44.4, 170.6, -45.9, 168.3, -46.6, 166.5, -45.8, 168.3, -44.0, 170.8, -42.7, 172.1, -41.0]),
    ng: P([131.0, -1.4, 134.0, -0.9, 138.0, -1.6, 141.0, -2.6, 145.0, -4.0, 147.5, -6.0, 150.5, -10.5, 147.0, -10.0, 145.5, -8.0, 143.0, -9.2, 141.0, -9.1, 138.0, -8.4, 137.5, -5.0, 133.0, -4.0, 132.0, -2.8]),
    an: P([-180, -90, -180, -78, -150, -76, -120, -73.5, -100, -72.5, -80, -72.5, -68, -68.5, -62, -64.5, -57, -63.2, -59, -65, -61, -68, -56, -74, -40, -77, -30, -74.5, -10, -71, 10, -70, 40, -69, 70, -67.5, 100, -66, 130, -66, 160, -69.5, 170, -71.5, 180, -77, 180, -90])
  };
  // 島ごとに州をきめる
  const WREG = { na: ['na', 'gl', 'baffin', 'victoria', 'ellesmere', 'devon'], sa: ['sa'], eu: ['eu', 'gb', 'ie', 'is', 'nz2', 'sval', 'sic'], as: ['as', 'chuk', 'sakh', 'tw', 'hai', 'luzon', 'mind', 'bor', 'sum', 'jav', 'sul', 'sl', 'jp'], af: ['af', 'mad'], oc: ['au', 'tas', 'nzn', 'nzs', 'ng'], an: ['an'] };
  const WNAME = { na: '北アメリカ州', sa: '南アメリカ州', eu: 'ヨーロッパ州', as: 'アジア州', af: 'アフリカ州', oc: 'オセアニア州', an: '南極大陸' };

  // ---------------- 投影 ----------------
  const VIEW = {
    world: { lon0: -180, lon1: 180, lat0: 84, lat1: -72, W: 360, k: 1 },
    asia: { lon0: 117, lon1: 147, lat0: 47, lat1: 29.5, W: 300, k: 0.788 },
    japan: { lon0: 127.5, lon1: 149, lat0: 46.2, lat1: 30.3, W: 300, k: 0.788 }
  };
  function proj(m) {
    const v = VIEW[m]; const sx = v.W / (v.lon1 - v.lon0); const sy = sx / v.k;
    return { W: v.W, H: (v.lat0 - v.lat1) * sy, x: lon => (lon - v.lon0) * sx, y: lat => (v.lat0 - lat) * sy, sx, sy };
  }
  const pathOf = (pts, pr) => pts.map((p, i) => (i ? 'L' : 'M') + r1(pr.x(p[0])) + ',' + r1(pr.y(p[1]))).join('') + 'Z';
  // 沖縄の囲み（日本地図）
  const OKI = { box: [139.3, 33.6, 145.6, 30.6], lon0: 126.9, lat0: 27.2, s: 2.3 };
  function okiPt(p, pr) { const bx = pr.x(OKI.box[0]), by = pr.y(OKI.box[1]); return [bx + (p[0] - OKI.lon0) * pr.sx * OKI.s, by + (OKI.lat0 - p[1]) * pr.sy * OKI.s]; }

  // ラベル（ア・イ…）の位置。box があれば記入らんはそこ、at は指す場所
  function spotXY(m, pr) {
    if (m.ok) return okiPt([127.95, 26.45], pr);
    const b = m.box || m.at;
    return [pr.x(b[0]), pr.y(b[1])];
  }

  const SEAS = {
    world: [['太平洋', -140, 5], ['太平洋', 165, 12], ['大西洋', -35, 22], ['インド洋', 78, -22], ['北極海', 30, 80]],
    asia: [['日本海', 134.3, 40.6], ['黄海', 123.4, 35.6], ['東シナ海', 124.5, 31.0], ['太平洋', 143.5, 32.0], ['オホーツク海', 143.2, 45.9]],
    japan: [['日本海', 134.8, 39.6], ['太平洋', 143.8, 36.4], ['東シナ海', 129.0, 31.3], ['オホーツク海', 145.6, 45.6], ['瀬戸内海', 133.2, 34.2]]
  };

  // spec: {t:'map', m:'world'|'asia'|'japan', hi:[領域ID], color:true, seas:true, names:true,
  //        marks:[{k:'ア', at:[経度,緯度], box:[経度,緯度]}], lines:['eq','pm','idl'], fill:true（記入用）}
  function map(sp) {
    const m = sp.m || 'world'; const pr = proj(m); const Wd = pr.W, Hd = pr.H;
    const hi = new Set(sp.hi || []);
    let b = `<defs><clipPath id="clip-${m}"><rect x="0" y="0" width="${r1(Wd)}" height="${r1(Hd)}"/></clipPath></defs>`;
    b += `<rect x="0" y="0" width="${r1(Wd)}" height="${r1(Hd)}" class="msea" rx="6"/>`;
    let g = '';
    const land = (pts, cls) => `<path d="${pathOf(pts, pr)}" class="mland ${cls || ''}"/>`;
    if (m === 'world') {
      const order = ['an', 'na', 'sa', 'eu', 'as', 'af', 'oc'];
      order.forEach((rg, ri) => {
        const cls = (hi.has(rg) ? 'mhi ' : '') + (sp.color ? 'mr' + ri : '');
        WREG[rg].forEach(id => {
          if (id === 'jp') { [HON, JP.hok, JP.kyu, JP.shi].forEach(pp => { g += land(pp, cls); }); return; }
          g += land(W[id], cls);
        });
      });
      // 緯線・経線
      const L = sp.lines || [];
      if (L.includes('eq')) g += `<line x1="0" y1="${r1(pr.y(0))}" x2="${Wd}" y2="${r1(pr.y(0))}" class="mline"/>`;
      if (L.includes('pm')) g += `<line x1="${r1(pr.x(0))}" y1="0" x2="${r1(pr.x(0))}" y2="${r1(Hd)}" class="mline"/>`;
      if (L.includes('idl')) g += `<line x1="${r1(pr.x(180) - 1)}" y1="0" x2="${r1(pr.x(180) - 1)}" y2="${r1(Hd)}" class="mline"/>`;
      if (L.includes('grid')) { for (let lo = -150; lo <= 150; lo += 30) g += `<line x1="${r1(pr.x(lo))}" y1="0" x2="${r1(pr.x(lo))}" y2="${r1(Hd)}" class="mgrid"/>`; for (let la = -60; la <= 80; la += 30) g += `<line x1="0" y1="${r1(pr.y(la))}" x2="${Wd}" y2="${r1(pr.y(la))}" class="mgrid"/>`; }
    } else if (m === 'asia') {
      ['cn', 'ru', 'nk', 'sk'].forEach((id, ri) => { g += land(EA[id], (hi.has(id) ? 'mhi ' : '') + (sp.color ? 'mr' + (ri + 1) : '')); });
      g += land(EA.jeju, (hi.has('sk') ? 'mhi ' : '') + (sp.color ? 'mr4' : ''));
      g += land(EA.sakhalin, (hi.has('ru') ? 'mhi ' : '') + (sp.color ? 'mr2' : ''));
      const jc = (hi.has('jp') ? 'mhi ' : '') + (sp.color ? 'mr5' : '');
      [HON, JP.hok, JP.kyu, JP.shi, JP.sado, JP.tsushima, JP.etorofu, JP.kunashiri, JP.shikotan].forEach(pp => { g += land(pp, jc); });
      if (!sp.nobd) g += `<path d="M${r1(pr.x(126.55))},${r1(pr.y(37.75))}L${r1(pr.x(127.5))},${r1(pr.y(38.3))}L${r1(pr.x(128.35))},${r1(pr.y(38.62))}" class="mbd"/>`;
    } else {
      const rc = id => (hi.has(id) ? 'mhi ' : '') + (sp.color ? 'mr' + (JREG.findIndex(r => r[0] === id) % 8) : '');
      ['chg', 'kin', 'chu', 'toh', 'kan'].forEach(id => { g += land(JP.reg[id], rc(id)); });
      g += land(JP.hok, rc('hok')) + land(JP.shi, rc('shi')) + land(JP.kyu, rc('kyu'));
      g += land(JP.sado, rc('chu')) + land(JP.awaji, rc('kin')) + land(JP.tsushima, rc('kyu'));
      ['etorofu', 'kunashiri', 'shikotan', 'habomai'].forEach(id => { g += land(JP[id], rc('hok') + (hi.has('north') ? ' mhi' : '')); });
      // 竹島
      g += `<circle cx="${r1(pr.x(131.87))}" cy="${r1(pr.y(37.24))}" r="1.8" class="mland ${hi.has('take') ? 'mhi' : rc('chg')}"/>`;
      // 沖縄（囲み）
      const bx = pr.x(OKI.box[0]), by = pr.y(OKI.box[1]), bw = pr.x(OKI.box[2]) - bx, bh = pr.y(OKI.box[3]) - by;
      g += `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" class="minset"/>`;
      g += `<path d="${JP.okinawa.map((p, i) => { const q = okiPt(p, pr); return (i ? 'L' : 'M') + r1(q[0]) + ',' + r1(q[1]); }).join('')}Z" class="mland ${rc('kyu')}"/>`;
      g += txt(bx + 4, by + 8, '沖縄島（縮尺がちがう）', 'ft ftiny', 'start');
    }
    b += `<g clip-path="url(#clip-${m})">${g}</g>`;
    // 海の名前
    if (sp.seas) (SEAS[m] || []).forEach(([n, lo, la]) => { if ((sp.hideSea || []).includes(n) || (sp.names && n === '瀬戸内海')) return; b += txt(pr.x(lo), pr.y(la), n, 'ft msea-t'); });
    // 地域名
    if (sp.names) {
      if (m === 'japan') {
        const NP = { hok: [142.6, 43.4], toh: [140.6, 39.6], kan: [139.9, 36.2], chu: [137.6, 36.1], kin: [135.7, 34.35], chg: [132.6, 34.9], shi: [133.3, 33.65], kyu: [130.85, 32.45] };
        JREG.forEach(([id, n]) => { b += txt(pr.x(NP[id][0]), pr.y(NP[id][1]), n.replace('地方', ''), 'ft mname'); });
      } else if (m === 'world') {
        const NP = { na: [-100, 47], sa: [-58, -12], eu: [22, 52], as: [92, 46], af: [20, 5], oc: [134, -25] };
        Object.keys(NP).forEach(id => { b += txt(pr.x(NP[id][0]), pr.y(NP[id][1]), WNAME[id], 'ft mname'); });
      } else {
        const NP = { cn: ['中国', 121.0, 43.5], ru: ['ロシア', 135.5, 46.4], nk: ['北朝鮮', 127.0, 40.3], sk: ['韓国', 128.0, 36.4], jp: ['日本', 138.6, 36.6] };
        Object.values(NP).forEach(([n, lo, la]) => { b += txt(pr.x(lo), pr.y(la), n, 'ft mname'); });
      }
    }
    // 生産量などの円（主題図）: dots:[{at:[経度,緯度], r}]
    (sp.dots || []).forEach(d => { b += `<circle cx="${r1(pr.x(d.at[0]))}" cy="${r1(pr.y(d.at[1]))}" r="${d.r}" class="mcirc"/>`; });
    // 航路など: routes:[{k:'ア', pts:[[経度,緯度]…], at:[経度,緯度]（記号の位置）}]
    (sp.routes || []).forEach((rt, ri) => {
      b += `<path d="${rt.pts.map((p, i) => (i ? 'L' : 'M') + r1(pr.x(p[0])) + ',' + r1(pr.y(p[1]))).join('')}" class="mroute mroute${ri}"/>`;
      if (rt.k) { const q = rt.at || rt.pts[rt.pts.length - 1]; const x = pr.x(q[0]), y = pr.y(q[1]); b += `<circle cx="${r1(x)}" cy="${r1(y)}" r="6.5" class="mmk mrk${ri}"/>` + txt(x, y + 0.5, rt.k, 'ft mmk-t'); }
    });
    (sp.pins || []).forEach(pn => { b += `<circle cx="${r1(pr.x(pn.at[0]))}" cy="${r1(pr.y(pn.at[1]))}" r="2.8" class="mdot"/>` + (pn.n ? txt(pr.x(pn.at[0]) + (pn.dx || 0), pr.y(pn.at[1]) + (pn.dy || -7), pn.n, 'ft mname') : ''); });
    // 記号（ア・イ…）
    (sp.marks || []).forEach(mk => {
      const [x, y] = spotXY(mk, pr);
      if (mk.at && mk.box) { const tx = pr.x(mk.at[0]), ty = pr.y(mk.at[1]); b += `<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(tx)}" y2="${r1(ty)}" class="mlead"/><circle cx="${r1(tx)}" cy="${r1(ty)}" r="2.6" class="mdot"/>`; }
      if (!sp.fill) b += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${m === 'world' ? 7 : 9}" class="mmk"/>` + txt(x, y + 0.5, mk.k, 'ft mmk-t');
    });
    return svg(Wd, Hd, b, sp.label || ({ world: '世界地図', asia: '東アジアの地図', japan: '日本地図' }[m]), 'fig-map');
  }

  // ---------------- 雨温図 ----------------
  // spec: {t:'climate', T:[12か月の気温], Pr:[12か月の降水量], name}
  function climate(sp) {
    const Wd = 300, Hd = 234, pl = 34, pr = 40, pt = 42, pb = 26; const iw = Wd - pl - pr, ih = Hd - pt - pb;
    const tMin = -30, tMax = 40, pMax = 700;
    const Y = t => pt + ih - (t - tMin) / (tMax - tMin) * ih;
    const YP = p => pt + ih - p / pMax * ih;
    const bw = iw / 12; let b = '';
    for (let t = tMin; t <= tMax; t += 10) { b += `<line x1="${pl}" y1="${r1(Y(t))}" x2="${pl + iw}" y2="${r1(Y(t))}" class="fg"/>` + txt(pl - 5, Y(t), String(t), 'ft ftiny', 'end') + txt(pl + iw + 5, Y(t), String((t - tMin) * 10), 'ft ftiny', 'start'); }
    b += `<line x1="${pl}" y1="${r1(Y(0))}" x2="${pl + iw}" y2="${r1(Y(0))}" class="fl" style="stroke-width:1;opacity:.6"/>`;
    sp.Pr.forEach((p, i) => { const h = Math.min(ih, p / pMax * ih); b += `<rect x="${r1(pl + i * bw + 2.5)}" y="${r1(pt + ih - h)}" width="${r1(bw - 5)}" height="${r1(h)}" class="cbar"/>`; });
    b += `<polyline points="${sp.T.map((t, i) => r1(pl + (i + 0.5) * bw) + ',' + r1(Y(t))).join(' ')}" class="cline"/>`;
    sp.T.forEach((t, i) => { b += `<circle cx="${r1(pl + (i + 0.5) * bw)}" cy="${r1(Y(t))}" r="2.8" class="cpt"/>`; });
    for (let i = 0; i < 12; i++) if (i % 2 === 0 || i === 11) b += txt(pl + (i + 0.5) * bw, pt + ih + 10, String(i + 1), 'ft ftiny');
    b += txt(pl + iw / 2, Hd - 5, '（月）', 'ft ftiny');
    b += txt(pl - 4, 30, '気温(℃)', 'ft ftiny', 'middle') + txt(pl + iw + 10, 30, '降水量(mm)', 'ft ftiny', 'middle');
    const avg = Math.round(sp.T.reduce((a, c) => a + c, 0) / 12 * 10) / 10, tot = Math.round(sp.Pr.reduce((a, c) => a + c, 0));
    if (!sp.noSum) b += txt(Wd / 2, 11, `年平均気温 ${avg}℃　年降水量 ${tot.toLocaleString()}mm`, 'ft fs');
    return svg(Wd, Hd, b, `雨温図（${sp.name || 'ある都市'}）`);
  }

  // ---------------- 地図記号 ----------------
  const SYM = {
    jinja: '<path d="M18 30 Q50 22 82 30"/><line x1="26" y1="41" x2="74" y2="41"/><line x1="33" y1="30" x2="33" y2="80"/><line x1="67" y1="30" x2="67" y2="80"/>',
    tera: '<path d="M50 24 V76 M24 50 H76 M50 24 H74 M76 50 V74 M50 76 H26 M24 50 V26"/>',
    school: '<text x="50" y="54" class="symt">文</text>',
    high: '<circle cx="50" cy="50" r="30"/><text x="50" y="53" class="symt" style="font-size:36px">文</text>',
    post: '<circle cx="50" cy="50" r="30"/><text x="50" y="53" class="symt" style="font-size:36px">〒</text>',
    koban: '<path d="M30 30 L70 70 M70 30 L30 70"/>',
    police: '<circle cx="50" cy="50" r="30"/><path d="M36 36 L64 64 M64 36 L36 64"/>',
    fire: '<path d="M30 28 Q30 48 50 48 Q70 48 70 28 M50 48 V78"/>',
    city: '<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="15"/>',
    library: '<path d="M22 34 Q36 26 50 36 Q64 26 78 34 V70 Q64 62 50 72 Q36 62 22 70 Z M50 36 V72"/>',
    museum: '<path d="M22 40 L50 24 L78 40 Z M28 76 H72 M33 44 V72 M50 44 V72 M67 44 V72"/>',
    elder: '<path d="M22 46 L50 24 L78 46 M28 42 V78 H72 V42"/><path d="M46 70 V48 Q46 42 54 44"/>',
    factory: '<path d="M44 22 H56 V30 L62 32 L68 26 L76 34 L70 40 L72 46 H80 V56 H72 L70 62 L76 68 L68 76 L62 70 L56 72 V80 H44 V72 L38 70 L32 76 L24 68 L30 62 L28 56 H20 V46 H28 L30 40 L24 34 L32 26 L38 32 L44 30 Z"/><circle cx="50" cy="51" r="9"/>',
    light: '<circle cx="50" cy="50" r="7" class="symf"/><path d="M50 24 V36 M50 64 V76 M24 50 H36 M64 50 H76 M32 32 L40 40 M60 60 L68 68 M68 32 L60 40 M32 68 L40 60"/>',
    onsen: '<path d="M24 58 Q24 82 50 82 Q76 82 76 58"/><path d="M36 64 Q30 54 36 46 Q42 38 36 28 M50 64 Q44 54 50 46 Q56 38 50 28 M64 64 Q58 54 64 46 Q70 38 64 28"/>',
    ta: '<path d="M28 34 V54 M40 34 V54 M60 50 V70 M72 50 V70"/>',
    hatake: '<path d="M30 34 Q34 54 40 56 Q46 54 50 34 M60 52 Q64 70 70 72 Q76 70 80 52"/>',
    cha: '<circle cx="50" cy="34" r="5" class="symf"/><circle cx="36" cy="60" r="5" class="symf"/><circle cx="64" cy="60" r="5" class="symf"/>'
  };
  const SYMN = { jinja: '神社', tera: '寺院', school: '小・中学校', high: '高等学校', post: '郵便局', koban: '交番', police: '警察署', fire: '消防署', city: '市役所', library: '図書館', museum: '博物館・美術館', elder: '老人ホーム', factory: '工場', light: '灯台', onsen: '温泉', ta: '田', hatake: '畑', cha: '茶畑' };
  function symbol(sp) {
    const ks = [].concat(sp.s); const n = ks.length; const Wd = n * 100;
    let b = '';
    ks.forEach((k, i) => { b += `<g transform="translate(${i * 100} 0)"><rect x="6" y="6" width="88" height="88" rx="14" class="symbg"/><g class="sym">${SYM[k] || ''}</g>${n > 1 ? txt(50, 106, sp.lab ? sp.lab[i] : '', 'ft fv') : ''}</g>`; });
    return `<svg class="fig-svg fig-sym" viewBox="0 0 ${Wd} ${n > 1 ? 118 : 100}" role="img" aria-label="地図記号" xmlns="http://www.w3.org/2000/svg" style="max-width:${Math.min(300, n * 110)}px">${b}</svg>`;
  }

  // ---------------- 三権分立 ----------------
  // spec: {t:'sanken', blank:{key:'ア'}} key は SK_ARROWS のキー、または 'kokkai','naikaku','saiban'（権力名）
  const SKW = 320, SKH = 300, SBW = 80, SBH = 40;
  const SK_BOX = { kokkai: ['国会', '立法権', 160, 30], naikaku: ['内閣', '行政権', 56, 262], saiban: ['裁判所', '司法権', 264, 262], kokumin: ['国民', '主権者', 160, 204] };
  // [始点, 終点, ことば, 1=外側／-1=内側]。shimei と fushinnin は同じ矢印（どちらか一方を表示）
  const SK_ARROWS = {
    fushinnin: ['kokkai', 'naikaku', '内閣不信任の決議', 1],
    shimei: ['kokkai', 'naikaku', '内閣総理大臣の指名', 1],
    kaisan: ['naikaku', 'kokkai', '衆議院の解散', -1],
    dangai: ['kokkai', 'saiban', '弾劾裁判所の設置', 1],
    iken: ['saiban', 'kokkai', '違憲立法審査', -1],
    ninmei: ['naikaku', 'saiban', '最高裁判所長官の指名', 1],
    gyosei: ['saiban', 'naikaku', '行政裁判（命令などの審査）', -1],
    senkyo: ['kokumin', 'kokkai', '選挙', 0],
    yoron: ['kokumin', 'naikaku', '世論', 0],
    shinsa: ['kokumin', 'saiban', '国民審査', 0]
  };
  // 矢印の位置。同じ2つの箱を結ぶ矢印は、向きに関係なく左右にずらす
  function skGeom(key) {
    const [a, c, , side] = SK_ARROWS[key]; const A = SK_BOX[a], C = SK_BOX[c];
    // 箱の組で基準の向きをそろえる（ずらす向きを決めるため）
    const flip = ['kokkai|naikaku', 'kokkai|saiban', 'naikaku|saiban'].includes(c + '|' + a);
    const P0 = flip ? C : A, P1 = flip ? A : C;
    const dx = P1[2] - P0[2], dy = P1[3] - P0[3], L = Math.hypot(dx, dy); const ux = dx / L, uy = dy / L; let nx = -uy, ny = ux;
    // 外向き（三角形の外側）を正にする
    const gx = 160 - (P0[2] + P1[2]) / 2, gy = 200 - (P0[3] + P1[3]) / 2; if (nx * gx + ny * gy > 0) { nx = -nx; ny = -ny; }
    const k = a === 'kokumin' ? 0 : (side > 0 ? 1 : -1);
    const off = k * 6;
    const tr = (B, sgn) => { const hw = (B === SK_BOX.kokumin ? 64 : SBW) / 2 + 3, hh = SBH / 2 + 3; return Math.min(Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : 1e9) * sgn; };
    let x1 = A[2], y1 = A[3], x2 = C[2], y2 = C[3];
    const dirx = (x2 - x1) / L, diry = (y2 - y1) / L;
    const tA = tr(A, 1), tC = tr(C, 1);
    x1 += dirx * tA + nx * off; y1 += diry * tA + ny * off; x2 -= dirx * tC - nx * off; y2 -= diry * tC - ny * off;
    let ang = Math.atan2(uy, ux) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
    const lo = a === 'kokumin' ? 0 : k * 16;
    // 内側のことばは国会寄りにずらして、まん中の「国民」と重ならないようにする
    const f = 0.5;
    let lx = x1 + (x2 - x1) * f + nx * lo, ly = y1 + (y2 - y1) * f + ny * lo;
    if (a === 'kokumin') { ang = 0; const KL = { kokkai: [178, 132], naikaku: [100, 224], saiban: [222, 224] }; lx = KL[c][0]; ly = KL[c][1]; }
    return { x1, y1, x2, y2, lx, ly, ang };
  }
  function sanken(sp) {
    const bl = sp.blank || {}; let b = '';
    const lab = (key, def) => (bl[key] ? `（${bl[key]}）` : def);
    const kn = bl.shimei ? 'shimei' : (sp.kn || 'fushinnin');
    Object.entries(SK_ARROWS).forEach(([key, [, , label]]) => {
      if ((key === 'shimei' || key === 'fushinnin') && key !== kn) return;
      if (sp.only && !sp.only.includes(key) && !bl[key]) return;
      const g = skGeom(key);
      b += `<line x1="${r1(g.x1)}" y1="${r1(g.y1)}" x2="${r1(g.x2)}" y2="${r1(g.y2)}" class="fl skar" marker-end="url(#skah)"/>`;
      if (bl[key] && sp.fill) return;
      b += `<text x="${r1(g.lx)}" y="${r1(g.ly)}" class="ft ${bl[key] ? 'skbl' : 'skt'}" text-anchor="middle" dominant-baseline="central"${g.ang ? ` transform="rotate(${r1(g.ang)} ${r1(g.lx)} ${r1(g.ly)})"` : ''}>${esc(lab(key, label))}</text>`;
    });
    Object.entries(SK_BOX).forEach(([key, [n, p, x, y]]) => {
      const bw = key === 'kokumin' ? 64 : SBW;
      b += `<rect x="${x - bw / 2}" y="${y - SBH / 2}" width="${bw}" height="${SBH}" rx="10" class="skbox ${key === 'kokumin' ? 'skk' : ''}"/>`;
      // かくした箱は名前も出さない（答えが見えてしまうため）
      if (bl[key]) b += sp.fill ? '' : txt(x, y, `（${bl[key]}）`, 'ft skbl');
      else b += txt(x, y - 8, n, 'ft fv') + txt(x, y + 9, p, 'ft fs');
    });
    const defs = '<defs><marker id="skah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" class="fah"/></marker></defs>';
    return svg(SKW, SKH, defs + b, '三権分立の図');
  }

  // ---------------- 年表（時代の帯） ----------------
  // spec: {t:'timeline', items:[['平安','794'],…], blank:{index:'ア'}}
  function timeline(sp) {
    const it = sp.items; const n = it.length; const Wd = 300, cw = (Wd - 8) / n, Hd = 74; let b = '';
    it.forEach(([name, y], i) => {
      const x = 4 + i * cw; const k = sp.blank && sp.blank[i];
      b += `<rect x="${r1(x + 1)}" y="22" width="${r1(cw - 2)}" height="32" rx="6" class="tlc ${k ? 'tlb' : 'tl' + (i % 2)}"/>`;
      b += txt(x + cw / 2, 38, k ? `（${k}）` : name, k ? 'ft skbl' : (name.length > 3 ? 'ft fs' : 'ft fv'));
      if (y) b += `<line x1="${r1(x + 1)}" y1="54" x2="${r1(x + 1)}" y2="62" class="fl" style="stroke-width:1"/>` + txt(x + 3, 68, y, 'ft ftiny', 'start');
    });
    b += txt(Wd / 2, 9, '古い ← 時代の流れ → 新しい', 'ft ftiny');
    return svg(Wd, Hd, b, '時代の流れの図');
  }

  // ---------------- 需要と供給 ----------------
  // spec: {t:'sd', blank:{d:'ア', s:'イ', e:'ウ'}, p:'high'|'low'}
  function sd(sp) {
    const Wd = 300, Hd = 210, pl = 56, pb = 30, pt = 22, pr = 20; const iw = Wd - pl - pr, ih = Hd - pt - pb;
    const X = v => pl + v * iw, Y = v => pt + ih - v * ih; const bl = sp.blank || {};
    let b = `<line x1="${pl}" y1="${pt}" x2="${pl}" y2="${pt + ih}" class="fl"/><line x1="${pl}" y1="${pt + ih}" x2="${pl + iw}" y2="${pt + ih}" class="fl"/>`;
    b += txt(pl + 4, pt - 12, '価格（上ほど高い）', 'ft fs', 'start') + txt(pl + iw, Hd - 8, '数量（右ほど多い）', 'ft fs', 'end');
    b += `<line x1="${r1(X(0.08))}" y1="${r1(Y(0.92))}" x2="${r1(X(0.92))}" y2="${r1(Y(0.08))}" class="fc sdd"/>`;
    b += `<line x1="${r1(X(0.08))}" y1="${r1(Y(0.08))}" x2="${r1(X(0.92))}" y2="${r1(Y(0.92))}" class="fc sds"/>`;
    b += txt(X(0.9), Y(0.02) - 2, bl.d ? `（${bl.d}）曲線` : '需要曲線', bl.d ? 'ft skbl' : 'ft fs', 'end');
    b += txt(X(0.9), Y(0.99) + 2, bl.s ? `（${bl.s}）曲線` : '供給曲線', bl.s ? 'ft skbl' : 'ft fs', 'end');
    b += `<line x1="${pl}" y1="${r1(Y(0.5))}" x2="${r1(X(0.5))}" y2="${r1(Y(0.5))}" class="fl fd"/><circle cx="${r1(X(0.5))}" cy="${r1(Y(0.5))}" r="4" class="fpt"/>`;
    b += txt(pl - 6, Y(0.5), bl.e ? `（${bl.e}）` : '均衡価格', bl.e ? 'ft skbl' : 'ft ftiny', 'end');
    if (sp.p) { const v = sp.p === 'high' ? 0.75 : 0.25; b += `<line x1="${pl}" y1="${r1(Y(v))}" x2="${pl + iw - 8}" y2="${r1(Y(v))}" class="fl fd" style="stroke:var(--ac)"/>` + txt(pl - 6, Y(v), 'P', 'ft fx', 'end'); }
    return svg(Wd, Hd, b, '需要曲線と供給曲線の図');
  }

  // ---------------- 人口ピラミッド ----------------
  // spec: {t:'pyramid', k:'fuji'|'bell'|'pot', lab}
  const PYR = { fuji: [10, 9.4, 8.7, 8, 7.2, 6.4, 5.5, 4.6, 3.6, 2.6, 1.7, 1], bell: [6.2, 6.3, 6.4, 6.4, 6.3, 6.2, 6.0, 5.6, 5.0, 4.0, 2.8, 1.5], pot: [3.6, 3.9, 4.2, 4.7, 5.2, 5.8, 6.4, 6.9, 7.1, 6.8, 5.6, 3.4] };
  function pyramid(sp) {
    const v = PYR[sp.k] || PYR.fuji; const Wd = 240, Hd = 190, cx = 120, top = 18, rh = 13; let b = '';
    v.forEach((x, i) => { const y = top + (v.length - 1 - i) * rh; const w = x * 9; b += `<rect x="${r1(cx - 4 - w)}" y="${r1(y)}" width="${r1(w)}" height="${rh - 2}" class="pyl"/><rect x="${cx + 4}" y="${r1(y)}" width="${r1(w)}" height="${rh - 2}" class="pyr"/>`; });
    b += txt(cx - 50, 9, '男', 'ft fs') + txt(cx + 50, 9, '女', 'ft fs') + txt(cx, top + v.length * rh + 8, sp.lab || '', 'ft fs');
    b += txt(10, top + v.length * rh - 6, '0歳', 'ft ftiny', 'start') + txt(10, top + 4, '高齢', 'ft ftiny', 'start');
    return svg(Wd, Hd, b, '人口ピラミッド');
  }

  // ---------------- 経度と時差 ----------------
  // spec: {t:'lon', cities:[['東京',135],['ロンドン',0]]}
  function lonFig(sp) {
    const Wd = 300, Hd = 96, pl = 14, iw = Wd - 28; const X = lo => pl + (lo + 180) / 360 * iw; let b = '';
    b += `<line x1="${pl}" y1="50" x2="${pl + iw}" y2="50" class="fl"/>`;
    for (let lo = -180; lo <= 180; lo += 45) { b += `<line x1="${r1(X(lo))}" y1="45" x2="${r1(X(lo))}" y2="55" class="fl" style="stroke-width:1"/>` + txt(X(lo), 66, lo === 0 ? '0°' : (lo < 0 ? '西経' + -lo : '東経' + lo), 'ft ftiny'); }
    (sp.cities || []).forEach(([n, lo], i) => { const x = X(lo); const y = i % 2 ? 84 : 26; b += `<circle cx="${r1(x)}" cy="50" r="4" class="fpt"/><line x1="${r1(x)}" y1="${i % 2 ? 56 : 44}" x2="${r1(x)}" y2="${i % 2 ? 76 : 33}" class="fl fd"/>` + txt(x, y - (i % 2 ? 0 : 4), n, 'ft fs'); });
    return svg(Wd, Hd, b, '経度と都市の位置');
  }

  // ---------------- 棒グラフ（資料） ----------------
  // spec: {t:'bars', items:[[名前, 値]], unit, title}
  function bars(sp) {
    const it = sp.items; const n = it.length; const Wd = 300, rh = 26, pl = Math.max(86, 14 + Math.max(...it.map(x => x[0].length)) * 10.5), Hd = 26 + n * rh; const mx = Math.max(...it.map(x => x[1])) * 1.15; let b = '';
    if (sp.title) b += txt(Wd / 2, 10, sp.title, 'ft fs');
    it.forEach(([nm, v], i) => { const y = 22 + i * rh; const w = v / mx * (Wd - pl - 46); b += txt(pl - 6, y + 9, nm, 'ft fs', 'end') + `<rect x="${pl}" y="${y}" width="${r1(Math.max(2, w))}" height="18" rx="3" class="cbar"/>` + txt(pl + w + 5, y + 9, v.toLocaleString() + (sp.unit || ''), 'ft fs', 'start'); });
    return svg(Wd, Hd, b, sp.title || '棒グラフ');
  }

  // ---------------- 記入らんの位置（％） ----------------
  // 図に書き込む問題で、記入らんを図の上に重ねる位置
  function spots(sp) {
    if (!sp) return [];
    if (sp.t === 'map') {
      const pr = proj(sp.m || 'world');
      return (sp.marks || []).map(mk => { const [x, y] = spotXY(mk, pr); return { k: mk.k, x: x / pr.W * 100, y: y / pr.H * 100 }; });
    }
    if (sp.t === 'sanken') {
      return Object.entries(sp.blank || {}).map(([key, k]) => {
        if (SK_BOX[key]) return { k, x: SK_BOX[key][2] / SKW * 100, y: SK_BOX[key][3] / SKH * 100 };
        const g = skGeom(key); return { k, x: g.lx / SKW * 100, y: g.ly / SKH * 100 };
      });
    }
    if (sp.t === 'timeline') {
      const n = sp.items.length; const cw = (300 - 8) / n;
      return Object.entries(sp.blank || {}).map(([i, k]) => ({ k, x: (4 + (+i + 0.5) * cw) / 300 * 100, y: 38 / 74 * 100 }));
    }
    if (sp.t === 'sd') {
      const bl = sp.blank || {}; const pl = 56, pt = 22, iw = 224, ih = 158; const out = [];
      if (bl.d) out.push({ k: bl.d, x: (pl + 0.72 * iw) / 300 * 100, y: (pt + ih - 0.02 * ih - 2) / 210 * 100 });
      if (bl.s) out.push({ k: bl.s, x: (pl + 0.72 * iw) / 300 * 100, y: (pt + ih - 0.99 * ih + 2) / 210 * 100 });
      if (bl.e) out.push({ k: bl.e, x: 12, y: (pt + ih / 2) / 210 * 100 });
      return out;
    }
    return [];
  }

  SG.fig.ext = Object.assign(SG.fig.ext || {}, { map, climate, symbol, sanken, timeline, sd, pyramid, lon: lonFig, bars });
  SG.fig.spots = spots;
  SG.maps = { JREG, WNAME, SYM, SYMN, SK_ARROWS, SK_BOX, VIEW };
})(SG);

/* Study Go — unit catalog and question bank builder */
(function (SG) {
  'use strict';
  // grade: 0 = 全学年共通（中学）, 1..3, 7 = 小学生（小3〜小6の基礎）, 8 = 高校, 9 = 入試
  const SUBJECTS = [
    { id: 'ja', name: '国語', short: '国', color: 'var(--c-ja)' },
    { id: 'ma', name: '数学', short: '数', color: 'var(--c-ma)' },
    { id: 'en', name: '英語', short: '英', color: 'var(--c-en)' },
    { id: 'sc', name: '理科', short: '理', color: 'var(--c-sc)' },
    { id: 'so', name: '社会', short: '社', color: 'var(--c-so)' }
  ];
  const U = (id, sub, grade, name, n, opt) => Object.assign({ id, sub, grade, name, n, und: true, nyushi: false }, opt || {});
  const UNITS = [
    U('k-kanji', 'ja', 0, '漢字の読み書き', 500, { und: false }),
    U('k-koten', 'ja', 0, '古典', 150),
    U('k-bunpo', 'ja', 0, '文法（倒置法など）', 200),
    U('k-nyushi', 'ja', 9, '入試', 150, { nyushi: true }),

    U('m1-num', 'ma', 1, '数と式', 100),
    U('m1-eq', 'ma', 1, '一次方程式', 150),
    U('m1-func', 'ma', 1, '比例・反比例', 100),
    U('m1-data', 'ma', 1, 'データの活用', 60),
    U('m2-exp', 'ma', 2, '単項式・多項式', 110),
    U('m2-sim', 'ma', 2, '連立方程式', 80),
    U('m2-lin', 'ma', 2, '一次関数', 80),
    U('m2-geo', 'ma', 2, '図形（平行線と角・合同証明・三角形と四角形）', 90, { short: '図形' }),
    U('m2-data', 'ma', 2, 'データ（箱ひげ図・確率）', 100, { short: '箱ひげ図・確率' }),
    U('m3-fac', 'ma', 3, '因数分解', 120),
    U('m3-quad', 'ma', 3, '二次関数', 80),
    U('m3-qeq', 'ma', 3, '二次方程式', 100),
    U('m3-geo', 'ma', 3, '図形（相似・相似証明・円周角・三平方）', 250, { short: '相似・円・三平方' }),
    U('m3-samp', 'ma', 3, '標本調査', 50),
    U('m-nyushi', 'ma', 9, '入試', 250, { nyushi: true }),

    U('e1-verb', 'en', 1, 'be動詞・三単現', 100),
    U('e1-prog', 'en', 1, '現在進行形', 100),
    U('e1-can', 'en', 1, '助動詞 can', 80),
    U('e1-pron', 'en', 1, '名詞・代名詞・疑問詞', 120),
    U('e1-fut', 'en', 1, '未来形', 90),
    U('e2-read', 'en', 2, '1年文法の長文', 50),
    U('e2-aux', 'en', 2, 'must / have to / should', 60),
    U('e2-conj', 'en', 2, '接続詞', 100),
    U('e2-inf', 'en', 2, '不定詞', 90),
    U('e2-svoo', 'en', 2, '第4・5文型', 90),
    U('e2-comp', 'en', 2, '比較', 120),
    U('e2-perf', 'en', 2, '現在完了', 150),
    U('e3-read', 'en', 3, '長文', 30),
    U('e3-perfprog', 'en', 3, '現在完了進行形', 80),
    U('e3-pass', 'en', 3, '受け身', 100),
    U('e3-inf', 'en', 3, 'It is 〜 for 人 to …', 50),
    U('e3-rel', 'en', 3, '関係代名詞（後置修飾含む）', 80, { short: '関係代名詞' }),
    U('e3-subj', 'en', 3, '仮定法', 100),
    U('e3-indq', 'en', 3, '間接疑問文', 100),
    U('e-nyushi', 'en', 9, '高校入試（自由英作文つき）', 230, { nyushi: true, short: '高校入試', essay: true }),
    U('e-listen', 'en', 9, 'リスニングテスト', 20, { short: 'リスニング', listen: true, nq: 25 }), // js/data/listening.js（20題・25問）
    U('e-speak', 'en', 9, 'スピーキングテスト', 10, { short: 'スピーキング', speak: true }), // js/data/speaking.js

    // 理科（field: 物理・化学・生物・地学）
    U('s1-light', 'sc', 1, '光と音', 100, { field: '物理' }),
    U('s1-force', 'sc', 1, '力と圧力', 100, { field: '物理' }),
    U('s1-matter', 'sc', 1, '物質のすがた', 100, { field: '化学' }),
    U('s1-sol', 'sc', 1, '気体・水溶液・状態変化', 120, { field: '化学' }),
    U('s1-bio', 'sc', 1, '生物の観察・植物のつくりとはたらき', 150, { field: '生物', short: '生物の観察・植物' }),
    U('s1-earth', 'sc', 1, '火山・地震・地層', 100, { field: '地学' }),
    U('s2-elec', 'sc', 2, '電流・電流と磁界', 60, { field: '物理' }),
    U('s2-chem', 'sc', 2, '化学変化と原子・分子（酸化と還元・質量保存）', 130, { field: '化学', short: '化学変化と原子・分子' }),
    U('s2-bio', 'sc', 2, '細胞・動物のからだ・生物のなかま', 120, { field: '生物' }),
    U('s2-weather', 'sc', 2, '天気とその変化（気象観測・前線）', 60, { field: '地学', short: '天気とその変化' }),
    U('s3-motion', 'sc', 3, '物体の運動と力', 80, { field: '物理' }),
    U('s3-energy', 'sc', 3, '仕事とエネルギー', 50, { field: '物理' }),
    U('s3-tech', 'sc', 3, '科学技術と人間', 60, { field: '物理' }),
    U('s3-ion', 'sc', 3, '化学変化とイオン', 80, { field: '化学' }),
    U('s3-battery', 'sc', 3, '電池・酸', 40, { field: '化学' }),
    U('s3-neut', 'sc', 3, 'アルカリと中和', 60, { field: '化学' }),
    U('s3-bio', 'sc', 3, '生殖・遺伝・進化・生物のつながり', 150, { field: '生物', short: '生殖・遺伝・進化' }),
    U('s3-space', 'sc', 3, '地球と宇宙（日周・年周運動・太陽系・恒星）', 150, { field: '地学', short: '地球と宇宙' }),
    U('s3-nature', 'sc', 3, '自然と人間', 100, { field: '地学' }),
    U('s-nyushi', 'sc', 9, '入試', 280, { nyushi: true }),

    // 社会（grade 1 = 地理的分野・2 = 歴史的分野・3 = 公民的分野。学年ではなく分野で分ける）
    U('g-world', 'so', 1, '世界の構成と地域', 60, { field: '地理' }),
    U('g-climate', 'so', 1, '世界の気候と人々の生活', 80, { field: '地理' }),
    U('g-regions', 'so', 1, '身近な地域の調査・世界の諸地域', 80, { field: '地理', short: '地域の調査・世界の諸地域' }),
    U('g-japan', 'so', 1, '日本の構成と地域的特色', 100, { field: '地理' }),
    U('g-jregion', 'so', 1, '日本の諸地域', 100, { field: '地理' }),
    U('h-ancient', 'so', 2, '人類の出現・古代文明', 70, { field: '歴史' }),
    U('h-jomon', 'so', 2, '縄文・弥生・古墳時代', 90, { field: '歴史' }),
    U('h-asuka', 'so', 2, '飛鳥・奈良・平安時代（律令国家・貴族政治・武士の登場）', 120, { field: '歴史', short: '飛鳥・奈良・平安時代' }),
    U('h-kamakura', 'so', 2, '鎌倉時代', 60, { field: '歴史' }),
    U('h-muromachi', 'so', 2, '室町時代（武家政治・元寇・室町文化・戦国時代）', 100, { field: '歴史', short: '室町時代・戦国時代' }),
    U('h-azuchi', 'so', 2, '安土桃山時代', 60, { field: '歴史' }),
    U('h-edo', 'so', 2, '江戸時代（幕府・鎖国・身分制度・町人文化・改革）', 125, { field: '歴史', short: '江戸時代' }),
    U('h-meiji', 'so', 2, '開国・明治維新・自由民権運動・大日本帝国憲法', 100, { field: '歴史', short: '開国〜大日本帝国憲法' }),
    U('h-taisho', 'so', 2, '日清・日露戦争・近代産業・第一次世界大戦・世界恐慌', 100, { field: '歴史', short: '日清・日露〜世界恐慌' }),
    U('h-manshu', 'so', 2, '満州事変・日中戦争', 90, { field: '歴史' }),
    U('h-ww2', 'so', 2, '太平洋戦争・第二次世界大戦', 120, { field: '歴史' }),
    U('h-postwar', 'so', 2, '戦後の人々・戦後の民主化', 40, { field: '歴史', short: '戦後の民主化' }),
    U('h-cold', 'so', 2, '冷戦と高度経済成長', 120, { field: '歴史' }),
    U('h-modern', 'so', 2, '現代の日本と世界', 50, { field: '歴史' }),
    U('c-society', 'so', 3, '現代社会と私たちのくらし', 150, { field: '公民' }),
    U('c-const', 'so', 3, '日本国憲法と基本的人権', 150, { field: '公民' }),
    U('c-politics', 'so', 3, '民主政治と国のしくみ・地方自治', 200, { field: '公民', short: '民主政治・地方自治' }),
    U('c-economy', 'so', 3, '経済のしくみ', 200, { field: '公民' }),
    U('c-intl', 'so', 3, '社会保障と国際社会', 150, { field: '公民' }),
    U('so-nyushi', 'so', 9, '入試', 500, { nyushi: true }),

    // 小学生：問題数は js/data/elem.js と elem2.js で決まる
    U('e-ja-kanji', 'ja', 7, '漢字の読み書き（小学校の漢字）', 112, { elem: true, short: '小学校の漢字' }),
    U('e-ja-word', 'ja', 7, '言葉のきまり（主語・述語・ことわざ など）', 98, { elem: true, short: '言葉のきまり' }),
    U('e-ma-calc', 'ma', 7, '整数の計算（筆算・わり算・概数）', 100, { elem: true, short: '整数の計算' }),
    U('e-ma-frac', 'ma', 7, '小数と分数の計算', 100, { elem: true }),
    U('e-ma-shape', 'ma', 7, '図形と量（面積・体積・角・単位）', 100, { elem: true, short: '図形と量' }),
    U('e-ma-ratio', 'ma', 7, '割合・速さ・平均・比', 100, { elem: true }),
    U('e-ja-read', 'ja', 7, '文章の読み取り（物語・説明文・詩）', 36, { elem: true, short: '文章の読み取り' }),
    U('e-ma-word', 'ma', 7, '文章題（何倍・植木算・きまり など）', 96, { elem: true, short: '文章題' }),
    U('e-ma-data', 'ma', 7, 'データ・場合の数・比例・文字と式', 96, { elem: true, short: 'データと場合の数' }),
    U('e-en-word', 'en', 7, '英単語（色・数・曜日・月 など）', 190, { elem: true, short: '英単語' }),
    U('e-en-talk', 'en', 7, '英語の表現（あいさつ・たずね方）', 48, { elem: true, short: '英語の表現' }),
    U('e-sc-life', 'sc', 7, '生き物と人の体', 32, { elem: true }),
    U('e-sc-matter', 'sc', 7, 'ものと力・電気', 40, { elem: true }),
    U('e-sc-earth', 'sc', 7, '天気・月と星・大地', 32, { elem: true }),
    U('e-so-map', 'so', 7, '地図とくらし', 51, { elem: true }),
    U('e-so-pref', 'so', 7, '都道府県', 68, { elem: true }),
    U('e-so-ind', 'so', 7, '日本の国土と産業', 30, { elem: true }),
    U('e-so-hist', 'so', 7, '日本の歴史（人物とできごと）', 77, { elem: true, short: '日本の歴史' }),
    U('e-so-civ', 'so', 7, '政治のしくみと世界の国々', 40, { elem: true, short: '政治と世界' }),

    // 高校：field は科目名。問題数は js/data/hs-*.js で決まる（n は読み込み時に上書き）
    ...[
      ['h-ja-hyoron', 'ja', '現代の国語', '評論・論説文の読解（評論用語・論理の展開）', '評論・論説文'],
      ['h-ja-kanji', 'ja', '現代の国語', '漢字・語彙（高校レベル）', '漢字・語彙'],
      ['h-ja-jitsuyo', 'ja', '現代の国語', '実用文・資料の読み取りと表現活動', '実用文・資料'],
      ['h-ja-kobun', 'ja', '言語文化', '古典文法（用言の活用・助動詞・助詞・敬語）', '古典文法'],
      ['h-ja-kogo', 'ja', '言語文化', '古文単語・古典常識', '古文単語'],
      ['h-ja-sakuhin', 'ja', '言語文化', '古典の作品（竹取物語〜平家物語）', '古典の作品'],
      ['h-ja-kanbun', 'ja', '言語文化', '漢文（返り点・書き下し文・句法・故事成語）', '漢文'],
      ['h-ja-kindai', 'ja', '言語文化', '近現代の文学・短歌・俳句（山月記・こころ・舞姫・檸檬など）', '近現代の文学'],
      ['h-ja-ronri', 'ja', '論理国語', '論理的な文章の読み方・書き方', '論理的な文章'],
      ['h-ja-bungei', 'ja', '文学国語', '小説・詩歌・戯曲の鑑賞と表現の工夫', '小説・詩歌の鑑賞'],
      ['h-ja-hyogen', 'ja', '国語表現', '小論文・意見文・プレゼン・討論', '小論文・プレゼン'],
      ['h-ja-tankyu', 'ja', '古典探究', '古典の文学史と文化背景', '古典の文学史'],

      ['h-m1-num', 'ma', '数学Ⅰ', '数と式（展開・因数分解・実数・根号・一次不等式・絶対値）', '数と式'],
      ['h-m1-set', 'ma', '数学Ⅰ', '集合と命題', '集合と命題'],
      ['h-m1-quad', 'ma', '数学Ⅰ', '二次関数（グラフ・最大最小・二次方程式・二次不等式）', '二次関数'],
      ['h-m1-trig', 'ma', '数学Ⅰ', '図形と計量（三角比・正弦定理・余弦定理・面積）', '図形と計量'],
      ['h-m1-data', 'ma', '数学Ⅰ', 'データの分析（代表値・分散・標準偏差・相関係数・仮説検定）', 'データの分析'],
      ['h-ma-geo', 'ma', '数学A', '図形の性質（三角形・円・作図・空間図形）', '図形の性質'],
      ['h-ma-prob', 'ma', '数学A', '場合の数と確率（順列・組合せ・確率・期待値）', '場合の数と確率'],
      ['h-ma-int', 'ma', '数学A', '数学と人間の活動（約数・倍数・互除法・n進法）', '整数の性質'],
      ['h-m2-poly', 'ma', '数学Ⅱ', 'いろいろな式・式と証明（除法・二項定理・恒等式・不等式）', '式と証明'],
      ['h-m2-cplx', 'ma', '数学Ⅱ', '複素数と方程式', '複素数と方程式'],
      ['h-m2-coord', 'ma', '数学Ⅱ', '図形と方程式（点と直線・円・軌跡と領域）', '図形と方程式'],
      ['h-m2-trig', 'ma', '数学Ⅱ', '三角関数（一般角・加法定理・グラフ・方程式）', '三角関数'],
      ['h-m2-exp', 'ma', '数学Ⅱ', '指数関数・対数関数', '指数・対数'],
      ['h-m2-calc', 'ma', '数学Ⅱ', '微分・積分の考え（導関数・接線・極値・定積分と面積）', '微分・積分'],
      ['h-mb-seq', 'ma', '数学B', '数列（等差・等比・Σ・漸化式・数学的帰納法）', '数列'],
      ['h-mb-stat', 'ma', '数学B', '統計的な推測（確率分布・正規分布・推定）', '統計的な推測'],
      ['h-m3-lim', 'ma', '数学Ⅲ', '極限（数列の極限・関数の極限）', '極限'],
      ['h-m3-diff', 'ma', '数学Ⅲ', '微分法（いろいろな関数の微分・微分の応用）', '微分法'],
      ['h-m3-int', 'ma', '数学Ⅲ', '積分法（不定積分・定積分・面積・体積）', '積分法'],
      ['h-mc-vec', 'ma', '数学C', 'ベクトル（平面ベクトル・空間ベクトル）', 'ベクトル'],
      ['h-mc-curve', 'ma', '数学C', '平面上の曲線と複素数平面（二次曲線・極座標・複素数平面）', '平面上の曲線'],

      ['h-e-bunkei', 'en', '英文法', '品詞・文型（第1〜5文型・自動詞と他動詞・使役・知覚動詞）', '品詞・文型'],
      ['h-e-tense', 'en', '英文法', '時制（進行形・完了形・時と条件の副詞節）', '時制'],
      ['h-e-aux', 'en', '英文法', '助動詞（助動詞＋have＋過去分詞・慣用表現）', '助動詞'],
      ['h-e-pass', 'en', '英文法', '受動態', '受動態'],
      ['h-e-inf', 'en', '英文法', '不定詞（3用法・形式主語・意味上の主語・完了形）', '不定詞'],
      ['h-e-ger', 'en', '英文法', '動名詞（意味上の主語・慣用表現・不定詞との使い分け）', '動名詞'],
      ['h-e-part', 'en', '英文法', '分詞（名詞修飾・補語・分詞構文・付帯状況の with）', '分詞'],
      ['h-e-rel', 'en', '英文法', '関係詞（関係代名詞・関係副詞・複合関係詞）', '関係詞'],
      ['h-e-comp', 'en', '英文法', '比較（原級・比較級・最上級・慣用表現）', '比較'],
      ['h-e-subj', 'en', '英文法', '仮定法（過去・過去完了・I wish・as if・if の省略）', '仮定法'],
      ['h-e-neg', 'en', '英文法', '否定・疑問・話法（部分否定・付加疑問・間接話法）', '否定・疑問・話法'],
      ['h-e-noun', 'en', '英文法', '名詞・冠詞・代名詞・前置詞・接続詞', '名詞・冠詞・前置詞'],
      ['h-e-special', 'en', '英文法', '特殊構文（強調構文・倒置・省略・無生物主語）', '特殊構文'],
      ['h-e-vocab', 'en', '語彙・読解・表現', '語彙・熟語（高校レベル）', '語彙・熟語'],
      ['h-e-read', 'en', '語彙・読解・表現', '長文読解・英文解釈', '長文読解'],
      ['h-e-comm', 'en', '語彙・読解・表現', '会話表現・英作文', '会話・英作文'],

      ['h-s-life', 'sc', '科学と人間生活', '科学と人間生活（物質・生命・光や熱・宇宙や地球）', '科学と人間生活'],
      ['h-s-mech', 'sc', '物理基礎・物理', '力学（運動・力・運動方程式・エネルギー・運動量）', '力学'],
      ['h-s-heat', 'sc', '物理基礎・物理', '熱（熱と温度・熱量・気体の法則）', '熱'],
      ['h-s-wave', 'sc', '物理基礎・物理', '波動（波・音・光）', '波動'],
      ['h-s-em', 'sc', '物理基礎・物理', '電磁気（電気回路・電場と磁場・電磁誘導）', '電磁気'],
      ['h-s-atom', 'sc', '物理基礎・物理', '原子（光子・電子・原子核・放射線）', '原子'],
      ['h-s-struct', 'sc', '化学基礎・化学', '物質の構成（原子の構造・周期表・化学結合）', '物質の構成'],
      ['h-s-react', 'sc', '化学基礎・化学', '物質の変化（物質量・酸と塩基・酸化と還元）', '物質の変化'],
      ['h-s-inorg', 'sc', '化学基礎・化学', '無機物質（非金属元素・金属元素）', '無機物質'],
      ['h-s-org', 'sc', '化学基礎・化学', '有機化合物（炭化水素・アルコール・芳香族）', '有機化合物'],
      ['h-s-poly', 'sc', '化学基礎・化学', '高分子化合物（糖・タンパク質・合成高分子）', '高分子化合物'],
      ['h-s-cell', 'sc', '生物基礎・生物', '細胞と代謝（細胞の構造・酵素・呼吸・光合成）', '細胞と代謝'],
      ['h-s-gene', 'sc', '生物基礎・生物', '遺伝情報と発現（DNA・複製・転写・翻訳）', '遺伝情報'],
      ['h-s-body', 'sc', '生物基礎・生物', '体内環境の維持（神経・ホルモン・免疫）', '体内環境'],
      ['h-s-eco', 'sc', '生物基礎・生物', '生態と環境（植生・遷移・生態系）', '生態と環境'],
      ['h-s-evo', 'sc', '生物基礎・生物', '進化と系統（進化のしくみ・分類）', '進化と系統'],
      ['h-s-earth', 'sc', '地学基礎・地学', '地球の活動と歴史（プレート・地震・火山・地層・地質時代）', '地球の活動と歴史'],
      ['h-s-atmo', 'sc', '地学基礎・地学', '大気と海洋（大気の構造・大気の循環・海流）', '大気と海洋'],
      ['h-s-space', 'sc', '地学基礎・地学', '宇宙の構造（太陽系・恒星・銀河・宇宙の歴史）', '宇宙の構造'],
      ['h-s-inq', 'sc', '理数探究基礎', '理数探究基礎（探究の進め方・実験とデータの扱い）', '理数探究基礎'],

      ['h-g-sogo', 'so', '地理総合', '地理総合（地図・地理情報システム・地球的課題・防災）', '地理総合'],
      ['h-g-kei', 'so', '地理探究', '系統地理（地形・気候・産業・人口・都市）', '系統地理'],
      ['h-g-chishi', 'so', '地理探究', '地誌（世界の諸地域）', '地誌'],
      ['h-r-kindai', 'so', '歴史総合', '近代化と私たち（産業革命・国民国家・帝国主義）', '近代化と私たち'],
      ['h-r-taishu', 'so', '歴史総合', '国際秩序の変化や大衆化・グローバル化と私たち', '大衆化・グローバル化'],
      ['h-j-kodai', 'so', '日本史探究', '日本史：原始・古代', '日本史 原始・古代'],
      ['h-j-chusei', 'so', '日本史探究', '日本史：中世', '日本史 中世'],
      ['h-j-kinsei', 'so', '日本史探究', '日本史：近世', '日本史 近世'],
      ['h-j-kingendai', 'so', '日本史探究', '日本史：近現代', '日本史 近現代'],
      ['h-w-kodai', 'so', '世界史探究', '世界史：古代文明と古代帝国', '世界史 古代'],
      ['h-w-chusei', 'so', '世界史探究', '世界史：中世の世界（イスラーム・ヨーロッパ・アジア）', '世界史 中世'],
      ['h-w-kinsei', 'so', '世界史探究', '世界史：近世の世界（大航海時代・宗教改革・絶対王政）', '世界史 近世'],
      ['h-w-kingendai', 'so', '世界史探究', '世界史：近現代の世界（市民革命〜現代）', '世界史 近現代'],
      ['h-c-kokyo', 'so', '公共', '公共（社会参画・法・政治・経済の基礎）', '公共'],
      ['h-c-rinri1', 'so', '倫理', '倫理：青年期と源流思想（ギリシア・宗教・東洋思想）', '倫理 源流思想'],
      ['h-c-rinri2', 'so', '倫理', '倫理：西洋近現代思想と日本の思想', '倫理 近現代・日本'],
      ['h-c-seiji', 'so', '政治・経済', '政治・経済：現代の政治（憲法・国会・選挙・国際政治）', '現代の政治'],
      ['h-c-keizai', 'so', '政治・経済', '政治・経済：現代の経済（市場・金融・財政・国際経済）', '現代の経済']
    ].map(([id, sub, field, name, short]) => U(id, sub, 8, name, 0, { hs: true, field, short }))
  ];
  const UNIT = {}; UNITS.forEach(u => { UNIT[u.id] = u; });
  const UNIT_NAMES = {}; UNITS.forEach(u => { UNIT_NAMES[u.id] = u.short || u.name; });
  // 応用モード：各単元に「単元ID@adv」の60問をつくる（単元一覧には出さない）
  const ADV_N = 60;
  const advId = id => id + '@adv';
  UNITS.forEach(u => {
    if (u.elem || u.hs || u.speak || u.listen) return; // 小学生・高校とスピーキング・リスニングは基礎のみ
    const a = Object.assign({}, u, { id: advId(u.id), base: u.id, adv: true, n: ADV_N, und: false, essay: false, name: u.name + '（応用）' });
    UNIT[a.id] = a; UNIT_NAMES[a.id] = (u.short || u.name) + '（応用）';
  });
  const baseOf = id => String(id).replace(/@adv$/, '');
  const SUBJ = {}; SUBJECTS.forEach(s => { SUBJ[s.id] = s; });
  const SO_FIELD = { 1: '地理', 2: '歴史', 3: '公民' };
  const gradeLabel = (u) => (u.grade === 7 ? '小学生' : u.grade === 8 ? '高校' : u.grade === 0 ? '全学年' : u.grade === 9 ? ((u.sub === 'en' || u.sub === 'sc' || u.sub === 'so') ? '特別' : '入試') : u.sub === 'so' ? SO_FIELD[u.grade] : u.grade + '年');

  function genFor(u) {
    if (u.adv) return SG.advBuild ? SG.advBuild(u.base) : null;
    if (u.sub === 'ja') return SG.kokuGen[u.id];
    if (u.sub === 'ma') return SG.mathGen[u.id];
    if (u.sub === 'sc') return SG.sciGen[u.id];
    if (u.sub === 'so') return SG.socGen[u.id];
    return SG.engGen[u.id];
  }
  const keyOf = q => SG.plain((q.passage || '').slice(0, 30) + '|' + q.q) + '|' + q.a + (q.fig ? '|' + JSON.stringify(q.fig.L || q.fig.lab || q.fig) : '');

  // 数学の解説・選択肢の見た目をととのえる（1x → x、√5 = √5 → √5、分母が1の分数 → ふつうの数）
  const no1x = s => String(s).replace(/(^|[^\d.⟦|])1([xyab])(?![a-z\d])/g, '$1$2').replace(/(√\d+) = \1(?![\d.])/g, '$1');
  const noDen1 = s => (typeof s === 'string' ? s.replace(/⟦([^⟦|⟧]+)\|1⟧/g, '$1') : s);
  const minus = t => String(t).replace(/(^|[^0-9A-Za-z])-(?=[0-9√])/g, '$1−');       // 半角のマイナスを、ほかと同じ「−」に
  function tidyMath(q) { if (q.exp) q.exp = minus(no1x(q.exp)); if (Array.isArray(q.ch)) q.ch = q.ch.map(v => (typeof v === 'string' ? minus(noDen1(v)) : v)); }

  const cache = {}, ids = {};
  // build the full, deterministic question bank of a unit
  function bank(id) {
    if (cache[id]) return cache[id];
    const u = UNIT[id]; const g = genFor(u); if (!g) { cache[id] = []; return cache[id]; }
    const base = SG.hashStr(id);
    const seen = new Set(); const out = [];
    for (let i = 0; i < u.n; i++) {
      let q = null;
      for (let j = 0, J = u.adv ? 40 : 12; j < J; j++) {
        let c;
        try { c = g(i + j * 2520, SG.makeR(base + i * 7919 + j * 104729)); } catch (e) { c = null; }
        if (!c) continue;
        if (u.adv) { c.adv = 1; if (!c.w && c.mode !== 'choice') c.mode = 'input'; }
        if (!q) q = c;
        if (!seen.has(keyOf(c))) { q = c; break; }
      }
      if (!q) continue;
      seen.add(keyOf(q));
      if (u.sub === 'ma') tidyMath(q);
      q.id = id + '-' + i;
      q.unit = id;
      out.push(q); ids[q.id] = q;
    }
    cache[id] = out;
    return out;
  }
  function byId(qid) {
    const m = qid.match(/^(.*)-(\d+)$/); if (!m || !UNIT[m[1]]) return null;
    bank(m[1]); return ids[qid] || null;
  }

  Object.assign(SG, { qKey: keyOf, SUBJECTS, SUBJ, UNITS, UNIT, UNIT_NAMES, gradeLabel, bank, byId, advId, baseOf, ADV_N });
})(SG);
