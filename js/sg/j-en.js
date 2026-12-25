/* Study Go — 英語 question generators */
(function (SG) {
  'use strict';
  const U = {};
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const low = s => (/^(I|I'm|Ken|Yumi|Tom|Emma|Mr\.|Ms\.|Japan|English|Kyoto|Tokyo|Osaka|Canada|Nara|Hokkaido|Soseki|Natsume)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  const uniq = a => [...new Set(a)];
  const BL = '（　）';
  function E(o) { o.inp = 'en'; return o; }
  // order (並べかえ) question. tokens = correct order words; end = '.' or '?'
  function ORD(o) {
    const sent = o.tokens.join(' ') + (o.end || '.');
    return E({ tag: o.tag, q: `日本語に合うように、語を並べかえなさい。\n${o.ja}`, a: cap(sent), order: o.tokens.slice(), ch: (o.wrongs || []).map(w => cap(w)), hint: o.hint, exp: o.exp || cap(sent), w: 'order' });
  }

  // ---------- vocabulary ----------
  // subjects: [en, ja, person(1 I,2 you,3 3sg,4 plural), pronoun]
  const SUBJ = [
    ['I', '私', 1, 'I'], ['You', 'あなた', 2, 'I'], ['We', '私たち', 4, 'we'], ['They', '彼ら', 4, 'they'],
    ['He', '彼', 3, 'he'], ['She', '彼女', 3, 'she'], ['Ken', 'ケン', 3, 'he'], ['Yumi', 'ユミ', 3, 'she'],
    ['Tom', 'トム', 3, 'he'], ['Emma', 'エマ', 3, 'she'], ['My brother', '私の兄', 3, 'he'], ['My sister', '私の姉', 3, 'she'],
    ['My father', '私の父', 3, 'he'], ['Mr. Sato', '佐藤先生', 3, 'he'], ['Ken and Yumi', 'ケンとユミ', 4, 'they'],
    ['My friends', '私の友だち', 4, 'they'], ['The students', '生徒たち', 4, 'they']
  ];
  const S3 = SUBJ.filter(s => s[2] === 3);
  const be = s => (s[2] === 1 ? 'am' : s[2] === 3 ? 'is' : 'are');
  const beP = s => (s[2] === 1 || s[2] === 3 ? 'was' : 'were');
  const doo = s => (s[2] === 3 ? 'does' : 'do');
  const haveF = s => (s[2] === 3 ? 'has' : 'have');
  const subjEn = (s, first) => (first ? s[0] : low(s[0]));
  // verb phrases: [base, s, ing, past, pp, object, jd(辞書形), jm(連用形), jte(て形), jn(未然形)]
  const VP = [
    ['play', 'plays', 'playing', 'played', 'played', 'tennis', 'テニスをする', 'テニスをし', 'テニスをして', 'テニスをし'],
    ['play', 'plays', 'playing', 'played', 'played', 'the piano', 'ピアノをひく', 'ピアノをひき', 'ピアノをひいて', 'ピアノをひか'],
    ['study', 'studies', 'studying', 'studied', 'studied', 'English', '英語を勉強する', '英語を勉強し', '英語を勉強して', '英語を勉強し'],
    ['study', 'studies', 'studying', 'studied', 'studied', 'math', '数学を勉強する', '数学を勉強し', '数学を勉強して', '数学を勉強し'],
    ['watch', 'watches', 'watching', 'watched', 'watched', 'TV', 'テレビを見る', 'テレビを見', 'テレビを見て', 'テレビを見'],
    ['read', 'reads', 'reading', 'read', 'read', 'a book', '本を読む', '本を読み', '本を読んで', '本を読ま'],
    ['write', 'writes', 'writing', 'wrote', 'written', 'a letter', '手紙を書く', '手紙を書き', '手紙を書いて', '手紙を書か'],
    ['cook', 'cooks', 'cooking', 'cooked', 'cooked', 'dinner', '夕食を作る', '夕食を作り', '夕食を作って', '夕食を作ら'],
    ['make', 'makes', 'making', 'made', 'made', 'a cake', 'ケーキを作る', 'ケーキを作り', 'ケーキを作って', 'ケーキを作ら'],
    ['clean', 'cleans', 'cleaning', 'cleaned', 'cleaned', 'the room', '部屋をそうじする', '部屋をそうじし', '部屋をそうじして', '部屋をそうじし'],
    ['wash', 'washes', 'washing', 'washed', 'washed', 'the dishes', '皿を洗う', '皿を洗い', '皿を洗って', '皿を洗わ'],
    ['run', 'runs', 'running', 'ran', 'run', 'in the park', '公園で走る', '公園で走り', '公園で走って', '公園で走ら'],
    ['swim', 'swims', 'swimming', 'swam', 'swum', 'in the sea', '海で泳ぐ', '海で泳ぎ', '海で泳いで', '海で泳が'],
    ['eat', 'eats', 'eating', 'ate', 'eaten', 'lunch', '昼食を食べる', '昼食を食べ', '昼食を食べて', '昼食を食べ'],
    ['drink', 'drinks', 'drinking', 'drank', 'drunk', 'milk', '牛乳を飲む', '牛乳を飲み', '牛乳を飲んで', '牛乳を飲ま'],
    ['listen', 'listens', 'listening', 'listened', 'listened', 'to music', '音楽を聞く', '音楽を聞き', '音楽を聞いて', '音楽を聞か'],
    ['use', 'uses', 'using', 'used', 'used', 'a computer', 'コンピューターを使う', 'コンピューターを使い', 'コンピューターを使って', 'コンピューターを使わ'],
    ['speak', 'speaks', 'speaking', 'spoke', 'spoken', 'English', '英語を話す', '英語を話し', '英語を話して', '英語を話さ'],
    ['sing', 'sings', 'singing', 'sang', 'sung', 'a song', '歌を歌う', '歌を歌い', '歌を歌って', '歌を歌わ'],
    ['take', 'takes', 'taking', 'took', 'taken', 'pictures', '写真をとる', '写真をとり', '写真をとって', '写真をとら'],
    ['visit', 'visits', 'visiting', 'visited', 'visited', 'Kyoto', '京都を訪れる', '京都を訪れ', '京都を訪れて', '京都を訪れ'],
    ['practice', 'practices', 'practicing', 'practiced', 'practiced', 'soccer', 'サッカーを練習する', 'サッカーを練習し', 'サッカーを練習して', 'サッカーを練習し'],
    ['do', 'does', 'doing', 'did', 'done', 'homework', '宿題をする', '宿題をし', '宿題をして', '宿題をし'],
    ['teach', 'teaches', 'teaching', 'taught', 'taught', 'math', '数学を教える', '数学を教え', '数学を教えて', '数学を教え'],
    ['buy', 'buys', 'buying', 'bought', 'bought', 'a new bag', '新しいかばんを買う', '新しいかばんを買い', '新しいかばんを買って', '新しいかばんを買わ'],
    ['open', 'opens', 'opening', 'opened', 'opened', 'the window', '窓を開ける', '窓を開け', '窓を開けて', '窓を開け'],
    ['carry', 'carries', 'carrying', 'carried', 'carried', 'the box', 'その箱を運ぶ', 'その箱を運び', 'その箱を運んで', 'その箱を運ば'],
    ['fly', 'flies', 'flying', 'flew', 'flown', 'a kite', 'たこをあげる', 'たこをあげ', 'たこをあげて', 'たこをあげ'],
    ['enjoy', 'enjoys', 'enjoying', 'enjoyed', 'enjoyed', 'the party', 'パーティーを楽しむ', 'パーティーを楽しみ', 'パーティーを楽しんで', 'パーティーを楽しま'],
    ['sit', 'sits', 'sitting', 'sat', 'sat', 'on the bench', 'ベンチにすわる', 'ベンチにすわり', 'ベンチにすわって', 'ベンチにすわら'],
    ['help', 'helps', 'helping', 'helped', 'helped', 'my mother', '母を手伝う', '母を手伝い', '母を手伝って', '母を手伝わ'],
    ['have', 'has', 'having', 'had', 'had', 'breakfast', '朝食を食べる', '朝食を食べ', '朝食を食べて', '朝食を食べ'],
    ['go', 'goes', 'going', 'went', 'gone', 'to school', '学校へ行く', '学校へ行き', '学校へ行って', '学校へ行か']
  ];
  const vpOK = v => v[5] !== 'my mother'; // avoid possessive mismatch
  const TIME = [['every day', '毎日'], ['every morning', '毎朝'], ['on Sundays', '日曜日に'], ['after school', '放課後に'], ['every evening', '毎晩']];
  const jta = v => v[8].replace(/て$/, 'た').replace(/で$/, 'だ');
  const vform = (v, s) => (s[2] === 3 ? v[1] : v[0]);

  // ================= 1年 be動詞・三単現 =================
  const COMP = [['busy', '忙しい', 1], ['hungry', 'おなかがすいている', 1], ['in the library', '図書館にいる', 1], ['from Canada', 'カナダ出身だ', 1], ['happy', 'うれしい', 1], ['tired', '疲れている', 1], ['a student', '学生だ', 0], ['a good soccer player', '上手なサッカー選手だ', 0], ['kind', '親切だ', 1], ['in the gym', '体育館にいる', 1], ['an English teacher', '英語の先生だ', 0], ['good friends', '仲のよい友だちだ', 2], ['sleepy', '眠い', 1], ['at home', '家にいる', 1]];
  U['e1-verb'] = function (i, R) {
    const k = i % 7;
    if (k === 0 || k === 1) {
      const s = R.pick(SUBJ); let c = R.pick(COMP);
      if (c[2] === 0 && s[2] === 4) c = COMP[0]; if (c[2] === 2 && s[2] !== 4) c = COMP[4];
      if (k === 0) return E({ tag: 'be動詞', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} ${c[0]}.\n（${s[1]}は${c[1]}。）`, a: be(s), ch: ['am', 'is', 'are', 'be'].filter(x => x !== be(s)), hint: 'I には am、3人称単数（he, she, Ken など）には is、you や複数には are だよ…', exp: `主語が ${s[0]} なので ${be(s)}` });
      const s2 = s[0] === 'I' ? SUBJ[1] : s;
      const B = cap(be(s2)); const pr = s2[3] === 'I' ? 'I' : s2[3];
      return E({ tag: 'be動詞の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${BL} ${subjEn(s2)} ${c[0]}? — Yes, ${pr} ${pr === 'I' ? 'am' : be(SUBJ.find(x => x[3] === pr && x[0].toLowerCase() === pr) || s2)}.`, a: B, ch: ['Am', 'Is', 'Are', 'Do', 'Does'].filter(x => x !== B).slice(0, 3), hint: 'be動詞の疑問文は、be動詞を主語の前に出すよ…', exp: `${subjEn(s2)} に合う be動詞は ${be(s2)}` });
    }
    const v = R.pick(VP.filter(vpOK)), t = R.pick(TIME);
    if (k === 2) {
      const s = R.pick(S3);
      return E({ tag: '三人称単数現在', q: `（　）内の語を適切な形にしなさい。\n${s[0]} (${v[0]}) ${v[5]} ${t[0]}.`, a: v[1], ch: uniq([v[0], v[2], v[3], v[0] + 's']).filter(x => x !== v[1]), hint: '主語が3人称単数で現在の文なら、動詞に s（es）をつけるよ…', exp: `${s[0]} は3人称単数なので ${v[0]} → ${v[1]}` });
    }
    if (k === 3) {
      const s = R.pick(SUBJ.filter(x => x[2] !== 1)); const D = cap(doo(s));
      return E({ tag: '一般動詞の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${BL} ${subjEn(s)} ${v[0]} ${v[5]} ${t[0]}?\n（${s[1]}は${t[1]}${v[7]}ますか。）`, a: D, ch: ['Do', 'Does', 'Is', 'Are'].filter(x => x !== D), hint: '一般動詞の疑問文は Do か Does で始めるよ…主語が3人称単数なら Does…', exp: `主語が ${s[0]} なので ${D}` });
    }
    if (k === 4) {
      const s = R.pick(SUBJ); const neg = s[2] === 3 ? "doesn't" : "don't";
      return E({ tag: '一般動詞の否定文', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} ${v[0]} ${v[5]}.\n（${s[1]}は${v[7]}ません。）`, a: neg, ch: uniq(["don't", "doesn't", "isn't", "aren't"]).filter(x => x !== neg), hint: '一般動詞の否定文は do not（don\'t）/ does not（doesn\'t）を動詞の前に置くよ…', exp: `${s[0]} ${neg} ${v[0]} ${v[5]}.` });
    }
    if (k === 5) {
      const s = R.pick(SUBJ.filter(x => x[2] >= 2)); const yes = R.chance(0.5);
      const pr = s[3]; const d = s[2] === 3 ? 'does' : 'do';
      const ans = yes ? d : (d === 'does' ? "doesn't" : "don't");
      return E({ tag: '一般動詞の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${cap(doo(s))} ${subjEn(s)} ${v[0]} ${v[5]}? — ${yes ? 'Yes' : 'No'}, ${pr} ${BL}.`, a: ans, ch: uniq(['do', 'does', "don't", "doesn't", 'is']).filter(x => x !== ans).slice(0, 3), hint: 'Do で聞かれたら do で、Does で聞かれたら does で答えるよ…', exp: `${yes ? 'Yes' : 'No'}, ${pr} ${ans}.` });
    }
    const s = R.pick(SUBJ); const vf = vform(v, s);
    const tokens = [s[0], vf].concat(v[5].split(' '), t[0].split(' '));
    return ORD({ tag: '一般動詞の文', ja: `${s[1]}は${t[1]}${v[7]}ます。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], s[2] === 3 ? v[0] : v[1], v[5], t[0]].join(' ') + '.', [s[0], be(s), v[0], v[5], t[0]].join(' ') + '.', [s[0], v[2], v[5], t[0]].join(' ') + '.'], hint: '「主語 → 動詞 → 目的語 → 時」の順だよ…', exp: `${tokens.join(' ')}.` });
  };

  // ================= 1年 現在進行形 =================
  U['e1-prog'] = function (i, R) {
    const k = i % 7;
    const v = R.pick(VP.filter(x => x[0] !== 'have' && vpOK(x))), s = R.pick(SUBJ);
    if (k === 0) {
      const a = `${be(s)} ${v[2]}`;
      return E({ tag: '現在進行形の形', q: `（　）内の語を使って、${BL}${BL}に入る語を答えなさい。\n${s[0]} ${BL} ${BL} ${v[5]} now. (${v[0]})\n（${s[1]}は今${v[8]}います。）`, a, ch: uniq([`${be(s)} ${v[0]}`, `${s[2] === 3 ? 'are' : 'is'} ${v[2]}`, vform(v, s) + ' ' + 'now'.slice(0, 0), `${be(s)} ${v[1]}`]).filter(x => x.trim() && x !== a).map(x => x.trim()), hint: '現在進行形は「be動詞 + 動詞の ing形」だよ…', exp: `${s[0]} ${a} ${v[5]} now.` });
    }
    if (k === 1) {
      const naive = v[0] + 'ing', drop = v[0].replace(/e$/, '') + 'ing', dbl = v[0] + v[0].slice(-1) + 'ing';
      return E({ tag: 'ing形のつくり方', q: `次の動詞を ing形にしなさい。\n${v[0]}`, a: v[2], ch: uniq([naive, drop, dbl, v[0] + 'eing']).filter(x => x !== v[2]).slice(0, 3), hint: v[2].endsWith(v[0].slice(-1) + v[0].slice(-1) + 'ing') ? '「短母音 + 子音」で終わる語は、最後の文字を重ねて ing…' : (v[0].endsWith('e') ? 'e で終わる語は e をとって ing…' : 'そのまま ing をつけるよ…'), exp: `${v[0]} → ${v[2]}` });
    }
    if (k === 2) {
      const s2 = s[0] === 'I' ? SUBJ[1] : s; const B = cap(be(s2)); const pr = s2[3];
      return E({ tag: '現在進行形の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${BL} ${subjEn(s2)} ${v[2]} ${v[5]} now? — Yes, ${pr} ${pr === 'I' ? 'am' : pr === 'he' || pr === 'she' ? 'is' : 'are'}.`, a: B, ch: ['Do', 'Does', 'Is', 'Are', 'Am'].filter(x => x !== B).slice(0, 3), hint: '進行形の疑問文は be動詞を主語の前に出すよ…Do は使わない…', exp: `${B} ${subjEn(s2)} ${v[2]} ${v[5]} now?` });
    }
    if (k === 3) {
      const s2 = s[0] === 'I' ? SUBJ[1] : s; const b2 = be(s2);
      return E({ tag: '現在進行形の疑問文', q: `${BL}に入る適切な語を答えなさい。\nWhat ${BL} ${subjEn(s2)} doing now? — ${s2[3] === 'I' ? "I'm" : cap(s2[3]) + ' ' + (s2[3] === 'they' || s2[3] === 'we' ? 'are' : 'is')} ${v[2]} ${v[5]}.`, a: b2, ch: ['do', 'does', 'is', 'are', 'am'].filter(x => x !== b2).slice(0, 3), hint: '「何をしていますか」は What + be動詞 + 主語 + doing? だよ…', exp: `What ${b2} ${subjEn(s2)} doing now?` });
    }
    if (k === 4) {
      const tokens = [s[0], be(s), 'not', v[2]].concat(v[5].split(' '), ['now']);
      return ORD({ tag: '現在進行形の否定文', ja: `${s[1]}は今${v[8]}いません。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], "don't", v[2], v[5], 'now'].join(' ') + '.', [s[0], be(s), 'not', v[0], v[5], 'now'].join(' ') + '.', [s[0], 'not', be(s), v[2], v[5], 'now'].join(' ') + '.'], hint: '否定文は be動詞のあとに not を置くよ…', exp: tokens.join(' ') + '.' });
    }
    if (k === 5) {
      const st = [
        ['I ' + BL + ' Ken very well.', 'know', ['am knowing', 'knows', 'knowing'], '私はケンをよく知っています。'],
        ['Yumi ' + BL + ' a new bike.', 'has', ['is having', 'have', 'having'], 'ユミは新しい自転車を持っています。'],
        ['I ' + BL + ' a cat now.', 'want', ['am wanting', 'wants', 'wanting'], '私は今ネコがほしいです。'],
        ['My brother ' + BL + ' music very much.', 'likes', ['is liking', 'like', 'liking'], '兄は音楽がとても好きです。'],
        ['Look! The dog ' + BL + ' in the river.', 'is swimming', ['swims', 'swim', 'swimming'], '見て！犬が川で泳いでいるよ。'],
        ['Listen! Emma ' + BL + ' a song.', 'is singing', ['sings', 'sing', 'singing'], '聞いて！エマが歌を歌っているよ。'],
        ['Ken ' + BL + ' TV now.', 'is watching', ['watches', 'watch', 'watching'], 'ケンは今テレビを見ています。'],
        ['We ' + BL + ' English every day.', 'study', ['are studying', 'studies', 'studying'], '私たちは毎日英語を勉強します。']
      ];
      const it = st[Math.floor(i / 7) % st.length];
      return E({ tag: '進行形にしない動詞', mode: 'choice', q: `${BL}に入る適切なものを選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: 'know・like・have（持っている）・want などの「状態」を表す動詞はふつう進行形にしないよ…', exp: it[0].replace(BL, it[1]) });
    }
    const tokens = [s[0], be(s), v[2]].concat(v[5].split(' '), ['now']);
    return ORD({ tag: '現在進行形の文', ja: `${s[1]}は今${v[8]}います。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], vform(v, s), v[5], 'now'].join(' ') + '.', [s[0], be(s), v[0], v[5], 'now'].join(' ') + '.', [s[0], v[2], v[5], 'now'].join(' ') + '.'], hint: '「主語 + be動詞 + ing形」の順だよ…', exp: tokens.join(' ') + '.' });
  };

  // ================= 1年 助動詞 can =================
  U['e1-can'] = function (i, R) {
    const k = i % 6;
    const v = R.pick(VP.filter(vpOK)), s = R.pick(SUBJ);
    if (k === 0) return E({ tag: 'can の文', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} ${v[0]} ${v[5]}.\n（${s[1]}は${v[6]}ことができます。）`, a: 'can', ch: ['is', 'does', 'are', 'am'].filter(x => x !== be(s) || true).slice(0, 3), hint: '「〜できる」は can + 動詞の原形だよ…', exp: `${s[0]} can ${v[0]} ${v[5]}.` });
    if (k === 1) { const s3 = R.pick(S3); return E({ tag: 'can の文', q: `（　）内から正しいものを選んで答えなさい。\n${s3[0]} can (${v[0]} / ${v[1]} / ${v[2]}) ${v[5]}.`, a: v[0], ch: [v[1], v[2], 'to ' + v[0]], hint: 'can のあとの動詞は、主語が何でもいつも原形だよ…', exp: `can + 原形 → ${v[0]}` }); }
    if (k === 2) {
      const yes = R.chance(0.5), s2 = R.pick(SUBJ.filter(x => x[2] !== 1)); const pr = s2[3];
      const ans = yes ? 'can' : "can't";
      return E({ tag: 'can の疑問文', q: `${BL}に入る適切な語を答えなさい。\nCan ${subjEn(s2)} ${v[0]} ${v[5]}? — ${yes ? 'Yes' : 'No'}, ${pr} ${BL}.`, a: ans, acc: yes ? [] : ['cannot', 'can not'], ch: uniq(['can', "can't", 'do', "doesn't", 'is']).filter(x => x !== ans).slice(0, 3), hint: 'Can で聞かれたら can（can\'t）で答えるよ…', exp: `${yes ? 'Yes' : 'No'}, ${pr} ${ans}.` });
    }
    if (k === 3) {
      const tokens = [s[0], "can't", v[0]].concat(v[5].split(' '));
      return ORD({ tag: 'can の否定文', ja: `${s[1]}は${v[6]}ことができません。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], "can't", v[1], v[5]].join(' ') + '.', [s[0], "don't", 'can', v[0], v[5]].join(' ') + '.', [s[0], 'can', 'not', v[2], v[5]].join(' ') + '.'], hint: '否定文は can\'t（cannot）+ 原形…', exp: tokens.join(' ') + '.' });
    }
    if (k === 4) {
      const items = [
        [`${BL} you open the window? — Sure.`, 'Can', ['Do', 'Are', 'Does'], '窓を開けてくれますか。— いいですよ。', 'Can you 〜? は「〜してくれますか」という依頼にもなるよ…'],
        [`${BL} I use this pen? — Sure. Here you are.`, 'Can', ['Do', 'Am', 'Does'], 'このペンを使ってもいいですか。— どうぞ。', 'Can I 〜? は「〜してもいいですか」…'],
        [`Can I sit here? — ${BL}, of course.`, 'Yes', ['No', 'Sorry', 'Not'], 'ここにすわってもいいですか。— はい、もちろん。', 'of course（もちろん）と言っているね…'],
        [`Can you help me? — ${BL}. I'm busy now.`, "Sorry, I can't", ['Sure', 'Yes, I can', 'Of course'], '手伝ってくれますか。— ごめんなさい、できません。今忙しいんです。', 'あとに「今忙しい」と続いているよ…'],
        [`${BL} you play the guitar? — Yes, I can.`, 'Can', ['Do', 'Are', 'Is'], 'あなたはギターをひけますか。— はい、ひけます。', '答えの文に注目…'],
        [`What ${BL} you see in this picture? — I can see a cat.`, 'can', ['do', 'are', 'is'], 'この写真で何が見えますか。— ネコが見えます。', '答えで使っている語を見てみよう…']
      ];
      const it = items[Math.floor(i / 6) % items.length];
      return E({ tag: 'can を使った会話', mode: 'choice', q: `${BL}に入る適切なものを選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: it[4], exp: it[0].replace(BL, it[1]) });
    }
    const tokens = [s[0], 'can', v[0]].concat(v[5].split(' '), ['well']);
    return ORD({ tag: 'can の文', ja: `${s[1]}は上手に${v[6]}ことができます。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], 'can', v[1], v[5], 'well'].join(' ') + '.', [s[0], be(s), 'can', v[0], v[5], 'well'].join(' ') + '.', [s[0], 'well', 'can', v[0], v[5]].join(' ') + '.'], hint: '「主語 + can + 原形 + …」の順だよ。well は文の最後…', exp: tokens.join(' ') + '.' });
  };

  // ================= 1年 名詞・代名詞・疑問詞 =================
  const PRON = [['I', 'my', 'me', 'mine', '私'], ['you', 'your', 'you', 'yours', 'あなた'], ['he', 'his', 'him', 'his', '彼'], ['she', 'her', 'her', 'hers', '彼女'], ['we', 'our', 'us', 'ours', '私たち'], ['they', 'their', 'them', 'theirs', '彼ら'], ['it', 'its', 'it', null, 'それ']];
  const PRON_FR = [
    [1, `This is ${BL} bag.`, 'これは〈X〉のかばんです。'], [1, `${BL} house is near the station.`, '〈X〉の家は駅の近くです。'], [1, `I like ${BL} dog.`, '私は〈X〉の犬が好きです。'],
    [2, `Do you know ${BL}?`, 'あなたは〈X〉を知っていますか。'], [2, `Please help ${BL}.`, '〈X〉を手伝ってください。'], [2, `Ken often plays with ${BL}.`, 'ケンはよく〈X〉と遊びます。'],
    [3, `This book is ${BL}.`, 'この本は〈X〉のものです。'], [3, `That red bike is ${BL}.`, 'あの赤い自転車は〈X〉のものです。']
  ];
  const PLURALS = [['box', 'boxes'], ['dish', 'dishes'], ['city', 'cities'], ['child', 'children'], ['man', 'men'], ['woman', 'women'], ['knife', 'knives'], ['leaf', 'leaves'], ['tomato', 'tomatoes'], ['potato', 'potatoes'], ['foot', 'feet'], ['tooth', 'teeth'], ['family', 'families'], ['story', 'stories'], ['bus', 'buses'], ['watch', 'watches'], ['country', 'countries'], ['sheep', 'sheep'], ['fish', 'fish'], ['toy', 'toys'], ['day', 'days'], ['baby', 'babies'], ['class', 'classes'], ['library', 'libraries'], ['mouse', 'mice'], ['party', 'parties'], ['dictionary', 'dictionaries'], ['boy', 'boys']];
  const WH = [
    [`${BL} is that? — It's a hospital.`, 'What', 'あれは何ですか。— 病院です。'], [`${BL} is that girl? — She is Yumi.`, 'Who', 'あの女の子はだれですか。— ユミです。'],
    [`${BL} do you live? — I live in Osaka.`, 'Where', 'あなたはどこに住んでいますか。— 大阪に住んでいます。'], [`${BL} is your birthday? — It's May 5.`, 'When', 'あなたの誕生日はいつですか。— 5月5日です。'],
    [`${BL} do you like summer? — Because I like swimming.`, 'Why', 'なぜ夏が好きなのですか。— 泳ぐのが好きだからです。'], [`${BL} do you go to school? — By bike.`, 'How', 'どうやって学校へ行きますか。— 自転車で。'],
    [`${BL} bag is this? — It's mine.`, 'Whose', 'これはだれのかばんですか。— 私のです。'], [`${BL} do you like, dogs or cats? — I like cats.`, 'Which', '犬とネコではどちらが好きですか。— ネコです。'],
    [`How ${BL} pens do you have? — I have three.`, 'many', 'ペンを何本持っていますか。— 3本です。'], [`How ${BL} are you? — I'm thirteen.`, 'old', 'あなたは何歳ですか。— 13歳です。'],
    [`What ${BL} is it? — It's seven thirty.`, 'time', '何時ですか。— 7時30分です。'], [`How ${BL} is this cap? — It's 2,000 yen.`, 'much', 'この帽子はいくらですか。— 2,000円です。'],
    [`What ${BL} is it today? — It's Monday.`, 'day', '今日は何曜日ですか。— 月曜日です。'], [`${BL} is the weather? — It's sunny.`, 'How', '天気はどうですか。— 晴れです。'],
    [`${BL} is my pen? — It's on the desk.`, 'Where', '私のペンはどこですか。— 机の上です。'], [`${BL} do you usually get up? — At six.`, 'When', 'ふだんいつ起きますか。— 6時です。'],
    [`${BL} sport do you like? — I like baseball.`, 'What', 'どんなスポーツが好きですか。— 野球です。'], [`${BL} cooks dinner in your family? — My father does.`, 'Who', 'あなたの家ではだれが夕食を作りますか。— 父です。'],
    [`${BL} is your sister? — She's fine, thank you.`, 'How', 'お姉さんは元気ですか。— 元気です、ありがとう。'], [`How ${BL} is the bridge? — It's 300 meters long.`, 'long', 'その橋はどのくらいの長さですか。— 300メートルです。']
  ];
  const DEM = [[`${BL} are my pencils.`, 'These', 'これらは私の鉛筆です。', ['This', 'That', 'It']], [`${BL} is my school.`, 'This', 'これは私の学校です。', ['These', 'Those', 'They']], [`${BL} are Ken's shoes.`, 'Those', 'あれらはケンのくつです。', ['That', 'This', 'It']], [`${BL} is a famous temple.`, 'That', 'あれは有名なお寺です。', ['Those', 'These', 'They']]];
  U['e1-pron'] = function (i, R) {
    const k = i % 5;
    if (k === 0 || k === 1) {
      const fr = PRON_FR[Math.floor(i / 5) % PRON_FR.length];
      let p = R.pick(PRON.slice(0, 6));
      if (fr[1].startsWith(BL) && p[1] === 'my') { /* sentence-initial */ }
      let ans = p[fr[0]];
      if (fr[1].startsWith(BL)) ans = cap(ans);
      const forms = uniq([p[0], p[1], p[2], p[3]].filter(Boolean).map(x => fr[1].startsWith(BL) ? cap(x) : x));
      return E({ tag: '代名詞の形', q: `日本語に合うように、（　）内の語を適切な形にしなさい。\n${fr[1]} (${p[0]})\n（${fr[2].replace('〈X〉', p[4])}）`, a: ans, ch: forms.filter(x => x !== ans), hint: fr[0] === 1 ? '「〜の」は所有格（my, your, his …）…' : fr[0] === 2 ? '動詞や前置詞のあとは目的格（me, him, her …）…' : '「〜のもの」は所有代名詞（mine, yours …）…', exp: fr[1].replace(BL, ans) });
    }
    if (k === 2) {
      const it = PLURALS[Math.floor(i / 5) % PLURALS.length];
      return E({ tag: '名詞の複数形', q: `次の名詞を複数形にしなさい。\n${it[0]}`, a: it[1], ch: uniq([it[0] + 's', it[0] + 'es', it[0].replace(/y$/, 'ies'), it[0].replace(/f(e)?$/, 'ves')]).filter(x => x !== it[1]).slice(0, 3), hint: 's・x・sh・ch で終わる語は es、「子音字 + y」は y を i にかえて es、不規則なものもあるよ…', exp: `${it[0]} → ${it[1]}` });
    }
    if (k === 3) {
      const it = WH[Math.floor(i / 5) % WH.length];
      const all = ['What', 'Who', 'Where', 'When', 'Why', 'How', 'Whose', 'Which'];
      const isLow = /^How |^What /.test(it[0]) && !it[0].startsWith(BL);
      const ch = isLow ? ['many', 'much', 'old', 'long', 'time', 'day'].filter(x => x !== it[1]) : all.filter(x => x !== it[1]);
      return E({ tag: '疑問詞', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: R.sample(ch, 3), hint: '答えの文が「何を答えているか」（場所？時？人？数？）を見よう…', exp: it[0].replace(BL, it[1]) });
    }
    const it = DEM[Math.floor(i / 5) % DEM.length];
    return E({ tag: 'this / that / these / those', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '近くのものは this / these、遠くのものは that / those。複数なら these / those…', exp: it[0].replace(BL, it[1]) });
  };

  // ================= 1年 未来形 =================
  const FT = [['tomorrow', '明日'], ['next Sunday', '次の日曜日に'], ['this weekend', '今週末'], ['next week', '来週'], ['this evening', '今晩']];
  U['e1-fut'] = function (i, R) {
    const k = i % 7;
    const v = R.pick(VP.filter(vpOK)), s = R.pick(SUBJ), t = R.pick(FT);
    if (k === 0) return E({ tag: 'will の文', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} ${v[0]} ${v[5]} ${t[0]}.\n（${s[1]}は${t[1]}${v[6]}でしょう。）`, a: 'will', ch: ['is', 'does', 'did'], hint: '未来のことは will + 動詞の原形で表すよ…', exp: `${s[0]} will ${v[0]} ${v[5]} ${t[0]}.` });
    if (k === 1) return E({ tag: 'be going to の文', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} going to ${v[0]} ${v[5]} ${t[0]}.\n（${s[1]}は${t[1]}${v[6]}つもりです。）`, a: be(s), ch: ['am', 'is', 'are', 'do'].filter(x => x !== be(s)), hint: 'be going to の be は主語に合わせて am / is / are…', exp: `${s[0]} ${be(s)} going to ${v[0]} ${v[5]} ${t[0]}.` });
    if (k === 2) { const s3 = R.pick(S3); return E({ tag: 'will の文', q: `（　）内の語を適切な形にしなさい。\n${s3[0]} will (${v[0]}) ${v[5]} ${t[0]}.`, a: v[0], ch: [v[1], v[2], v[3]], hint: 'will のあとは必ず原形！3人称単数でも s はつかないよ…', exp: `will + 原形 → ${v[0]}` }); }
    if (k === 3) {
      const items = [
        [`Will you ${v[0]} ${v[5]} ${t[0]}? — Yes, I ${BL}.`, 'will', ['am', 'do', 'can']],
        [`Are you going to ${v[0]} ${v[5]} ${t[0]}? — No, I'm ${BL}.`, 'not', ["don't", "won't", 'no']],
        [`Is Ken going to ${v[0]} ${v[5]} ${t[0]}? — Yes, he ${BL}.`, 'is', ['will', 'does', 'going']],
        [`Will Yumi ${v[0]} ${v[5]} ${t[0]}? — No, she ${BL}.`, "won't", ["isn't", "doesn't", 'not']]
      ];
      const it = items[Math.floor(i / 7) % items.length];
      return E({ tag: '未来の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}`, a: it[1], acc: it[1] === "won't" ? ['will not'] : [], ch: it[2], hint: 'Will で聞かれたら will、be going to なら be動詞で答えるよ…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 4) {
      const items = [[`I'm going to visit Nara ${BL} week.`, 'next', ['last', 'ago', 'yesterday'], '私は来週奈良を訪れるつもりです。'], [`It will be rainy ${BL}.`, 'tomorrow', ['yesterday', 'last night', 'ago'], '明日は雨でしょう。'], [`We are going to have a party ${BL} Saturday.`, 'this', ['last', 'ago', 'yesterday'], '私たちは今週の土曜日にパーティーを開くつもりです。'], [`My sister will be fifteen ${BL} year.`, 'next', ['last', 'ago', 'before'], '姉は来年15歳になります。']];
      const it = items[Math.floor(i / 7) % items.length];
      return E({ tag: '未来を表す語句', mode: 'choice', q: `${BL}に入る適切な語を選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: '未来の文には未来を表す語（tomorrow, next 〜 など）を使うよ…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 5) {
      const tokens = [s[0], be(s), 'going', 'to', v[0]].concat(v[5].split(' '), t[0].split(' '));
      return ORD({ tag: 'be going to の文', ja: `${s[1]}は${t[1]}${v[6]}つもりです。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], be(s), 'going', 'to', v[1], v[5], t[0]].join(' ') + '.', [s[0], 'going', 'to', v[0], v[5], t[0]].join(' ') + '.', [s[0], be(s), 'go', 'to', v[0], v[5], t[0]].join(' ') + '.'], hint: '「主語 + be動詞 + going to + 原形」の順…', exp: tokens.join(' ') + '.' });
    }
    const tokens = [s[0], 'will', v[0]].concat(v[5].split(' '), t[0].split(' '));
    return ORD({ tag: 'will の文', ja: `${s[1]}は${t[1]}${v[6]}でしょう。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], 'will', v[1], v[5], t[0]].join(' ') + '.', [s[0], be(s), 'will', v[0], v[5], t[0]].join(' ') + '.', [s[0], 'will', v[2], v[5], t[0]].join(' ') + '.'], hint: 'will のあとは原形…', exp: tokens.join(' ') + '.' });
  };

  // ================= 2年 助動詞 =================
  const PROHIB = [['run', 'in the hallway', '廊下を走って'], ['eat', 'in the library', '図書館で食べて'], ['use', 'your phone in class', '授業中に携帯電話を使って'], ['swim', 'in this river', 'この川で泳いで'], ['take', 'pictures here', 'ここで写真をとって'], ['talk', 'in the museum', '美術館で話して']];
  U['e2-aux'] = function (i, R) {
    const k = i % 8;
    const v = R.pick(VP.filter(vpOK)), s = R.pick(SUBJ);
    if (k === 0) return E({ tag: 'must', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} ${v[0]} ${v[5]} today.\n（${s[1]}は今日${v[9]}なければなりません。）`, a: 'must', ch: ['should', 'may', 'can'], hint: '「〜しなければならない」は must…', exp: `must + 原形` });
    if (k === 1) { const p = PROHIB[Math.floor(i / 8) % PROHIB.length]; return E({ tag: 'must not', q: `${BL}に入る適切な2語を答えなさい。\nYou ${BL} ${p[0]} ${p[1]}.\n（${p[2]}はいけません。）`, a: 'must not', acc: ["mustn't"], ch: ["don't have to", 'should not', 'may not'], hint: '「〜してはいけない」は強い禁止の must not…', exp: `You must not ${p[0]} ${p[1]}.` }); }
    if (k === 2) { const hv = s[2] === 3 ? 'has' : 'have'; return E({ tag: 'have to', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${BL} to ${v[0]} ${v[5]}.\n（${s[1]}は${v[9]}なければなりません。）`, a: hv, ch: ['have', 'has', 'must', 'had'].filter(x => x !== hv).slice(0, 3), hint: 'have to = must。主語が3人称単数なら has to…', exp: `${s[0]} ${hv} to ${v[0]} ${v[5]}.` }); }
    if (k === 3) { const s2 = R.pick(SUBJ.filter(x => x[2] !== 3)); return E({ tag: "don't have to", q: `${BL}に入る適切な語を答えなさい。\n${s2[0]} ${BL} have to ${v[0]} ${v[5]} today.\n（${s2[1]}は今日${v[6]}必要はありません。）`, a: "don't", acc: ['do not'], ch: ["mustn't", "can't", "won't"], hint: '「〜する必要はない」は don\'t have to…must not（禁止）とのちがいに注意…', exp: `${s2[0]} don't have to ${v[0]} ${v[5]} today.` }); }
    if (k === 4) return E({ tag: 'should', q: `${BL}に入る適切な語を答えなさい。\nYou ${BL} ${v[0]} ${v[5]}.\n（あなたは${v[6]}べきです。）`, a: 'should', ch: ['must', 'can', 'will'], hint: '「〜すべきだ・〜したほうがよい」は should…', exp: `You should ${v[0]} ${v[5]}.` });
    if (k === 5) {
      const items = [[`${BL} I come in? — Sure.`, 'May', ['Must', 'Should', 'Will'], '入ってもいいですか。— どうぞ。'], [`${BL} I open the window? — Yes, please.`, 'Shall', ['Must', 'May', 'Do'], '窓を開けましょうか。— はい、お願いします。'], [`${BL} we go shopping? — Yes, let's.`, 'Shall', ['Will', 'Must', 'Do'], '買い物に行きましょうか。— はい、そうしましょう。'], [`${BL} you help me? — All right.`, 'Will', ['Shall', 'Must', 'May'], '手伝ってくれませんか。— いいですよ。'], [`${BL} I use your pen? — Of course.`, 'May', ['Shall', 'Must', 'Should'], 'あなたのペンを使ってもいいですか。— もちろん。']];
      const it = items[Math.floor(i / 8) % items.length];
      return E({ tag: '会話で使う助動詞', mode: 'choice', q: `${BL}に入る適切な語を選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: 'May I 〜?（〜してもいいですか）、Shall I 〜?（〜しましょうか）、Shall we 〜?（〜しませんか）、Will you 〜?（〜してくれませんか）…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 6) return E({ tag: 'have to', q: `${BL}に入る適切な語を答えなさい。\nI ${BL} to ${v[0]} ${v[5]} yesterday.\n（私は昨日${v[9]}なければなりませんでした。）`, a: 'had', ch: ['have', 'must', 'has'], hint: 'must には過去形がないので、過去は had to を使うよ…', exp: `I had to ${v[0]} ${v[5]} yesterday.` });
    const tokens = ['You', 'should', v[0]].concat(v[5].split(' '), ['every', 'day']);
    return ORD({ tag: 'should', ja: `あなたは毎日${v[6]}べきです。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [['You', 'should', v[1], v[5], 'every day'].join(' ') + '.', ['You', 'should', 'to', v[0], v[5], 'every day'].join(' ') + '.', ['Should', 'you', v[0], v[5], 'every day'].join(' ') + '.'], hint: '助動詞 + 原形…', exp: tokens.join(' ') + '.' });
  };

  // ================= 2年 接続詞 =================
  const CONJ = [
    ['when', 'front', 'I got home', 'my mother was cooking dinner', '私が家に帰ったとき、母は夕食を作っていました。'],
    ['when', 'front', 'I was a child', 'I lived in Osaka', '子どものころ、私は大阪に住んでいました。'],
    ['when', 'front', 'Ken called me', 'I was taking a bath', 'ケンが電話してきたとき、私はお風呂に入っていました。'],
    ['when', 'mid', 'Please help me', 'you are free', 'ひまなときは私を手伝ってください。'],
    ['if', 'front', 'it is sunny tomorrow', 'we will play soccer', 'もし明日晴れたら、私たちはサッカーをするでしょう。'],
    ['if', 'front', 'you are hungry', 'you can eat this cake', 'もしおなかがすいているなら、このケーキを食べてもいいですよ。'],
    ['if', 'mid', 'Please call me', 'you have time', 'もし時間があれば、私に電話してください。'],
    ['if', 'front', 'you get up early', 'you can catch the first train', 'もし早く起きれば、始発電車に乗れます。'],
    ['because', 'mid', 'I stayed home', 'I had a cold', 'かぜをひいていたので、私は家にいました。'],
    ['because', 'mid', 'Yumi was happy', 'she got a present', 'プレゼントをもらったので、ユミはうれしかった。'],
    ['because', 'mid', 'I like summer', 'I can swim in the sea', '海で泳げるので、私は夏が好きです。'],
    ['because', 'mid', 'We could not play tennis', 'it was raining', '雨が降っていたので、私たちはテニスができませんでした。'],
    ['that', 'mid', 'I think', 'English is interesting', '私は英語はおもしろいと思います。'],
    ['that', 'mid', 'I know', 'Ken is kind', '私はケンが親切だということを知っています。'],
    ['that', 'mid', 'Do you think', 'it will rain tomorrow', 'あなたは明日雨が降ると思いますか。'],
    ['that', 'mid', 'I hope', 'you will like this gift', 'あなたがこの贈り物を気に入ってくれるといいなと思います。'],
    ['but', 'comma', 'I like dogs', 'my sister likes cats', '私は犬が好きですが、姉はネコが好きです。'],
    ['but', 'comma', 'I studied hard', 'I could not pass the test', '一生けんめい勉強しましたが、テストに合格できませんでした。'],
    ['so', 'comma', 'It was raining', 'we stayed home', '雨が降っていたので、私たちは家にいました。'],
    ['so', 'comma', 'I was tired', 'I went to bed early', '私は疲れていたので、早く寝ました。'],
    ['or', 'comma', 'Hurry up', 'you will be late for school', '急ぎなさい、そうしないと学校に遅れますよ。'],
    ['and', 'comma', 'Hurry up', 'you will catch the bus', '急ぎなさい、そうすればバスに間に合いますよ。'],
    ['before', 'mid', 'Wash your hands', 'you eat lunch', '昼食を食べる前に手を洗いなさい。'],
    ['after', 'mid', 'I watched TV', 'I finished my homework', '宿題を終えたあと、私はテレビを見ました。'],
    ['before', 'mid', 'I always read a book', 'I go to bed', '私はいつも寝る前に本を読みます。'],
    ['after', 'mid', 'Let\'s play soccer', 'school is over', '学校が終わったらサッカーをしよう。']
  ];
  const CONJ_D = { when: ['because', 'that', 'but'], if: ['because', 'but', 'that'], because: ['if', 'but', 'that'], that: ['because', 'if', 'when'], but: ['so', 'or', 'because'], so: ['but', 'or', 'because'], or: ['and', 'but', 'because'], and: ['or', 'but', 'because'], before: ['after', 'because', 'that'], after: ['before', 'that', 'but'] };
  const sentOf = (c, ans) => (c[1] === 'front' ? `${ans} ${c[2]}, ${c[3]}.` : c[1] === 'comma' ? `${c[2]}, ${ans} ${c[3]}.` : `${c[2]} ${ans} ${c[3]}${/^(Do you)/.test(c[2]) ? '?' : '.'}`);
  const IFT = [['If it', 'rain', 'rains', 'tomorrow, I will stay home.', 'もし明日雨が降ったら、私は家にいます。'], ['When Ken', 'come', 'comes', 'home, we will start the party.', 'ケンが帰ってきたら、パーティーを始めます。'], ['If you', 'be', 'are', 'free this weekend, let\'s go to the movies.', 'もし今週末ひまなら、映画に行きましょう。'], ['When my father', 'get', 'gets', 'home, I will tell him the news.', '父が帰宅したら、その知らせを伝えます。'], ['If it', 'be', 'is', 'cold tomorrow, I will wear a coat.', 'もし明日寒ければ、コートを着ます。']];
  U['e2-conj'] = function (i, R) {
    const k = i % 4;
    const c = CONJ[(Math.floor(i / 4) * 7 + k) % CONJ.length];
    if (k === 0 || k === 1) {
      const ans = c[1] === 'front' ? cap(c[0]) : c[0];
      const q = sentOf(c, BL);
      return E({ tag: '接続詞', q: `日本語に合うように、${BL}に入る適切な接続詞を答えなさい。\n${q}\n（${c[4]}）`, a: ans, ch: CONJ_D[c[0]].map(x => c[1] === 'front' ? cap(x) : x), hint: '2つの文の関係（時・条件・理由・逆接…）を日本語から考えよう…', exp: sentOf(c, ans) });
    }
    if (k === 2) {
      const it = IFT[Math.floor(i / 4) % IFT.length];
      return E({ tag: '時・条件を表す文の時制', q: `（　）内の語を適切な形にしなさい。\n${it[0]} (${it[1]}) ${it[3]}\n（${it[4]}）`, a: it[2], ch: ['will ' + it[1], it[1] === 'be' ? 'was' : it[1] + (it[1].endsWith('e') ? 'd' : 'ed'), it[1]].filter(x => x !== it[2]), hint: 'if や when のあとの文では、未来のことでも現在形を使うよ…', exp: `${it[0]} ${it[2]} ${it[3]}` });
    }
    const sent = sentOf(c, c[1] === 'front' ? cap(c[0]) : c[0]);
    const tokens = sent.replace(/[.?]$/, '').replace(/,/g, ' ,').split(' ').filter(Boolean);
    const end = sent.slice(-1);
    return ORD({ tag: '接続詞', ja: `${c[4]}\n［ ${R.shuffle(tokens.filter(t => t !== ',').map(low)).join(' / ')} ］`, tokens: tokens.filter(t => t !== ','), end, wrongs: [sentOf(c, CONJ_D[c[0]][0]), sentOf(c, CONJ_D[c[0]][1])], hint: '接続詞のあとには「主語 + 動詞」が続くよ…', exp: sent });
  };

  // ================= 2年 不定詞 =================
  const INF_V = [['want', 'wants', 'たい', v => v[7] + 'たい'], ['like', 'likes', 'のが好き', v => v[6] + 'のが好き'], ['hope', 'hopes', 'ことを望む', v => v[6] + 'ことを望んで'], ['need', 'needs', '必要がある', v => v[6] + '必要があり'], ['decided', 'decided', 'ことに決めた', v => v[6] + 'ことに決めまし']];
  const PURP = [['went to the library', 'to read', 'books', '本を読むために図書館へ行きました'], ['went to the park', 'to play', 'tennis', 'テニスをするために公園へ行きました'], ['went to the station', 'to meet', 'my friend', '友だちに会うために駅へ行きました'], ['went to the store', 'to buy', 'some milk', '牛乳を買うために店へ行きました'], ['visited Kyoto', 'to see', 'old temples', '古いお寺を見るために京都を訪れました'], ['got up early', 'to catch', 'the first train', '始発電車に乗るために早起きしました'], ['studied hard', 'to pass', 'the test', 'テストに合格するために一生けんめい勉強しました']];
  const EMO = [['glad', 'to see', 'you', 'あなたに会えてうれしい'], ['sad', 'to hear', 'the news', 'その知らせを聞いて悲しい'], ['surprised', 'to see', 'the big dog', '大きな犬を見て驚いた'], ['happy', 'to get', 'your letter', 'あなたの手紙をもらってうれしい'], ['sorry', 'to hear', 'that', 'それを聞いて残念だ']];
  const ADJ_INF = [['something', 'to drink', '何か飲むもの'], ['something', 'to eat', '何か食べるもの'], ['a lot of homework', 'to do', 'するべきたくさんの宿題'], ['many places', 'to visit', '訪れるべきたくさんの場所'], ['no time', 'to watch', 'TV', 'テレビを見る時間がない'], ['a book', 'to read', '読むための本'], ['a friend', 'to help', 'me', '私を手伝ってくれる友だち']];
  const GER = [['I enjoy', 'swim', 'swimming', 'in the sea.', '私は海で泳ぐのを楽しみます。'], ['I want', 'go', 'to go', 'to Hokkaido.', '私は北海道へ行きたい。'], ['Ken finished', 'read', 'reading', 'the book.', 'ケンはその本を読み終えました。'], ['She decided', 'study', 'to study', 'abroad.', '彼女は留学することに決めました。'], ['Please stop', 'talk', 'talking', 'here.', 'ここで話すのをやめてください。'], ['I hope', 'see', 'to see', 'you again.', 'またあなたに会えることを望みます。'], ['My brother likes', 'cook', 'cooking', 'curry.', '兄はカレーを作ることが好きです。'], ['We started', 'run', 'running', 'in the park.', '私たちは公園で走り始めました。']];
  U['e2-inf'] = function (i, R) {
    const k = i % 6;
    const v = R.pick(VP.filter(vpOK));
    if (k === 0) {
      const w = INF_V[Math.floor(i / 6) % INF_V.length], s = R.pick(SUBJ);
      const verb = w[0] === 'decided' ? 'decided' : (s[2] === 3 ? w[1] : w[0]);
      const ja = `${s[1]}は${w[3](v)}${w[0] === 'want' ? 'です' : w[0] === 'decided' ? 'た' : w[0] === 'like' ? 'です' : 'ます'}。`;
      return E({ tag: '名詞的用法', q: `日本語に合うように、${BL}${BL}に入る語を答えなさい。\n${s[0]} ${verb} ${BL} ${BL} ${v[5]}.\n（${ja}）`, a: 'to ' + v[0], ch: ['to ' + v[1], 'to ' + v[2], v[2]], hint: '「〜すること」は to + 動詞の原形…', exp: `${s[0]} ${verb} to ${v[0]} ${v[5]}.` });
    }
    if (k === 1) {
      const p = PURP[Math.floor(i / 6) % PURP.length];
      return E({ tag: '副詞的用法（目的）', q: `日本語に合うように、${BL}${BL}に入る語を答えなさい。\nI ${p[0]} ${BL} ${BL} ${p[2]}.\n（私は${p[3]}。）`, a: p[1], ch: [p[1].replace('to ', ''), p[1].replace('to ', 'for '), p[1].replace('to ', '') + 'ing'], hint: '「〜するために」は to + 原形…', exp: `I ${p[0]} ${p[1]} ${p[2]}.` });
    }
    if (k === 2) {
      const e = EMO[Math.floor(i / 6) % EMO.length];
      return E({ tag: '副詞的用法（感情の原因）', q: `日本語に合うように、${BL}${BL}に入る語を答えなさい。\nI'm ${e[0]} ${BL} ${BL} ${e[2]}.\n（${e[3]}です。）`, a: e[1], ch: [e[1].replace('to ', ''), e[1].replace('to ', '') + 'ing', 'for ' + e[1].replace('to ', '')], hint: '感情を表す語のあとの to 〜 は「〜して」という原因を表すよ…', exp: `I'm ${e[0]} ${e[1]} ${e[2]}.` });
    }
    if (k === 3) {
      const a2 = ADJ_INF[Math.floor(i / 6) % ADJ_INF.length];
      const rest = a2.length === 4 ? ' ' + a2[2] : (a2[0] === 'a friend' ? ' me' : '');
      const ja = a2.length === 4 ? a2[3] : a2[2];
      return E({ tag: '形容詞的用法', q: `日本語に合うように、${BL}${BL}に入る語を答えなさい。\nI have ${a2[0]} ${BL} ${BL}${a2[0] === 'a friend' ? '' : rest}${a2[0] === 'a friend' ? ' me' : ''}.\n（${ja}${a2[0] === 'no time' ? '' : 'があります'}。）`.replace(' me me', ' me'), a: a2[1], ch: [a2[1].replace('to ', ''), a2[1].replace('to ', '') + 'ing', 'for ' + a2[1].replace('to ', '')], hint: '名詞のあとの to 〜 は「〜するための」「〜すべき」…', exp: `I have ${a2[0]} ${a2[1]}${a2[0] === 'a friend' ? ' me' : rest}.` });
    }
    if (k === 4) {
      const pool = [
        ['I want to be a doctor.', '名詞的用法'], ['My dream is to travel around the world.', '名詞的用法'], ['To play soccer is fun.', '名詞的用法'], ['She likes to read books.', '名詞的用法'],
        ['I went to the park to play tennis.', '副詞的用法'], ['I am glad to see you.', '副詞的用法'], ['He studied hard to pass the test.', '副詞的用法'], ['We were surprised to hear the news.', '副詞的用法'],
        ['I want something to drink.', '形容詞的用法'], ['I have a lot of homework to do.', '形容詞的用法'], ['Kyoto has many places to visit.', '形容詞的用法'], ['I had no time to watch TV.', '形容詞的用法']
      ];
      const it = pool[Math.floor(i / 6) % pool.length];
      return E({ tag: '不定詞の用法', mode: 'choice', q: `次の文の to 〜 は何用法ですか。\n${it[0]}`, a: it[1], ch: ['名詞的用法', '副詞的用法', '形容詞的用法'].filter(x => x !== it[1]), hint: '「〜すること」→名詞的、「〜するために／〜して」→副詞的、「〜するための」→形容詞的…', exp: `${it[0]} → ${it[1]}` });
    }
    const g = GER[Math.floor(i / 6) % GER.length];
    return E({ tag: '不定詞と動名詞', q: `（　）内の語を適切な形にしなさい。\n${g[0]} (${g[1]}) ${g[3]}\n（${g[4]}）`, a: g[2], ch: uniq([g[2].startsWith('to') ? g[1] + 'ing' : 'to ' + g[1], g[1], g[1] + 's']).map(x => x.replace(/eing$/, 'ing').replace('runing', 'running').replace('swiming', 'swimming')).filter(x => x !== g[2]), hint: 'enjoy・finish・stop のあとは ing形、want・hope・decide のあとは to 〜…', exp: `${g[0]} ${g[2]} ${g[3]}` });
  };

  // ================= 2年 第4・5文型 =================
  const GIVE = [
    ['gave', 'あげました', 'to', [['a book', '本'], ['a watch', '腕時計'], ['some flowers', '花'], ['a T-shirt', 'Tシャツ']]],
    ['showed', '見せました', 'to', [['some pictures', '何枚かの写真'], ['a map', '地図'], ['a new bag', '新しいかばん']]],
    ['told', '話しました', 'to', [['an interesting story', 'おもしろい話'], ['the news', 'その知らせ']]],
    ['sent', '送りました', 'to', [['a letter', '手紙'], ['some pictures', '何枚かの写真'], ['an e-mail', 'メール']]],
    ['lent', '貸しました', 'to', [['a pen', 'ペン'], ['an umbrella', 'かさ'], ['a book', '本']]],
    ['bought', '買ってあげました', 'for', [['a T-shirt', 'Tシャツ'], ['a cake', 'ケーキ'], ['a watch', '腕時計']]],
    ['made', '作ってあげました', 'for', [['a cake', 'ケーキ'], ['lunch', '昼食'], ['a doll', '人形']]],
    ['taught', '教えました', 'to', [['English', '英語'], ['math', '数学'], ['the song', 'その歌']]]
  ];
  const OBJ_P = [['me', '私に', 'I'], ['him', '彼に', 'he'], ['her', '彼女に', 'she'], ['us', '私たちに', 'we'], ['them', '彼らに', 'they']];
  const SVOC = [
    ['We call', 'him', 'Ken', '私たちは彼をケンと呼びます。', 'he'], ['They named', 'the dog', 'Pochi', '彼らはその犬をポチと名づけました。', null], ['The news made', 'me', 'happy', 'その知らせは私を幸せにしました。', 'I'],
    ['This song makes', 'us', 'sad', 'この歌は私たちを悲しくさせます。', 'we'], ['Please keep', 'the room', 'clean', '部屋をきれいにしておいてください。', null], ['The movie made', 'her', 'famous', 'その映画は彼女を有名にしました。', 'she'],
    ['My friends call', 'me', 'Yumi', '友だちは私をユミと呼びます。', 'I'], ['His words made', 'them', 'angry', '彼のことばは彼らを怒らせました。', 'they']
  ];
  U['e2-svoo'] = function (i, R) {
    const k = i % 6;
    const g = GIVE[Math.floor(i / 6) % GIVE.length], th = R.pick(g[3]), op = R.pick(OBJ_P);
    const s = R.pick(SUBJ.filter(x => x[2] === 3));
    if (k === 0) return E({ tag: '第4文型（SVOO）', q: `日本語に合うように、（　）内の語を適切な形にしなさい。\n${s[0]} ${g[0]} (${op[2]}) ${th[0]}.\n（${s[1]}は${op[1]}${th[1]}を${g[1]}。）`, a: op[0], ch: uniq([op[2], op[2] === 'I' ? 'my' : op[0] === 'him' ? 'his' : op[0] === 'them' ? 'their' : op[0] === 'us' ? 'our' : 'hers', op[2] === 'I' ? 'mine' : 'theirs']).filter(x => x !== op[0]), hint: '動詞のすぐあとの「人」は目的格（me, him, her …）だよ…', exp: `${s[0]} ${g[0]} ${op[0]} ${th[0]}.` });
    if (k === 1) return E({ tag: 'to / for の書きかえ', q: `ほぼ同じ意味になるように、${BL}に入る語を答えなさい。\n${s[0]} ${g[0]} ${op[0]} ${th[0]}.\n= ${s[0]} ${g[0]} ${th[0]} ${BL} ${op[0]}.`, a: g[2], ch: [g[2] === 'to' ? 'for' : 'to', 'with', 'of'], hint: 'give・show・tell・send・teach などは to、buy・make などは for を使うよ…', exp: `${s[0]} ${g[0]} ${th[0]} ${g[2]} ${op[0]}.` });
    if (k === 2) {
      const c = SVOC[Math.floor(i / 6) % SVOC.length];
      if (c[4]) return E({ tag: '第5文型（SVOC）', q: `日本語に合うように、（　）内の語を適切な形にしなさい。\n${c[0]} (${c[4]}) ${c[2]}.\n（${c[3]}）`, a: c[1], ch: uniq([c[4], c[4] === 'I' ? 'my' : c[1] === 'him' ? 'his' : c[1] === 'her' ? 'hers' : c[1] === 'us' ? 'our' : 'their', c[4] === 'I' ? 'mine' : 'theirs']).filter(x => x !== c[1]), hint: 'call A B / make A B の A は目的格…', exp: `${c[0]} ${c[1]} ${c[2]}.` });
      return E({ tag: '第5文型（SVOC）', mode: 'choice', q: `日本語に合うように、${BL}に入る語を選びなさい。\n${c[0]} ${c[1]} ${BL}.\n（${c[3]}）`, a: c[2], ch: c[2] === 'clean' ? ['cleanly', 'cleaning', 'to clean'] : ['to ' + c[2], c[2] + 's', 'it'], hint: 'make/keep A B（A を B にする/しておく）の B は形容詞や名詞…', exp: `${c[0]} ${c[1]} ${c[2]}.` });
    }
    if (k === 3) {
      const c = SVOC[(Math.floor(i / 6) + 3) % SVOC.length];
      const sent = `${c[0]} ${c[1]} ${c[2]}.`;
      const wrongJa = c[3].replace(/。$/, '').split(/は|が/);
      return E({ tag: '文の意味', mode: 'choice', q: `次の英文の意味として最も適切なものを選びなさい。\n${sent}`, a: c[3], ch: [`${wrongJa[0]}は${c[2]}のために${c[1].replace('me', '私').replace('us', '私たち').replace('him', '彼').replace('her', '彼女').replace('them', '彼ら')}に何かをしました。`, `${c[1].replace('me', '私').replace('us', '私たち').replace('him', '彼').replace('her', '彼女').replace('them', '彼ら')}は${c[2]}が好きです。`, `${wrongJa[0]}は${c[2]}を${c[1].replace('me', '私').replace('us', '私たち').replace('him', '彼').replace('her', '彼女').replace('them', '彼ら')}にあげました。`], hint: 'SVOC は「O = C」の関係になっているよ…', exp: `${sent} → ${c[3]}` });
    }
    if (k === 4) {
      const tokens = [s[0], g[0], op[0]].concat(th[0].split(' '));
      return ORD({ tag: '第4文型（SVOO）', ja: `${s[1]}は${op[1]}${th[1]}を${g[1]}。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], g[0], th[0], op[0]].join(' ') + '.', [s[0], op[0], g[0], th[0]].join(' ') + '.', [s[0], g[0], op[0], g[2], th[0]].join(' ') + '.'], hint: '「動詞 + 人 + もの」の順…', exp: tokens.join(' ') + '.' });
    }
    const c = SVOC[(Math.floor(i / 6) + 5) % SVOC.length];
    const tokens = (c[0] + ' ' + c[1] + ' ' + c[2]).split(' ');
    return ORD({ tag: '第5文型（SVOC）', ja: `${c[3]}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [`${c[0]} ${c[2]} ${c[1]}.`, `${c[0]} to ${c[1]} ${c[2]}.`], hint: '「動詞 + O + C」の順で、O = C の関係…', exp: tokens.join(' ') + '.' });
  };

  // ================= 2年 比較 =================
  // [adj, comparative, superlative, ja, pairs]
  const ADJ = [
    ['tall', 'taller', 'tallest', '背が高い', 'P'], ['young', 'younger', 'youngest', '若い', 'P'], ['old', 'older', 'oldest', '年上だ', 'P'], ['kind', 'kinder', 'kindest', '親切だ', 'P'],
    ['big', 'bigger', 'biggest', '大きい', 'T'], ['small', 'smaller', 'smallest', '小さい', 'T'], ['heavy', 'heavier', 'heaviest', '重い', 'T'], ['new', 'newer', 'newest', '新しい', 'T'],
    ['long', 'longer', 'longest', '長い', 'R'], ['hot', 'hotter', 'hottest', '暑い', 'D'], ['easy', 'easier', 'easiest', '簡単だ', 'S'], ['large', 'larger', 'largest', '大きい', 'T'],
    ['difficult', 'more difficult', 'most difficult', '難しい', 'S'], ['interesting', 'more interesting', 'most interesting', 'おもしろい', 'S'], ['important', 'more important', 'most important', '大切だ', 'S'],
    ['popular', 'more popular', 'most popular', '人気がある', 'S'], ['beautiful', 'more beautiful', 'most beautiful', '美しい', 'T'], ['useful', 'more useful', 'most useful', '役に立つ', 'S'],
    ['expensive', 'more expensive', 'most expensive', '高価だ', 'T'], ['famous', 'more famous', 'most famous', '有名だ', 'P'], ['early', 'earlier', 'earliest', '早い', 'P'], ['busy', 'busier', 'busiest', '忙しい', 'P']
  ];
  const PAIRS = { P: [['Ken', 'Tom', 'ケン', 'トム'], ['My brother', 'my father', '兄', '父'], ['Yumi', 'Emma', 'ユミ', 'エマ']], T: [['This bag', 'that one', 'このかばん', 'あのかばん'], ['This car', 'that car', 'この車', 'あの車'], ['This box', 'that box', 'この箱', 'あの箱']], R: [['The Shinano River', 'the Tone River', '信濃川', '利根川'], ['This pencil', 'that one', 'この鉛筆', 'あの鉛筆']], D: [['Today', 'yesterday', '今日', '昨日'], ['August', 'June', '8月', '6月']], S: [['Math', 'English', '数学', '英語'], ['This book', 'that book', 'この本', 'あの本'], ['Science', 'music', '理科', '音楽']] };
  const GROUP = { P: [['in his class', 'クラスで'], ['of the three', '3人の中で'], ['in our school', '学校で']], T: [['of the three', '3つの中で'], ['in this store', 'この店で']], R: [['in Japan', '日本で'], ['of the five', '5つの中で']], D: [['of the year', '1年で'], ['of all the months', 'すべての月の中で']], S: [['of all', 'すべての中で'], ['of the five', '5つの中で'], ['in our class', 'クラスで']] };
  U['e2-comp'] = function (i, R) {
    const k = i % 8;
    const a = ADJ[(Math.floor(i / 8) * 5 + k) % ADJ.length];
    const pr = R.pick(PAIRS[a[4]]), gr = R.pick(GROUP[a[4]]);
    const isMore = a[1].startsWith('more');
    const beV = /^(Ken and|The students)/.test(pr[0]) ? 'are' : 'is';
    if (k === 0) return E({ tag: '比較級', q: `（　）内の語を適切な形にしなさい。\n${pr[0]} ${beV} ${BL} than ${pr[1]}. (${a[0]})\n（${pr[2]}は${pr[3]}より${a[3]}。）`, a: a[1], ch: uniq([a[0], a[2], isMore ? a[0] + 'er' : 'more ' + a[0], isMore ? 'most ' + a[0] : a[0] + 'est']).filter(x => x !== a[1]).slice(0, 3), hint: isMore ? '長いつづりの形容詞は more をつけるよ…' : '比較級は -er…つづりの変化にも注意（big → bigger, easy → easier）…', exp: `${a[0]} → ${a[1]}` });
    if (k === 1) {
      const sup = 'the ' + a[2];
      return E({ tag: '最上級', q: `（　）内の語を使って、${BL}に入る語を答えなさい。\n${pr[0]} ${beV} ${BL} ${gr[0]}. (${a[0]})\n（${pr[2]}は${gr[1]}いちばん${a[3]}。）`, a: sup, acc: [a[2]], ch: uniq(['the ' + a[1], a[2], 'the ' + (isMore ? a[0] + 'est' : 'most ' + a[0])]).filter(x => x !== sup), hint: '「いちばん〜」は the + 最上級（-est / most 〜）…', exp: `${pr[0]} ${beV} ${sup} ${gr[0]}.` });
    }
    if (k === 2) {
      const items = [[`Ken is the tallest ${BL} the three.`, 'of', 'ケンは3人の中でいちばん背が高い。'], [`Ken is the tallest ${BL} his class.`, 'in', 'ケンはクラスでいちばん背が高い。'], [`This is the most popular song ${BL} Japan.`, 'in', 'これは日本でいちばん人気のある歌です。'], [`August is the hottest ${BL} all the months.`, 'of', '8月はすべての月の中でいちばん暑い。'], [`Yumi runs the fastest ${BL} us all.`, 'of', 'ユミは私たち全員の中でいちばん速く走る。'], [`This lake is the largest ${BL} this area.`, 'in', 'この湖はこの地域でいちばん大きい。']];
      const it = items[Math.floor(i / 8) % items.length];
      return E({ tag: '最上級（in / of）', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: ['in', 'of', 'than', 'at'].filter(x => x !== it[1]), hint: '場所・集団（〜の中で）は in、複数のもの・数（〜のうちで）は of…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 3) return E({ tag: '原級（as 〜 as）', q: `（　）内の語を使って、${BL}に入る語を答えなさい。\n${pr[0]} ${beV} as ${BL} as ${pr[1]}. (${a[0]})\n（${pr[2]}は${pr[3]}と同じくらい${a[3]}。）`, a: a[0], ch: [a[1], a[2], a[0] + 'ly'].filter(x => !/^more |^most /.test(x) || true).slice(0, 3), hint: 'as 〜 as の間は形容詞の原級（もとの形）だよ…', exp: `${pr[0]} ${beV} as ${a[0]} as ${pr[1]}.` });
    if (k === 4) {
      const items = [[`I like summer ${BL} than winter.`, 'better', ['more', 'best', 'well'], '私は冬より夏が好きです。'], [`I like soccer the ${BL} of all sports.`, 'best', ['better', 'most', 'good'], '私はすべてのスポーツの中でサッカーがいちばん好きです。'], [`Which do you like ${BL}, tea or coffee?`, 'better', ['best', 'more', 'good'], '紅茶とコーヒーではどちらが好きですか。'], [`What subject do you like the ${BL}?`, 'best', ['better', 'most', 'well'], 'あなたはどの教科がいちばん好きですか。'], [`This is the ${BL} movie of the three.`, 'best', ['better', 'good', 'most'], 'これは3つの中でいちばんよい映画です。'], [`Ken has ${BL} books than Tom.`, 'more', ['many', 'most', 'better'], 'ケンはトムよりたくさんの本を持っています。'], [`My cold is ${BL} than yesterday.`, 'worse', ['bad', 'worst', 'badder'], 'かぜが昨日より悪くなった。'], [`Yumi sings ${BL} than me.`, 'better', ['good', 'best', 'well'], 'ユミは私より上手に歌う。']];
      const it = items[Math.floor(i / 8) % items.length];
      return E({ tag: '不規則に変化する語', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: 'good / well → better → best、many / much → more → most、bad → worse → worst…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 5) {
      const who = a[4] === 'P'; const W = who ? 'Who' : 'Which';
      return E({ tag: '比較の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${BL} is ${a[1]}, ${pr[0].replace(/^This /, 'this ').replace(/^The /, 'the ')} or ${pr[1]}? — ${pr[0]} is.`, a: W, ch: ['Who', 'Which', 'What', 'Where'].filter(x => x !== W).slice(0, 3), hint: '人をくらべるときは Who、ものをくらべるときは Which…', exp: `${W} is ${a[1]}, …?` });
    }
    if (k === 6) {
      const sp = [['big', 'bigger', 'biggest'], ['hot', 'hotter', 'hottest'], ['easy', 'easier', 'easiest'], ['happy', 'happier', 'happiest'], ['large', 'larger', 'largest'], ['early', 'earlier', 'earliest'], ['busy', 'busier', 'busiest'], ['nice', 'nicer', 'nicest'], ['heavy', 'heavier', 'heaviest'], ['good', 'better', 'best'], ['bad', 'worse', 'worst'], ['many', 'more', 'most']];
      const it = sp[Math.floor(i / 8) % sp.length]; const sup = Math.floor(i / 96) % 2 === 1;
      const ans = sup ? it[2] : it[1];
      return E({ tag: '比較級・最上級のつくり方', q: `次の語の${sup ? '最上級' : '比較級'}を書きなさい。\n${it[0]}`, a: ans, ch: uniq([it[0] + (sup ? 'est' : 'er'), (sup ? 'most ' : 'more ') + it[0], sup ? it[1] : it[2], it[0] + it[0].slice(-1) + (sup ? 'est' : 'er')]).filter(x => x !== ans).slice(0, 3), hint: '短母音 + 子音字 → 子音字を重ねる、子音字 + y → y を i に、e で終わる → r / st だけ…', exp: `${it[0]} → ${it[1]} → ${it[2]}` });
    }
    const tokens = [pr[0], beV].concat(a[1].split(' '), ['than'], pr[1].split(' '));
    return ORD({ tag: '比較級', ja: `${pr[2]}は${pr[3]}より${a[3]}。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[cap(pr[1]), beV, a[1], 'than', low(pr[0])].join(' ') + '.', [pr[0], beV, a[0], 'than', pr[1]].join(' ') + '.', [pr[0], beV, 'than', a[1], pr[1]].join(' ') + '.'], hint: '「A + be動詞 + 比較級 + than + B」…', exp: tokens.join(' ') + '.' });
  };

  // ================= 2年 現在完了 =================
  const PP = [['go', 'went', 'gone'], ['see', 'saw', 'seen'], ['eat', 'ate', 'eaten'], ['write', 'wrote', 'written'], ['take', 'took', 'taken'], ['speak', 'spoke', 'spoken'], ['know', 'knew', 'known'], ['give', 'gave', 'given'], ['make', 'made', 'made'], ['read', 'read', 'read'], ['buy', 'bought', 'bought'], ['come', 'came', 'come'], ['do', 'did', 'done'], ['be', 'was / were', 'been'], ['have', 'had', 'had'], ['meet', 'met', 'met'], ['lose', 'lost', 'lost'], ['begin', 'began', 'begun'], ['sing', 'sang', 'sung'], ['swim', 'swam', 'swum'], ['break', 'broke', 'broken'], ['forget', 'forgot', 'forgotten'], ['leave', 'left', 'left'], ['hear', 'heard', 'heard'], ['find', 'found', 'found'], ['teach', 'taught', 'taught'], ['build', 'built', 'built'], ['grow', 'grew', 'grown'], ['study', 'studied', 'studied'], ['visit', 'visited', 'visited']];
  const CONT = [['lived', 'in Tokyo', '東京に住んでいる', 'living'], ['known', 'Ms. Green', 'グリーン先生を知っている', 'knowing'], ['been', 'busy', '忙しい', 'being'], ['wanted', 'a dog', '犬をほしいと思っている', 'wanting'], ['studied', 'English', '英語を勉強している', 'studying'], ['played', 'the piano', 'ピアノをひいている', 'playing'], ['been', 'in the tennis club', 'テニス部に入っている', 'being']];
  const contJa = c => c[2].replace(/いる$/, 'います').replace(/しい$/, 'しいです');
  const DUR = [['for', 'three years', '3年間'], ['for', 'a long time', '長い間'], ['since', '2020', '2020年から'], ['since', 'last year', '去年から'], ['for', 'ten years', '10年間'], ['since', 'I was a child', '子どものころから']];
  U['e2-perf'] = function (i, R) {
    const k = i % 9;
    const s = R.pick(SUBJ);
    if (k === 0) {
      const p = PP[Math.floor(i / 9) % PP.length];
      return E({ tag: '過去分詞', q: `次の動詞の過去分詞を書きなさい。\n${p[0]}`, a: p[2], ch: uniq([p[1].split(' ')[0], p[0] + 'ed', p[0] + 'ing', p[2] + 's']).filter(x => x !== p[2]).slice(0, 3), hint: '不規則動詞は形を覚えよう…（原形 − 過去形 − 過去分詞）', exp: `${p[0]} − ${p[1]} − ${p[2]}` });
    }
    if (k === 1) {
      const c = CONT[Math.floor(i / 9) % CONT.length], d = R.pick(DUR);
      const a = `${haveF(s)} ${c[0]}`;
      return E({ tag: '継続用法', q: `日本語に合うように、${BL}${BL}に入る語を答えなさい。\n${s[0]} ${BL} ${BL} ${c[1]} ${d[0]} ${d[1]}.\n（${s[1]}は${d[2]}ずっと${contJa(c)}。）`, a, ch: uniq([`${haveF(s) === 'has' ? 'have' : 'has'} ${c[0]}`, `${be(s)} ${c[0]}`, `${haveF(s)} ${c[3]}`, `${be(s)} ${c[3]}`]).filter(x => x !== a).slice(0, 3), hint: '「ずっと〜している」は have（has）+ 過去分詞…', exp: `${s[0]} ${a} ${c[1]} ${d[0]} ${d[1]}.` });
    }
    if (k === 2) {
      const d = DUR[Math.floor(i / 9) % DUR.length], c = R.pick(CONT);
      return E({ tag: 'for と since', q: `${BL}に入る適切な語を答えなさい。\n${s[0]} ${haveF(s)} ${c[0]} ${c[1]} ${BL} ${d[1]}.\n（${s[1]}は${d[2]}ずっと${contJa(c)}。）`, a: d[0], ch: ['for', 'since', 'from', 'at'].filter(x => x !== d[0]).slice(0, 3), hint: '期間の長さ（3年間など）は for、始まった時点（2020年から）は since…', exp: `${s[0]} ${haveF(s)} ${c[0]} ${c[1]} ${d[0]} ${d[1]}.` });
    }
    if (k === 3) {
      const items = [[`I have ${BL} finished my homework.`, 'just', '私はちょうど宿題を終えたところです。', ['yet', 'ever', 'never']], [`Have you eaten lunch ${BL}?`, 'yet', 'あなたはもう昼食を食べましたか。', ['just', 'already', 'ever']], [`I have ${BL} cleaned my room.`, 'already', '私はすでに部屋をそうじしました。', ['yet', 'ever', 'since']], [`I haven't read the book ${BL}.`, 'yet', '私はまだその本を読んでいません。', ['already', 'just', 'ever']], [`The bus has ${BL} left.`, 'just', 'バスはちょうど出発したところです。', ['yet', 'ever', 'for']], [`Ken has ${BL} gone home.`, 'already', 'ケンはもう家に帰ってしまいました。', ['yet', 'ever', 'never']]];
      const it = items[Math.floor(i / 9) % items.length];
      return E({ tag: '完了用法', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: 'just（ちょうど）、already（すでに）は肯定文、yet は疑問文（もう）・否定文（まだ）…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 4) {
      const items = [[`I have ${BL} to Kyoto twice.`, 'been', '私は京都に2回行ったことがあります。', ['gone', 'went', 'go']], [`Have you ${BL} seen a koala?`, 'ever', 'あなたは今までにコアラを見たことがありますか。', ['never', 'yet', 'just']], [`I have ${BL} eaten natto.`, 'never', '私は一度も納豆を食べたことがありません。', ['ever', 'yet', 'not']], [`How ${BL} times have you visited Nara?`, 'many', 'あなたは何回奈良を訪れたことがありますか。', ['much', 'long', 'often']], [`My sister has climbed Mt. Fuji ${BL}.`, 'once', '姉は富士山に1回登ったことがあります。', ['one', 'ever', 'yet']], [`I have ${BL} met him before.`, 'never', '私は以前に彼に会ったことが一度もありません。', ['ever', 'yet', 'no']]];
      const it = items[Math.floor(i / 9) % items.length];
      return E({ tag: '経験用法', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '「行ったことがある」は have been to、「今までに」は ever、「一度も〜ない」は never…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 5) {
      const items = [[`${BL} ${BL} have you lived in Japan? — For five years.`, 'How long', 'あなたはどのくらい日本に住んでいますか。— 5年間です。', ['How many', 'How much', 'What time']], [`Have you ever been to Hokkaido? — Yes, I ${BL}.`, 'have', 'あなたは北海道に行ったことがありますか。— はい、あります。', ['do', 'did', 'am']], [`Has Ken finished his homework? — No, he ${BL}.`, "hasn't", 'ケンは宿題を終えましたか。— いいえ、終えていません。', ["doesn't", "didn't", "isn't"]], [`${BL} you seen this movie? — No, I haven't.`, 'Have', 'あなたはこの映画を見たことがありますか。— いいえ。', ['Did', 'Do', 'Are']]];
      const it = items[Math.floor(i / 9) % items.length];
      return E({ tag: '現在完了の疑問文', q: `${BL}に入る適切な語句を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], acc: it[1] === "hasn't" ? ['has not'] : [], ch: it[3], hint: '現在完了の疑問文は Have（Has）を主語の前に出し、have（has）で答えるよ…', exp: it[0].replace(`${BL} ${BL}`, it[1]).replace(BL, it[1]) });
    }
    if (k === 6) {
      const items = [[`I ${BL} Kyoto last year.`, 'visited', ['have visited', 'visit', 'has visited'], '私は去年京都を訪れました。'], [`I ${BL} Kyoto three times.`, 'have visited', ['visited', 'visit', 'am visiting'], '私は京都を3回訪れたことがあります。'], [`Ken ${BL} his homework yesterday.`, 'finished', ['has finished', 'have finished', 'finishes'], 'ケンは昨日宿題を終えました。'], [`Ken ${BL} his homework already.`, 'has finished', ['finished yesterday', 'have finished', 'finish'], 'ケンはもう宿題を終えました。']];
      const it = items[Math.floor(i / 9) % items.length];
      return E({ tag: '過去形と現在完了', mode: 'choice', q: `${BL}に入る適切なものを選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: 'last year・yesterday・〜 ago など「過去の一時点」を表す語があるときは現在完了は使えないよ…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 7) {
      const pool = [['I have lived here for ten years.', '継続'], ['She has been sick since yesterday.', '継続'], ['I have known him for a long time.', '継続'], ['I have just finished lunch.', '完了'], ['Have you done your homework yet?', '完了'], ['The train has already left.', '完了'], ['I have been to Canada twice.', '経験'], ['Have you ever seen a panda?', '経験'], ['He has never eaten sushi.', '経験']];
      const it = pool[Math.floor(i / 9) % pool.length];
      return E({ tag: '現在完了の用法', mode: 'choice', q: `次の文の現在完了は、どの用法ですか。\n${it[0]}`, a: it[1], ch: ['継続', '完了', '経験'].filter(x => x !== it[1]), hint: 'for / since → 継続、just / already / yet → 完了、ever / never / 〜 times → 経験…', exp: `${it[0]} → ${it[1]}` });
    }
    const c = CONT[Math.floor(i / 9) % CONT.length], d = R.pick(DUR);
    const tokens = [s[0], haveF(s), c[0]].concat(c[1].split(' '), [d[0]], d[1].split(' '));
    return ORD({ tag: '継続用法', ja: `${s[1]}は${d[2]}ずっと${contJa(c)}。\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], be(s), c[0], c[1], d[0], d[1]].join(' ') + '.', [s[0], haveF(s), c[1], c[0], d[0], d[1]].join(' ') + '.'], hint: '「主語 + have（has）+ 過去分詞 + … + for / since 〜」…', exp: tokens.join(' ') + '.' });
  };

  // ================= 3年 現在完了進行形 =================
  U['e3-perfprog'] = function (i, R) {
    const k = i % 6;
    const v = R.pick(VP.filter(x => vpOK(x) && !['have', 'go', 'visit', 'open'].includes(x[0]))), s = R.pick(SUBJ), d = R.pick([['for', 'two hours', '2時間'], ['since', 'this morning', '今朝から'], ['for', 'thirty minutes', '30分間'], ['since', 'ten o\'clock', '10時から'], ['for', 'three hours', '3時間']]);
    const jp = `${s[1]}は${d[2]}ずっと${v[8]}います。`;
    if (k === 0) return E({ tag: '現在完了進行形の形', q: `日本語に合うように、${BL}に入る語を答えなさい。\n${s[0]} ${BL} been ${v[2]} ${v[5]} ${d[0]} ${d[1]}.\n（${jp}）`, a: haveF(s), ch: ['have', 'has', 'is', 'are'].filter(x => x !== haveF(s)).slice(0, 3), hint: '現在完了進行形は have（has）been + ing形…', exp: `${s[0]} ${haveF(s)} been ${v[2]} ${v[5]} ${d[0]} ${d[1]}.` });
    if (k === 1) return E({ tag: '現在完了進行形の形', q: `（　）内の語を適切な形にしなさい。\n${s[0]} ${haveF(s)} been (${v[0]}) ${v[5]} ${d[0]} ${d[1]}.\n（${jp}）`, a: v[2], ch: [v[4], v[0], v[1]].filter(x => x !== v[2]), hint: 'been のあとは ing形…', exp: `${v[0]} → ${v[2]}` });
    if (k === 2) {
      const items = [[`How long have you been ${BL}? — For thirty minutes.`, 'waiting', 'あなたはどのくらい待っているのですか。— 30分です。', ['wait', 'waited', 'to wait']], [`How long has it been ${BL}? — Since last night.`, 'raining', 'どのくらい雨が降り続いているのですか。— 昨夜からです。', ['rain', 'rained', 'rains']], [`How long have they been ${BL} soccer? — For two hours.`, 'playing', '彼らはどのくらいサッカーをしているのですか。— 2時間です。', ['play', 'played', 'plays']], [`${BL} long have you been studying? — Since seven.`, 'How', 'どのくらい勉強しているのですか。— 7時からです。', ['What', 'When', 'Which']]];
      const it = items[Math.floor(i / 6) % items.length];
      return E({ tag: '現在完了進行形の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '「どのくらい〜し続けているか」は How long have（has）+ 主語 + been 〜ing?', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 3) {
      const items = [[`I have ${BL} him for ten years.`, 'known', ['been knowing', 'knowing', 'knew'], '私は彼を10年間知っています。'], [`She has ${BL} this bag since last year.`, 'had', ['been having', 'having', 'has'], '彼女は去年からこのかばんを持っています。'], [`I have ${BL} English for three hours.`, 'been studying', ['studying', 'studied for', 'been study'], '私は3時間ずっと英語を勉強しています。'], [`We have ${BL} a dog for five years.`, 'wanted', ['been wanting', 'wanting', 'want'], '私たちは5年間ずっと犬をほしいと思っています。'], [`Ken has ${BL} TV since lunch.`, 'been watching', ['watching', 'been watched', 'watches'], 'ケンは昼食のあとからずっとテレビを見ています。']];
      const it = items[Math.floor(i / 6) % items.length];
      return E({ tag: '現在完了と現在完了進行形', mode: 'choice', q: `${BL}に入る適切なものを選びなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[2], hint: 'know・have（持っている）・want など状態を表す動詞は進行形にしないので、現在完了（継続）で表すよ…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 4) {
      const items = [[`It has been snowing ${BL} yesterday.`, 'since', '昨日から雪が降り続いています。'], [`I have been running ${BL} an hour.`, 'for', '私は1時間ずっと走っています。'], [`They have been talking ${BL} two hours.`, 'for', '彼らは2時間ずっと話しています。'], [`She has been reading ${BL} this morning.`, 'since', '彼女は今朝からずっと本を読んでいます。']];
      const it = items[Math.floor(i / 6) % items.length];
      return E({ tag: 'for と since', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: ['for', 'since', 'from', 'during'].filter(x => x !== it[1]).slice(0, 3), hint: '期間 → for、起点 → since…', exp: it[0].replace(BL, it[1]) });
    }
    const tokens = [s[0], haveF(s), 'been', v[2]].concat(v[5].split(' '), [d[0]], d[1].split(' '));
    return ORD({ tag: '現在完了進行形の文', ja: `${jp}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [[s[0], haveF(s), v[2], v[5], d[0], d[1]].join(' ') + '.', [s[0], be(s), 'been', v[2], v[5], d[0], d[1]].join(' ') + '.'], hint: '「主語 + have（has）+ been + ing形 …」の順…', exp: tokens.join(' ') + '.' });
  };

  // ================= 3年 受け身 =================
  const PASS = [
    ['English', 'is', 'speak', 'spoken', 'in many countries', '英語は多くの国で話されています。'], ['This room', 'is', 'clean', 'cleaned', 'every day', 'この部屋は毎日そうじされます。'],
    ['This song', 'is', 'love', 'loved', 'by many people', 'この歌は多くの人に愛されています。'], ['These cars', 'are', 'make', 'made', 'in Japan', 'これらの車は日本で作られています。'],
    ['Rice', 'is', 'eat', 'eaten', 'in many Asian countries', '米はアジアの多くの国で食べられています。'], ['This computer', 'is', 'use', 'used', 'by my father', 'このコンピューターは父に使われています。'],
    ['The museum', 'is', 'visit', 'visited', 'by many tourists', 'その博物館は多くの観光客に訪れられています。'], ['Soccer', 'is', 'play', 'played', 'all over the world', 'サッカーは世界中で行われています。'],
    ['This temple', 'was', 'build', 'built', 'about 1,000 years ago', 'この寺は約1000年前に建てられました。'], ['This book', 'was', 'write', 'written', 'by Natsume Soseki', 'この本は夏目漱石によって書かれました。'],
    ['The window', 'was', 'break', 'broken', 'by Ken', '窓はケンによって割られました。'], ['This picture', 'was', 'take', 'taken', 'by my brother', 'この写真は兄によってとられました。'],
    ['These pictures', 'were', 'paint', 'painted', 'by a famous artist', 'これらの絵は有名な画家によってかかれました。'], ['The cake', 'was', 'make', 'made', 'by my mother', 'そのケーキは母によって作られました。'],
    ['The letter', 'was', 'send', 'sent', 'to me last week', 'その手紙は先週私に送られてきました。'], ['Many stars', 'can be', 'see', 'seen', 'from here', 'ここからたくさんの星が見られます。'],
    ['The work', 'will be', 'finish', 'finished', 'tomorrow', 'その仕事は明日終えられるでしょう。'], ['Those houses', 'were', 'build', 'built', 'last year', 'あれらの家は去年建てられました。']
  ];
  const ACT = [['Many people love this song', 'This song is loved by many people', 'この歌は多くの人に愛されています。'], ['Ken broke the window', 'The window was broken by Ken', '窓はケンによって割られました。'], ['My mother made this cake', 'This cake was made by my mother', 'このケーキは母によって作られました。'], ['Soseki wrote this book', 'This book was written by Soseki', 'この本は漱石によって書かれました。'], ['Mr. Sato teaches English', 'English is taught by Mr. Sato', '英語は佐藤先生によって教えられています。'], ['Yumi took these pictures', 'These pictures were taken by Yumi', 'これらの写真はユミによってとられました。']];
  const IDI = [[`Mt. Fuji is covered ${BL} snow.`, 'with', '富士山は雪でおおわれています。'], [`This desk is made ${BL} wood.`, 'of', 'この机は木でできています。'], [`Cheese is made ${BL} milk.`, 'from', 'チーズは牛乳から作られます。'], [`I am interested ${BL} history.`, 'in', '私は歴史に興味があります。'], [`She was surprised ${BL} the news.`, 'at', '彼女はその知らせに驚きました。'], [`This singer is known ${BL} everyone.`, 'to', 'この歌手はみんなに知られています。'], [`The box was filled ${BL} toys.`, 'with', 'その箱はおもちゃでいっぱいでした。']];
  U['e3-pass'] = function (i, R) {
    const k = i % 6;
    const p = PASS[(Math.floor(i / 6) * 5 + k) % PASS.length];
    if (k === 0) return E({ tag: '受け身の形', q: `（　）内の語を適切な形にしなさい。\n${p[0]} ${p[1]} (${p[2]}) ${p[4]}.\n（${p[5]}）`, a: p[3], ch: uniq([p[2] + (p[2].endsWith('e') ? 'd' : 'ed'), p[2] + 'ing', p[2] + 's', PP.find(x => x[0] === p[2]) ? PP.find(x => x[0] === p[2])[1].split(' ')[0] : p[2]]).filter(x => x !== p[3]).slice(0, 3), hint: '受け身は be動詞 + 過去分詞…', exp: `${p[0]} ${p[1]} ${p[3]} ${p[4]}.` });
    if (k === 1) {
      if (/can|will/.test(p[1])) { const q2 = PASS[(Math.floor(i / 6) + 3) % 15]; return E({ tag: '受け身の be動詞', q: `${BL}に入る適切な語を答えなさい。\n${q2[0]} ${BL} ${q2[3]} ${q2[4]}.\n（${q2[5]}）`, a: q2[1], ch: ['is', 'are', 'was', 'were', 'did'].filter(x => x !== q2[1]).slice(0, 3), hint: '主語の数と、現在か過去かで be動詞を決めよう…', exp: `${q2[0]} ${q2[1]} ${q2[3]} ${q2[4]}.` }); }
      return E({ tag: '受け身の be動詞', q: `${BL}に入る適切な語を答えなさい。\n${p[0]} ${BL} ${p[3]} ${p[4]}.\n（${p[5]}）`, a: p[1], ch: ['is', 'are', 'was', 'were', 'did'].filter(x => x !== p[1]).slice(0, 3), hint: '主語の数と、現在か過去かで be動詞を決めよう…', exp: `${p[0]} ${p[1]} ${p[3]} ${p[4]}.` });
    }
    if (k === 2) {
      const items = [[`${BL} this book written by Soseki? — Yes, it was.`, 'Was', 'この本は漱石によって書かれたのですか。— はい。', ['Did', 'Is', 'Does']], [`${BL} English spoken in Canada? — Yes, it is.`, 'Is', 'カナダでは英語が話されていますか。— はい。', ['Does', 'Do', 'Was']], [`${BL} these cars made in Japan? — No, they aren't.`, 'Are', 'これらの車は日本で作られていますか。— いいえ。', ['Do', 'Is', 'Were']], [`When ${BL} this temple built? — About 1,000 years ago.`, 'was', 'この寺はいつ建てられましたか。— 約1000年前です。', ['did', 'is', 'were']], [`What language ${BL} spoken in Brazil? — Portuguese.`, 'is', 'ブラジルでは何語が話されていますか。— ポルトガル語です。', ['does', 'do', 'are']]];
      const it = items[Math.floor(i / 6) % items.length];
      return E({ tag: '受け身の疑問文', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '受け身の疑問文は be動詞を主語の前に出すよ…do / does は使わない…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 3) {
      const it = IDI[Math.floor(i / 6) % IDI.length];
      return E({ tag: 'by 以外の前置詞', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: ['with', 'of', 'from', 'in', 'at', 'to', 'by'].filter(x => x !== it[1]).slice(0, 3), hint: 'be covered with、be made of（材料）/ from（原料）、be interested in、be surprised at、be known to…', exp: it[0].replace(BL, it[1]) });
    }
    if (k === 4) {
      const a = ACT[Math.floor(i / 6) % ACT.length];
      const tokens = a[1].split(' ');
      return ORD({ tag: '能動態から受け身へ', ja: `次の文を受け身の文に書きかえます。\n${a[0]}.\n→ ${a[2]}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [a[0] + '.', a[1].replace(/ (is|was|were|are) /, ' ') + '.'], hint: '目的語を主語にして「be動詞 + 過去分詞 + by 〜」…', exp: a[1] + '.' });
    }
    const tokens = [p[0]].concat(p[1].split(' '), [p[3]], p[4].split(' '));
    const tk = tokens.join(' ').split(' ');
    return ORD({ tag: '受け身の文', ja: `${p[5]}\n［ ${R.shuffle(tk.map(low)).join(' / ')} ］`, tokens: tk, wrongs: [[p[0], p[3], p[4]].join(' ') + '.', [p[0], p[1], p[2], p[4]].join(' ') + '.'], hint: '「主語 + be動詞 + 過去分詞 + …」…', exp: tk.join(' ') + '.' });
  };

  // ================= 3年 不定詞（It is 〜 for 人 to） =================
  U['e3-inf'] = function (i, R) {
    const k = i % 5;
    const IT = [['important', '大切です', 'study English', '英語を勉強すること', 'us', '私たち'], ['easy', '簡単です', 'swim', '泳ぐこと', 'him', '彼'], ['difficult', '難しいです', 'speak French', 'フランス語を話すこと', 'me', '私'], ['fun', '楽しいです', 'play video games', 'テレビゲームをすること', 'them', '彼ら'], ['hard', '大変です', 'get up early', '早起きすること', 'her', '彼女'], ['interesting', 'おもしろいです', 'learn about history', '歴史について学ぶこと', 'me', '私'], ['necessary', '必要です', 'sleep well', 'よく眠ること', 'children', '子どもたち']];
    const t = IT[Math.floor(i / 5) % IT.length];
    const ja = `${t[5]}にとって${t[3]}は${t[1]}。`;
    if (k === 0) {
      const which = Math.floor(i / 35) % 3;
      if (which === 0) return E({ tag: 'It is 〜 for 人 to …', q: `${BL}に入る適切な語を答えなさい。\n${BL} is ${t[0]} for ${t[4]} to ${t[2]}.\n（${ja}）`, a: 'It', ch: ['This', 'That', 'There'], hint: '「It is 〜 for 人 to …」の It は to 以下を指すよ…', exp: `It is ${t[0]} for ${t[4]} to ${t[2]}.` });
      if (which === 1) return E({ tag: 'It is 〜 for 人 to …', q: `${BL}に入る適切な語を答えなさい。\nIt is ${t[0]} ${BL} ${t[4]} to ${t[2]}.\n（${ja}）`, a: 'for', ch: ['to', 'of', 'with'], hint: '「人にとって」は for 人…', exp: `It is ${t[0]} for ${t[4]} to ${t[2]}.` });
      return E({ tag: 'It is 〜 for 人 to …', q: `${BL}に入る適切な語を答えなさい。\nIt is ${t[0]} for ${t[4]} ${BL} ${t[2]}.\n（${ja}）`, a: 'to', ch: ['for', 'that', 'of'], hint: '「〜すること」は to + 原形…', exp: `It is ${t[0]} for ${t[4]} to ${t[2]}.` });
    }
    if (k === 1) {
      const subj = { us: 'we', him: 'he', me: 'I', them: 'they', her: 'she', children: null }[t[4]];
      if (!subj) return U['e3-inf'](i + 5, R);
      return E({ tag: 'It is 〜 for 人 to …', q: `（　）内の語を適切な形にしなさい。\nIt is ${t[0]} for (${subj}) to ${t[2]}.\n（${ja}）`, a: t[4], ch: uniq([subj, subj === 'I' ? 'my' : subj === 'he' ? 'his' : subj === 'she' ? 'hers' : subj === 'we' ? 'our' : 'their', subj === 'I' ? 'mine' : 'theirs']).filter(x => x !== t[4]), hint: 'for のあとは目的格（me, him, her …）…', exp: `for ${t[4]}` });
    }
    if (k === 2) {
      const items = [[`I want ${BL} to help me.`, 'you', 'I want 人 to 〜', 'あなたに私を手伝ってほしい。', ['your', 'yours', 'for you']], [`My mother told me ${BL} clean my room.`, 'to', 'tell 人 to 〜', '母は私に部屋をそうじするように言いました。', ['for', 'that', 'and']], [`Ken asked ${BL} to open the window.`, 'her', 'ask 人 to 〜', 'ケンは彼女に窓を開けるように頼みました。', ['she', 'hers', 'for her']], [`I want my father ${BL} buy a new car.`, 'to', 'want 人 to 〜', '私は父に新しい車を買ってほしい。', ['for', 'that', 'and']], [`Mr. Sato told ${BL} to be quiet.`, 'us', 'tell 人 to 〜', '佐藤先生は私たちに静かにするように言いました。', ['we', 'our', 'ours']], [`Would you like ${BL} to carry your bag?`, 'me', 'would like 人 to 〜', '私にかばんを運んでほしいですか。', ['I', 'my', 'mine']]];
      const it = items[Math.floor(i / 5) % items.length];
      return E({ tag: '動詞 + 人 + to 〜', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], ch: it[4], hint: `「${it[2]}」の形…人は目的格になるよ…`, exp: it[0].replace(BL, it[1]) });
    }
    if (k === 3) {
      const items = [[`I don't know ${BL} to use this machine.`, 'how', '私はこの機械の使い方がわかりません。'], [`Please tell me ${BL} to go.`, 'where', 'どこへ行けばよいか教えてください。'], [`I didn't know ${BL} to say.`, 'what', '私は何を言えばよいかわかりませんでした。'], [`Do you know ${BL} to start?`, 'when', 'あなたはいつ始めればよいか知っていますか。'], [`She is thinking about ${BL} to buy.`, 'what', '彼女は何を買えばよいか考えています。'], [`I'll show you ${BL} to make sushi.`, 'how', 'すしの作り方を教えてあげましょう。']];
      const it = items[Math.floor(i / 5) % items.length];
      return E({ tag: '疑問詞 + to 〜', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: ['how', 'what', 'where', 'when', 'which'].filter(x => x !== it[1]).slice(0, 3), hint: 'how to 〜（〜のしかた）、what to 〜（何を〜すべきか）、where to 〜（どこで〜すべきか）…', exp: it[0].replace(BL, it[1]) });
    }
    const tokens = ['It', 'is', t[0], 'for', t[4], 'to'].concat(t[2].split(' '));
    return ORD({ tag: 'It is 〜 for 人 to …', ja: `${ja}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [['It', 'is', t[0], 'to', t[4], 'for', t[2]].join(' ') + '.', ['For', t[4], 'it', 'is', t[0], 'to', t[2]].join(' ') + '.'], hint: '「It is + 形容詞 + for 人 + to + 原形」…', exp: tokens.join(' ') + '.' });
  };

  // ================= 3年 関係代名詞・後置修飾 =================
  const REL = [
    [`I have a friend ${BL} lives in Canada.`, 'who', '主格', '私にはカナダに住んでいる友だちがいます。'], [`This is a dog ${BL} runs very fast.`, 'which', '主格', 'これはとても速く走る犬です。'],
    [`The girl ${BL} is singing over there is Yumi.`, 'who', '主格', '向こうで歌っている女の子はユミです。'], [`I know a man ${BL} can speak five languages.`, 'who', '主格', '私は5か国語を話せる男性を知っています。'],
    [`This is a book ${BL} has many pictures.`, 'which', '主格', 'これはたくさんの絵がのっている本です。'], [`Look at the house ${BL} stands on the hill.`, 'which', '主格', '丘の上に立っている家を見てごらん。'],
    [`She is a teacher ${BL} is loved by all the students.`, 'who', '主格', '彼女はすべての生徒に愛されている先生です。'], [`I want a robot ${BL} can cook.`, 'which', '主格', '私は料理ができるロボットがほしい。'],
    [`This is the book ${BL} I bought yesterday.`, 'which', '目的格', 'これは私が昨日買った本です。'], [`The pictures ${BL} Ken took are beautiful.`, 'which', '目的格', 'ケンがとった写真は美しい。'],
    [`This is the cake ${BL} my mother made.`, 'which', '目的格', 'これは母が作ったケーキです。'], [`The song ${BL} we sang was nice.`, 'which', '目的格', '私たちが歌った歌はすてきでした。'],
    [`He has a brother ${BL} works at a hospital.`, 'who', '主格', '彼には病院で働いている兄がいます。'], [`The bus ${BL} goes to the zoo leaves at ten.`, 'which', '主格', '動物園へ行くバスは10時に出発します。']
  ];
  const PART = [[`The boy ${BL} tennis over there is Ken.`, 'play', 'playing', '向こうでテニスをしている男の子はケンです。'], [`This is a car ${BL} in Japan.`, 'make', 'made', 'これは日本で作られた車です。'], [`The language ${BL} in Brazil is Portuguese.`, 'speak', 'spoken', 'ブラジルで話されている言語はポルトガル語です。'], [`Look at the dog ${BL} under the tree.`, 'sleep', 'sleeping', '木の下で眠っている犬を見て。'], [`I have a letter ${BL} in English.`, 'write', 'written', '私は英語で書かれた手紙を持っています。'], [`The girl ${BL} on the bench is my sister.`, 'sit', 'sitting', 'ベンチにすわっている女の子は私の妹です。'], [`This is a picture ${BL} by Picasso.`, 'paint', 'painted', 'これはピカソによってかかれた絵です。'], [`Who is the man ${BL} with Mr. Sato?`, 'talk', 'talking', '佐藤先生と話している男性はだれですか。']];
  const CONTACT = [['This is the picture I took last week', 'これは私が先週とった写真です。'], ['The cake my mother made was delicious', '母が作ったケーキはおいしかった。'], ['Is this the book you are looking for', 'これはあなたがさがしている本ですか。', '?'], ['The movie we saw yesterday was exciting', '私たちが昨日見た映画はわくわくした。'], ['He is the singer I like the best', '彼は私がいちばん好きな歌手です。']];
  const COMB = [['I have a friend. She lives in Canada.', 'I have a friend who lives in Canada', '私にはカナダに住んでいる友だちがいます。'], ['This is a bike. My father bought it for me.', 'This is a bike which my father bought for me', 'これは父が私に買ってくれた自転車です。'], ['I know the boy. He is playing the guitar.', 'I know the boy who is playing the guitar', '私はギターをひいている男の子を知っています。'], ['Look at the bird. It is flying in the sky.', 'Look at the bird which is flying in the sky', '空を飛んでいる鳥を見てごらん。']];
  U['e3-rel'] = function (i, R) {
    const k = i % 6;
    if (k === 0 || k === 1) {
      const it = REL[(Math.floor(i / 6) * 2 + k) % REL.length];
      return E({ tag: '関係代名詞', q: `${BL}に入る適切な関係代名詞を答えなさい。\n${it[0]}\n（${it[3]}）`, a: it[1], acc: ['that'], ch: ['who', 'which', 'what', 'whose'].filter(x => x !== it[1]).slice(0, 3), hint: '先行詞が「人」なら who、「もの・動物」なら which（that はどちらにも使える）…', exp: it[0].replace(BL, it[1]) + `（${it[2]}）` });
    }
    if (k === 2) {
      const it = PART[Math.floor(i / 6) % PART.length];
      return E({ tag: '分詞の後置修飾', q: `（　）内の語を適切な形にしなさい。\n${it[0]} (${it[1]})\n（${it[3]}）`, a: it[2], ch: uniq([it[2].endsWith('ing') ? (PP.find(p => p[0] === it[1]) || [0, 0, it[1] + 'ed'])[2] : it[1] + 'ing', it[1], it[1] + 's']).map(x => x.replace('playng', 'playing')).filter(x => x !== it[2]), hint: '「〜している」は ing形、「〜された」は過去分詞で、名詞をうしろから説明するよ…', exp: it[0].replace(BL, it[2]) });
    }
    if (k === 3) {
      const it = REL[(Math.floor(i / 6) + 5) % REL.length];
      return E({ tag: '主格と目的格', mode: 'choice', q: `次の文の関係代名詞は、主格・目的格のどちらですか。\n${it[0].replace(BL, it[1])}`, a: it[2], ch: [it[2] === '主格' ? '目的格' : '主格'], hint: '関係代名詞のすぐあとに動詞がくれば主格、「主語 + 動詞」がくれば目的格…', exp: `${it[1]} のあとが ${it[2] === '主格' ? '動詞' : '主語 + 動詞'} なので${it[2]}` });
    }
    if (k === 4) {
      const c = CONTACT[Math.floor(i / 6) % CONTACT.length];
      const tokens = c[0].split(' ');
      return ORD({ tag: '接触節（関係代名詞の省略）', ja: `${c[1]}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, end: c[2] || '.', wrongs: [], hint: '名詞のうしろに「主語 + 動詞」を続けて説明できるよ…', exp: c[0] + (c[2] || '.') });
    }
    const c = COMB[Math.floor(i / 6) % COMB.length];
    const tokens = c[1].split(' ');
    return ORD({ tag: '2文を1文に', ja: `次の2文を関係代名詞を使って1文にします。\n${c[0]}\n→ ${c[2]}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, wrongs: [], hint: '2つ目の文の代名詞（she / it など）を関係代名詞にかえて、先行詞のすぐあとに置こう…', exp: c[1] + '.' });
  };

  // ================= 3年 仮定法 =================
  const SBJ_IF = [[`If I ${BL} a bird, I could fly to you.`, 'were', 'もし私が鳥なら、あなたのところへ飛んでいけるのに。', ['am', 'was been', 'be']], [`If I ${BL} more money, I would buy a new computer.`, 'had', 'もしもっとお金があれば、新しいコンピューターを買うのに。', ['have', 'has', 'having']], [`If I ${BL} you, I would tell the truth.`, 'were', 'もし私があなたなら、本当のことを言うのに。', ['am', 'are', 'be']], [`If I ${BL} time, I could go with you.`, 'had', 'もし時間があれば、あなたといっしょに行けるのに。', ['have', 'has', 'will have']], [`If it ${BL} sunny today, we could go swimming.`, 'were', 'もし今日晴れていれば、泳ぎに行けるのに。', ['is', 'be', 'will be']], [`If I ${BL} speak English well, I would talk with him.`, 'could', 'もし英語を上手に話せたら、彼と話すのに。', ['can', 'will', 'do']], [`If he ${BL} here, he would help us.`, 'were', 'もし彼がここにいたら、私たちを手伝ってくれるのに。', ['is', 'be', 'are']], [`If I ${BL} a car, I would drive to the sea.`, 'had', 'もし車を持っていたら、海までドライブするのに。', ['have', 'has', 'will have']], [`If I ${BL} in Hawaii, I could swim every day.`, 'lived', 'もしハワイに住んでいたら、毎日泳げるのに。', ['live', 'lives', 'living']], [`If we ${BL} a dog, I would walk it every morning.`, 'had', 'もし犬を飼っていたら、毎朝散歩させるのに。', ['have', 'has', 'having']], [`If I ${BL} rich, I would travel around the world.`, 'were', 'もしお金持ちなら、世界中を旅するのに。', ['am', 'is', 'be']], [`If I ${BL} his address, I would send him a letter.`, 'knew', 'もし彼の住所を知っていたら、手紙を送るのに。', ['know', 'knows', 'knowing']], [`If she ${BL} here, she would be happy.`, 'were', 'もし彼女がここにいたら、喜ぶだろうに。', ['is', 'are', 'be']], [`If I ${BL} a smartphone, I could take pictures.`, 'had', 'もしスマートフォンを持っていたら、写真がとれるのに。', ['have', 'has', 'having']], [`If I ${BL} cook well, I would make dinner for my family.`, 'could', 'もし料理が上手にできたら、家族に夕食を作るのに。', ['can', 'will', 'do']], [`If it ${BL} warm, we could swim in the river.`, 'were', 'もし暖かければ、川で泳げるのに。', ['is', 'be', 'are']], [`If I ${BL} near the school, I could sleep longer.`, 'lived', 'もし学校の近くに住んでいたら、もっと長く眠れるのに。', ['live', 'lives', 'living']], [`If I ${BL} a teacher, I would give no homework.`, 'were', 'もし私が先生なら、宿題を出さないのに。', ['am', 'is', 'be']], [`If my father ${BL} a big car, we could go camping.`, 'had', 'もし父が大きな車を持っていたら、キャンプに行けるのに。', ['has', 'have', 'having']], [`If I ${BL} the answer, I would tell you.`, 'knew', 'もし答えを知っていたら、あなたに教えるのに。', ['know', 'knows', 'known']]];
  const SBJ_MAIN = [[`If I had wings, I ${BL} fly.`, 'could', 'もし翼があれば、飛べるのに。', ['can', 'will', 'did']], [`If I were rich, I ${BL} buy a big house.`, 'would', 'もしお金持ちなら、大きな家を買うのに。', ['will', 'can', 'do']], [`If I knew his number, I ${BL} call him.`, 'could', 'もし彼の番号を知っていたら、電話できるのに。', ['can', 'will', 'do']], [`If it were not raining, we ${BL} play soccer.`, 'could', 'もし雨が降っていなければ、サッカーができるのに。', ['can', 'will', 'are']], [`If I were you, I ${BL} study harder.`, 'would', 'もし私があなたなら、もっと勉強するのに。', ['will', 'am', 'can']], [`If I had a time machine, I ${BL} go to the future.`, 'would', 'もしタイムマシンがあれば、未来に行くのに。', ['will', 'can', 'am']], [`If she were here, she ${BL} help us.`, 'would', 'もし彼女がここにいたら、手伝ってくれるのに。', ['will', 'is', 'does']], [`If I lived in Kyoto, I ${BL} visit old temples every week.`, 'could', 'もし京都に住んでいたら、毎週古いお寺を訪れられるのに。', ['can', 'will', 'do']], [`If it were sunny, we ${BL} have a picnic.`, 'could', 'もし晴れていたら、ピクニックができるのに。', ['can', 'will', 'are']], [`If I knew the answer, I ${BL} tell you.`, 'would', 'もし答えを知っていたら、あなたに教えるのに。', ['will', 'am', 'do']], [`If I had more money, I ${BL} buy a new bike.`, 'would', 'もしもっとお金があれば、新しい自転車を買うのに。', ['will', 'can', 'did']], [`If he were not busy, he ${BL} come to the party.`, 'could', 'もし彼が忙しくなければ、パーティーに来られるのに。', ['can', 'will', 'is']]];
  const WISH = [[`I wish I ${BL} a dog.`, 'had', '犬を飼っていればいいのに。', ['have', 'has', 'will have']], [`I wish I ${BL} taller.`, 'were', 'もっと背が高ければいいのに。', ['am', 'be', 'is']], [`I wish I ${BL} play the guitar.`, 'could', 'ギターがひければいいのに。', ['can', 'will', 'do']], [`I wish it ${BL} Sunday today.`, 'were', '今日が日曜日ならいいのに。', ['is', 'be', 'will be']], [`I wish I ${BL} fly like a bird.`, 'could', '鳥のように飛べたらいいのに。', ['can', 'will', 'am']], [`I wish I ${BL} more free time.`, 'had', 'もっと自由な時間があればいいのに。', ['have', 'has', 'having']], [`I wish my brother ${BL} here.`, 'were', '兄がここにいればいいのに。', ['is', 'be', 'are']], [`I wish I ${BL} speak Chinese.`, 'could', '中国語が話せたらいいのに。', ['can', 'will', 'do']], [`I wish I ${BL} near the sea.`, 'lived', '海の近くに住んでいたらいいのに。', ['live', 'lives', 'living']], [`I wish I ${BL} a sister.`, 'had', '姉（妹）がいればいいのに。', ['have', 'has', 'having']], [`I wish I ${BL} rich.`, 'were', 'お金持ちならいいのに。', ['am', 'is', 'be']], [`I wish I ${BL} swim fast.`, 'could', '速く泳げたらいいのに。', ['can', 'will', 'am']], [`I wish I ${BL} the answer.`, 'knew', '答えを知っていればいいのに。', ['know', 'knows', 'knowing']], [`I wish it ${BL} warmer today.`, 'were', '今日がもっと暖かければいいのに。', ['is', 'be', 'are']], [`I wish I ${BL} a computer.`, 'had', 'コンピューターを持っていればいいのに。', ['have', 'has', 'will have']], [`I wish you ${BL} here.`, 'were', 'あなたがここにいればいいのに。', ['are', 'is', 'be']], [`I wish I ${BL} draw pictures well.`, 'could', '絵を上手にかけたらいいのに。', ['can', 'will', 'do']]];
  const SBJ_RW = [[`I'm sorry I can't swim.\n= I wish I ${BL} swim.`, 'could'], [`I'm sorry I don't have a bike.\n= I wish I ${BL} a bike.`, 'had'], [`As I don't have time, I can't go.\n= If I ${BL} time, I could go.`, 'had'], [`As I am not a bird, I can't fly.\n= If I ${BL} a bird, I could fly.`, 'were'], [`I'm sorry it's not sunny.\n= I wish it ${BL} sunny.`, 'were'], [`I'm sorry I don't know her name.\n= I wish I ${BL} her name.`, 'knew'], [`As I am busy, I can't help you.\n= If I ${BL} not busy, I could help you.`, 'were'], [`I'm sorry I can't speak French.\n= I wish I ${BL} speak French.`, 'could'], [`As I don't live near the sea, I can't swim every day.\n= If I ${BL} near the sea, I could swim every day.`, 'lived'], [`As I don't have a car, I can't drive you home.\n= If I ${BL} a car, I could drive you home.`, 'had']];
  U['e3-subj'] = function (i, R) {
    const k = i % 7;
    if (k === 0 || k === 1) { const it = SBJ_IF[(Math.floor(i / 7) * 2 + k) % SBJ_IF.length]; return E({ tag: '仮定法（if）', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '現在の事実と違うことを仮定するときは if + 過去形（be動詞はふつう were）…', exp: it[0].replace(BL, it[1]) }); }
    if (k === 2) { const it = SBJ_MAIN[Math.floor(i / 7) % SBJ_MAIN.length]; return E({ tag: '仮定法（if）', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '仮定法のもう一方の文は would / could + 原形…「〜できるのに」なら could…', exp: it[0].replace(BL, it[1]) }); }
    if (k === 3 || k === 4) { const it = WISH[(Math.floor(i / 7) * 2 + k) % WISH.length]; return E({ tag: '仮定法（I wish）', q: `${BL}に入る適切な語を答えなさい。\n${it[0]}\n（${it[2]}）`, a: it[1], ch: it[3], hint: '「〜ならいいのに」は I wish + 主語 + 過去形（were / could など）…', exp: it[0].replace(BL, it[1]) }); }
    if (k === 5) { const it = SBJ_RW[Math.floor(i / 7) % SBJ_RW.length]; return E({ tag: '仮定法への書きかえ', q: `ほぼ同じ意味になるように、${BL}に入る語を答えなさい。\n${it[0]}`, a: it[1], ch: ['can', 'have', 'am', 'could', 'had', 'were'].filter(x => x !== it[1]).slice(0, 3), hint: '現実（〜できない・〜でない）の反対を、過去形で仮定するよ…', exp: it[0].split('\n')[1].replace(BL, it[1]) }); }
    const items = [['If I had a car, I would drive to the sea.', 'もし車を持っていたら海までドライブするのに（実際は持っていない）。', ['車を持っているので、海までドライブします。', '車を持っていたので、海までドライブしました。', '車を持っていたら、海までドライブしなければならない。']], ['I wish I could speak English.', '英語が話せたらいいのに（実際は話せない）。', ['英語が話せてうれしい。', '英語を話したいと思っている人がいる。', '英語が話せるようになるだろう。']], ['If it were sunny, we could go on a picnic.', 'もし晴れていたらピクニックに行けるのに（実際は晴れていない）。', ['晴れたのでピクニックに行けた。', '晴れているのでピクニックに行ける。', 'もし明日晴れたらピクニックに行くつもりだ。']], ['If I were you, I would ask him.', 'もし私があなたなら、彼に聞くのに。', ['私はあなたなので、彼に聞きます。', 'あなたは私に彼のことを聞きました。', 'もしあなたが来たら、彼に聞きます。']]];
    const it = items[Math.floor(i / 7) % items.length];
    return E({ tag: '仮定法の意味', mode: 'choice', q: `次の英文の意味として最も適切なものを選びなさい。\n${it[0]}`, a: it[1], ch: it[2], hint: '仮定法は「実際とは違うこと」を表しているよ…', exp: `${it[0]} → ${it[1]}` });
  };

  // ================= 3年 間接疑問文 =================
  const INDQ = [
    ['Where does he live?', 'where he lives', '彼がどこに住んでいるか'], ['What is this?', 'what this is', 'これが何か'], ['Who is that girl?', 'who that girl is', 'あの女の子がだれか'], ['When is her birthday?', 'when her birthday is', '彼女の誕生日がいつか'],
    ['Why was he late?', 'why he was late', '彼がなぜ遅れたのか'], ['How old is your sister?', 'how old your sister is', 'あなたのお姉さんが何歳か'], ['What time does the movie start?', 'what time the movie starts', '映画が何時に始まるか'], ['How many books do you have?', 'how many books you have', 'あなたが何冊の本を持っているか'],
    ['Where did she buy the bag?', 'where she bought the bag', '彼女がどこでそのかばんを買ったか'], ['What does Ken like?', 'what Ken likes', 'ケンが何を好きか'], ['Where is the library?', 'where the library is', '図書館がどこにあるか'], ['Who made this cake?', 'who made this cake', 'だれがこのケーキを作ったか'],
    ['What did you eat for lunch?', 'what you ate for lunch', 'あなたが昼食に何を食べたか'], ['When will they come?', 'when they will come', '彼らがいつ来るか'], ['What is she doing now?', 'what she is doing now', '彼女が今何をしているか'], ['Where are you from?', 'where you are from', 'あなたがどこの出身か'],
    ['Why is she crying?', 'why she is crying', '彼女がなぜ泣いているのか'], ['How much is this shirt?', 'how much this shirt is', 'このシャツがいくらか'], ['Whose bag is this?', 'whose bag this is', 'これがだれのかばんか'], ['What sport does Tom play?', 'what sport Tom plays', 'トムが何のスポーツをするか']
  ];
  const FRAMES = [['Do you know', '?', 'あなたは〈X〉を知っていますか。'], ["I don't know", '.', '私は〈X〉を知りません。'], ['Please tell me', '.', '〈X〉を教えてください。'], ['Can you tell me', '?', '〈X〉を教えてくれますか。'], ['I wonder', '.', '〈X〉しら。']];
  U['e3-indq'] = function (i, R) {
    const k = i % 4;
    const it = INDQ[Math.floor(i / 4) % INDQ.length];
    const fr = FRAMES[(Math.floor(i / 80) + k) % FRAMES.length];
    const ja = fr[2] === '〈X〉しら。' ? `${it[2].replace(/か$/, '')}かしら。` : fr[2].replace('〈X〉', it[2]);
    const right = `${fr[0]} ${it[1]}${fr[1]}`;
    const direct = it[0].replace(/\?$/, ''); const dlow = direct.charAt(0).toLowerCase() + direct.slice(1);
    const whs = ['where', 'what', 'who', 'when', 'why', 'how', 'whose'];
    const w0 = it[1].split(' ')[0]; const alt = whs.find(x => x !== w0 && x !== 'how' && x !== 'whose') || 'what';
    if (k === 0 || k === 1) {
      return E({ tag: '間接疑問文の語順', mode: k === 0 ? 'choice' : 'any', q: `日本語に合う英文になるように、${BL}に入るものを答えなさい。\n${fr[0]} ${BL}${fr[1]}\n（${ja}）`, a: it[1], ch: uniq([dlow, it[1].replace(w0, alt), dlow.replace(w0, alt)]).filter(x => x !== it[1]), hint: '文の中に疑問文を入れるときは「疑問詞 + 主語 + 動詞」の語順になるよ…do / does / did は使わない…', exp: right });
    }
    if (k === 2) {
      return E({ tag: '間接疑問文への書きかえ', q: `次の2つの文を1つの文にしなさい。\n${fr[0]}${fr[1] === '?' ? ' …?' : ' ….'} ＋ ${it[0]}\n（${ja}）`, a: right, ch: [`${fr[0]} ${dlow}${fr[1]}`, `${fr[0]} ${it[1].replace(w0, alt)}${fr[1]}`, `${fr[0]} ${w0} ${dlow.split(' ').slice(w0.split(' ').length + 1).join(' ')}${fr[1]}`], hint: '疑問詞のあとを「主語 + 動詞」の順にして、文の後ろにつなげよう…', exp: right });
    }
    const tokens = (fr[0] + ' ' + it[1]).split(' ');
    return ORD({ tag: '間接疑問文の語順', ja: `${ja}\n［ ${R.shuffle(tokens.map(low)).join(' / ')} ］`, tokens, end: fr[1], wrongs: [`${fr[0]} ${dlow}${fr[1]}`], hint: '「疑問詞 + 主語 + 動詞」の語順…', exp: right });
  };

  // ================= 長文 =================
  const P2 = [
    { t: `Hi, I'm Mika. I am a junior high school student in Nagano. I have a brother and a sister. My brother, Daiki, is a high school student. He plays baseball every day. My sister, Rina, is ten years old. She likes cats very much. We have two cats. Their names are Momo and Kuro. Momo is white and Kuro is black. I like music. I play the flute in the brass band. Next Sunday, our band will have a concert at the city hall. My family is going to come to the concert. I'm very excited!`,
      q: [['Where does Mika live?', 'In Nagano.', ['In Tokyo.', 'In Osaka.', 'In Kyoto.']], ['How old is Rina?', 'She is ten years old.', ['She is twelve years old.', 'She is fifteen years old.', 'She is eight years old.']], ['What color is Kuro?', 'Black.', ['White.', 'Brown.', 'Gray.']], ['What does Mika play in the band?', 'The flute.', ['The piano.', 'The guitar.', 'The drums.']], ['本文の内容に合うものを選びなさい。', 'ミカのバンドは次の日曜日にコンサートを開く。', ['ダイキはサッカーを毎日している。', 'ミカの家にはネコが3匹いる。', 'ミカの家族はコンサートに来ない。']]] },
    { t: `Tom is from Australia. He is staying with the Sato family in Japan now. Every morning, he gets up at six and walks the family's dog, Hachi. Mrs. Sato makes Japanese breakfast. Tom likes miso soup, but he can't eat natto. After school, Tom practices kendo with Kenta, the Satos' son. Kenta can speak English a little, and Tom can speak Japanese a little. They help each other. This weekend, they are going to visit Kyoto. Tom wants to see old temples there.`,
      q: [['Where is Tom from?', 'Australia.', ['America.', 'Canada.', 'England.']], ['What time does Tom get up?', 'At six.', ['At seven.', 'At five.', 'At eight.']], ['What can\'t Tom eat?', 'Natto.', ['Miso soup.', 'Rice.', 'Fish.']], ['What does Tom practice after school?', 'Kendo.', ['Judo.', 'Soccer.', 'Baseball.']], ['本文の内容に合うものを選びなさい。', 'トムとケンタは今週末に京都へ行く予定だ。', ['ケンタは英語をまったく話せない。', 'トムは毎朝ネコの世話をする。', 'トムは古いお寺に興味がない。']]] },
    { t: `Today is Saturday. It's sunny and warm. Yuta is in the park with his friends. Some boys are playing soccer. Two girls are running around the pond. Yuta and his friend Ryo are sitting under a big tree. Yuta is reading a comic book, and Ryo is listening to music. Ryo's little brother is flying a kite. "Look! The kite is very high!" says Ryo. Yuta looks up. "Wow! Can I fly it, too?" "Sure," says Ryo's brother. They enjoy the afternoon together.`,
      q: [['What day is it today?', 'Saturday.', ['Sunday.', 'Friday.', 'Monday.']], ['What is Yuta doing under the tree at first?', 'He is reading a comic book.', ['He is listening to music.', 'He is playing soccer.', 'He is running.']], ['Who is flying a kite?', "Ryo's little brother.", ['Yuta.', 'Ryo.', 'Two girls.']], ['How is the weather?', 'It is sunny and warm.', ['It is rainy.', 'It is cloudy and cold.', 'It is snowy.']], ['本文の内容に合うものを選びなさい。', 'ユウタはたこをあげたいと思った。', ['リョウは本を読んでいる。', '女の子たちはサッカーをしている。', '今日は雨が降っている。']]] },
    { t: `Ms. Brown is an English teacher at our school. She is from Canada. She came to Japan two years ago. She likes Japanese food very much. Her favorite food is sushi. She can use chopsticks well. On weekends, she often goes to the mountains and takes pictures. She shows her pictures to us in class. They are very beautiful. Next month, she will go back to Canada for a week. We will miss her, but she says, "I'll come back with some presents for you!"`,
      q: [['Where is Ms. Brown from?', 'Canada.', ['Australia.', 'America.', 'China.']], ["What is Ms. Brown's favorite food?", 'Sushi.', ['Tempura.', 'Ramen.', 'Curry.']], ['What does she often do on weekends?', 'She goes to the mountains and takes pictures.', ['She cooks sushi.', 'She teaches English.', 'She plays tennis.']], ['How long will she be in Canada next month?', 'For a week.', ['For a month.', 'For two years.', 'For three days.']], ['本文の内容に合うものを選びなさい。', 'ブラウン先生ははしを上手に使える。', ['ブラウン先生は5年前に日本に来た。', 'ブラウン先生は写真を見せてくれない。', 'ブラウン先生は二度と日本に戻らない。']]] },
    { t: `Ken: Hi, Lisa. What are you doing?\nLisa: Hi, Ken. I'm making a birthday card for my mother.\nKen: That's nice. When is her birthday?\nLisa: It's next Friday. I'm going to make a cake, too.\nKen: Wow! Can you make a cake?\nLisa: Yes, I can. My grandmother taught me. Can you cook, Ken?\nKen: No, I can't. But I can wash the dishes!\nLisa: Ha-ha. Then please come to the party and help me.\nKen: OK!`,
      q: [['What is Lisa making now?', 'A birthday card.', ['A cake.', 'Dinner.', 'A present.']], ["When is Lisa's mother's birthday?", 'Next Friday.', ['Today.', 'Next Sunday.', 'Last Friday.']], ['Who taught Lisa how to make a cake?', 'Her grandmother.', ['Her mother.', 'Ken.', 'Her teacher.']], ['What can Ken do?', 'He can wash the dishes.', ['He can make a cake.', 'He can cook well.', 'He can make cards.']], ['本文の内容に合うものを選びなさい。', 'リサはケンにパーティーを手伝ってほしいと言った。', ['ケンは料理が得意だ。', 'リサはケーキを作れない。', 'リサは父の誕生日カードを作っている。']]] },
    { t: `I'm Aya. I like animals. I have a dog. His name is Shiro. He is three years old. He is big and very friendly. Every evening, I walk with Shiro in the park near my house. Many people walk their dogs there, too. Shiro likes playing with other dogs. On Sundays, my father and I wash Shiro. He doesn't like water, so it is hard work! I want to be an animal doctor in the future. I study science hard every day.`,
      q: [["What is the name of Aya's dog?", 'Shiro.', ['Pochi.', 'Hachi.', 'Kuro.']], ['How old is the dog?', 'Three years old.', ['Two years old.', 'Five years old.', 'One year old.']], ['When does Aya walk her dog?', 'Every evening.', ['Every morning.', 'On Sundays only.', 'After dinner on Saturdays.']], ['What does Aya want to be?', 'An animal doctor.', ['A teacher.', 'A scientist.', 'A pet shop owner.']], ['本文の内容に合うものを選びなさい。', 'シロは水が好きではない。', ['アヤはシロを毎朝散歩させる。', 'シロはほかの犬と遊ぶのがきらいだ。', 'アヤは理科を勉強していない。']]] },
    { t: `Hello, everyone. I'm going to talk about my favorite place. It's the city library. It is near the station. It's a big library. It has about 100,000 books. I often go there after school. I read books about space there. Space is very interesting to me. The library has a study room, too. Many students study there. I usually study there for two hours on Saturdays. Do you have a favorite place? Please tell me about it. Thank you.`,
      q: [["What is the speaker's favorite place?", 'The city library.', ['The station.', 'The park.', 'The school.']], ['Where is it?', 'Near the station.', ['Near the school.', 'In the park.', 'Next to the hospital.']], ['What kind of books does the speaker read there?', 'Books about space.', ['Books about animals.', 'Comic books.', 'Books about history.']], ['How long does the speaker usually study there on Saturdays?', 'For two hours.', ['For one hour.', 'For three hours.', 'For thirty minutes.']], ['本文の内容に合うものを選びなさい。', 'その図書館には学習室がある。', ['その図書館には約1万冊の本がある。', '話し手は日曜日にだけ図書館へ行く。', '話し手は宇宙に興味がない。']]] },
    { t: `Next week, our class will go on a school trip to Hiroshima. We will leave school at seven in the morning. We are going to go there by bus. In Hiroshima, we will visit the Peace Memorial Park. We are going to learn about peace there. After that, we will go to Miyajima. I want to see the big torii. My friend Sho wants to eat famous momiji manju. We will stay at a hotel for one night. I'm going to take a lot of pictures.`,
      q: [['Where will the class go?', 'Hiroshima.', ['Kyoto.', 'Nara.', 'Okinawa.']], ['How will they go there?', 'By bus.', ['By train.', 'By plane.', 'By ship.']], ['What will they learn about at the park?', 'Peace.', ['History of Japan.', 'Animals.', 'English.']], ['What does Sho want to do?', 'He wants to eat momiji manju.', ['He wants to see the big torii.', 'He wants to take pictures.', 'He wants to swim.']], ['本文の内容に合うものを選びなさい。', '生徒たちはホテルに1泊する。', ['生徒たちは夜7時に学校を出発する。', '生徒たちは宮島には行かない。', '話し手は写真をとるつもりはない。']]] },
    { t: `My grandfather lives in a small town in Hokkaido. He has a farm. He grows potatoes and corn. Every summer, I visit him with my family. I help him on the farm. Working on the farm is hard, but I like it. The air is clean and the stars are beautiful at night. My grandfather is seventy years old, but he is very strong. He gets up at four every morning. This summer, I'm going to stay with him for two weeks.`,
      q: [['Where does the grandfather live?', 'In Hokkaido.', ['In Okinawa.', 'In Tokyo.', 'In Kyushu.']], ['What does he grow?', 'Potatoes and corn.', ['Rice and tomatoes.', 'Apples.', 'Flowers.']], ['How old is the grandfather?', 'Seventy years old.', ['Sixty years old.', 'Eighty years old.', 'Fifty years old.']], ['What time does he get up?', 'At four.', ['At six.', 'At five.', 'At seven.']], ['本文の内容に合うものを選びなさい。', '話し手は今年の夏、祖父の家に2週間滞在する予定だ。', ['話し手は冬に祖父を訪ねる。', '祖父は体が弱い。', '農場での仕事は簡単だ。']]] },
    { t: `Emma: What do you usually do on Sundays, Haruto?\nHaruto: I usually play tennis with my father. How about you?\nEmma: I go to the swimming pool. I can swim 500 meters!\nHaruto: That's great! I can't swim well.\nEmma: Really? I can teach you.\nHaruto: Thank you. When can we go?\nEmma: How about this Sunday?\nHaruto: Sorry, I'm going to visit my grandmother this Sunday. How about next Saturday?\nEmma: OK. See you then!`,
      q: [['What does Haruto usually do on Sundays?', 'He plays tennis with his father.', ['He goes swimming.', 'He visits his grandmother.', 'He studies English.']], ['How far can Emma swim?', '500 meters.', ['50 meters.', '100 meters.', '1,000 meters.']], ['What will Haruto do this Sunday?', 'He will visit his grandmother.', ['He will go to the pool.', 'He will play tennis with Emma.', 'He will stay home.']], ['When will they go to the pool?', 'Next Saturday.', ['This Sunday.', 'Next Sunday.', 'Today.']], ['本文の内容に合うものを選びなさい。', 'エマはハルトに水泳を教えると言った。', ['ハルトは泳ぐのが得意だ。', 'エマはテニスが好きだ。', '2人は今週の日曜日にプールへ行く。']]] }
  ];
  const P3 = [
    { t: `Have you ever heard of "food loss"? It means food which can still be eaten but is thrown away. In Japan, about 4.7 million tons of food were wasted in a year. This is a big problem. Many people around the world don't have enough food, but a lot of food is wasted in rich countries. What can we do? First, we should buy only the food we need. Second, we should try to eat everything on our plates. Some stores have started selling food at lower prices before it goes bad. If everyone takes small actions, we can reduce food loss.`,
      q: [['"food loss" とはどういう意味か。', 'まだ食べられるのに捨てられてしまう食べ物', ['くさってしまった食べ物', '海外から輸入された食べ物', '売れ残った野菜だけ']], ['How much food was wasted in Japan in a year?', 'About 4.7 million tons.', ['About 47 tons.', 'About 4.7 thousand tons.', 'About 470 million tons.']], ['筆者が最初にすべきだと言っていることは何か。', '必要な食べ物だけを買うこと', ['食べ物を寄付すること', '店で安く売ること', '外食をやめること']], ['What have some stores started doing?', 'Selling food at lower prices before it goes bad.', ['Selling more food.', 'Closing early.', 'Giving food to animals.']], ['本文の内容に合うものを選びなさい。', '一人ひとりが小さな行動をとれば、食品ロスを減らせる。', ['食品ロスは日本だけの問題だ。', '世界中の人々が十分な食べ物を持っている。', '食べ物を全部食べる必要はない。']]] },
    { t: `Sakura has been playing the piano since she was five. She practices for two hours every day. Last year, she took part in a piano contest. She was very nervous, and she made some mistakes. She didn't win a prize. She was so sad that she wanted to stop playing. Then her teacher said, "Mistakes are a part of learning. The important thing is to keep trying." Sakura started practicing again. This year, she played in the same contest and won second prize. She learned that it is important not to give up.`,
      q: [['When did Sakura start playing the piano?', 'When she was five.', ['When she was ten.', 'Last year.', 'This year.']], ['How long does she practice every day?', 'For two hours.', ['For one hour.', 'For three hours.', 'For thirty minutes.']], ['What happened at the contest last year?', 'She made some mistakes and didn\'t win a prize.', ['She won first prize.', 'She didn\'t play.', 'She won second prize.']], ['先生がサクラに伝えたことは何か。', 'まちがいは学びの一部で、挑戦し続けることが大切だ', ['ピアノをやめたほうがよい', 'もっと短い時間練習すべきだ', 'コンテストに出るべきではない']], ['本文の内容に合うものを選びなさい。', 'サクラは今年のコンテストで2位になった。', ['サクラは去年1位になった。', 'サクラはピアノをやめてしまった。', 'サクラの先生はとても厳しく怒った。']]] },
    { t: `This is a photo of the Golden Pavilion in Kyoto. It was built more than 600 years ago. It is covered with gold, so it is very beautiful. It is visited by many people from all over the world. When I visited it last spring, I met a woman from France. She asked me, "Can you tell me how old this building is?" I couldn't answer well in English. I was sorry. Since then, I have been studying English harder. I want to be a person who can introduce Japanese culture to people from other countries.`,
      q: [['When was the Golden Pavilion built?', 'More than 600 years ago.', ['About 100 years ago.', '60 years ago.', 'Last spring.']], ['Why is it beautiful?', 'Because it is covered with gold.', ['Because it is very old.', 'Because it is big.', 'Because it is near a lake.']], ['Where was the woman from?', 'France.', ['America.', 'China.', 'Italy.']], ['筆者がなりたい人はどんな人か。', '外国の人に日本の文化を紹介できる人', ['フランス語を話せる人', '金閣寺で働く人', '写真家']], ['本文の内容に合うものを選びなさい。', '筆者はその女性の質問にうまく答えられなかった。', ['筆者は去年の秋に金閣寺を訪れた。', '金閣寺を訪れる人は少ない。', '筆者は英語の勉強をやめた。']]] },
    { t: `Do you know what a "universal design" is? It is a design which is easy for everyone to use. For example, some shampoo bottles have small lines on the side. People who can't see well can tell the shampoo from the conditioner by touching them. Also, some buses have floors which are very low, so it is easy for old people and people in wheelchairs to get on. I think universal design is important because it makes life better for many people. I want to make something useful for everyone in the future.`,
      q: [['ユニバーサルデザインとはどんなデザインか。', 'だれにとっても使いやすいデザイン', ['お年寄りだけが使うデザイン', '見た目が美しいデザイン', '値段が安いデザイン']], ['シャンプーの容器の小さな線は何のためにあるか。', 'さわってリンスと区別できるようにするため', ['すべりにくくするため', '量を測るため', 'デザインをおしゃれにするため']], ['Why is it easy for people in wheelchairs to get on some buses?', 'Because their floors are very low.', ['Because the buses are big.', 'Because the buses are slow.', 'Because the drivers help them.']], ['What does the writer want to do in the future?', 'To make something useful for everyone.', ['To be a bus driver.', 'To sell shampoo.', 'To travel abroad.']], ['本文の内容に合うものを選びなさい。', '筆者はユニバーサルデザインが多くの人の生活をよくすると考えている。', ['ユニバーサルデザインは目の不自由な人だけのものだ。', 'バスの床は高いほうが乗りやすい。', '筆者はユニバーサルデザインに反対している。']]] },
    { t: `Ryo: Ms. Green, how long have you lived in Japan?\nMs. Green: For three years. Before that, I lived in London.\nRyo: Which is bigger, London or Tokyo?\nMs. Green: Tokyo is bigger. But I think London is older. There are many old buildings there.\nRyo: I'd like to visit London someday. What should I see there?\nMs. Green: You should see the British Museum. It has many things which were brought from all over the world.\nRyo: That sounds interesting! If I had a lot of money, I would go there next month.\nMs. Green: Ha-ha. Study English hard and save money!`,
      q: [['How long has Ms. Green lived in Japan?', 'For three years.', ['For five years.', 'For one year.', 'Since last month.']], ['Where did she live before she came to Japan?', 'In London.', ['In New York.', 'In Sydney.', 'In Paris.']], ['Ms. Green によると、ロンドンと東京についてどちらが正しいか。', '東京のほうが大きいが、ロンドンのほうが古い', ['ロンドンのほうが大きくて古い', '東京のほうが古い', '2つの都市は同じ大きさだ']], ['What does Ms. Green say Ryo should see?', 'The British Museum.', ['Big Ben.', 'The Tower Bridge.', 'Old castles.']], ['本文の内容に合うものを選びなさい。', 'リョウはお金がたくさんあれば来月ロンドンへ行きたいと思っている。', ['リョウは来月ロンドンへ行く。', 'グリーン先生は東京のほうが古いと思っている。', '大英博物館には日本の物しかない。']]] },
    { t: `Plastic is used in many things around us, like bags, bottles and toys. It is cheap and useful. However, a lot of plastic waste goes into the sea. It is said that there will be more plastic than fish in the sea by 2050 if we don't change. Sea animals sometimes eat plastic because they think it is food. To solve this problem, many countries have started to reduce plastic bags. In Japan, people have had to pay for plastic bags at stores since 2020. I always carry my own bag when I go shopping. Small actions like this can save the sea.`,
      q: [['プラスチックの長所として本文で述べられているものは何か。', '安くて便利なこと', ['軽くてじょうぶなこと', '環境にやさしいこと', '自然に分解されること']], ['What may happen by 2050 if we don\'t change?', 'There will be more plastic than fish in the sea.', ['There will be no plastic in the sea.', 'Fish will eat less food.', 'People will stop using bags.']], ['Why do sea animals sometimes eat plastic?', 'Because they think it is food.', ['Because it tastes good.', 'Because they are hungry.', 'Because people give it to them.']], ['Since when have people in Japan had to pay for plastic bags?', 'Since 2020.', ['Since 2015.', 'Since 2050.', 'Since 2000.']], ['本文の内容に合うものを選びなさい。', '筆者は買い物のときに自分のバッグを持っていく。', ['日本ではレジ袋はいつも無料だ。', 'プラスチックごみの問題は解決した。', '海の生き物はプラスチックを食べない。']]] }
  ];
  function readGen(P, tag) {
    return function (i) {
      const p = P[i % P.length]; const qi = Math.floor(i / P.length) % 5; const q = p.q[qi];
      return E({ tag, passage: p.t, mode: 'choice', q: q[0], a: q[1], ch: q[2], hint: '質問の中のキーワードを本文からさがしてみよう…', exp: `本文に「${q[1].replace(/\.$/, '')}」にあたる内容が書かれているよ。` });
    };
  }
  U['e2-read'] = readGen(P2, '長文読解');
  U['e3-read'] = readGen(P3, '長文読解');

  // ================= 高校入試 =================
  const DIA = [
    ['A: May I help you?\nB: ' + BL, "Yes, please. I'm looking for a T-shirt.", ['No, I may not.', "You're welcome.", 'Yes, I did.'], '店で'],
    ['A: How about going to the movies this Saturday?\nB: ' + BL + " I'm free that day.", "That's a good idea.", ['No, thank you. I am free.', "I'm sorry, I don't.", 'Here you are.'], '誘い'],
    ['A: I have a fever.\nB: ' + BL + ' You should go home.', "That's too bad.", ["That's great.", 'Me, too.', 'Nice to meet you.'], '体調'],
    ['A: Thank you for your help.\nB: ' + BL, "You're welcome.", ['Yes, please.', 'Excuse me.', "That's right."], 'お礼'],
    ['A: Excuse me. ' + BL + '\nB: Go straight and turn left at the second corner.', 'How can I get to the station?', ['What time is it now?', 'Where are you from?', 'How much is it?'], '道案内'],
    ['A: Can I speak to Ken, please?\nB: ' + BL + " He's out now.", "I'm sorry,", ['Of course,', 'Speaking,', 'Hold on,'], '電話'],
    ['A: Would you like some more tea?\nB: ' + BL + " I'm full.", 'No, thank you.', ['Yes, please.', "I'd love to.", 'Sure, here you are.'], '食事'],
    ['A: I lost my umbrella.\nB: ' + BL + ' You can use mine.', "Don't worry.", ['Good job.', "That's nice.", 'See you.'], '気づかい'],
    ['A: How was your trip to Okinawa?\nB: ' + BL + ' The sea was beautiful.', 'It was wonderful.', ['I went by plane.', 'For three days.', 'With my family.'], '感想'],
    ['A: ' + BL + '\nB: It\'s Tuesday.', 'What day is it today?', ['What is the date today?', 'What time is it?', 'How is the weather?'], '曜日'],
    ['A: Shall we eat lunch together?\nB: ' + BL, "Sure. Let's eat in the park.", ['No, you shall not.', 'Yes, I did.', 'I ate it.'], '誘い'],
    ['A: Whose notebook is this?\nB: ' + BL, "It's Yumi's.", ["It's on the desk.", "It's 500 yen.", "It's blue."], '持ち主'],
    ['A: How often do you go to the library?\nB: ' + BL, 'Twice a week.', ['For two hours.', 'By bike.', 'At three.'], '頻度'],
    ['A: Could you open the window?\nB: ' + BL, 'Sure.', ['Yes, I could.', "No, I'm not.", 'You did.'], '依頼'],
    ['A: Have you finished your homework?\nB: ' + BL + " I'll do it after dinner.", 'Not yet.', ['Yes, I have.', 'Already.', 'I did it yesterday.'], '確認'],
    ['A: I passed the test!\nB: ' + BL, 'Congratulations!', ["That's too bad.", "I'm sorry to hear that.", 'Never mind.'], 'お祝い'],
    ['A: What\'s wrong?\nB: ' + BL, "I can't find my key.", ["I'm fine, thank you.", "It's sunny.", "I'm a student."], '困りごと'],
    ['A: Which bus goes to the museum?\nB: ' + BL, 'Take the No. 5 bus.', ['It takes ten minutes.', "It's 200 yen.", 'I like museums.'], '交通'],
    ['A: Do you mind if I sit here?\nB: ' + BL + ' Go ahead.', 'Not at all.', ['Yes, I do.', 'No, please.', 'I mind.'], '許可'],
    ['A: Let\'s play tennis after school.\nB: ' + BL + " I have to go to the dentist.", "Sorry, I can't.", ["Yes, let's.", 'Sounds good.', 'I agree.'], '断り']
  ];
  const VOCAB = [
    [`${BL} is the day after Monday.`, 'Tuesday', ['Sunday', 'Wednesday', 'Thursday']], [`${BL} is the fourth month of the year.`, 'April', ['March', 'May', 'June']], [`We use a ${BL} to cut paper.`, 'pair of scissors', ['pen', 'ruler', 'stapler']], [`A ${BL} is a person who works at a hospital and helps doctors.`, 'nurse', ['pilot', 'farmer', 'cook']],
    [`${BL} is the season between spring and fall.`, 'Summer', ['Winter', 'Autumn', 'Fall']], [`A ${BL} is a place where you can borrow books.`, 'library', ['museum', 'hospital', 'station']], [`My mother's brother is my ${BL}.`, 'uncle', ['aunt', 'cousin', 'grandfather']], [`You use your ${BL} to hear sounds.`, 'ears', ['eyes', 'hands', 'nose']],
    [`The opposite of "difficult" is "${BL}".`, 'easy', ['hard', 'busy', 'heavy']], [`The opposite of "remember" is "${BL}".`, 'forget', ['learn', 'know', 'think']], [`A ${BL} is a large area of water with salt.`, 'sea', ['river', 'lake', 'pond']], [`We have breakfast in the ${BL}.`, 'morning', ['evening', 'night', 'afternoon']],
    [`I was very ${BL}, so I drank a lot of water.`, 'thirsty', ['hungry', 'sleepy', 'cold']], [`It is ${BL} today, so take your umbrella.`, 'rainy', ['sunny', 'hot', 'clear']], [`A ${BL} is a book which tells you the meanings of words.`, 'dictionary', ['diary', 'textbook', 'notebook']], [`${BL} is the first meal of the day.`, 'Breakfast', ['Lunch', 'Dinner', 'Supper']]
  ];
  const NY_E = ['e1-verb', 'e1-prog', 'e1-can', 'e1-pron', 'e1-fut', 'e2-aux', 'e2-conj', 'e2-inf', 'e2-svoo', 'e2-comp', 'e2-perf', 'e3-perfprog', 'e3-pass', 'e3-inf', 'e3-rel', 'e3-subj', 'e3-indq', 'e3-read', 'e2-read'];
  // ---------- 自由英作文（入試・30問） ----------
  // [テーマ, 指示文, 条件, 解答例, 解答例の訳, ヒント]
  const ES = (k, o) => Object.assign({ k }, o || {});
  const THINK = ES('use', { w: ['think', 'thinks', 'thought'], label: '「think」を使う' });
  const BECAUSE = ES('use', { w: ['because'], label: '「because」を使う' });
  const WANTTO = ES('use', { w: ['want to', 'wants to'], label: '「want to」を使う' });
  const ESSAYS = [
    ['好きな季節', 'あなたがいちばん好きな季節と、その理由を英語で書きなさい。', [ES('sent', { n: 5 }), BECAUSE], 'I like summer the best. I have two reasons. First, I can swim in the sea with my friends. Second, summer vacation is long, so I can enjoy many events. I love summer because it is always exciting.', '私は夏がいちばん好きです。理由は2つあります。まず、友達と海で泳げます。次に、夏休みは長いので、たくさんの行事を楽しめます。夏はいつもわくわくするので大好きです。', 'I like 〜 the best. のあとに、First, 〜. Second, 〜. と理由を2つ続けると書きやすいよ…'],
    ['将来の夢', 'あなたの将来の夢について、英語で書きなさい。', [ES('sent', { n: 5 }), WANTTO], 'I want to be a doctor in the future. My grandmother was sick last year. A kind doctor helped her a lot. I want to help many people like him. So I will study science hard every day.', '私は将来、医者になりたいです。去年、祖母が病気になりました。親切なお医者さんがとても助けてくれました。私も彼のように多くの人を助けたいです。だから毎日理科を一生けんめい勉強します。', 'I want to be 〜. で夢を書いて、きっかけや、そのためにすることを足そう…'],
    ['中学校生活の思い出', '中学校生活でいちばんの思い出について、英語で書きなさい。', [ES('sent', { n: 5 }), ES('past', { n: 3 })], 'My best memory is the school trip to Kyoto. We visited many old temples there. I enjoyed eating Japanese sweets with my friends. We also took a lot of pictures. It was a wonderful trip, and I will never forget it.', 'いちばんの思い出は京都への修学旅行です。そこでたくさんの古いお寺を訪れました。友達と和菓子を食べて楽しみました。写真もたくさんとりました。すばらしい旅行で、決して忘れません。', '思い出は過去のことだから、visited / enjoyed / took のような過去形を使おう…'],
    ['休日の過ごし方', 'あなたがふだん休日をどのように過ごしているか、英語で書きなさい。', [ES('sent', { n: 4 }), ES('use', { w: ['usually'], label: '「usually」を使う' })], 'I usually get up at eight on Sundays. In the morning, I play tennis with my brother. After lunch, I read books or watch movies at home. In the evening, I help my mother in the kitchen. I like Sundays because I can relax.', '私はふだん日曜日は8時に起きます。午前中は兄とテニスをします。昼食のあとは家で本を読んだり映画を見たりします。夕方は台所で母を手伝います。リラックスできるので日曜日が好きです。', 'In the morning, 〜. After lunch, 〜. と時間の順に書くとまとまるよ…'],
    ['日本のおすすめの場所', '日本に来る外国人の友達に、おすすめしたい場所を英語で紹介しなさい。', [ES('sent', { n: 5 }), THINK], 'I think you should visit Nara. There are many old temples and shrines in Nara. You can also see a lot of deer in the park. They are very cute and friendly. I think you will have a great time there.', '奈良に行くといいと思います。奈良には古いお寺や神社がたくさんあります。公園ではたくさんのシカも見られます。とてもかわいくて人なつこいです。きっと楽しい時間を過ごせると思います。', 'I think you should visit 〜. で始めて、そこでできることを You can 〜. で書こう…'],
    ['紙の本と電子書籍', '「紙の本」と「電子書籍」のどちらがよいと思うか、理由とともに英語で書きなさい。', [ES('side', { w: ['paper', 'e-book', 'e-books', 'ebook', 'ebooks', 'electronic', 'digital'], label: '紙の本か電子書籍か、どちらかを選ぶ' }), ES('opinion'), ES('reason'), ES('words', { n: 30 })], 'I think paper books are better than e-books. First, paper books are easy on my eyes. Second, I can write notes on the pages when I study. I also like the smell of new books. So I prefer paper books.', '紙の本のほうが電子書籍よりよいと思います。まず、紙の本は目にやさしいです。次に、勉強するときにページにメモを書けます。新しい本のにおいも好きです。だから紙の本のほうが好きです。', 'I think 〜 are better than …. で立場をはっきりさせてから理由を書こう…'],
    ['中学生とスマートフォン', '「中学生がスマートフォンを持つこと」に賛成か反対か、理由とともに英語で書きなさい。', [ES('side', { w: ['agree', 'disagree'], label: '賛成（I agree）か反対（I disagree）かを書く' }), ES('reason'), ES('words', { n: 25 })], 'I agree with this idea. Smartphones are useful when we need help. For example, students can call their parents in an emergency. We can also use them to study English. However, we must not use them for too long.', 'この考えに賛成です。スマートフォンは助けが必要なときに役に立ちます。たとえば、生徒は緊急時に親に電話できます。英語の勉強にも使えます。ただし、長時間使ってはいけません。', 'I agree with this idea. / I disagree with this idea. から書き始めよう…'],
    ['好きな教科', 'あなたの好きな教科と、その理由を英語で書きなさい。', [ES('sent', { n: 5 }), BECAUSE], 'My favorite subject is science. I like it because I can do many experiments. Last week, we made a small car with batteries in class. It was really fun. I want to learn more about science in high school.', '私の好きな教科は理科です。たくさん実験ができるので好きです。先週、授業で電池を使って小さな車を作りました。とても楽しかったです。高校でも理科をもっと学びたいです。', 'My favorite subject is 〜. I like it because 〜. の形が使えるよ…'],
    ['夏休みの予定', '今度の夏休みにしたいことを、英語で書きなさい。', [ES('sent', { n: 4 }), ES('future')], 'I am going to visit my grandparents in Okinawa this summer. They live near a beautiful beach. I will swim in the sea every day. I will also try some local food there. I am looking forward to it.', 'この夏は沖縄の祖父母を訪ねる予定です。祖父母はきれいなビーチの近くに住んでいます。毎日海で泳ぐつもりです。そこで地元の料理も食べてみます。とても楽しみです。', 'これからのことなので、I will 〜. や I am going to 〜. を使おう…'],
    ['朝食は大切か', '「朝食を食べることは大切か」について、あなたの考えを英語で書きなさい。', [ES('sent', { n: 5 }), THINK, ES('reason')], 'I think breakfast is very important. It gives us energy for the day. If we do not eat breakfast, we cannot study well. Also, eating breakfast with my family makes me happy. So I always eat breakfast before school.', '朝食はとても大切だと思います。1日のエネルギーになります。朝食を食べないと、うまく勉強できません。また、家族と朝食を食べるとうれしい気持ちになります。だから私はいつも学校の前に朝食を食べます。', 'I think 〜. で考えを書いて、If we 〜, … で理由を説明してみよう…'],
    ['尊敬する人', 'あなたが尊敬する人について、理由とともに英語で書きなさい。', [ES('sent', { n: 5 }), ES('reason')], 'I respect my father. He works at a hospital as a nurse. He is always kind to his patients. He works hard even when he is tired. I want to be a kind person like him because he makes many people happy.', '私は父を尊敬しています。父は病院で看護師として働いています。患者さんにいつもやさしいです。疲れているときでも一生けんめい働きます。父は多くの人を幸せにするので、私も父のようなやさしい人になりたいです。', 'I respect 〜. のあとは He / She を主語にするから、動詞に s をつけるのを忘れずに…'],
    ['部活動', 'あなたの部活動（または打ちこんでいること）について、英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['club', 'team'], label: '部活動（club / team）について書く' })], 'I am a member of the basketball club. We practice after school five days a week. Our team is not very strong, but we always do our best. Last month, we won our first game. I want to play basketball in high school too.', '私はバスケットボール部に入っています。放課後、週5日練習しています。私たちのチームはあまり強くありませんが、いつもベストをつくしています。先月、初めて試合に勝ちました。高校でもバスケットボールをしたいです。', 'I am a member of the 〜 club. で始めると書きやすいよ…'],
    ['わたしの町', '留学生に、あなたの住んでいる町を英語で紹介しなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['there is', 'there are', "there's"], label: '「There is / There are」を使う' })], 'I live in a small town near the sea. There is a big park in my town. There are many cherry trees in the park. In spring, a lot of people come to see the flowers. Please visit my town someday.', '私は海の近くの小さな町に住んでいます。町には大きな公園があります。公園にはたくさんの桜の木があります。春には多くの人が花を見に来ます。いつか私の町に来てください。', 'There is 〜.（1つ）／There are 〜.（2つ以上）で町にあるものを紹介しよう…'],
    ['環境のためにできること', '環境を守るために、わたしたちにできることを英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['can'], label: '「can」を使う' })], 'We can do many things for the environment. First, we can use our own bags when we go shopping. Second, we can turn off the lights when we leave a room. We can also recycle plastic bottles. Small actions can save the earth.', '環境のためにできることはたくさんあります。まず、買い物のときに自分のバッグを使えます。次に、部屋を出るときに電気を消せます。ペットボトルのリサイクルもできます。小さな行動が地球を救います。', 'We can 〜. を使って、身近にできることを並べてみよう…'],
    ['都会と田舎', '将来、都会と田舎のどちらに住みたいか、理由とともに英語で書きなさい。', [ES('side', { w: ['city', 'country', 'countryside', 'town'], label: '都会（city）か田舎（countryside）かを選ぶ' }), ES('reason'), ES('words', { n: 30 })], 'I want to live in the countryside in the future. The air is clean and the food is fresh there. I can enjoy nature every day. Also, people in the countryside are friendly and kind. That is why I like the countryside better than the city.', '私は将来、田舎に住みたいです。そこは空気がきれいで、食べ物が新鮮です。毎日自然を楽しめます。また、田舎の人は親しみやすくてやさしいです。だから都会より田舎のほうが好きです。', 'I want to live in the 〜. で立場を書いて、That is why 〜. でまとめよう…'],
    ['好きな食べ物', 'あなたの好きな食べ物を紹介し、最後に相手への質問を入れて英語で書きなさい。', [ES('sent', { n: 4 }), ES('ask')], 'My favorite food is curry and rice. My mother often makes it for me on Saturdays. Her curry is a little spicy, but it is very delicious. I sometimes help her cook it. What is your favorite food?', '私の好きな食べ物はカレーライスです。母が土曜日によく作ってくれます。母のカレーは少し辛いけれど、とてもおいしいです。ときどき料理を手伝います。あなたの好きな食べ物は何ですか。', '最後に What is your favorite food? のような質問を入れよう…'],
    ['最近うれしかったこと', '最近あったうれしかったことについて、英語で書きなさい。', [ES('sent', { n: 5 }), ES('past', { n: 3 })], 'Last Sunday, I had a happy day. It was my birthday. My family had a party for me at home. My sister gave me a nice watch. I was very glad, and I said thank you to everyone.', 'この前の日曜日はうれしい日でした。私の誕生日だったのです。家族が家でパーティーを開いてくれました。姉はすてきな腕時計をくれました。とてもうれしくて、みんなにありがとうと言いました。', 'had / was / gave など、不規則動詞の過去形に気をつけよう…'],
    ['宿題は必要か', '「宿題は必要か」について、あなたの考えを英語で書きなさい。', [ES('sent', { n: 5 }), THINK, ES('reason')], 'I think homework is necessary for students. We can review what we learned in class. If we do homework every day, we can remember things well. It also helps us make a habit of studying. So I think homework is good for us.', '宿題は生徒に必要だと思います。授業で学んだことを復習できます。毎日宿題をすれば、よく覚えられます。勉強の習慣をつける助けにもなります。だから宿題は私たちにとってよいものだと思います。', 'I think 〜. で始めて、最後に So I think 〜. でもう一度まとめよう…'],
    ['大切な友達', 'あなたの大切な友達について、英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['friend', 'friends'], label: '「friend」を使う' })], 'I want to tell you about my best friend, Yuki. We have been friends since we were six years old. She is very kind and funny. When I was sad, she listened to me. I am happy to have a friend like her.', '親友のユキについて話したいと思います。私たちは6才のときから友達です。彼女はとてもやさしくておもしろいです。私が悲しいとき、話を聞いてくれました。彼女のような友達がいてうれしいです。', '友達がどんな人か（She is 〜.）と、思い出（When I was 〜, she …）を書こう…'],
    ['修学旅行で行きたい場所', '修学旅行で行きたい場所と、そこでしたいことを英語で書きなさい。', [ES('sent', { n: 5 }), WANTTO], 'I want to go to Hokkaido on our school trip. I have never been there. I want to see the beautiful nature and eat fresh seafood. In winter, we can enjoy skiing there. I hope my dream will come true.', '修学旅行で北海道に行きたいです。一度も行ったことがありません。美しい自然を見て、新鮮な海産物を食べたいです。冬にはスキーも楽しめます。夢がかなうといいなと思います。', 'I want to go to 〜. I want to 〜 there. の形で書こう…'],
    ['犬とねこ', '犬とねこのどちらが好きか、比較の表現を使って英語で書きなさい。', [ES('sent', { n: 5 }), ES('comp')], 'I like dogs better than cats. Dogs are more friendly than cats. I can walk with my dog in the park every morning. My dog always waits for me at the door. Dogs are the best pets for me.', '私はねこより犬が好きです。犬はねこより人なつこいです。毎朝、公園で犬と散歩ができます。私の犬はいつも玄関で私を待っています。犬は私にとって最高のペットです。', 'I like A better than B. や the best を使ってみよう…'],
    ['わたしの宝物', 'あなたの宝物について、理由とともに英語で書きなさい。', [ES('sent', { n: 5 }), ES('reason')], 'My treasure is an old baseball glove. My father bought it for me when I was ten. I have used it for five years. When I use it, I remember the games with my father. I will keep it forever because it is special to me.', '私の宝物は古い野球のグローブです。10才のときに父が買ってくれました。5年間使っています。使うと父との試合を思い出します。私にとって特別なので、ずっと大切にします。', 'My treasure is 〜. で始めて、手に入れたときのことを過去形で書こう…'],
    ['行ってみたい国', '行ってみたい国と、そこでしたいことを英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['would like to', "'d like to", 'want to'], label: '「want to / would like to」を使う' })], 'I would like to visit Australia someday. I want to see kangaroos and koalas there. I am also interested in the beautiful beaches. I want to talk with people in English. I am sure it will be a great experience.', 'いつかオーストラリアに行ってみたいです。そこでカンガルーやコアラを見たいです。美しいビーチにも興味があります。英語で人と話したいです。きっとすばらしい経験になると思います。', 'I would like to visit 〜. はていねいな「〜したい」だよ…'],
    ['ALTの先生へのメッセージ', 'お世話になった ALT の先生に、感謝の気持ちを英語で書きなさい。', [ES('sent', { n: 4 }), ES('use', { w: ['thank you', 'thanks'], label: '「Thank you」を使う' })], 'Thank you for teaching us English for two years. Your classes were always fun. I liked your stories about your country very much. Now I like English more than before. Please come back to Japan again.', '2年間英語を教えてくださってありがとうございました。先生の授業はいつも楽しかったです。先生の国の話がとても好きでした。今は前より英語が好きです。また日本に来てください。', 'Thank you for 〜ing. で「〜してくれてありがとう」と言えるよ…'],
    ['制服は必要か', '「中学校に制服は必要か」について、あなたの考えと理由を英語で書きなさい。', [ES('side', { w: ['agree', 'disagree', 'necessary', 'need', 'needed'], label: '必要か必要でないか、立場を書く' }), ES('opinion'), ES('reason'), ES('words', { n: 30 })], 'I think school uniforms are necessary. First, we do not have to think about what to wear every morning. Second, uniforms make students feel like members of the same school. For these reasons, I agree that students should wear uniforms.', '学校の制服は必要だと思います。まず、毎朝何を着るか考えなくてすみます。次に、制服を着ると同じ学校の仲間だと感じられます。これらの理由から、生徒は制服を着るべきだという考えに賛成です。', 'First, 〜. Second, 〜. For these reasons, 〜. の型を使うと書きやすいよ…'],
    ['英語を勉強する理由', 'あなたが英語を勉強する理由を、英語で書きなさい。', [ES('sent', { n: 5 }), BECAUSE], 'I study English hard because I want to work abroad in the future. English is used in many countries. If I can speak English, I can make friends all over the world. I also want to read books written in English. Learning English is fun for me.', '将来海外で働きたいので、英語を一生けんめい勉強しています。英語は多くの国で使われています。英語が話せれば、世界中に友達ができます。英語で書かれた本も読みたいです。英語を学ぶのは楽しいです。', 'I study English because 〜. の形で書き始めよう…'],
    ['家の手伝い', 'あなたが家でしている手伝いについて、英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['every day', 'sometimes', 'usually', 'often', 'always'], label: '頻度を表す語（every day / sometimes など）を使う' })], 'I help my family at home every day. I wash the dishes after dinner. On weekends, I sometimes clean the bathroom. My mother says thank you to me every time. I am glad that I can help my family.', '私は毎日家で家族の手伝いをしています。夕食のあとにお皿を洗います。週末にはときどきおふろのそうじをします。母は毎回ありがとうと言ってくれます。家族の手伝いができてうれしいです。', 'sometimes / usually / always は一般動詞の前に置くよ…'],
    ['住んでみたい国', '将来住んでみたい国と、その理由を英語で書きなさい。', [ES('sent', { n: 5 }), ES('use', { w: ['want to live', 'wants to live', 'would like to live'], label: '「want to live」を使う' }), ES('reason')], 'I want to live in Canada in the future. Canada has a lot of beautiful nature. I like mountains and lakes, so I want to see them every day. People there speak English and French. I want to live there because I can learn two languages.', '私は将来カナダに住みたいです。カナダには美しい自然がたくさんあります。山や湖が好きなので、毎日見たいです。そこの人々は英語とフランス語を話します。2つの言語を学べるので、そこに住みたいです。', 'I want to live in 〜. のあと、その国のよいところを書こう…'],
    ['インターネットのよい点・悪い点', 'インターネットのよい点と悪い点を、それぞれ英語で書きなさい。', [ES('use', { w: ['good', 'useful', 'helpful', 'convenient'], label: 'よい点を書く（useful など）' }), ES('use', { w: ['bad', 'problem', 'problems', 'dangerous', 'not true'], label: '悪い点を書く（bad など）' }), ES('words', { n: 30 })], 'The Internet is very useful in our lives. We can get a lot of information quickly. We can also talk with people all over the world. However, there are some bad points too. Some information on the Internet is not true, so we have to be careful.', 'インターネットは私たちの生活でとても役に立ちます。たくさんの情報をすばやく得られます。世界中の人と話すこともできます。しかし、悪い点もあります。インターネットの情報には正しくないものもあるので、気をつけなければなりません。', 'よい点のあとに However, 〜. で悪い点を続けよう…'],
    ['10年後の自分へ', '10年後の自分にあてた手紙を、英語で書きなさい。', [ES('sent', { n: 5 }), ES('future')], 'Dear me in ten years, how are you? I will be twenty-five years old then. I hope you are working as a teacher. Are you still playing the piano every day? I will do my best to make my dream come true.', '10年後の私へ、元気ですか。そのとき私は25才です。先生として働いているといいな。今も毎日ピアノをひいていますか。夢をかなえるためにベストをつくします。', 'I will be 〜 years old. のように will を使って未来のことを書こう…']
  ];
  function essayQ(k) {
    const e = ESSAYS[k % ESSAYS.length];
    const q = { w: 'essay', mode: 'essay', inp: 'en', tag: '入試：自由英作文', conds: e[2], a: e[3], hint: e[5], exp: '【解答例の訳】' + e[4] };
    const labels = SG.essay ? SG.essay.condLabels(q) : [];
    q.q = `【自由英作文】${e[0]}\n${e[1]}\n【条件】${labels.map((l, n) => '①②③④⑤'[n] + l).join('　')}\n※ 条件をすべて満たし、正確度（文法・つづり）が80%以上で正解`;
    return q;
  }

  U['e-nyushi'] = function (i, R) {
    if (i >= 200 && i < 200 + ESSAYS.length) return essayQ(i - 200);
    const k = i % 5;
    if (k === 0) { const d = DIA[Math.floor(i / 5) % DIA.length]; return E({ tag: '入試：会話文', mode: 'choice', q: `会話が成り立つように、${BL}に入る最も適切なものを選びなさい。（${d[3]}）\n${d[0]}`, a: d[1], ch: d[2], hint: '空所のあとの文と自然につながるものを選ぼう…', exp: d[0].replace(BL, d[1]) }); }
    if (k === 1) { const v = VOCAB[Math.floor(i / 5) % VOCAB.length]; return E({ tag: '入試：語彙', q: `${BL}に入る適切な語を答えなさい。\n${v[0]}`, a: v[1], ch: v[2], hint: '英語の説明をよく読んで、何のことか考えよう…', exp: v[0].replace(BL, v[1]) }); }
    const src = NY_E[(i * 3 + Math.floor(i / NY_E.length)) % NY_E.length];
    const q = U[src](i * 5 + 2, R);
    q.tag = '入試：' + (SG.UNIT_NAMES && SG.UNIT_NAMES[src] ? SG.UNIT_NAMES[src] : q.tag);
    return q;
  };

  SG.engGen = Object.assign(SG.engGen || {}, U);
})(SG);

/* Study Go — 英語リスニングテスト（英語の「特別」）
   中学生チャレンジテスト・公立高校入試の英語リスニング（絵を選ぶ・応答を選ぶ・会話と質問・放送／スピーチ）
   の形を参考に、この単元用に新しく書いた20題（25問）。音声（会話と質問）を聞いて、ア〜エから答えを選ぶ。
   質問（Question）は音声だけで読み、画面には答えたあとに表示する。
   item: { part, title, q（指示）, fig, lines: [[話す人, 'f'|'m', 英文]], qs: [{ ask, kind, ch, pics, names, a, exp }], hint }
   kind: 'text'（英文の選択肢）・'pic'（絵の選択肢 pics）・'mark'（図の中のア〜エ） */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const K = ['ア', 'イ', 'ウ', 'エ'];
  const r1 = v => Math.round(v * 10) / 10;
  const T = (x, y, s, cls, a) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${a || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  const W = (vb, body, label, cls) => `<svg class="fig-svg ${cls || 'lsn-fig'}" viewBox="${vb.join(' ')}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // ---------- 選択肢の絵 ----------
  const ICONS = {
    cap: ['帽子', '<path d="M26,46 a22,22 0 0 1 44,0 z" class="spk-icf"/><path d="M22,46 H80 q3,7 -6,7 H28 q-6,0 -6,-7 z" class="spk-icf"/><path d="M48,25 V46" class="spk-ic" style="stroke-width:1.4"/><circle cx="48" cy="23" r="2.6" class="spk-ic"/>'],
    tshirt: ['Tシャツ', '<path d="M37,14 L26,19 L15,31 L24,40 L31,34 V62 H65 V34 L72,40 L81,31 L70,19 L59,14 Q48,25 37,14 Z" class="spk-icf"/><path d="M41,44 h14" class="spk-ic" style="stroke-width:1.6"/>'],
    watch: ['腕時計', '<rect x="39" y="5" width="18" height="62" rx="5" class="spk-icf"/><circle cx="48" cy="36" r="17" class="lsn-face"/><path d="M48,36 V25 M48,36 L56,41" class="spk-ic"/>'],
    umbrella: ['かさ', '<path d="M16,38 Q48,4 80,38 Q72,32 64,38 Q56,32 48,38 Q40,32 32,38 Q24,32 16,38 Z" class="spk-icf"/><path d="M48,38 V60 q0,6 -6,6 q-5,0 -5,-5" class="spk-ic"/><path d="M48,15 V9" class="spk-ic"/>']
  };
  function icon(p) { const [nm, b] = ICONS[p]; return W([0, 0, 96, 72], b, nm, 'lsn-pic'); }
  // 時計 'HH:MM'
  function clock(hm) {
    const [h, m] = hm.split(':').map(Number); const cx = 48, cy = 38, R = 30;
    let b = `<circle cx="${cx}" cy="${cy}" r="${R}" class="lsn-face"/>`;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = k % 3 ? 26 : 23; b += `<path d="M${r1(cx + Math.sin(a) * r0)},${r1(cy - Math.cos(a) * r0)} L${r1(cx + Math.sin(a) * 28)},${r1(cy - Math.cos(a) * 28)}" class="lsn-tick"/>`; }
    [[12, 0], [3, 1], [6, 2], [9, 3]].forEach(([n, k]) => { const a = k * Math.PI / 2; b += T(cx + Math.sin(a) * 17, cy - Math.cos(a) * 17, String(n), 'ft lsn-cn'); });
    const ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
    b += `<path d="M${cx},${cy} L${r1(cx + Math.sin(ah) * 13)},${r1(cy - Math.cos(ah) * 13)}" class="lsn-hh"/><path d="M${cx},${cy} L${r1(cx + Math.sin(am) * 22)},${r1(cy - Math.cos(am) * 22)}" class="lsn-mh"/><circle cx="${cx}" cy="${cy}" r="2.6" class="lsn-pin"/>`;
    return W([0, 0, 96, 76], b, `${h}時${m ? m + '分' : ''}をさす時計`, 'lsn-pic');
  }
  // 横棒グラフ（修学旅行でしたいこと）
  const BAR_L = ['お寺', '買い物', '食べ物', 'ショー'];
  function bars(v) {
    let b = `<path d="M50,4 V88" class="lsn-ax"/>`;
    v.forEach((n, i) => {
      const y = 8 + i * 21, w = n * 6.4;
      b += T(44, y + 6.5, BAR_L[i], 'ft lsn-bl', 'end') + `<rect x="50" y="${y}" width="${w}" height="13" rx="3" class="lsn-bar"/>` + T(55 + w, y + 6.5, String(n), 'ft lsn-bl', 'start');
    });
    return W([0, 0, 150, 92], b, 'グラフ：' + v.map((n, i) => `${BAR_L[i]} ${n}人`).join('、'), 'lsn-pic lsn-graph');
  }
  // 天気（午前・午後）
  const wSun = (x, y) => { let b = `<circle cx="${x}" cy="${y}" r="7" class="spk-sun"/>`; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b += `<path d="M${r1(x + Math.cos(a) * 10)},${r1(y + Math.sin(a) * 10)} L${r1(x + Math.cos(a) * 13)},${r1(y + Math.sin(a) * 13)}" class="spk-ray"/>`; } return b; };
  const wCloud = (x, y) => `<path d="M${x - 13},${y + 6} h26 a6,6 0 0 0 0,-12 a9,9 0 0 0 -16,-3 a6,6 0 0 0 -10,15 z" class="spk-cloud"/>`;
  const wRain = (x, y) => wCloud(x, y - 4) + [-7, 0, 7].map(d => `<path d="M${x + d},${y + 7} l-2.5,6" class="spk-drop"/>`).join('');
  const WX = { sun: wSun, cloud: wCloud, rain: wRain }, WXN = { sun: '晴れ', cloud: 'くもり', rain: '雨' };
  function weather(v) {
    const [am, pm] = v;
    const b = `<path d="M48,8 V58" class="lsn-ax"/>` + WX[am](25, 30) + WX[pm](71, 30) + T(25, 62, '午前', 'ft lsn-cn') + T(71, 62, '午後', 'ft lsn-cn');
    return W([0, 0, 96, 72], b, `午前 ${WXN[am]}・午後 ${WXN[pm]}`, 'lsn-pic');
  }
  // ネコのいる場所
  const cat = (x, y) => `<g class="lsn-cat"><ellipse cx="${x}" cy="${y - 7}" rx="7" ry="7.5"/><circle cx="${x}" cy="${y - 17}" r="5.6"/><path d="M${x - 5.2},${y - 19} l1,-7 l4.4,4.6 z M${x + 5.2},${y - 19} l-1,-7 l-4.4,4.6 z"/><path d="M${x + 6},${y - 2} q9,0 7,-10" class="lsn-tail"/></g>`;
  const table = () => `<rect x="16" y="33" width="64" height="6" rx="2" class="spk-icf"/><path d="M22,39 V64 M74,39 V64" class="spk-ic"/>`;
  const box = (x0) => `<rect x="${x0}" y="44" width="36" height="20" rx="2" class="spk-icf"/><path d="M${x0},44 l-6,-6 M${x0 + 36},44 l6,-6" class="spk-ic" style="stroke-width:1.6"/>`;
  const CATS = {
    on: ['テーブルの上', () => table() + cat(48, 33)],
    under: ['テーブルの下', () => table() + cat(48, 64)],
    inbox: ['箱の中', () => cat(48, 56) + box(30)],
    bybox: ['箱のとなり', () => box(16) + cat(72, 64)]
  };
  function catPic(v) { const [nm, f] = CATS[v]; return W([0, 0, 96, 72], `<path d="M6,64.5 H90" class="lsn-ax"/>` + f(), 'ネコが' + nm + 'にいる絵', 'lsn-pic'); }
  const PIC = { icon, clock, bars, weather, cat: catPic };

  // ---------- 問題の図 ----------
  // 町の地図（道案内）
  function town() {
    const rd = 'lsn-road';
    let b = `<rect x="2" y="2" width="316" height="232" rx="10" class="spk-panel"/>`;
    b += `<rect x="146" y="8" width="28" height="200" class="${rd}"/><rect x="8" y="56" width="304" height="24" class="${rd}"/><rect x="8" y="132" width="304" height="24" class="${rd}"/>`;
    b += `<path d="M160,12 V204" class="lsn-cl"/><path d="M12,68 H308 M12,144 H308" class="lsn-cl"/>`;
    const bld = (x, y, w, h, s, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls || 'spk-room'}"/>` + T(x + w / 2, y + h / 2, s, cls === 'lsn-mk' ? 'ft lsn-mt' : 'ft spk-rm');
    // 2つ目の角（上の通り）
    b += bld(80, 14, 60, 38, 'エ', 'lsn-mk') + bld(14, 14, 60, 38, 'Cafe');
    b += bld(180, 14, 60, 38, '', 'spk-room') + `<path d="M210,24 v14 M203,31 h14" class="lsn-cross"/>` + T(210, 45, 'Hospital', 'ft spk-rm');
    b += bld(246, 14, 60, 38, 'ア', 'lsn-mk');
    b += bld(180, 86, 60, 40, 'イ', 'lsn-mk') + bld(246, 86, 60, 40, 'Bookstore');
    b += `<rect x="14" y="86" width="126" height="40" rx="4" class="lsn-park"/>` + T(77, 106, 'Park', 'ft spk-rm');
    // 1つ目の角（下の通り）
    b += bld(180, 162, 60, 40, 'ウ', 'lsn-mk') + bld(246, 162, 60, 40, 'Bank');
    b += bld(110, 210, 100, 22, 'Station', 'spk-room');
    b += `<circle cx="160" cy="194" r="6" class="spk-here"/>` + T(140, 190, 'You are here', 'ft spk-rm', 'end') + `<path d="M160,186 V170" class="lsn-arw"/><path d="M155,175 L160,168 L165,175" class="lsn-arw"/>`;
    return W([0, 0, 320, 236], b, '地図：駅（現在地）から北へのびる道に、角が2つある。2つ目の角の右側の手前に Hospital、その右どなりにア。2つ目の角の右側の向かいにイ。1つ目の角を右に曲がった右側にウ。2つ目の角の左側にエ（となりに Cafe）。', 'lsn-fig');
  }
  // バスの時刻表
  function bus() {
    let b = `<rect x="2" y="2" width="316" height="128" rx="10" class="spk-panel"/>` + T(160, 20, 'Bus Timetable', 'ft spk-mt');
    b += T(160, 41, 'Minami Station → Sakura Park', 'ft spk-mi');
    b += `<rect x="20" y="56" width="280" height="64" rx="6" class="spk-room"/><path d="M76,56 V120 M20,88 H300" class="lsn-tl"/>`;
    b += T(48, 72, '9', 'ft lsn-big') + T(48, 104, '10', 'ft lsn-big');
    ['00', '20', '40'].forEach((m, k) => { b += T(118 + k * 72, 72, m, 'ft lsn-big'); });
    b += T(118, 104, '00', 'ft lsn-big') + T(190, 104, '20', 'ft lsn-big') + T(262, 104, '40', 'ft lsn-big');
    return W([0, 0, 320, 132], b, 'バスの時刻表（Minami Station から Sakura Park 行き）：9時 00分・20分・40分、10時 00分・20分・40分', 'lsn-fig');
  }
  // カレンダー（2週間・今日は12日の木曜日）
  function cal() {
    const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], cw = 43, x0 = 9.5;
    const MK = { 14: 'イ', 15: 'ウ', 16: 'エ', 17: 'ア' };
    let b = `<rect x="2" y="2" width="316" height="160" rx="10" class="spk-panel"/>` + T(160, 18, 'June', 'ft spk-mt');
    D.forEach((d, i) => { b += T(x0 + i * cw + cw / 2, 40, d, 'ft lsn-cn' + (i === 0 ? ' lsn-red' : '')); });
    [8, 15].forEach((st, r) => {
      for (let i = 0; i < 7; i++) {
        const n = st + i, x = x0 + i * cw, y = 50 + r * 54, today = n === 12, hol = i === 0 || n === 16;
        b += `<rect x="${x + 1}" y="${y}" width="${cw - 2}" height="50" rx="5" class="${today ? 'spk-today' : 'spk-room'}"/>`;
        b += T(x + 7, y + 10, String(n), 'ft lsn-dn' + (hol ? ' lsn-red' : ''), 'start');
        if (today) b += T(x + cw / 2, y + 34, 'Today', 'ft lsn-cn');
        if (n === 16) b += T(x + cw / 2, y + 42, 'Holiday', 'ft lsn-hd');
        if (MK[n]) b += `<rect x="${x + cw / 2 - 11}" y="${y + 17}" width="22" height="${n === 16 ? 18 : 24}" rx="5" class="lsn-mk"/>` + T(x + cw / 2, y + (n === 16 ? 26 : 29), MK[n], 'ft lsn-mt');
      }
    });
    return W([0, 0, 320, 164], b, 'カレンダー：6月。今日は12日（木）。14日（土）がイ、15日（日）がウ、16日（月・祝日 Holiday）がエ、17日（火）がア。', 'lsn-fig');
  }
  // 文房具の値段
  function price() {
    const L = [['Notebook', 150], ['Pen', 100], ['Eraser', 80], ['Pencil', 60]];
    let b = `<rect x="2" y="2" width="316" height="100" rx="10" class="spk-panel"/>` + T(160, 20, 'School Shop', 'ft spk-mt');
    L.forEach(([n, v], i) => {
      const x = i % 2 ? 170 : 18, y = 50 + Math.floor(i / 2) * 30;
      b += T(x, y, n, 'ft spk-mi', 'start') + `<path d="M${x + 62},${y + 4} H${x + 82}" class="spk-dot"/>` + T(x + 132, y, `${v} yen`, 'ft spk-mi', 'end');
    });
    return W([0, 0, 320, 104], b, '値段：Notebook 150円、Pen 100円、Eraser 80円、Pencil 60円', 'lsn-fig');
  }
  SG.fig.ext = Object.assign(SG.fig.ext || {}, { 'lsn-town': town, 'lsn-bus': bus, 'lsn-cal': cal, 'lsn-price': price });

  // ---------- 問題 ----------
  const PART = { A: 'Part A 絵・図を選ぶ', B: 'Part B 応答を選ぶ', C: 'Part C 会話と質問', D: 'Part D 放送・スピーチ' };
  const QA = '会話を聞いて、質問の答えとして最も適しているものを、ア〜エから1つ選びなさい。';
  const ITEMS = [
    {
      part: 'A', title: '誕生日のプレゼント', q: QA,
      lines: [
        ['Yuki', 'f', "Hi, Tom. I'm looking for a birthday present for my brother."],
        ['Tom', 'm', 'How about a cap? This one is cool.'],
        ['Yuki', 'f', 'He already has a lot of caps.'],
        ['Tom', 'm', 'Then how about this watch?'],
        ['Yuki', 'f', "It's nice, but it's too expensive for me. Oh, look at this T-shirt. He goes running every morning. This is good for running."],
        ['Tom', 'm', "That's a good idea. I'm sure he'll like it."]
      ],
      qs: [{ ask: 'What will Yuki buy for her brother?', kind: 'pic', pics: [['icon', 'cap'], ['icon', 'tshirt'], ['icon', 'watch'], ['icon', 'umbrella']], names: ['帽子', 'Tシャツ', '腕時計', 'かさ'], a: 1,
        exp: '帽子は「もうたくさん持っている」、腕時計は「高すぎる」。最後に **This is good for running.** と言って T シャツに決めているよ。' }],
      hint: 'いくつかの物が出てくるよ。but や Then のあとで、気持ちがどう変わるかに注目しよう…'
    },
    {
      part: 'A', title: '待ち合わせの時間', q: QA,
      lines: [
        ['Ken', 'm', 'Emma, shall we go to the zoo this Saturday?'],
        ['Emma', 'f', 'Sure. What time shall we meet?'],
        ['Ken', 'm', 'How about nine thirty at the station?'],
        ['Emma', 'f', 'Sorry, I have a piano lesson until ten. And it takes thirty minutes from my house to the station.'],
        ['Ken', 'm', 'I see. Then shall we meet at eleven?'],
        ['Emma', 'f', 'OK. See you at eleven at the station.']
      ],
      qs: [{ ask: 'What time will Ken and Emma meet at the station?', kind: 'pic', pics: [['clock', '9:30'], ['clock', '10:00'], ['clock', '10:30'], ['clock', '11:00']], names: ['9時30分', '10時', '10時30分', '11時'], a: 3,
        exp: 'ピアノのレッスンが **10時まで**、家から駅まで **30分** かかる。ケンが **eleven（11時）** と言い直して、エマも OK と答えているよ。' }],
      hint: '時刻がいくつも出てくるよ。最後に2人が決めた時刻はどれかな…'
    },
    {
      part: 'A', title: '道案内', q: QA, fig: { t: 'lsn-town' },
      lines: [
        ['Ms. Brown', 'f', 'Excuse me. Could you tell me the way to the post office?'],
        ['Daiki', 'm', 'Sure. Go straight along this street and turn right at the second corner.'],
        ['Ms. Brown', 'f', 'Turn right at the second corner?'],
        ['Daiki', 'm', "Yes. Then you'll see a hospital on your left. The post office is next to it."],
        ['Ms. Brown', 'f', 'Thank you very much.']
      ],
      qs: [{ ask: 'Where is the post office?', kind: 'mark', a: 0,
        exp: '現在地（You are here）から北へまっすぐ進み、**2つ目の角を右** に曲がる。**左側に病院（hospital）** があり、郵便局はその **となり（next to it）** だからア。' }],
      hint: 'You are here から、地図の上を指でたどりながら聞いてみよう。何番目の角を、どちらに曲がるかな…'
    },
    {
      part: 'A', title: '明日の天気', q: QA,
      lines: [
        ['Mother', 'f', 'Ken, you have a baseball game tomorrow afternoon, right?'],
        ['Ken', 'm', 'Yes. What will the weather be like tomorrow?'],
        ['Mother', 'f', 'The TV said it will be cloudy in the morning. And it will start to rain in the afternoon.'],
        ['Ken', 'm', 'Oh, no. I hope the weather news is wrong.']
      ],
      qs: [{ ask: "Which picture shows tomorrow's weather?", kind: 'pic', pics: [['weather', ['sun', 'rain']], ['weather', ['cloud', 'sun']], ['weather', ['rain', 'cloud']], ['weather', ['cloud', 'rain']]], names: ['午前 晴れ・午後 雨', '午前 くもり・午後 晴れ', '午前 雨・午後 くもり', '午前 くもり・午後 雨'], a: 3,
        exp: '**cloudy in the morning**（午前はくもり）、**start to rain in the afternoon**（午後は雨が降りはじめる）だから エ。' }],
      hint: '午前（morning）と午後（afternoon）の天気を、それぞれメモしよう…'
    },
    {
      part: 'A', title: 'ネコはどこ？', q: QA,
      lines: [
        ['Emi', 'f', 'Dad, where is Kuro? I want to give him some food.'],
        ['Father', 'm', 'He was sleeping in the box this morning.'],
        ['Emi', 'f', "He isn't in the box now. And he isn't on the table."],
        ['Father', 'm', "Look. He's under the table."],
        ['Emi', 'f', "Oh, you're right. Kuro, come here!"]
      ],
      qs: [{ ask: 'Where was Kuro when Emi found him?', kind: 'pic', pics: [['cat', 'on'], ['cat', 'under'], ['cat', 'inbox'], ['cat', 'bybox']], names: ['テーブルの上', 'テーブルの下', '箱の中', '箱のとなり'], a: 1,
        exp: '朝は **in the box**（箱の中）にいたけれど、今は箱の中にもテーブルの上にもいない。お父さんが **He\'s under the table.**（テーブルの下）と言っているよ。' }],
      hint: 'in（中）・on（上）・under（下）を聞き分けよう。「今」どこにいるかが大事…'
    },
    {
      part: 'A', title: '博物館に行く日', q: '会話を聞いて、質問の答えとして最も適しているものを、カレンダーのア〜エから1つ選びなさい。今日は12日（木）です。', fig: { t: 'lsn-cal' },
      lines: [
        ['Tom', 'm', 'Aya, shall we go to the science museum this weekend?'],
        ['Aya', 'f', "I'd like to, but I have a tennis match on Saturday. And on Sunday, I'm going to visit my grandmother."],
        ['Tom', 'm', "Then how about next Monday? It's a holiday."],
        ['Aya', 'f', 'Sorry, the museum is closed on Mondays. How about the next day? We can go there after school.'],
        ['Tom', 'm', "OK. Let's go on that day."]
      ],
      qs: [{ ask: 'When will Tom and Aya go to the museum?', kind: 'mark', a: 0,
        exp: '土曜日はテニスの試合、日曜日はおばあさんの家、月曜日（祝日）は博物館が休み。**the next day**（その次の日）＝ **17日の火曜日** だから ア。' }],
      hint: '土曜・日曜・月曜がだめな理由をそれぞれ聞き取ろう。the next day は「次の日」だよ…'
    },
    {
      part: 'B', title: '朝の会話', q: '会話を聞いて、Lucy の最後の言葉に続く Ken の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Lucy', 'f', 'Ken, you look tired this morning.'],
        ['Ken', 'm', 'Yes. I studied until late last night.'],
        ['Lucy', 'f', 'Oh, really? What did you study?']
      ],
      qs: [{ ask: 'What will Ken say next?', kind: 'text', ch: ['I studied for three hours.', 'Yes, I studied very hard.', 'Math. We have a test today.', 'At the library.'], a: 2,
        exp: '**What**（何を）勉強したかを聞かれているので、教科を答えている **Math.** が正解。ア は時間（How long）、イ は Yes/No、エ は場所（Where）への答えだね。' }],
      hint: '最後の質問の最初の1語（疑問詞）を聞きのがさないようにしよう…'
    },
    {
      part: 'B', title: 'お店で', q: '会話を聞いて、店員の最後の言葉に続く Taro の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Clerk', 'f', 'May I help you?'],
        ['Taro', 'm', "Yes, please. I'm looking for a bag for school."],
        ['Clerk', 'f', "How about this black one? It's the most popular."]
      ],
      qs: [{ ask: 'What will Taro say next?', kind: 'text', ch: ['Nice. How much is it?', 'I bought it last week.', "Yes, it's my bag.", "You're welcome."], a: 0,
        exp: '店員にすすめられたかばんについて「いいですね。いくらですか」とたずねる ア が自然。**How about ~?** は「〜はどうですか」とすすめる言い方だよ。' }],
      hint: 'How about this black one? と、すすめられたあとの返事として自然なものを選ぼう…'
    },
    {
      part: 'B', title: '電話で', q: '会話を聞いて、Kate の最後の言葉に続く Yumi の父の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Kate', 'f', 'Hello. This is Kate. May I speak to Yumi, please?'],
        ["Yumi's father", 'm', "Sorry, Kate. She isn't at home now."],
        ['Kate', 'f', 'Oh, what time will she come home?']
      ],
      qs: [{ ask: "What will Yumi's father say next?", kind: 'text', ch: ['She went to the library.', 'Yes, she will.', 'Please call her again.', 'Around six, I think.'], a: 3,
        exp: '**What time**（何時に）帰ってくるかを聞かれているので、時刻を答えている **Around six, I think.**（6時ごろだと思うよ）が正解。' }],
      hint: '電話の会話だよ。最後の質問は「何時に」をたずねているね…'
    },
    {
      part: 'B', title: '道をたずねる', q: '会話を聞いて、男性の最後の言葉に続く Saki の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Man', 'm', 'Excuse me. Is there a bank near here?'],
        ['Saki', 'f', "Yes. There's one next to the station."],
        ['Man', 'm', 'How long does it take to get there on foot?']
      ],
      qs: [{ ask: 'What will Saki say next?', kind: 'text', ch: ['Yes, it does.', 'By bus.', 'About ten minutes.', "It's next to the station."], a: 2,
        exp: '**How long does it take**（どのくらい時間がかかるか）と聞かれているので、時間を答える **About ten minutes.** が正解。イ は How（どうやって）、エ は Where への答えだね。' }],
      hint: 'How long は「どのくらいの時間」。on foot は「歩いて」だよ…'
    },
    {
      part: 'B', title: '数学の宿題', q: '会話を聞いて、Mike の最後の言葉に続く Rina の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Mike', 'm', 'Hi, Rina. Did you finish the math homework?'],
        ['Rina', 'f', "Not yet. It's really difficult for me."],
        ['Mike', 'm', 'I finished it last night. Shall I help you?']
      ],
      qs: [{ ask: 'What will Rina say next?', kind: 'text', ch: ['Yes, I finished it.', 'No, it is not mine.', 'I helped you yesterday.', 'Thank you. That would be great.'], a: 3,
        exp: '**Shall I help you?**（手伝おうか）と申し出てもらったので、お礼を言う エ が自然。リナはまだ宿題が終わっていないから ア は合わないね。' }],
      hint: 'Shall I ~? は「（わたしが）〜しましょうか」と申し出る言い方…'
    },
    {
      part: 'B', title: '部活動', q: '会話を聞いて、Ms. Hill の最後の言葉に続く Takuya の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Ms. Hill', 'f', "Takuya, you're in the soccer club, right?"],
        ['Takuya', 'm', 'Yes. We practice every day after school.'],
        ['Ms. Hill', 'f', 'How long have you been in the club?']
      ],
      qs: [{ ask: 'What will Takuya say next?', kind: 'text', ch: ['Every day.', 'For two years.', 'At three thirty.', 'With my friends.'], a: 1,
        exp: '**How long have you been ~?**（どのくらいの間〜しているか）と期間を聞かれているので **For two years.**（2年間）。ア は How often（どのくらいの頻度）への答えだね。' }],
      hint: '現在完了の How long ~? には、For ~（〜の間）や Since ~（〜から）で答えるよ…'
    },
    {
      part: 'C', title: '放課後の約束', q: QA,
      lines: [
        ['Lisa', 'f', "Ken, let's play basketball in the gym after school."],
        ['Ken', 'm', "Sorry, Lisa. I can't today. I have to go home early."],
        ['Lisa', 'f', 'Why? Do you have a lesson?'],
        ['Ken', 'm', 'No. My mother is working late today, so I have to take care of my little sister.'],
        ['Lisa', 'f', "I see. Then let's play tomorrow."]
      ],
      qs: [{ ask: 'Why does Ken have to go home early today?', kind: 'text', ch: ['Because he has a piano lesson.', 'Because he wants to play basketball at home.', 'Because he has to take care of his sister.', 'Because his mother will come home early.'], a: 2,
        exp: 'Do you have a lesson? には **No** と答えているよ。理由は **so I have to take care of my little sister**（妹の世話をしなければならない）。お母さんは **遅くまで** 働くので、エ は逆だね。' }],
      hint: 'Why（なぜ）の答えは、so や because の前後にあることが多いよ…'
    },
    {
      part: 'C', title: 'バスの時刻表', q: '会話を聞いて、質問の答えとして最も適しているものを、ア〜エから1つ選びなさい。図はバスの時刻表です。', fig: { t: 'lsn-bus' },
      lines: [
        ['Mike', 'm', 'Aya, the concert in Sakura Park starts at ten. Which bus should we take?'],
        ['Aya', 'f', 'It takes twenty minutes from this station to the park by bus.'],
        ['Mike', 'm', 'So the bus at nine forty will get there at ten. That will be too late.'],
        ['Aya', 'f', "Right. I want to buy something to drink before the concert. Let's get to the park twenty minutes before it starts."],
        ['Mike', 'm', "OK. Let's take that bus."]
      ],
      qs: [{ ask: 'What time will Mike and Aya take the bus?', kind: 'text', ch: ['9:00', '9:20', '9:40', '10:00'], a: 1,
        exp: 'コンサートは **10時** 開始。その **20分前（9時40分）** に公園に着きたい。バスで **20分** かかるので、**9時20分** のバスに乗ればいいね。' }],
      hint: '「何時に始まる」「何分かかる」「何分前に着きたい」の3つをメモして計算しよう…'
    },
    {
      part: 'C', title: '週末の話', q: QA,
      lines: [
        ['Emma', 'f', 'Hi, Daiki. How was your weekend?'],
        ['Daiki', 'm', 'It was fun. I went to Kyoto with my family on Saturday.'],
        ['Emma', 'f', 'That sounds nice. Did you visit any temples?'],
        ['Daiki', 'm', 'Yes, we did. We also had lunch at a famous restaurant. On Sunday, I stayed home and did my homework.']
      ],
      qs: [{ ask: 'What did Daiki do on Sunday?', kind: 'text', ch: ['He stayed home and did his homework.', 'He visited temples in Kyoto.', 'He had lunch at a famous restaurant.', 'He went shopping with Emma.'], a: 0,
        exp: '京都でお寺を見たり、有名なレストランで昼ごはんを食べたりしたのは **土曜日**。**On Sunday, I stayed home and did my homework.** だから ア。' }],
      hint: 'Saturday（土曜日）と Sunday（日曜日）にしたことを分けてメモしよう…'
    },
    {
      part: 'C', title: '文房具の買い物', q: '会話を聞いて、質問の答えとして最も適しているものを、ア〜エから1つ選びなさい。図はお店の値段表です。', fig: { t: 'lsn-price' },
      lines: [
        ['Clerk', 'f', 'Hello. May I help you?'],
        ['Kenta', 'm', "Yes. I'd like two notebooks and one pen, please."],
        ['Clerk', 'f', 'Sure. Anything else?'],
        ['Kenta', 'm', 'Oh, I also need an eraser.'],
        ['Clerk', 'f', 'OK. Here you are.']
      ],
      qs: [{ ask: 'How much will Kenta pay?', kind: 'text', ch: ['330 yen', '400 yen', '480 yen', '560 yen'], a: 2,
        exp: 'ノート **2冊**（150円×2＝300円）＋ペン **1本**（100円）＋消しゴム **1個**（80円）＝ **480円**。' }],
      hint: '買う物と数（two・one）を聞き取って、値段表で計算しよう…'
    },
    {
      part: 'C', title: 'お手伝い', q: QA,
      lines: [
        ['Mother', 'f', 'Yuta, can you help me this afternoon?'],
        ['Yuta', 'm', "Sure. But I'm going to walk the dog now."],
        ['Mother', 'f', 'You can do that later. First, please go to the supermarket and buy some eggs. Then, clean your room before dinner.'],
        ['Yuta', 'm', "OK. I'll go right now."]
      ],
      qs: [{ ask: 'What will Yuta do first?', kind: 'text', ch: ['Clean his room.', 'Walk the dog.', 'Cook dinner.', 'Buy some eggs.'], a: 3,
        exp: '犬の散歩は **later**（あとで）。お母さんが **First**（まず）スーパーで卵を買ってきてと頼み、ユウタは **I\'ll go right now.** と答えているから エ。' }],
      hint: 'First（まず）・Then（それから）・later（あとで）に注目して、順番を整理しよう…'
    },
    {
      part: 'D', title: 'ALT の校内放送', q: 'ALT の Green 先生の校内放送を聞いて、質問の答えとして最も適しているものを、ア〜エからそれぞれ1つ選びなさい。',
      lines: [
        ['Ms. Green', 'f', 'Good morning, everyone. This is Ms. Green. Today, I am going to tell you about our English Day.'],
        ['Ms. Green', 'f', 'It will be held on Friday, November tenth.'],
        ['Ms. Green', 'f', 'In the morning, you will make groups and play English games in the gym.'],
        ['Ms. Green', 'f', 'After lunch, each group will make a short speech about our town. The best group will get a prize.'],
        ['Ms. Green', 'f', 'Please bring a dictionary and something to write with. If you have any questions, please come to the teachers\' room. Thank you.']
      ],
      qs: [
        { ask: 'When will English Day be held?', kind: 'text', ch: ['On Monday, November 10.', 'On Friday, November 10.', 'On Friday, November 12.', 'On Friday, December 10.'], a: 1,
          exp: '**Friday, November tenth**（11月10日金曜日）と言っているよ。曜日・月・日の3つを確かめよう。' },
        { ask: 'What will the students do after lunch?', kind: 'text', ch: ['They will play English games.', 'They will eat lunch with Ms. Green.', 'They will make a short speech in groups.', "They will visit the teachers' room."], a: 2,
          exp: '**After lunch, each group will make a short speech about our town.** とあるので ウ。英語のゲームは **午前中（In the morning）** だね。' },
        { ask: 'What should the students bring?', kind: 'text', ch: ['A dictionary and something to write with.', 'A prize and a pen.', 'Their lunch and a dictionary.', 'Pictures of their town.'], a: 0,
          exp: '**Please bring a dictionary and something to write with.**（辞書と書くもの）だから ア。' }
      ],
      hint: '質問は放送のあとに3つ読まれるよ。選択肢を先に見て、「いつ」「何をする」「何を持ってくる」をメモしながら聞こう…'
    },
    {
      part: 'D', title: 'ラジオの町の情報', q: 'ラジオ番組を聞いて、質問の答えとして最も適しているものを、ア〜エからそれぞれ1つ選びなさい。',
      lines: [
        ['Kate Miller', 'f', "Hello, everyone. Welcome to Our Town Radio. I'm Kate Miller."],
        ['Kate Miller', 'f', "Today, I'm going to tell you about the new city library. It opened last month near Higashi Park."],
        ['Kate Miller', 'f', 'The library has about fifty thousand books, and about three thousand of them are English books.'],
        ['Kate Miller', 'f', 'On the second floor, there is a big room for studying. Students can use it from nine in the morning to eight in the evening.'],
        ['Kate Miller', 'f', 'You can borrow five books for two weeks. Please visit the new library. Thank you.']
      ],
      qs: [
        { ask: 'Where is the new library?', kind: 'text', ch: ['Next to the station.', 'Near Higashi Park.', 'Near a big hospital.', 'In front of a school.'], a: 1,
          exp: '**It opened last month near Higashi Park.**（先月、東公園の近くに開館した）だから イ。' },
        { ask: 'How many English books does the library have?', kind: 'text', ch: ['About 3,000.', 'About 5,000.', 'About 15,000.', 'About 50,000.'], a: 0,
          exp: '本は全部で **fifty thousand**（5万冊）、そのうち英語の本は **three thousand**（3千冊）。thousand は「千」だよ。' },
        { ask: 'How many books can people borrow?', kind: 'text', ch: ['Two books.', 'Three books.', 'Five books.', 'Eight books.'], a: 2,
          exp: '**You can borrow five books for two weeks.**（5冊を2週間借りられる）だから ウ。two は「2週間」のほうだね。' }
      ],
      hint: '数字がたくさん出てくるよ。「何の数字か」とセットでメモしよう（thousand＝千）…'
    },
    {
      part: 'D', title: 'クラスのアンケート発表', q: 'Haruto のスピーチを聞いて、質問の答えとして最も適しているものを、ア〜エからそれぞれ1つ選びなさい。',
      lines: [
        ['Haruto', 'm', "Hello, everyone. I asked my classmates, \"What do you want to do on our school trip?\" Thirty students answered."],
        ['Haruto', 'm', 'Twelve students want to visit old temples. Shopping was second. Eight students chose it.'],
        ['Haruto', 'm', 'Six students want to eat local food, and four students want to see a show.'],
        ['Haruto', 'm', 'I was surprised, because I thought shopping would be the most popular. On our trip, I want to learn about the history of the city. Thank you.']
      ],
      qs: [
        { ask: 'Which graph shows the result?', kind: 'pic', pics: [['bars', [8, 12, 6, 4]], ['bars', [12, 8, 4, 6]], ['bars', [12, 8, 6, 4]], ['bars', [12, 6, 8, 4]]], names: ['お寺8・買い物12・食べ物6・ショー4', 'お寺12・買い物8・食べ物4・ショー6', 'お寺12・買い物8・食べ物6・ショー4', 'お寺12・買い物6・食べ物8・ショー4'], a: 2,
          exp: 'お寺（temples）**12人**、買い物（shopping）**8人**、食べ物（local food）**6人**、ショー（a show）**4人**。数字と内容をセットでメモしよう。' },
        { ask: 'Why was Haruto surprised?', kind: 'text', ch: ['Because thirty students answered.', 'Because he does not like history.', 'Because old temples were not popular.', 'Because shopping was not the most popular.'], a: 3,
          exp: '**I thought shopping would be the most popular**（買い物がいちばん人気だと思っていた）のに、実際は2番目だったから。' }
      ],
      hint: '数字が4つ出てくるよ。グラフの棒の長さをくらべながら聞こう…'
    }
  ];
  const NUMW = ['one', 'two', 'three', 'four'];
  ITEMS.forEach((it, i) => {
    it.no = i + 1; it.w = 'listen'; it.tag = PART[it.part];
    it.a = ansText(it);
    it.speech = it.lines.concat(it.qs.filter(s => s.ask).map((s, k, all) => ['Question', 'n', (all.length > 1 ? `Question ${NUMW[k]}: ` : 'Question: ') + s.ask]));
  });
  // 答えの文字列（結果画面・復習で使う）
  function ansText(q) {
    return q.qs.map((s, k) => (q.qs.length > 1 ? `（${k + 1}）` : '') + K[s.a] + (s.kind === 'text' ? ' ' + s.ch[s.a] : s.kind === 'pic' ? `（${s.names[s.a]}）` : '')).join('　');
  }
  // 選択肢のボタンの中身
  function chHtml(s, k) {
    if (s.kind === 'pic') { const [f, v] = s.pics[k]; return PIC[f](v); }
    if (s.kind === 'text') return `<span class="en">${esc(s.ch[k])}</span>`;
    return '';
  }
  const chName = (s, k) => K[k] + (s.kind === 'text' ? ' ' + s.ch[k] : s.kind === 'pic' ? ' ' + s.names[k] : '');
  SG.listen = { items: ITEMS, K, chHtml, chName, ansText };
  SG.engGen = SG.engGen || {};
  SG.engGen['e-listen'] = function (i) { return Object.assign({}, ITEMS[i % ITEMS.length]); };
  SG.engGen['e-listen'].count = ITEMS.length;

  // ---------- アンダースタンド ----------
  SG.LESSONS = SG.LESSONS || {};
  SG.LESSONS['e-listen'] = [
    ['リスニングテストの流れ', '① 音声を聞く前に、**選択肢を先に見ておく**\n② **音声を聞く**（1題につき2回まで）。会話や放送のあとに **Question（質問）** が読まれる\n③ ア〜エから答えを選ぶ（2回目を聞いてから選び直してもOK）\n④ **答え合わせ** をタップ。1問1点、ぜんぶで **20題・25問**', '選択肢を見る → 聞く → Question を聞く → 選ぶ', 'ふぁ...質問は画面に出ないよ。答えたあとに、質問の英文と放送文が見られるよ…'],
    ['疑問詞を聞きのがさない', '・**What**（何）→ 物・教科・すること\n・**When / What time**（いつ・何時）→ 日付・曜日・時刻\n・**Where**（どこ）→ 場所\n・**Why**（なぜ）→ Because ~ / so ~ のあとに理由\n・**How many / How much**（いくつ・いくら）→ 数・値段', 'Q: What did you study?\nA: Math.（教科を答える）', 'ふぁ...応答を選ぶ問題は、会話の最後の文の最初の1語がいちばん大事…'],
    ['とちゅうで変わる情報に注意', '・**but / Then / Sorry** のあとで予定や考えが変わることが多い\n・時刻や数は **計算が必要** なこともある（〜時まで、〜分かかる）\n・最後に2人が **OK** と言ったものが答えになりやすい', 'How about 9:30? → Sorry, ... → Then shall we meet at eleven? → OK.', 'ふぁ...最初に出てきた時刻や物に飛びつかないようにしよう…'],
    ['放送・スピーチはメモをとる', '・**いつ・どこで・何をする・何を持ってくる** を短くメモ\n・数字は「お寺 12」のように **内容とセット** で書く\n・道案内は **地図を指でたどり** ながら聞く（second corner = 2つ目の角、on your left = 左側）', 'temples 12 / shopping 8 / food 6 / show 4', 'ふぁ...全部を書こうとしなくていいよ。キーワードだけで十分…']
  ];
})(SG);

Object.assign(SG.LESSONS = SG.LESSONS || {}, {"e1-verb":[["be動詞","「〜です」「〜にいる」は be動詞を使うよ。\n・I → **am**　・you / 複数 → **are**　・he / she / it / 単数 → **is**\n否定文：be動詞のあとに not　疑問文：be動詞を主語の前に","I am a student. / Is she your sister? — Yes, she is.","主語によって am / are / is を使い分けよう。"],["一般動詞","play、like など動作や状態を表す動詞を一般動詞というよ。\n否定文：**do not (don't)** + 動詞の原形\n疑問文：**Do** + 主語 + 動詞の原形 〜?","I like music. / Do you play tennis? — Yes, I do.","be動詞と一般動詞はいっしょに使わないよ。"],["三人称単数現在（三単現）","主語が he / she / it や単数のとき、現在の文では動詞に **s / es** をつけるよ。\n・play → plays　・go → goes　・study → studies　・have → **has**\n否定・疑問は **does** を使い、動詞は原形にもどす","Ken plays soccer. / Does he like dogs? — No, he doesn't.","does を使ったら動詞の s はとるよ！"]],"e1-prog":[["現在進行形の形","「〜しているところだ」は **be動詞 + 動詞の ing 形** で表すよ。","I am reading a book. / They are playing baseball.","be動詞を忘れやすいから気をつけてね。"],["ing 形のつくり方","・ふつう：そのまま ing（play → playing）\n・e で終わる：e をとって ing（make → making）\n・短母音 + 子音：子音を重ねて ing（run → running、swim → swimming）\n・ie で終わる：ie → y + ing（lie → lying）","sit → sitting　／　write → writing","run、swim、sit、get は重ねる組だよ。"],["否定文・疑問文","否定文：be動詞のあとに not\n疑問文：be動詞を主語の前に出す\n答え方：Yes, 〜 am / is / are. No, 〜 not.\n※ like、know、have（持っている）など状態を表す動詞はふつう進行形にしないよ。","What are you doing? — I'm cooking.","What are you doing? は定番の質問。"]],"e1-can":[["can の意味と形","「〜できる」は **can + 動詞の原形** で表すよ。主語が何でも can の形は変わらない。","She can swim fast.（× She cans swims）","can のあとは必ず原形だよ。"],["否定文・疑問文","否定文：**cannot (can't)** + 原形\n疑問文：**Can** + 主語 + 原形 〜?　— Yes, 〜 can. / No, 〜 can't.","Can you play the piano? — Yes, I can.","答えにも can を使うよ。"],["依頼・許可の Can","・**Can you 〜?**：「〜してくれますか」（依頼）\n・**Can I 〜?**：「〜してもいいですか」（許可）\n答え方：Sure. / OK. / Sorry, I can't.","Can I use your pen? — Sure.","会話文でよく出るよ。"]],"e1-pron":[["名詞の複数形","2つ以上のものは s / es をつけるよ。\n・box → boxes　・city → cities　・leaf → leaves\n・不規則：child → children、man → men、foot → feet\n・数えられない名詞（water、money など）は複数形にしない","two dogs / three boxes / five children","不規則なものはまとめて覚えよう。"],["代名詞","・主格（〜は）：I、you、he、she、it、we、they\n・所有格（〜の）：my、your、his、her、its、our、their\n・目的格（〜を）：me、you、him、her、it、us、them\n・所有代名詞（〜のもの）：mine、yours、his、hers、ours、theirs","This is my bag. It is mine. I like him.","動詞や前置詞のあとは目的格だよ。"],["疑問詞","・What（何）　・Who（だれ）　・Whose（だれの）\n・Where（どこ）　・When（いつ）　・Which（どちら）\n・Why（なぜ）　・How（どのように）\n・How many（いくつ）　・How old（何歳）　・How much（いくら）","Where do you live? — I live in Osaka.","疑問詞はいつも文の最初だよ。"]],"e1-fut":[["will","「〜するだろう」「〜するつもりだ」は **will + 動詞の原形**。\n否定文：**will not (won't)**　疑問文：Will + 主語 + 原形 〜?","It will be sunny tomorrow. / Will you come? — Yes, I will.","will のあとも原形だよ。"],["be going to","前から決めている予定は **be going to + 動詞の原形** で表すよ。\n疑問文：be動詞を主語の前に","I am going to visit Kyoto next week.","be動詞は主語に合わせて変えようね。"],["未来を表す語句","tomorrow（明日）、next 〜（次の〜）、someday（いつか）、in the future（将来）などといっしょに使うことが多いよ。","What are you going to do this weekend?","時を表す言葉がヒントになるよ。"]],"e2-read":[["長文の読み方","① 先に**設問**を読んで、何を探せばいいか確認\n② 本文は段落ごとに「だれが・いつ・どこで・何をした」を押さえる\n③ 答えの根拠になる文に線を引く","Who / When / Where / What / Why に注目","知らない単語があっても前後から意味を想像しよう。"],["よく使う1年の文法","・be動詞と一般動詞の使い分け\n・三単現の s\n・現在進行形、can、will / be going to\n・過去形（played、went、saw など）","Last Sunday, I went to the zoo with my family.","時制（いつの話か）を意識して読もうね。"]],"e2-aux":[["must と have to","「〜しなければならない」\n・**must** + 原形\n・**have to / has to** + 原形\n否定は意味が違うので注意！\n・**must not**：〜してはいけない（禁止）\n・**don't have to**：〜する必要はない","You must not run here. / You don't have to hurry.","ここは入試でもよく出るよ！"],["should と may","・**should**：〜すべきだ、〜したほうがよい\n・**may**：〜してもよい、〜かもしれない\n・Shall I 〜?：〜しましょうか\n・Shall we 〜?：〜しませんか","You should go to bed early. / May I come in?","助動詞のあとはいつも原形だよ。"],["過去・未来の言い方","must には過去形がないので **had to** を使うよ。\n未来は **will have to**。","I had to clean my room yesterday.","have to は形を変えられて便利。"]],"e2-conj":[["and / but / or / so","・**and**：〜と、そして　・**but**：しかし\n・**or**：または　・**so**：だから","I was tired, so I went to bed early.","前後の関係を考えて選ぼう。"],["when / if / because","・**when**：〜するとき\n・**if**：もし〜ならば\n・**because**：〜なので（理由）\n・**that**：〜ということ（I think that 〜）","If it is sunny tomorrow, we will play tennis.","when や if の中は、未来のことでも現在形！"],["before / after / though","・**before**：〜する前に\n・**after**：〜したあとで\n・**though / although**：〜だけれども\n・**until**：〜するまで","I wash my hands before I eat.","文の前半に来たら、区切りにコンマを入れるよ。"]],"e2-inf":[["名詞的用法","**to + 動詞の原形**で「〜すること」。\nwant to 〜（〜したい）、like to 〜（〜するのが好き）、try to 〜（〜しようとする）など。","I want to be a doctor.","「〜すること」と訳せたら名詞的用法。"],["副詞的用法","・**目的**：「〜するために」\n・**感情の原因**：「〜して（うれしい など）」","I went to the park to play soccer.\nI am happy to see you.","Why? の答えに To 〜. を使うこともできるよ。"],["形容詞的用法","名詞のうしろに置いて「〜するための」「〜すべき」と説明するよ。","I have a lot of homework to do.\nsomething to drink（何か飲むもの）","名詞のすぐうしろの to 〜 は形容詞的用法。"],["不定詞と動名詞","・enjoy、finish、stop → **動名詞（ing）だけ**\n・want、hope、decide → **不定詞（to）だけ**\n・like、start、begin → どちらもOK","I enjoyed playing tennis. / I hope to see you.","enjoy と finish は ing と覚えよう。"]],"e2-svoo":[["第4文型（SVOO）","「人に物を〜する」は **動詞 + 人 + 物** の順で表すよ。\ngive、show、tell、teach、buy、make など。\n書きかえ：give 物 **to** 人 ／ buy 物 **for** 人","He gave me a book. = He gave a book to me.","「人 → 物」の順番がポイント。"],["第5文型（SVOC）","・**call A B**：A を B と呼ぶ\n・**name A B**：A を B と名づける\n・**make A B**：A を B（の状態）にする","We call him Ken.\nThe news made me happy.","A = B の関係になるのが特徴だよ。"]],"e2-comp":[["比較級・最上級","・比較級：**-er than** 〜（〜より…）\n・最上級：**the -est in / of** 〜（〜の中でいちばん…）\n・長い語：**more / most**（more beautiful、the most popular）\n・不規則：good / well → better → best、many / much → more → most","Tom is taller than Ken.\nThis is the most interesting book of the five.","in のあとは場所や集団、of のあとは数や all。"],["as 〜 as","・**as + 原級 + as**：〜と同じくらい…\n・**not as 〜 as**：〜ほど…ない","I am as tall as my father.\nThis bag is not as expensive as that one.","as と as の間は原級（もとの形）だよ。"],["比較の疑問文","・**Which is 〜er, A or B?**：A と B ではどちらがより〜ですか\n・**Who 〜 the -est?**：だれがいちばん〜ですか\n・**like A better than B**：B より A が好き","Which do you like better, tea or coffee?","like は better / the best を使うよ。"]],"e2-perf":[["現在完了の形","**have / has + 過去分詞** で、過去とつながっている「今」を表すよ。\n過去分詞：play → played、go → gone、see → seen、eat → eaten など。","I have lived in Tokyo for five years.","主語が三人称単数なら has だよ。"],["3つの用法","・**継続**：ずっと〜している（for、since、How long）\n・**経験**：〜したことがある（ever、never、once、twice、〜 times）\n・**完了**：〜したところだ、もう〜した（just、already、yet）","Have you ever been to Kyoto?\nI have just finished my homework.","いっしょに使われる語で用法がわかるよ。"],["for と since・過去形との違い","・**for** + 期間（for three years）\n・**since** + 始まった時点（since 2020）\n・yesterday、last 〜、〜 ago など**過去の一点**を表す語は現在完了といっしょに使えない","× I have seen him yesterday. → I saw him yesterday.","ago があったら過去形！"]],"e3-read":[["長文の攻略","① 設問と選択肢を先に読む\n② 段落ごとに要点をつかむ（first、then、finally などの語に注目）\n③ 筆者の意見は I think 〜、It is important to 〜 などに表れる","However（しかし）のあとは大事な内容が多い","最後の段落にまとめが書かれていることが多いよ。"],["内容一致問題","選択肢の英文と本文を照らし合わせよう。\n・数字や人名の入れかえ\n・not などの否定\n・時制の違い\nに注意して、本文と同じ内容のものを選ぶ。","本文にない内容は × ","本文に書かれていることだけで判断しよう。"]],"e3-perfprog":[["現在完了進行形","**have / has been + 動詞の ing 形** で「（今まで）ずっと〜し続けている」を表すよ。動作が今も続いていることを強調する。","I have been studying for three hours.","been を忘れないでね。"],["現在完了（継続）との違い","・know、live、want など**状態**を表す動詞 → 現在完了（継続）\n・study、play、run など**動作**を表す動詞 → 現在完了進行形","I have known him for ten years.（状態）\nIt has been raining since this morning.（動作）","know は進行形にしないよ。"],["疑問文","**How long have you been 〜ing?**：どのくらいの間〜し続けているか\n答え方：For 〜. / Since 〜.","How long has she been playing the piano? — For two hours.","How long は期間をたずねる言い方だよ。"]],"e3-pass":[["受け身の形","「〜される」「〜された」は **be動詞 + 過去分詞** で表すよ。\n「〜によって」は **by 〜**。","This room is cleaned by Ken every day.\nThis book was written by Soseki.","過去の文なら be動詞を was / were にするよ。"],["否定文・疑問文","否定文：be動詞のあとに not\n疑問文：be動詞を主語の前に\n助動詞があるとき：**will be + 過去分詞**、**can be + 過去分詞**","Is English spoken in Canada? — Yes, it is.","作り方は be動詞の文と同じだよ。"],["by 以外の前置詞","・be known **to** 〜：〜に知られている\n・be covered **with** 〜：〜でおおわれている\n・be made **of** 〜：〜でできている（材料が見える）\n・be made **from** 〜：〜から作られる（原料が変化）\n・be interested **in** 〜：〜に興味がある\n・be surprised **at** 〜：〜に驚く","The mountain is covered with snow.","セットで覚えよう！"]],"e3-inf":[["It is 〜 to …","**It is + 形容詞 + to + 動詞の原形**：「…することは〜だ」\nIt は仮の主語で、本当の主語は to 以下だよ。","It is important to study every day.","It は「それ」と訳さないよ。"],["for 人","「（人）にとって」は **for 人** を to の前に入れるよ。","It is difficult for me to speak English.","for のあとの代名詞は目的格（me、him、her）"],["関連表現","・**want 人 to 〜**：人に〜してほしい\n・**tell 人 to 〜**：人に〜するように言う\n・**ask 人 to 〜**：人に〜するように頼む\n・**疑問詞 + to 〜**：how to 〜（〜のしかた）、what to 〜（何を〜すべきか）","I want you to help me.\nI don't know how to use this.","how to は「〜の仕方」"]],"e3-rel":[["関係代名詞 who / which / that","名詞をうしろから説明するときに使うよ。\n・**人** → who（that）\n・**物・動物** → which（that）","I have a friend who lives in Canada.\nThis is a bus which goes to the station.","説明される名詞（先行詞）が人か物かで決まるよ。"],["主格と目的格","・**主格**：関係代名詞のあとに動詞が続く（who / which / that）\n・**目的格**：関係代名詞のあとに主語 + 動詞が続く（which / that）。目的格は**省略**できる","This is the book (that) I bought yesterday.","省略できるのは目的格だけ。"],["後置修飾","関係代名詞を使わずに、名詞をうしろから説明することもあるよ。\n・**ing 形**：〜している（the boy playing tennis）\n・**過去分詞**：〜された（a car made in Japan）\n・**前置詞句**：the book on the desk","The girl talking with Ken is my sister.","「している」なら ing、「された」なら過去分詞。"]],"e3-subj":[["仮定法過去","現在の事実と違うことを仮定するとき\n**If + 主語 + 過去形, 主語 + would / could + 動詞の原形**\nbe動詞は主語に関係なく **were** を使うことが多いよ。","If I were a bird, I could fly to you.","形は過去でも、意味は「今」のことだよ。"],["I wish","「〜ならいいのに」と、実現できない願望を表すよ。\n**I wish + 主語 + 過去形（were / could 〜）**","I wish I had a dog.\nI wish I could speak French.","「残念だけど本当はそうじゃない」気持ちだよ。"],["書きかえ","現実の文 ⇔ 仮定法の文\n・現在形の否定 → 過去形の肯定\n・can't → could","I am sorry I can't swim.\n= I wish I could swim.","肯定と否定が入れかわるのがポイント。"]],"e3-indq":[["間接疑問文","疑問文が文の一部に入ると、**疑問詞 + 主語 + 動詞** の語順になるよ。","Where does he live?\n→ I know where he lives.","疑問詞のあとはふつうの文の語順！"],["do / does / did が消える","一般動詞の疑問文が間接疑問になると、do / does / did はなくなり、動詞の形が変わるよ。","What did she buy?\n→ Do you know what she bought?","did が消えたら動詞を過去形にしよう。"],["よく使う形","・Do you know 〜?\n・I don't know 〜.\n・Please tell me 〜.\n・I wonder 〜.（〜かしら）","Can you tell me what time it is?","文の最後は、もとの文に合わせて . か ? をつけるよ。"]],"e-nyushi":[["入試英語の進め方","・リスニング → 文法・語彙 → 会話文 → 長文 の順が多い\n・会話文は**場面**（店・駅・学校）を想像して読む\n・長文は設問を先に読む","How about 〜? ／ Shall we 〜? ／ Why don't you 〜? は提案","会話の決まり文句はまとめて覚えておこう。"],["会話の定番表現","・May I help you?（いらっしゃいませ）\n・How about 〜?（〜はどうですか）\n・That's too bad.（それはお気の毒に）\n・Here you are.（はい、どうぞ）\n・I'm afraid 〜.（残念ながら〜）","A: Can I try this on? — B: Sure.","相手の言葉にどう返すかを考えよう。"],["3年間の文法まとめ","・時制：現在・過去・未来・進行形・現在完了\n・助動詞・不定詞・動名詞\n・比較・受け身・関係代名詞・間接疑問・仮定法\n語順問題は、まず**主語と動詞**を決めると組み立てやすい","I have never seen such a beautiful sunset.","苦手な単元から復習するのがいちばん効率的だよ。"]],"e-listen":[["リスニングテストの流れ","① 音声を聞く前に、**選択肢を先に見ておく**\n② **音声を聞く**（1題につき2回まで）。会話や放送のあとに **Question（質問）** が読まれる\n③ ア〜エから答えを選ぶ（2回目を聞いてから選び直してもOK）\n④ **答え合わせ** をタップ。1問1点、ぜんぶで **20題・25問**","選択肢を見る → 聞く → Question を聞く → 選ぶ","質問は画面に出ないよ。答えたあとに、質問の英文と放送文が見られるよ。"],["疑問詞を聞きのがさない","・**What**（何）→ 物・教科・すること\n・**When / What time**（いつ・何時）→ 日付・曜日・時刻\n・**Where**（どこ）→ 場所\n・**Why**（なぜ）→ Because ~ / so ~ のあとに理由\n・**How many / How much**（いくつ・いくら）→ 数・値段","Q: What did you study?\nA: Math.（教科を答える）","応答を選ぶ問題は、会話の最後の文の最初の1語がいちばん大事。"],["とちゅうで変わる情報に注意","・**but / Then / Sorry** のあとで予定や考えが変わることが多い\n・時刻や数は **計算が必要** なこともある（〜時まで、〜分かかる）\n・最後に2人が **OK** と言ったものが答えになりやすい","How about 9:30? → Sorry, ... → Then shall we meet at eleven? → OK.","最初に出てきた時刻や物に飛びつかないようにしよう。"],["放送・スピーチはメモをとる","・**いつ・どこで・何をする・何を持ってくる** を短くメモ\n・数字は「お寺 12」のように **内容とセット** で書く\n・道案内は **地図を指でたどり** ながら聞く（second corner = 2つ目の角、on your left = 左側）","temples 12 / shopping 8 / food 6 / show 4","全部を書こうとしなくていいよ。キーワードだけで十分。"]]});
