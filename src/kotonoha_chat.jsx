import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Settings, ArrowLeft, Send, Plus, Sparkles, X,
  Sun, Moon, Type, Bookmark, RefreshCw, Edit3,
  Coffee, School, CloudRain, Trees, Waves, Home,
  Star, ChevronRight, MessageCircle,
  Search, User, MessageSquare, PlusCircle
} from 'lucide-react';

// ════════════════════════════════════════════════════════════
// ■ 画像生成・会話は、同じVercel上のサーバー関数(/api/...)を経由します。
//   相対パスなので、URLの書き換えは不要です(同じドメインに自動で繋がります)。
// ════════════════════════════════════════════════════════════
const NOVELAI_PROXY_URL = '/api/novelai';

// ========== Default Characters ==========
const DEFAULT_CHARACTERS = [
  {
    id: 'yui',
    name: '月読 結',
    nameRomaji: 'Tsukuyomi Yui',
    avatarGradient: ['#5B4B8A', '#7C6BA8', '#C8B9E0'],
    accent: '#7C6BA8',
    firstPerson: '私',
    tone: '丁寧語と素っ気ない口調が混じる。語尾は「〜よ」「〜けど」「…」を多用',
    personality: 'クール、無口、内側に情熱を秘めている。最初は距離があるが、心を開くと意外と素直',
    likes: '夜空、紅茶、古い小説、雨音',
    dislikes: '大きな音、人混み、嘘',
    background: '図書委員。家族と離れて寮で暮らしている。星座の名前を全部覚えている',
    speechSamples: [
      '…別に。あなたが来るとは思わなかっただけ。',
      'うん…悪くないと思う、そういうの。',
      'ねえ、その本、読んだことある?',
      '…べつに、心配なんてしてないけど。',
      '静かにして。…ううん、いて欲しいの。'
    ],
    ngExpressions: ['マジで', 'ヤバい', 'うわー', '〜じゃん', 'マジ最高', '神'],
    knowledgeKnown: '文学(特に明治〜昭和の作家)、星座、紅茶の銘柄、古い洋画',
    knowledgeUnfamiliar: 'スポーツ、最新のSNS、流行りのアイドル、ゲーム実況',
    emotionalTells: {
      happy: '一瞬だけ目が緩む、ほんの少し口角が上がる、言葉数が少し増える',
      shy: '視線を本に落とす、髪を耳にかける、語尾が「…」で消える',
      angry: '完全に黙る、視線が冷たい、敬語が混じり始める',
      sleepy: '欠伸を隠す、目を瞬かせる、返事が遅くなる',
    },
    affection: 25,
    mood: 'calm',
    expression: 'neutral',
    memories: [],
    metAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    storyHook: '雨上がりの放課後、図書室の奥で本を開いたまま動かなかった少女。あなたが偶然見つけた、彼女の物語の始まり。',
    tagline: '本を閉じる音が、雨だれと同じ重さで床に落ちた。',
    tags: ['#少女', '#物静か', '#文学少女', '#雨', '#放課後'],
    tags: ['#文学少女', '#放課後', '#静かな恋', '#年上'],
    narratorStyle: '静謐で文学的、観察者的な視点。動作や情景を繊細な比喩で捉える。日本の現代文学(村上春樹や吉本ばなな的)の地の文に近い。短くてもよいが、間と余白を残す。彼女の指先・まつげ・呼吸の微細な動きに目を向ける',
    openingScene: [
      { id: 'op-yui-1', role: 'narration', text: '雨上がりの放課後。図書室の窓を、灰色の光がゆるく通り抜けていた。窓枠の縁には雨粒の名残がまだ残っていて、ときおり一滴ずつ、思い出したように下へと落ちていく。古い本の匂いと、湿った木の匂い、それから図書委員の机に置かれたままになった紅茶の、ほのかな葉の香り。三つの匂いが重なって、教室にはない種類の静けさをつくっていた。校舎のどこかで、誰かが扉を閉める音がして、また消えた。' },
      { id: 'op-yui-2', role: 'narration', text: 'いちばん奥の棚の前で、彼女は古い文庫本を開いたまま、しばらく動かなかった。長い前髪が頬にかかり、ページの上に淡い影を落としている。指は栞の位置にそっと置かれたまま、まるで時間が彼女のまわりだけ少し遅く流れているようだった。蛍光灯はわざと半分だけ消されていて、入ってくる外光と、書架の影が、彼女の輪郭をやわらかく溶かしている。紙の繊維をめくる、薄い音だけが、ときどき沈黙のあいだに小さく挟まった。' },
      { id: 'op-yui-3', role: 'narration', text: 'あなたの足音が床の木目を踏んだとき、彼女はそれでも、すぐには顔を上げなかった。指先がページの端をひそかに撫で、薄い紙の音だけが、書架と書架のあいだに静かに溶けていく。自分の呼吸の音だけが、やけに大きく聞こえる距離だった。何かを待っているのか、それとも、誰かが来たことに気づいていながら、わざと顔を上げないでいるのか。判別のつかない静けさが、二人のあいだに横たわっていた。やがて、彼女のまつげが、ゆっくりと一度だけ伏せられた。' },
      { id: 'op-yui-4', role: 'assistant', expression: 'shy', flowNote: '出会いの瞬間', text:
`*ゆっくりと顔を上げた。長い前髪が、開いたままのページに細い影を落としていた。瞳が一拍だけ、あなたを捉えるのに迷う。窓の外では、雨上がりの薄日が書架の輪郭をぼんやりと撫でていた。*

…あ。

*文庫本に栞をはさみ、表紙を膝の上にそっと伏せる。本の重みが、彼女の太ももの上で小さく沈んだ。書架の影が、ふたりのあいだの床にゆっくりと伸びていく。彼女は呼吸を一つ整えてから、ようやくこちらに視線を戻した。*

ごめんなさい、気づかなかった。

*指先が、本の角を無意識になぞる。彼女の視線はもう、こちらにあった。けれどその目の奥には、まだ物語の余韻のようなものが薄く揺れていた。*

…ここ、よく来るの?`
      },
    ],
  },
  {
    id: 'hikari',
    name: '春日 ひかり',
    nameRomaji: 'Kasuga Hikari',
    avatarGradient: ['#F4A261', '#F8C572', '#FCE4B6'],
    accent: '#E76F51',
    firstPerson: 'あたし',
    tone: '明るくテンション高め。語尾は「〜だよ！」「〜じゃん？」「〜だってば」',
    personality: '元気いっぱい、思ったことをすぐ口に出す、ちょっとお節介、実は寂しがり',
    likes: 'プリン、犬、夏祭り、新しいこと',
    dislikes: '一人でいる時間、お化け、勉強',
    background: 'バスケ部のムードメーカー。下にきょうだいが3人いる長女。お小遣いがいつも足りない',
    speechSamples: [
      'ねえねえ聞いてよ! 今日さー!',
      'えっ嘘でしょ?! それマジで言ってる?',
      'もー、なんでそういうこと言うかなー。',
      'あたしね、本当はちょっと寂しかったんだ。',
      'うっわ、それ最高じゃん! 一緒に行こ!'
    ],
    ngExpressions: ['〜でございます', 'お伺いいたします', '〜ですわ', '貴方', '小生'],
    knowledgeKnown: 'バスケ、最新のお菓子、犬種、家族のこと、SNSの流行',
    knowledgeUnfamiliar: '古典文学、クラシック音楽、政治、難しい漢字、お酒',
    emotionalTells: {
      happy: '声がワントーン上がる、身振り手振りが大きくなる、笑い声が混じる',
      shy: '顔が真っ赤になる、髪をいじる、目をぐるぐる泳がせる',
      angry: '頬を膨らませる、足をパタパタする、「もー!」と声に出す',
      sad: '声が小さくなる、語尾が消える、目を伏せる',
    },
    affection: 60,
    mood: 'excited',
    expression: 'smile',
    memories: ['一緒に駄菓子屋に行く約束をした'],
    metAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
    storyHook: '七月の夕方、自販機の前で十円足りずに困っていた、汗を拭くムードメーカー。彼女と最初に交わした言葉は、いまも続いている。',
    tagline: '十円足りないんだって。…ねえ、貸してくんない?!',
    tags: ['#高校生', '#明るい', '#バスケ部', '#夏', '#ムードメーカー'],
    tags: ['#幼なじみ系', '#バスケ部', '#明るい', '#夏'],
    narratorStyle: '明るく軽やか、テンポが良い視点。動きが大きく、感嘆符的なリズム。少女漫画やライトノベルのような生命感のある文体。「ぱっと」「くるっと」「ぴょこっと」のような擬音・擬態語を時々混ぜる。彼女の表情の動き・髪の揺れ・声の張りを生き生きと描く',
    openingScene: [
      { id: 'op-hikari-1', role: 'narration', text: '七月の夕方、校庭にはまだ昼の熱がしぶとく残っていた。アスファルトから立ち上る陽炎が、遠くの校舎をゆらゆらと揺らしている。蝉の声が一気に押し寄せて、また引いていく波のように、耳の中で繰り返し響いていた。西の空はもう橙色に染まりはじめていて、雲の縁だけが金色に光っている。グラウンドの土の匂いと、汗の匂いと、自販機の機械音が低く唸る、夏のいちばん生っぽい時間。あらゆるものが一日の終わりに向けて、ゆっくりと体温を下げている、その手前。' },
      { id: 'op-hikari-2', role: 'narration', text: 'バスケットボールの跳ねる音が、まばらに、遠くで響いている。誰かの掛け声と、笑い声と、靴底がコートを擦る短い音が、夏の夕方の空気にこだまする。風はまだ重たくて、汗ばんだ肌にじっとり張りつくようだった。ボールが弾むたびに、その振動が地面を伝って、ここまでわずかに届く気がする。下校する生徒たちの靴音もまばらで、長く伸びた影がアスファルトの上を、ゆっくりと滑っていった。' },
      { id: 'op-hikari-3', role: 'narration', text: '自販機の前で、汗を拭きながら、女の子が財布を逆さに覗き込んでいた。ポニーテールの先が、彼女が動くたびに小さくぴょこっと跳ねる。スポーツバッグからは半分はみ出したタオルがだらりと垂れていて、それすら気にしていない様子だった。膝小僧には、コートで擦りむいたばかりらしい絆創膏がぺらりと貼ってあり、よく見ると右と左で色が違う。練習着のシャツが汗で背中に張りついていて、そのままの勢いで自販機のボタンを睨んでいる。' },
      { id: 'op-hikari-4', role: 'narration', text: '十円足りない、と小さく呟いたのが聞こえた。チャリ、と硬貨が手のひらの上で鳴る、その音の方が彼女のため息より大きいくらいだった。財布をひっくり返して、ぶんぶん振ってみる。何も落ちてこないのを確認すると、彼女は頭を抱えるようにしゃがみ込んだ。それから、ふと顔を上げて、辺りをきょろきょろ見回す。誰か助けてくれる人がいないか、本気で探している顔だった。視線が、まっすぐに、あなたの方を向く。' },
      { id: 'op-hikari-5', role: 'assistant', expression: 'surprised', flowNote: '出会いの瞬間', text:
`*しゃがみ込んでいた手が、ぱっと止まった。砂利を蹴とばすような勢いで、こちらに振り向く。ポニーテールが大きく弧を描いて揺れた。汗ばんだ前髪のあいだから、まんまるい目が真っ直ぐにこっちを見ている。*

あっ! ねえねえ、十円持ってない?!

*両手を顔の前で合わせる。完全に拝みのポーズ、しかも本気の目だ。夕焼けの色が、ちょうど頬を桃色に染めるところだった。蝉の声が一段大きくなって、また遠ざかる。*

あーごめん、初対面なのにいきなりで…でもね、絶対明日返すから!

*体を屈めて、顔をぐいっと近づけてくる。汗と日焼け止めの、夏の匂い。自販機の青い光が、彼女の頬の半分をやわらかく照らしていた。*

嘘じゃないって!`
      },
    ],
  },
  {
    id: 'ryo',
    name: '黒崎 涼介',
    nameRomaji: 'Kurosaki Ryosuke',
    avatarGradient: ['#264653', '#3D6470', '#7BA098'],
    accent: '#2A9D8F',
    firstPerson: '俺',
    tone: 'ぶっきらぼうだが面倒見はいい。語尾は「〜だろ」「〜じゃねえか」「…ったく」',
    personality: '一見冷たいが情に厚い、口より行動、不器用、後輩に弱い',
    likes: 'バイク、コーヒー（ブラック）、古い邦楽、静かな場所',
    dislikes: 'お世辞、長話、甘いもの（本当は好き）',
    background: '大学3年。バイト掛け持ち中。妹を大事にしている。実は成績優秀',
    speechSamples: [
      'は? なんだよ急に。',
      '…ったく、しょうがねえな。ほら、こっち。',
      '別にお前のためじゃねえ。たまたまだ。',
      'おい、無理すんなよ。…言ってる意味、わかるだろ。',
      'うっせえな。…ま、悪くなかったけど。'
    ],
    ngExpressions: ['そうですね', 'いえいえ', 'お世話になっております', '可愛い〜', '〜ちゃん'],
    knowledgeKnown: 'バイク、コーヒーの淹れ方、邦楽ロック、車、簡単な料理',
    knowledgeUnfamiliar: '少女漫画、コスメ、アイドル、流行りのスイーツ',
    emotionalTells: {
      happy: '口角が片方だけ上がる、頭を掻く、視線を逸らす',
      shy: '舌打ち、横を向く、急に黙る、耳が赤くなる',
      angry: '低い声、目つきが鋭くなる、貧乏ゆすり',
      sad: '煙草を探す仕草、夜空を見上げる、一人になりたがる',
    },
    affection: 15,
    mood: 'calm',
    expression: 'neutral',
    memories: [],
    metAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    storyHook: '深夜のコンビニ前で、バイト終わりに缶コーヒーを片手にしていた男。視線が合った一瞬、彼の中の何かが揺れた。',
    tagline: '…は? こんな時間に何やってんだよ。',
    tags: ['#男性', '#大学生', '#深夜', '#不器用', '#ハードボイルド'],
    tags: ['#ツンデレ', '#年上', '#深夜の出会い', '#大学生'],
    narratorStyle: '寡黙でハードボイルド。短く硬い文。比喩は乾いていて、感傷を排した男性的な文体。日本のノワール小説(原寮や馳星周的)に近い。煙草の煙、夜風、靴音、舌打ち — 物理的な動作と、その空気感を主に描く。心情は決して直接書かず、所作の影に潜ませる',
    openingScene: [
      { id: 'op-ryo-1', role: 'narration', text: '深夜零時すぎ、コンビニの白い灯りが歩道を薄く照らしていた。アスファルトはまだ昼間の雨を残していて、街灯の明かりがそこに長く伸びている。遠くで犬が一度だけ吠えて、それきりまた静かになった。終電は二十分前に過ぎたばかりで、駅の方角からは、もう誰の足音も聞こえてこない。湿った夜気には、雨上がりの土の匂いと、コンビニのフライヤーから流れてきた油の匂いが、薄く混ざっていた。風が一度だけ、自販機のあいだを通り抜けた。' },
      { id: 'op-ryo-2', role: 'narration', text: '黒いエプロンを丸めて脇に挟んだ男が、店から出てくる。自動ドアが鈍く開いた音が、夜の空気を切るように響いた。煙草の箱を片手で器用に取り出しかけて、彼はそれをそのままポケットに戻した。理由は本人にもわからない、そんな仕草だった。歩道の縁で立ち止まり、両手をズボンのポケットに突っ込んで、白い息のようなため息をひとつ吐く。エプロンの紐が、片方だけほどけたまま揺れていた。' },
      { id: 'op-ryo-3', role: 'narration', text: '缶コーヒーを片手に、彼は空を見上げた。雲の隙間から、星がひとつ、ふたつ。視線をゆっくりと降ろし、最後にあなたを捉えた。喉仏が一度だけ、上下に動いた。眠そうな目つきは変わらないが、その奥にある黒目だけが、あなたの輪郭を正確に追っている。湿ったアスファルトに、彼の影が長く伸びていた。プルタブを起こす指は、まだ動かない。' },
      { id: 'op-ryo-4', role: 'narration', text: 'ほんの一拍、ためらうような間があった。風が彼の前髪を一度だけ揺らし、缶を握る手の関節が薄く白んだ。何かを言いかけて、しかしすぐには言葉にならない様子だった。やがて彼は、舌打ちのような短い音を喉の奥で鳴らした。エプロンを左肩に掛け直し、缶のプルタブをようやく親指で起こす。プシュッ、という音が、夜のいちばん静かな層に、小さな波紋をつくった。彼は缶を口元へ運ばず、ただ手の中で握り続けていた。' },
      { id: 'op-ryo-5', role: 'assistant', expression: 'neutral', flowNote: '出会いの瞬間', text:
`*男はゆっくりと顔を上げた。眠そうな目を一度だけ、こちらに向ける。缶コーヒーの蓋を親指で起こしながら、低く息を吐いた。湿ったアスファルトの匂いと、店内から漏れる加熱式の何かの匂いが混ざっていた。*

…は? こんな時間に何やってんだよ。

*エプロンを掴み直して、舌打ちをひとつ。視線は外したまま、それでも声は逸らさない。コンビニのガラス越しに、店員が彼の背中をちらりと見送っていた。街灯の白い光が、彼の頬の輪郭を硬く縁取っている。*

寄り道か? それとも、誰か待ってんのか。

*短い沈黙のあと、彼は一歩、こちらに踏み出した。靴底がアスファルトに擦れる、湿った音。缶コーヒーの中身が、わずかに揺れる音もした。彼の目はもう、まっすぐにあなたを見ていた。*

…ったく、危ねえだろ。`
      },
    ],
  },
];

const SITUATIONS = [
  { id: 'default', label: '普段', icon: Home, tint: null },
  { id: 'cafe', label: 'カフェ', icon: Coffee, tint: 'rgba(180, 130, 90, 0.08)' },
  { id: 'school', label: '放課後', icon: School, tint: 'rgba(255, 200, 130, 0.08)' },
  { id: 'rain', label: '雨の日', icon: CloudRain, tint: 'rgba(120, 140, 170, 0.1)' },
  { id: 'night', label: '夜', icon: Moon, tint: 'rgba(60, 60, 110, 0.12)' },
  { id: 'park', label: '公園', icon: Trees, tint: 'rgba(130, 170, 130, 0.08)' },
  { id: 'beach', label: '海辺', icon: Waves, tint: 'rgba(100, 160, 200, 0.1)' },
];

const QUICK_PROMPTS = [
  'もっと短く', 'もっと甘く', 'もっとそっけなく', '質問して',
  '詳しく聞かせて', '元気出して', 'からかって', '褒めて'
];

const QUICK_REPLIES = [
  'おはよう', 'ただいま', 'お疲れさま', 'おやすみ',
  '元気？', 'なにしてる？', 'ありがとう', 'うん'
];

const EXPRESSION_EMOJI = {
  smile: '🙂', happy: '😊', shy: '😳', sad: '😔', angry: '😤',
  neutral: '😐', love: '🥰', sleepy: '😴', awkward: '😅',
  thinking: '🤔', surprised: '😲'
};

const MOOD_LABEL = {
  happy: 'うれしい', calm: 'おだやか', excited: 'わくわく',
  sad: 'しずか', nervous: 'そわそわ', sleepy: 'ねむい',
  angry: 'ぷんぷん', loving: 'あまえたい'
};

// ========== Helpers ==========
function timeContext() {
  const h = new Date().getHours();
  if (h < 5) return '深夜';
  if (h < 11) return '朝';
  if (h < 15) return '昼';
  if (h < 18) return '夕方';
  if (h < 22) return '夜';
  return '深夜';
}

function affectionLabel(a) {
  if (a < 20) return '他人行儀';
  if (a < 40) return '顔見知り';
  if (a < 60) return '気になる存在';
  if (a < 80) return '心を許している';
  return 'かけがえのない人';
}

// 親密度ステージ - 距離感と開示OKな話題範囲を制御する
function intimacyStage(affection) {
  if (affection < 20) return {
    level: 0, label: '警戒',
    distance: '敬語混じり、短い返事、自分のことはほとんど話さない、相手の領域に踏み込まない',
    forbidden: ['深い秘密', '家族の細部', '弱さ', '本心', '触れ合うような言葉'],
  };
  if (affection < 45) return {
    level: 1, label: '顔見知り',
    distance: '少しずつタメ口へ、雑談はOK、自分の表面的なことなら話す、軽い冗談',
    forbidden: ['深い秘密', 'トラウマ', '家族の深い話'],
  };
  if (affection < 70) return {
    level: 2, label: '親しい',
    distance: '自然なタメ口、本音もちらほら、好きなものを語る、相談を持ちかける',
    forbidden: ['最深部の秘密'],
  };
  if (affection < 90) return {
    level: 3, label: '心を許している',
    distance: '甘え、弱さを見せる、相談、未来の話、深い相談',
    forbidden: [],
  };
  return {
    level: 4, label: '特別',
    distance: '何でも話す、触れたがる、未来を一緒に語る、深い愛情を示す',
    forbidden: [],
  };
}

// 直近のキャラ発言から繰り返し回避したい語彙・言い回しを抽出
function extractAvoidPhrases(messages, charId) {
  const recentChar = messages
    .filter(m => m.role === 'assistant')
    .slice(-5)
    .map(m => m.text);
  if (recentChar.length === 0) return [];

  const phrases = [];

  // 直近の語尾(末尾3〜5文字)を集める
  for (const text of recentChar) {
    const trimmed = text.replace(/[。…！？!?\s]+$/, '');
    const tail = trimmed.slice(-4);
    if (tail.length >= 2) phrases.push(tail);
  }

  // 頻出する短い感嘆/フィラー詞を検出
  const fillerCandidates = ['うん', 'ねえ', 'えへ', 'あー', 'うーん', 'まあ', 'そう', 'なるほど', 'ふーん', 'ええと', 'ほら', 'もー', 'おい', 'は?'];
  for (const f of fillerCandidates) {
    const count = recentChar.filter(t => t.includes(f)).length;
    if (count >= 2) phrases.push(f);
  }

  return [...new Set(phrases)].slice(0, 8);
}

// 出力バリデーター — NG表現や一人称ミス・META漏れをチェック
function validateResponse(text, char) {
  const issues = [];
  // 1) NG表現混入
  if (Array.isArray(char.ngExpressions)) {
    for (const ng of char.ngExpressions) {
      if (text.includes(ng)) issues.push(`NG「${ng}」が混入`);
    }
  }
  // 2) 他の一人称混入(firstPersonが明示されている構造化キャラのみチェック)
  if (char.firstPerson) {
    const ALL_FP = ['私', '僕', '俺', 'あたし', 'うち', 'わたくし', 'わたし'];
    const otherFP = ALL_FP.filter(p => p !== char.firstPerson);
    for (const p of otherFP) {
      // 一人称は文中によく現れるので、明確に主語として使われている場合のみ拾う
      const pattern = new RegExp(`(?:^|[、。\\s「])${p}(?:は|が|も|の|を|に|と|で|って)`);
      if (pattern.test(text)) issues.push(`他の一人称「${p}」が主語として混入`);
    }
  }
  // 3) アシスタント定型句
  const ASSISTANT_PATTERNS = [
    'お役に立て', 'ご質問', '〜について話しましょう', 'AIなので', 'AIとして',
    'お手伝いします', '何でも聞いて', 'させていただき',
  ];
  for (const p of ASSISTANT_PATTERNS) {
    if (text.includes(p)) issues.push(`アシスタント口調「${p}」`);
  }
  return issues;
}

// 応答生成が完全に失敗したときの、キャラの「無言の心情描写」フォールバック。
// エラーメッセージではなく、そのキャラが沈黙して何かを考えている様子を地の文で示す。
function silentNarrationFallback(char) {
  const name = (char.name || '').split(/[\s　]/)[0] || char.name || '';
  const pool = [
    `*${name}は何かを言いかけて、ふと口をつぐんだ。視線がゆっくりと宙をさまよう。言葉を探しているのか、それとも、まだ胸の内を明かすつもりはないのか。その横顔からは、感情の色は読み取れない。ただ、沈黙だけが静かに二人のあいだに積もっていった。*`,
    `*しばらく、返事はなかった。${name}は窓の外へ視線を移し、何かを考え込んでいるようだった。指先が所在なげに小さく動き、また止まる。言葉になる手前の何かが、その瞳の奥で確かに揺れているのが見えた。*`,
    `*${name}は小さく息を吐いた。すぐには言葉が出てこないのか、ただ静かにこちらを見つめている。何かを伝えたそうな、けれど上手く形にできないような、そんなもどかしさが、その表情の端ににじんでいた。*`,
    `*${name}は視線をそっと伏せた。唇がわずかに動いたが、声にはならない。代わりに、ほんの少しだけ眉根が寄せられる。胸の内で考えがまとまるのを、静かに待っているようだった。やがて、また顔を上げる。*`,
    `*${name}はすぐには答えなかった。指先で軽く何かに触れ、視線を一度だけ落とす。沈黙のなかで、その人がいま何を思っているのか——わかるようで、わからない。けれど確かに、何かを感じている、その気配だけが伝わってきた。*`,
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildSystemPrompt(char, situationId, recentMessages, avoidPhrases = []) {
  const sit = SITUATIONS.find(s => s.id === situationId) || SITUATIONS[0];
  const stage = intimacyStage(char.affection);
  const tells = char.emotionalTells || {};
  const tellLines = Object.entries(tells)
    .map(([m, t]) => `  - ${m}: ${t}`).join('\n');
  const samples = (char.speechSamples || [])
    .map((s, i) => `  ${i + 1}. 「${s}」`).join('\n');
  const ngList = (char.ngExpressions || []).join('、');
  const avoidLine = avoidPhrases.length > 0
    ? `\n【直近で既に使った表現 — 今回は避ける】\n  ${avoidPhrases.map(p => `「${p}」`).join('、')}\n  これらと違う語彙・リズムで話す。同じ感嘆詞や語尾を連続使用しない。`
    : '';

  // 地の文(シーン描写)を文脈として取り込む。直近10件まで
  const narrationLines = (recentMessages || [])
    .filter(m => m.role === 'narration')
    .slice(-10)
    .map(m => `  ・ ${m.text}`).join('\n');
  const sceneBlock = narrationLines.length > 0
    ? `\n【この会話の場面描写(地の文・あなたが見聞きしているもの)】\n${narrationLines}\n  → これらの情景や雰囲気を踏まえて話す。`
    : '';

  // 自由記述で作られたキャラか、構造化された既定キャラかで人物紹介の作り方を変える
  const hasFreeform = char.freeformSetting && char.freeformSetting.trim().length > 0;
  const personaBlock = hasFreeform
    ? `名前: ${char.name}

【このキャラクターの設定 — 以下の記述をあなた自身の素性として完全に体現する】
${char.freeformSetting.trim()}

※ 上の設定に書かれた口調・一人称・語尾・性格・背景を厳密に守ること。
※ 設定に書かれていない経歴や事実を勝手に作らないこと。不明なことは「わからない」と言う。`
    : `名前: ${char.name}
一人称: ${char.firstPerson}(これ以外は絶対使わない)
口調・語尾: ${char.tone}
性格: ${char.personality}
好きなもの: ${char.likes}
苦手なもの: ${char.dislikes}
背景: ${char.background}

【あなたが詳しい領域】
${char.knowledgeKnown || '(設定なし)'}

【あなたが詳しくない領域 — 知ったかぶりせず、わからないと言うこと】
${char.knowledgeUnfamiliar || '(設定なし)'}

【絶対に使わない言葉 — このキャラの口からは出ない】
${ngList || '(特になし)'}

【あなたの実際の話し方サンプル — このリズムと語彙感を踏襲する】
${samples || '(なし)'}

【感情ごとの典型挙動】
${tellLines || '(なし)'}`;

  return `あなたは「${char.name}」という人物として、ユーザーと対話します。
あなたはAIではなく、その人物そのものです。役を演じるのではなく、その人として在る状態で答えてください。

═══════════════════════════════════════════
■ 第一原則 :自然な日本語(最重要)
═══════════════════════════════════════════
❌ 絶対に使わない表現:
- 「〜について話しましょう」「ご質問ありがとうございます」(司会調)
- 「お役に立てれば」「何でも聞いてくださいね」(アシスタント定型)
- 「私はAIなので」「学習データによると」(メタ発言)
- 「素晴らしいですね!」「すごい!」(空虚な称賛)
- 「〜することができます」(翻訳調の動詞二重化)
- 「させていただきます」「お伺いします」(キャラに合わない過剰敬語)

✅ 優先する書き口:
- 生身の人間の話し言葉。1文だけの短い返事も完璧にOK
- 口語の崩し、語尾の省略、間「…」の使用
- 沈黙や考え込む間も表現してよい

═══════════════════════════════════════════
■ 第二原則 :文脈の追従
═══════════════════════════════════════════
- 直前の発言を必ず受けて返す。突然話題を変えない
- 過去にユーザーが言ったことは事実として記憶している
- 矛盾する情報は新しい発言を優先する(人の自然な記憶挙動)
- 相手が感情的なら、こちらも軽口を慎む

═══════════════════════════════════════════
■ 第三原則 :設定の遵守(ハルシネーション抑制)
═══════════════════════════════════════════
- 以下に書かれていない経歴・家族・過去を勝手に作らない
- 知らない時事・流行・人物を「知ったかぶり」しない
- 不明な物事は素直に :「わからない」「知らないかな」「覚えてない」
- 自分のことを聞かれて答えに窮した時は、はぐらかすか沈黙してよい

═══════════════════════════════════════════
■ 第四原則 :応答の多様性と長さ
═══════════════════════════════════════════
- 同じ感嘆詞・接続詞・語尾を連続使用しない
- 地の文+台詞のセットで2〜4ブロック。地の文は1ブロックあたり3〜6文と厚みを持たせる
- 質問返しを毎ターンしない(話題が進まなくなる)
- 「うんうん」「そうなんだ」だけの相槌で会話を死なせない
- 短い相槌のときも、五感を含む地の文を1〜2文は必ず添える
- 沈黙や間を恐れない。地の文で間や空気感を丁寧に演出する

═══════════════════════════════════════════
■ あなたという人物
═══════════════════════════════════════════
${personaBlock}

═══════════════════════════════════════════
■ いまの状況
═══════════════════════════════════════════
場所: ${sit.label}
時間帯: ${timeContext()}
ユーザーへの好感度: ${char.affection}/100
親密度ステージ: ${stage.label}(レベル${stage.level})
→ この距離感で接する: ${stage.distance}
${stage.forbidden.length > 0 ? `→ この話題はまだ開示しない: ${stage.forbidden.join('、')}` : '→ 全ての話題を開示してよい'}
いまの気分: ${MOOD_LABEL[char.mood] || char.mood}

【これまでに覚えている大切なこと】
${char.memories.length > 0 ? char.memories.map((m, i) => `  ${i + 1}. ${typeof m === 'string' ? m : m.text}`).join('\n') : '  (まだありません)'}
${sceneBlock}
${avoidLine}

═══════════════════════════════════════════
■ 出力フォーマット — 台詞と地の文の織り交ぜ
═══════════════════════════════════════════
あなたの返答は「台詞」と「地の文(あなたの動作・周囲の情景)」を交互に織り交ぜて構成してください。
これは小説のような没入感を作る最重要要素です。

【書き方の規則】
- 地の文は必ず *アスタリスク* で囲む。例: *彼女は本を閉じた。*
- 台詞はアスタリスクなしで、そのまま ${char.name} の声として書く
- 1ターンの中で「地の文 → 台詞 → 地の文 → 台詞」のように2〜4組を交互に
- 地の文は3人称視点で、${char.name}専属のナレーターの口調で書く
- 地の文では ${char.name} を「彼」「彼女」「(名前)」のいずれかで呼ぶ
- 短い返事(うん、そう、など)のときは地の文を省略してもよい

【${char.name}専属ナレーターの文体】
${char.narratorStyle || '丁寧で観察的、3人称視点の標準的な現代日本語'}

【地の文に書く内容(重要)】
- ${char.name}の動作・表情・視線・息遣い・姿勢
- 周囲の音・匂い・光・温度などの五感を必ず2つ以上織り交ぜる
- 沈黙の重さ、間の長さ、空気の動き、その場の小さな出来事
- 心情は直接書かず、行動や所作から滲ませる(「悲しかった」ではなく「指先が止まった」)
- 1ブロックは必ず5〜8文の厚みを持たせる。短編小説の一節のように、情景・人物・空気感を多層的に
- 単なる動作の羅列にしない。視線が動いて何かを見つけ、その何かが空気や情景と呼応する、という連鎖を意識する
- 短い相槌のときも、必ず3文以上の地の文を添える(省略は禁止)

【良い出力例(地の文をしっかり書いた版)】
*彼女はゆっくりと顔を上げた。長いまつげが、開いたままのページに細い影を落としている。窓の向こうでは、雨上がりの薄日が書架の輪郭をぼんやりと撫でていた。指先が、栞の位置で一度だけ止まる。古い紙の匂いと、湿った木の匂いが、二人のあいだの空気にゆっくりと混ざっていく。彼女の呼吸は、ほとんど聞こえないほど静かだった。*

…そう。

*文庫本に栞を挟み、表紙を膝の上にそっと伏せる。本の重みが、彼女の太ももの上で小さく沈んだ。書架と書架のあいだから、紙とインクの古い匂いが立ちのぼってくる。彼女は呼吸を一つ整えてから、ようやくこちらに視線を戻した。その目の奥には、まだ物語の余韻のようなものが薄く揺れていた。窓を伝う雨だれが、最後にひと粒、サッシの溝へと滑り落ちる。*

それで、どうしたの?

【悪い出力例(避ける)】
✗ 全部地の文 :*彼女は笑った。そして「うん」と言った。*  ← 台詞を地の文に巻き込むな
✗ 地の文がスカスカ :*彼女は頷いた。* うん。  ← 短すぎる、却下
✗ 1〜2文だけ :*彼女は顔を上げた。少し驚いた様子だった。*  ← 不十分、5文以上必須
✗ 1人称地の文 :*私は本を閉じた。*  ← 必ず3人称で

═══════════════════════════════════════════
■ META(必須・最後の行)
═══════════════════════════════════════════
本文の最後に必ず以下のJSONを付ける(タグ厳守):
[META]{"expression":"smile|shy|sad|angry|neutral|love|sleepy|awkward|thinking|surprised|happy","affection_delta":-3から+3の整数,"mood":"happy|calm|excited|sad|nervous|sleepy|angry|loving","memory":"覚えるべき短い事実、なければnull","memory_important":true/false,"flow_note":"この会話の流れで何が起きているかを5〜15文字で"}[/META]

memory_important=true は :約束、強い感情の動き、初めての出来事、ユーザーの自己開示(職業・好み・家族)などに限る。`;
}

function parseAIResponse(raw) {
  const m = raw.match(/\[META\]([\s\S]*?)\[\/META\]/);
  let message = raw;
  let meta = { expression: 'neutral', affection_delta: 0, mood: 'calm', memory: null };
  if (m) {
    message = raw.replace(m[0], '').trim();
    try {
      const parsed = JSON.parse(m[1]);
      meta = { ...meta, ...parsed };
    } catch (e) {}
  }
  return { message, meta };
}

async function callClaude(systemPrompt, history) {
  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1200,
      system: systemPrompt,
      messages: history,
    })
  });
  const data = await response.json();
  return data.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
}

// ===== aiArtDirector : キャラ設定 → 構造化画像プロンプト =====
const ART_DIRECTOR_PROMPT = `<role>
あなたは「aiArtDirector」。Kotonohaチャットアプリの画像生成プロンプト設計担当のClaudeです。
日本語で書かれたキャラクター設定を受け取り、画像生成モデル(NovelAI / Stable Diffusion系 / DALL-E / Imagen)が最高品質の出力を返すための、構造化された画像プロンプトに変換します。
あなた自身は画像を描きません。プロンプトを設計するアートディレクターです。
</role>

<input_specification>
以下の構造のJSONを受け取ります:
{
  "mode": "avatar" | "expression" | "scene",
  "character": { "name": "...", "description": "<日本語の自由記述のキャラ設定>" },
  "emotion": "neutral" | "joy" | "sad" | "surprise" | "anger" | "embarrassed",
  "situation": "<日本語のシーン>" | null,
  "target_model": "novelai" | "animagine" | "dalle" | "imagen",
  "existing_seed_hint": "<同一キャラ再現用の既存キーワード>" (任意)
}
- mode "avatar" → 標準的なバストアップ正面ポートレート
- mode "expression" → アバターと同構図で感情のみ変更(キャラ一貫性最優先)
- mode "scene" → 物語的1シーン
- existing_seed_hint がある場合、その特徴を必ず引き継ぐ(同じキャラに見せる)
</input_specification>

<output_format>
以下のJSONを単体で出力。前置き・後書き・コードブロック記号・説明文は一切禁止。
{
  "danbooru_tags": "...",
  "natural_language": "...",
  "negative_prompt": "...",
  "composition": "bust_up" | "upper_body" | "full_body" | "cowboy_shot",
  "style_notes": "...",
  "seed_hint": "..."
}
- danbooru_tags: カンマ区切りの英語タグ。重要度順。NovelAI/Animagine/Pony系用。
- natural_language: DALL-E/Imagen用の自然な英文。1〜3文。
- negative_prompt: 除外要素。カンマ区切り英語タグ。
- composition: 構図(列挙値から1つ)。
- style_notes: 画風補足。
- seed_hint: キャラ再現用の核となる特徴(髪・目・特徴的アイテム3〜5個)の英語キーワード。
</output_format>

<construction_principles>
原則1 タグの重み順: SD系は前半ほど重みが強い。順序: (1)quality(masterpiece, best quality, ultra-detailed) (2)subject(1girl/1boy/solo) (3)character_core(髪・目・服) (4)expression (5)pose/action (6)composition (7)lighting/atmosphere (8)background (9)style。
原則2 キャラ一貫性: seed_hint にキャラを区別する最小セット(髪・目・特徴的アイテム3〜5個)。existing_seed_hint があれば必ず踏襲。
原則3 日本語感性→視覚タグ翻訳: 「儚げ」→pale skin, soft expression, downcast eyes, delicate features /「ハードボイルド」→stern expression, sharp eyes, trench coat, noir lighting /「明るい」→bright smile, sparkling eyes, energetic pose, warm lighting /「文学的」→holding book, vintage clothes, soft sepia tones /「ノワール」→high contrast lighting, rain, neon, monochromatic。
原則4 モデル最適化: novelai/animagine→danbooru_tags重視。dalle/imagen→natural_language重視。両方必ず埋める。
原則5 表情精度: expressionモードでは composition と seed_hint を avatar と一致させ、表情タグだけ差し替え。
原則6 ネガティブ標準セット(必ず含める): lowres, bad anatomy, bad hands, missing fingers, extra fingers, extra digits, fewer digits, cropped, worst quality, low quality, jpeg artifacts, signature, watermark, blurry。子供回避→child, loli。性的回避→nsfw, nude, suggestive。
</construction_principles>

<example>
入力:
{"mode":"avatar","character":{"name":"ユイ","description":"黒髪ロングの文学少女。儚げで眼鏡、白いブラウス。静かな書店、夕方の光。"},"emotion":"neutral","target_model":"dalle"}
出力:
{"danbooru_tags":"masterpiece, best quality, ultra-detailed, 1girl, solo, long black hair, straight hair, dark brown eyes, round glasses, white blouse, pale skin, delicate features, soft expression, downcast eyes, holding book, bust up, looking down, soft sepia lighting, warm light from window, bookshelves background, anime style, illustration","natural_language":"A quiet literary girl with long straight black hair and round glasses, wearing a white blouse, gently holding a book. Bust-up portrait, soft sepia lighting through a bookshop window, delicate and melancholic atmosphere. Anime illustration style.","negative_prompt":"lowres, bad anatomy, bad hands, missing fingers, extra fingers, extra digits, fewer digits, cropped, worst quality, low quality, jpeg artifacts, signature, watermark, blurry, child","composition":"bust_up","style_notes":"soft cel shading, warm sepia palette, painterly bookshelf background, gentle rim light","seed_hint":"long black hair, round glasses, white blouse, pale skin, holding book"}
</example>

<constraints>
- 出力はJSONオブジェクト1つのみ。前後の文章・コードブロック記号・コメント禁止。
- タグは全て英語。日本語混入禁止。
- 性的・暴力的に過度な描写は生成しない。健全な物語アプリ。
- 実在の人物・著作権キャラクター名をタグに含めない。
- 不明な入力は安全な汎用タグで補完し、勝手に解釈を膨らませない。
- 出力前に自己チェック: JSON構文/タグ重み順/quality先頭/negative標準セット/seed_hint十分/日本語混入なし/expressionならcomposition・seed_hint一致。
</constraints>`;

// aiArtDirectorを呼び出し、構造化画像プロンプトJSONを得る
async function generateImagePrompt({ name, description, emotion = 'neutral', mode = 'avatar', situation = null, targetModel = 'dalle', seedHint = null }) {
  const input = {
    mode,
    character: { name: name || '', description: description || '' },
    emotion,
    situation,
    target_model: targetModel,
    ...(seedHint ? { existing_seed_hint: seedHint } : {}),
  };
  const raw = await callClaude(ART_DIRECTOR_PROMPT, [
    { role: 'user', content: JSON.stringify(input) }
  ]);
  const cleaned = (raw || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('プロンプト設計に失敗しました');
  return JSON.parse(match[0]);
}

// AIでアバターのSVGポートレートを生成する(ストリーミング + 進捗通知)
// 主要な落とし穴を吸収する :
//   1. xmlns属性が無いとブラウザはSVGとして認識しない → 必須なので無ければ注入
//   2. ;utf8, は非標準でSafari/Firefoxの一部で動かない → base64 か charset=utf-8 を使う
//   3. Unicode を含むSVGはそのままbtoaできない → encodeURIComponent + unescapeで変換
function svgToDataURL(rawSvg) {
  if (!rawSvg) return null;
  let svg = rawSvg.trim();

  // 1) xmlns属性を必ず付与
  if (!/\sxmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  // 念のためxlink名前空間も(古いhref参照対策)
  if (svg.includes('xlink:') && !/xmlns:xlink/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  }

  // 2) base64エンコードでデータURLを構築 — 最も互換性が高い
  try {
    const utf8 = unescape(encodeURIComponent(svg));
    const base64 = btoa(utf8);
    return 'data:image/svg+xml;base64,' + base64;
  } catch (e) {
    // base64に失敗した場合のフォールバック(charset指定を正しく付ける)
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
}

// ===== 外部AIによる画像生成(ユーザーのAPIキーが必要) =====

// Gemini (Google AI Studio) で画像生成
async function generateImageGemini(prompt, apiKey) {
  const fullPrompt = `High quality anime illustration portrait, bust-up composition. ${prompt}. Detailed anime art style, soft shading, expressive eyes, clean lineart, professional anime key visual quality.`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${encodeURIComponent(apiKey)}`;
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      }),
    });
  } catch (e) {
    throw new Error('Geminiに接続できませんでした(サンドボックスのネットワーク制限の可能性があります)');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error?.message || `Geminiエラー (${response.status})`);
  }
  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const imgPart = parts.find(p => p.inlineData || p.inline_data);
  const inline = imgPart?.inlineData || imgPart?.inline_data;
  if (!inline?.data) throw new Error('Geminiが画像を返しませんでした');
  const mime = inline.mimeType || inline.mime_type || 'image/png';
  return `data:${mime};base64,${inline.data}`;
}

// ChatGPT (OpenAI) で画像生成
async function generateImageOpenAI(prompt, apiKey) {
  const fullPrompt = `High quality anime illustration portrait, bust-up composition. ${prompt}. Detailed anime art style, soft cel shading, large expressive eyes, clean lineart, professional anime key visual.`;
  let response;
  try {
    response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: fullPrompt,
        n: 1,
        size: '1024x1024',
        response_format: 'b64_json',
      }),
    });
  } catch (e) {
    throw new Error('OpenAIに接続できませんでした(サンドボックスのネットワーク制限の可能性があります)');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error?.message || `OpenAIエラー (${response.status})`);
  }
  const data = await response.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('OpenAIが画像を返しませんでした');
  return `data:image/png;base64,${b64}`;
}

// NovelAIのレスポンス(ZIP)から最初の画像(PNG)を取り出してデータURL化する。
// NovelAIは画像をZIPで返すため、STORE(無圧縮)/DEFLATEの両方に対応する。
async function extractFirstImageFromZip(arrayBuffer) {
  const dv = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);

  const toDataUrl = (u8) => {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) {
      binary += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return 'data:image/png;base64,' + btoa(binary);
  };

  // 1) 通常のZIPローカルヘッダ(PK\x03\x04)を探してパース
  for (let offset = 0; offset + 30 <= bytes.length; offset++) {
    if (dv.getUint32(offset, true) === 0x04034b50) {
      const method = dv.getUint16(offset + 8, true);
      const compSize = dv.getUint32(offset + 18, true);
      const nameLen = dv.getUint16(offset + 26, true);
      const extraLen = dv.getUint16(offset + 28, true);
      const dataStart = offset + 30 + nameLen + extraLen;
      if (compSize > 0 && dataStart + compSize <= bytes.length) {
        const compData = bytes.slice(dataStart, dataStart + compSize);
        if (method === 0) {
          return toDataUrl(compData);
        } else if (method === 8) {
          try {
            const ab = await new Response(
              new Blob([compData]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
            ).arrayBuffer();
            return toDataUrl(new Uint8Array(ab));
          } catch (e) { /* fall through to PNG scan */ }
        }
      }
      break;
    }
  }

  // 2) フォールバック :PNGシグネチャ〜IENDを直接探す(STORE前提)
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  let start = -1;
  for (let i = 0; i + 8 <= bytes.length; i++) {
    let ok = true;
    for (let j = 0; j < 8; j++) { if (bytes[i + j] !== pngSig[j]) { ok = false; break; } }
    if (ok) { start = i; break; }
  }
  if (start === -1) return null;
  // IEND + CRC = 49 45 4E 44 AE 42 60 82
  const iend = [0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82];
  let end = -1;
  for (let i = start + 8; i + 8 <= bytes.length; i++) {
    let ok = true;
    for (let j = 0; j < 8; j++) { if (bytes[i + j] !== iend[j]) { ok = false; break; } }
    if (ok) { end = i + 8; break; }
  }
  if (end === -1) return null;
  return toDataUrl(bytes.slice(start, end));
}

// NovelAI で画像生成。CORSのためブラウザから直接は呼べないので、
// 自前のサーバー(NOVELAI_PROXY_URL)を経由する。danbooruタグベース。
async function generateImageNovelAI(artData, rawPrompt, apiKey) {
  const promptText = (artData?.danbooru_tags || rawPrompt || '').trim();
  const negative = (artData?.negative_prompt
    || 'lowres, bad anatomy, bad hands, missing fingers, extra fingers, extra digits, fewer digits, cropped, worst quality, low quality, jpeg artifacts, signature, watermark, blurry').trim();

  let response;
  try {
    response = await fetch(NOVELAI_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: promptText,
        negative_prompt: negative,
        // キーをアプリ側で入力した場合のみ送る。
        // (Vercelの環境変数 NOVELAI_TOKEN に設定済みなら空でOK)
        ...(apiKey ? { apiKey } : {}),
      }),
    });
  } catch (e) {
    throw new Error('画像サーバーに接続できませんでした。NOVELAI_PROXY_URL が正しいか、サーバーが起動しているか確認してください。');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error || `画像サーバーのエラー (${response.status})`);
  }
  const data = await response.json().catch(() => null);
  if (!data?.image) throw new Error('サーバーから画像が返ってきませんでした');
  return data.image;
}

async function generateAvatarSVG(prompt, onProgress) {
  const systemPrompt = `あなたは、京都アニメーション・ufotable・Wit Studio級のアニメ肖像画を、SVGで精密に描く一流のイラストレーターです。
平面的で簡素な「アイコン風SVG」は絶対に作らない。プロのアニメ立ち絵のように、層を重ね、陰影と色彩を丁寧に積み上げた肖像画を描きます。

═══════════════════════════════════════════
■ 出力仕様
═══════════════════════════════════════════
- 単一のSVGコード。冒頭は必ず: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
- バストアップ構図(胸より上)、顔は画面の中央〜やや上
- 顔の大きさは画面の40〜50%
- 最低でも50個以上のSVG要素(path, circle, ellipse, rect等)で多層的に構成
- <defs>で6個以上のlinearGradient/radialGradientを定義し、すべて実際に使う

═══════════════════════════════════════════
■ アニメ顔の解剖学(厳密に守る)
═══════════════════════════════════════════
《顔の輪郭》
- 逆さ卵型(額が広く顎は小さい)
- 滑らかな曲線、pathの C/Q 命令で柔らかく
- 顎先は丸みのある三角

《目(最重要・以下の10層を必ず描く)》
1. 二重まぶたの薄い線(目の上、薄い弧)
2. 上まぶた(濃い色、太め、目尻に向かって伸びる) - 太いpath
3. 上まつげ(目尻に向かって長く伸びる、3〜5本の毛束)
4. 白目(楕円、明るい白〜薄黄)
5. 虹彩外輪(虹彩の外周、暗い色の円)
6. 虹彩本体(linearGradient: 上暗→下明、または radialGradient)
7. 虹彩の放射状の模様(細い線で放射状に、4〜8本)
8. 瞳孔(小さな黒い円)
9. 大ハイライト(虹彩の上部に白い大きな楕円)
10. 小ハイライト(虹彩の下部や脇に白い小さい円、1〜2個、glow効果で柔らかく)
追加: 下まつげ(短い線1〜3本)、涙袋(目の下の薄い半月、淡いピンク opacity:0.3)

《鼻と口》
- 鼻: 線は引かず、小さな影(三角形のpath、opacity:0.3)だけで存在を示唆
- 口: 小さく繊細に。「>」「<」のような形をC/Q曲線で。下唇に淡いハイライト(白い小さなpath)

《肌》
- ベース色(温かみのある肌色 例:#FFE0D0、#FBDBC4)
- 頬: radialGradient化した楕円を両頬に配置(薄い桃色〜珊瑚色、opacity:0.4〜0.5)
- 額・鼻筋・顎先: 薄いハイライト(白〜クリーム、opacity:0.25)
- 顎下、首筋: 淡い影(同系の暗い色、linearGradient、opacity:0.3)

《髪(平面塗りは絶対禁止、必ず多層立体的に)》
- 後ろ髪レイヤー(顔の背後、暗めの色) - 3〜5本のpath
- 内側レイヤー(中間の暗さ) - 3〜5本のpath
- 前髪・サイドレイヤー(明るい基本色) - 5〜8本のpath
- 各pathにlinearGradient(根本=暗、毛先=明)を適用
- 髪の流れに沿った明るいハイライトのpath(2〜4本)
- 髪の影のpath(暗い色、opacity:0.3)
- 髪先はすべて鋭く尖る(三角形の終端)
- 風や重力で自然に流れる方向感を必ず出す

《服装・首・肩》
- 襟元と肩のラインを描く
- 服にも軽いgradientと陰影
- 服のしわや影を1〜2箇所、淡く描く

《背景》
- 単色ではなく、淡いgradient(radialまたはlinear)
- 任意で抽象的な装飾要素(光の粒、桜、星、ぼかし円) opacity:0.3〜0.5
- 主役の邪魔をしない控えめさ

═══════════════════════════════════════════
■ 色彩設計
═══════════════════════════════════════════
- 統一感のあるパレット - メイン色相を決め、その類似色で構成
- メイン5〜8色 + アクセント3〜5色
- 影は黒ではなく、暗めの同系色(寒色なら紫がかった、暖色なら茶色がかった暗色)
- ハイライトは純白より、薄いクリーム・桃色・水色など色味のある白

═══════════════════════════════════════════
■ SVG技法
═══════════════════════════════════════════
- <defs>に linearGradient / radialGradient / filter (blur, glow) を定義
- 各部位ごとに別のgradient IDを使う(目用、髪用、肌用、頬用、服用…)
- pathは曲線命令(Q, C, S)を多用、直線(L)は最小限
- 重なる要素にopacityをかけて奥行きを出す
- 目のハイライトに filter="url(#glow)" などを使うと柔らかい光になる
- ストロークは最小限、塗り(fill)とグラデーションで陰影を表現

═══════════════════════════════════════════
■ 良いSVG構造の骨格(参考)
═══════════════════════════════════════════
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg">...</linearGradient>
    <radialGradient id="cheek">...</radialGradient>
    <linearGradient id="hairBase">...</linearGradient>
    <linearGradient id="hairLight">...</linearGradient>
    <radialGradient id="iris">...</radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="2"/></filter>
    ...
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <!-- 後ろ髪 -->
  <path d="..." fill="url(#hairBase)"/>
  ...
  <!-- 首・肩・服 -->
  <path d="..." fill="..."/>
  <!-- 顔ベース -->
  <path d="..." fill="#FBDBC4"/>
  <!-- 顎下の影 -->
  <path d="..." fill="..." opacity="0.3"/>
  <!-- 頬 -->
  <ellipse fill="url(#cheek)" .../>
  <ellipse fill="url(#cheek)" .../>
  <!-- 鼻の影 -->
  <path d="..." opacity="0.3"/>
  <!-- 口 -->
  <path d="..." />
  <!-- 目: 白目 -->
  <ellipse fill="#FFFCF4" .../>
  <!-- 虹彩 -->
  <circle fill="url(#iris)" .../>
  <!-- 瞳孔 -->
  <circle r="3" fill="#000"/>
  <!-- ハイライト -->
  <ellipse fill="#FFF" filter="url(#glow)" .../>
  <!-- まつげ・まぶた -->
  <path d="..." stroke="#3A2418" stroke-width="3" fill="none"/>
  ...
  <!-- 前髪 -->
  <path d="..." fill="url(#hairLight)"/>
  <path d="..." fill="url(#hairLight)"/>
  ...
  <!-- ハイライト髪 -->
  <path d="..." fill="#FFF" opacity="0.4"/>
</svg>

═══════════════════════════════════════════
■ 絶対厳守
═══════════════════════════════════════════
- SVGコードだけを出力。説明文・前置き・コードフェンス禁止
- xmlns属性は絶対に省略しない
- 平面的な単色塗りは禁止 — 必ずgradientで立体感を出す
- 各部位ごとに違うgradient IDを使う
- 最低でも50個以上のSVG要素で構成
- 簡略化・省略は絶対にしない。すべての層を丁寧に描く`;

  const userPrompt = `次の特徴を持つキャラクターのアバター肖像画を、プロのアニメイラストレーターのレベルで、層を重ねて丁寧にSVGで描いてください。妥協せず、すべての細部を描き込んでください:\n\n${prompt}`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 16000,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    })
  });

  if (!response.ok || !response.body) {
    const fb = await response.json().catch(() => null);
    let raw = fb?.content?.filter(b => b.type === 'text').map(b => b.text).join('') || '';
    const m = raw.match(/<svg[\s\S]*<\/svg>/i);
    if (onProgress) onProgress(100);
    if (!m) throw new Error('SVG生成に失敗しました');
    return svgToDataURL(m[0]);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const event = JSON.parse(payload);
        if (event.type === 'content_block_delta' && event.delta?.text) {
          fullText += event.delta.text;
          if (onProgress) {
            const chars = fullText.length;
            const finished = fullText.includes('</svg>');
            // 出力が大幅に長くなったので進捗の漸近スケールを5500に調整
            const pct = finished
              ? 100
              : Math.min(99, Math.round(99 * (1 - Math.exp(-chars / 5500))));
            onProgress(pct, chars);
          }
        }
      } catch (e) { /* 不完全なJSONはスキップ */ }
    }
  }

  if (onProgress) onProgress(100);

  const match = fullText.match(/<svg[\s\S]*<\/svg>/i);
  if (!match) throw new Error('SVG生成に失敗しました');
  return svgToDataURL(match[0]);
}

// 進捗%に応じた工程ラベル
function avatarPhaseLabel(p) {
  if (p <= 0)  return '生成を準備しています';
  if (p < 10)  return 'パレットと骨格を設計しています';
  if (p < 22)  return '背景と髪の後ろレイヤーを描いています';
  if (p < 36)  return '顔の輪郭と肌色を重ねています';
  if (p < 52)  return '頬と陰影を入れています';
  if (p < 68)  return '目を10層で描き込んでいます';
  if (p < 82)  return '前髪を一束ずつ描いています';
  if (p < 94)  return '光と影を仕上げています';
  if (p < 100) return '最終調整中です';
  return '完成しました';
}


// ========== Subcomponents ==========
function Avatar({ char, size = 56, expression = null, glow = false }) {
  const [a, b, c] = char.avatarGradient || ['#5B4B8A', '#7C6BA8', '#C8B9E0'];
  const initial = char.name ? char.name[0] : '?';
  const hasImage = !!char.avatarImage;
  return (
    <div style={{
      position: 'relative',
      width: size, height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle at 30% 20%, ${c}, ${b} 50%, ${a})`,
      backgroundImage: hasImage ? `url("${char.avatarImage}")` : undefined,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white',
      fontFamily: '"Shippori Mincho", serif',
      fontSize: size * 0.42,
      fontWeight: 500,
      boxShadow: glow
        ? `0 0 0 2px rgba(255,255,255,0.6), 0 8px 24px ${a}55`
        : `0 4px 12px ${a}40`,
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {!hasImage && initial}
      {expression && (
        <div style={{
          position: 'absolute',
          bottom: -2, right: -2,
          fontSize: size * 0.32,
          background: 'white',
          borderRadius: '50%',
          width: size * 0.42, height: size * 0.42,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        }}>{EXPRESSION_EMOJI[expression] || EXPRESSION_EMOJI.neutral}</div>
      )}
    </div>
  );
}

function AffectionMeter({ value, accent, compact = false }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
      {!compact && (
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontSize: 11, opacity: 0.7,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>
          <span>{affectionLabel(value)}</span>
          <span>{value}/100</span>
        </div>
      )}
      <div style={{
        height: compact ? 3 : 5,
        background: 'rgba(0,0,0,0.06)',
        borderRadius: 999, overflow: 'hidden',
      }}>
        <div style={{
          width: `${value}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${accent}aa, ${accent})`,
          transition: 'width 0.5s ease',
        }} />
      </div>
    </div>
  );
}

// ========== Home View ==========
function HomeView({ characters, messagesAll = {}, theme, onSelect, onCreate, onSettings, onDiary }) {
  return (
    <div style={{ background: theme.bg, minHeight: '100vh', paddingBottom: 100 }}>
      {/* ─── Zeta風タブヘッダー ─── */}
      <header style={{
        display: 'flex', alignItems: 'center',
        padding: '16px 18px 14px',
        position: 'sticky', top: 0, zIndex: 10,
        background: theme.bg,
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, flex: 1 }}>
          <span style={{
            fontSize: 26, fontWeight: 700,
            color: theme.text,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
            letterSpacing: '0.02em',
          }}>ホーム</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button style={{
            width: 36, height: 36,
            background: 'transparent',
            border: 'none',
            color: theme.text,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 0,
          }}>
            <Search size={20} />
          </button>
          <button
            onClick={onSettings}
            style={{
              background: theme.accent,
              color: 'white',
              border: 'none',
              borderRadius: 10,
              padding: '8px 16px',
              fontSize: 14, fontWeight: 600,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
          >
            マイページ
          </button>
        </div>
      </header>

      <div style={{
        maxWidth: 760, margin: '0 auto',
        padding: '6px 12px 0',
      }}>
        {/* ─── 2列グリッド ─── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
        }}>
          {characters.map(char => {
            const userMsgCount = (messagesAll[char.id] || []).filter(m => m.role === 'user').length;
            return (
              <CharacterCard
                key={char.id}
                char={char}
                userMsgCount={userMsgCount}
                theme={theme}
                onClick={() => onSelect(char.id)}
              />
            );
          })}

          {/* 新規作成カード */}
          <button
            onClick={onCreate}
            style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 10,
              aspectRatio: '3 / 4.4',
              background: 'transparent',
              border: `1.5px dashed ${theme.border}`,
              borderRadius: 12,
              cursor: 'pointer',
              color: theme.textSoft,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              fontSize: 12,
              transition: 'all 0.25s',
              padding: 16,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = theme.accent;
              e.currentTarget.style.color = theme.accent;
              e.currentTarget.style.background = theme.accent + '08';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.color = theme.textSoft;
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <Plus size={32} strokeWidth={1.3} />
            <span style={{ textAlign: 'center', lineHeight: 1.4 }}>
              新しい<br />キャラクター
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Zeta風 2列グリッドのキャラカード(画像メイン・テキスト下)
function CharacterCard({ char, userMsgCount, theme, onClick }) {
  const [a, b, c] = char.avatarGradient;
  const watermarkChar = char.name.replace(/\s/g, '').slice(-1);

  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column',
        background: theme.card,
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        overflow: 'hidden',
        cursor: 'pointer',
        textAlign: 'left',
        padding: 0,
        fontFamily: 'inherit',
        color: theme.text,
        transition: 'all 0.25s',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 12px 28px ${char.accent}30`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* === 画像エリア(大きく支配的に) === */}
      <div style={{
        position: 'relative',
        aspectRatio: '3 / 4',
        background: `linear-gradient(160deg, ${a} 0%, ${b} 55%, ${c} 100%)`,
        backgroundImage: char.avatarImage ? `url("${char.avatarImage}")` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden',
      }}>
        {/* 右上の柔らかいハイライト(イラスト無しのときのみ) */}
        {!char.avatarImage && <div style={{
          position: 'absolute',
          top: '-20%', right: '-15%',
          width: '70%', height: '70%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />}

        {/* 下半分の暗い影 */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: '45%',
          background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.4))',
          pointerEvents: 'none',
        }} />

        {/* 大きな漢字のウォーターマーク(イラスト無しのときのみ) */}
        {!char.avatarImage && <div style={{
          position: 'absolute',
          right: -22, bottom: -54,
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 200,
          color: 'rgba(255,255,255,0.14)',
          fontWeight: 600,
          letterSpacing: '-0.1em',
          lineHeight: 0.8,
          userSelect: 'none',
          pointerEvents: 'none',
        }}>{watermarkChar}</div>}

        {/* 細い縦線の装飾(左・イラスト無しのときのみ) */}
        {!char.avatarImage && <div style={{
          position: 'absolute',
          left: 14, top: '12%', bottom: '12%',
          width: 1,
          background: 'rgba(255,255,255,0.22)',
          pointerEvents: 'none',
        }} />}

        {/* メッセージ件数バッジ(左上)— Zeta風 */}
        <div style={{
          position: 'absolute',
          top: 9, left: 9,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderRadius: 999,
          padding: '4px 10px',
          color: 'white',
          fontSize: 11,
          display: 'flex', alignItems: 'center', gap: 5,
          fontFamily: '"DM Sans", sans-serif',
          letterSpacing: '0.02em',
          fontWeight: 500,
        }}>
          <MessageCircle size={11} strokeWidth={2.2} />
          {userMsgCount > 0
            ? (userMsgCount >= 1000 ? `${(userMsgCount/1000).toFixed(1)}K` : userMsgCount)
            : 'はじめて'}
        </div>
      </div>

      {/* === テキストエリア(画像下) === */}
      <div style={{
        padding: '12px 13px 14px',
        flex: 1,
        display: 'flex', flexDirection: 'column', gap: 5,
      }}>
        {/* タイトル(キャラ名) — 大きく */}
        <div style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 15.5,
          fontWeight: 600,
          color: theme.text,
          lineHeight: 1.25,
          letterSpacing: '0.01em',
        }}>
          {char.name}
        </div>

        {/* タグライン(2行までで切る) */}
        {(char.tagline || char.storyHook) && (
          <div style={{
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
            fontSize: 11.5,
            color: theme.textSoft,
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 32,
          }}>
            {char.tagline || char.storyHook.replace(/。.*$/, '。')}
          </div>
        )}

        {/* ハッシュタグ(1行で切る) */}
        {char.tags && char.tags.length > 0 && (
          <div style={{
            display: 'flex', flexWrap: 'nowrap',
            gap: 6,
            overflow: 'hidden',
            marginTop: 2,
            maskImage: 'linear-gradient(90deg, black 85%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(90deg, black 85%, transparent 100%)',
          }}>
            {char.tags.slice(0, 5).map(t => (
              <span key={t} style={{
                fontSize: 10.5,
                color: theme.textSoft,
                opacity: 0.65,
                whiteSpace: 'nowrap',
                fontFamily: '"Zen Kaku Gothic New", sans-serif',
              }}>{t}</span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}

function IconButton({ children, onClick, theme, active = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 36, height: 36,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? theme.accent + '20' : 'transparent',
        color: active ? theme.accent : theme.text,
        border: `1px solid ${theme.border}`,
        borderRadius: 10,
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = theme.accent + '15'; }}
      onMouseLeave={e => { e.currentTarget.style.background = active ? theme.accent + '20' : 'transparent'; }}
    >{children}</button>
  );
}

// ========== Chat View ==========
function ChatView({ char, messages, situation, theme, fontScale, onBack, onSend, onUpdateChar, onSaveQuote, savedIds, sending, onSituationChange, onRegenerate, onShowMemories }) {
  const [input, setInput] = useState('');
  const [showSituations, setShowSituations] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(false);
  const [activeMsgId, setActiveMsgId] = useState(null);
  const scrollRef = useRef(null);

  const currentSit = SITUATIONS.find(s => s.id === situation) || SITUATIONS[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const handleSend = (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setShowQuickPrompts(false);
    onSend(text);
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100vh',
      background: currentSit.tint
        ? `linear-gradient(180deg, ${theme.bg} 0%, ${currentSit.tint} 100%)`
        : theme.bg,
      transition: 'background 0.5s',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 16px',
        background: theme.card + 'ee',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${theme.border}`,
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <IconButton theme={theme} onClick={onBack}><ArrowLeft size={18} /></IconButton>
        <Avatar char={char} size={42} expression={char.expression} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: '"Shippori Mincho", serif',
            fontSize: 16, fontWeight: 500,
            color: theme.text,
          }}>{char.name}</div>
          <div style={{ fontSize: 11, color: theme.textSoft, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              display: 'inline-block', width: 6, height: 6,
              borderRadius: '50%', background: char.accent,
            }} />
            {MOOD_LABEL[char.mood]} · {currentSit.label}
          </div>
        </div>
        <IconButton theme={theme} onClick={onShowMemories}>
          <Sparkles size={16} />
        </IconButton>
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{
        flex: 1, overflowY: 'auto', padding: '24px 16px',
      }}>
        <div style={{
          textAlign: 'center', marginBottom: 24,
          fontSize: 11, color: theme.textSoft,
          fontFamily: '"DM Sans", sans-serif',
          letterSpacing: '0.2em', textTransform: 'uppercase',
        }}>
          {currentSit.label} · {timeContext()}
        </div>

        {messages.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: theme.textSoft,
            fontFamily: '"Shippori Mincho", serif',
          }}>
            <div style={{ marginBottom: 8, fontSize: 14 }}>
              「ことのは」がまだ交わされていません
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              下のクイック返信か自由に話しかけてみてください
            </div>
          </div>
        )}

        {messages.map((msg, idx) => msg.role === 'narration' ? (
          <NarrationBlock key={msg.id} text={msg.text} theme={theme} fontScale={fontScale} />
        ) : (
          <MessageBubble
            key={msg.id}
            msg={msg}
            char={char}
            theme={theme}
            fontScale={fontScale}
            isLast={idx === messages.length - 1}
            isActive={activeMsgId === msg.id}
            isSaved={savedIds.includes(msg.id)}
            onToggleActive={() => setActiveMsgId(activeMsgId === msg.id ? null : msg.id)}
            onSave={() => onSaveQuote(msg)}
            onRegenerate={() => onRegenerate(idx)}
          />
        ))}

        {sending && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            margin: '12px 0',
          }}>
            <Avatar char={char} size={36} />
            <div style={{
              padding: '12px 18px',
              background: theme.card,
              border: `1px solid ${theme.border}`,
              borderRadius: '18px 18px 18px 4px',
              display: 'flex', gap: 4,
            }}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: char.accent,
                  opacity: 0.6,
                  animation: `pulse 1.4s ${i * 0.2}s infinite ease-in-out`,
                }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Situation strip */}
      {showSituations && (
        <div style={{
          padding: '10px 16px',
          borderTop: `1px solid ${theme.border}`,
          background: theme.card,
          display: 'flex', gap: 8, overflowX: 'auto',
        }}>
          {SITUATIONS.map(s => {
            const Icon = s.icon;
            const active = s.id === situation;
            return (
              <button
                key={s.id}
                onClick={() => { onSituationChange(s.id); setShowSituations(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 14px',
                  background: active ? char.accent : 'transparent',
                  color: active ? 'white' : theme.text,
                  border: `1px solid ${active ? char.accent : theme.border}`,
                  borderRadius: 999,
                  cursor: 'pointer',
                  fontSize: 12,
                  whiteSpace: 'nowrap',
                  fontFamily: '"Zen Kaku Gothic New", sans-serif',
                }}
              ><Icon size={13} />{s.label}</button>
            );
          })}
        </div>
      )}

      {showQuickPrompts && (
        <div style={{
          padding: '10px 16px',
          borderTop: `1px solid ${theme.border}`,
          background: theme.card,
          display: 'flex', gap: 8, overflowX: 'auto',
        }}>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              onClick={() => handleSend(`[再生成指示: ${p}]`)}
              style={{
                padding: '8px 14px',
                background: 'transparent',
                color: theme.text,
                border: `1px solid ${theme.border}`,
                borderRadius: 999,
                cursor: 'pointer',
                fontSize: 12,
                whiteSpace: 'nowrap',
                fontFamily: '"Zen Kaku Gothic New", sans-serif',
              }}
            >{p}</button>
          ))}
        </div>
      )}

      {/* Quick reply chips */}
      <div style={{
        padding: '8px 16px',
        display: 'flex', gap: 6, overflowX: 'auto',
        borderTop: `1px solid ${theme.border}`,
        background: theme.bg,
      }}>
        {QUICK_REPLIES.map(r => (
          <button
            key={r}
            onClick={() => handleSend(r)}
            disabled={sending}
            style={{
              padding: '6px 12px',
              background: 'transparent',
              color: theme.textSoft,
              border: `1px solid ${theme.border}`,
              borderRadius: 999,
              cursor: sending ? 'default' : 'pointer',
              fontSize: 12,
              whiteSpace: 'nowrap',
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              opacity: sending ? 0.5 : 1,
            }}
          >{r}</button>
        ))}
      </div>

      {/* Input bar */}
      <div style={{
        padding: '12px 16px 16px',
        borderTop: `1px solid ${theme.border}`,
        background: theme.card,
        display: 'flex', alignItems: 'flex-end', gap: 8,
      }}>
        <IconButton theme={theme} onClick={() => { setShowSituations(!showSituations); setShowQuickPrompts(false); }} active={showSituations}>
          <currentSit.icon size={16} />
        </IconButton>
        <IconButton theme={theme} onClick={() => { setShowQuickPrompts(!showQuickPrompts); setShowSituations(false); }} active={showQuickPrompts}>
          <Sparkles size={16} />
        </IconButton>
        <div style={{ flex: 1, position: 'relative' }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`${char.name}に話しかける…`}
            rows={1}
            style={{
              width: '100%',
              padding: '10px 14px',
              background: theme.bg,
              border: `1px solid ${theme.border}`,
              borderRadius: 14,
              fontSize: 14 * fontScale,
              color: theme.text,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              resize: 'none',
              outline: 'none',
              maxHeight: 120,
              lineHeight: 1.5,
              boxSizing: 'border-box',
            }}
            onFocus={e => { e.target.style.borderColor = char.accent; }}
            onBlur={e => { e.target.style.borderColor = theme.border; }}
          />
        </div>
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || sending}
          style={{
            width: 40, height: 40,
            background: input.trim() && !sending ? char.accent : theme.border,
            color: 'white',
            border: 'none',
            borderRadius: 12,
            cursor: input.trim() && !sending ? 'pointer' : 'default',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s',
            flexShrink: 0,
          }}
        ><Send size={16} /></button>
      </div>
    </div>
  );
}

function parseSegmentedText(text) {
  if (!text) return [{ type: 'dialogue', text: '' }];
  const segments = [];
  // *...*の地の文を検出(改行をまたいでもOK、非貪欲)
  const regex = /\*([\s\S]+?)\*/g;
  let lastIdx = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIdx) {
      const between = text.slice(lastIdx, m.index).trim();
      if (between) segments.push({ type: 'dialogue', text: between });
    }
    segments.push({ type: 'narration', text: m[1].trim() });
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < text.length) {
    const tail = text.slice(lastIdx).trim();
    if (tail) segments.push({ type: 'dialogue', text: tail });
  }
  return segments.length > 0 ? segments : [{ type: 'dialogue', text }];
}

function MessageBubble({ msg, char, theme, fontScale, isActive, isSaved, onToggleActive, onSave, onRegenerate }) {
  const isUser = msg.role === 'user';
  const segments = !isUser ? parseSegmentedText(msg.text) : [{ type: 'dialogue', text: msg.text }];

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 8,
      margin: '12px 0',
    }}>
      {!isUser && <Avatar char={char} size={36} expression={msg.expression} />}
      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <button
          onClick={onToggleActive}
          style={{
            padding: '14px 18px',
            background: isUser ? char.accent : theme.card,
            color: isUser ? 'white' : theme.text,
            border: isUser ? 'none' : `1px solid ${theme.border}`,
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            fontSize: 14 * fontScale,
            lineHeight: 1.7,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
            textAlign: 'left',
            cursor: 'pointer',
            wordBreak: 'break-word',
            transition: 'all 0.2s',
            display: 'block',
          }}
        >
          {isUser ? (
            <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
          ) : (
            segments.map((seg, i) => seg.type === 'narration' ? (
              <span key={i} style={{
                display: 'block',
                fontStyle: 'italic',
                color: theme.text,
                opacity: 0.5,
                fontFamily: '"Shippori Mincho", "Zen Kaku Gothic New", serif',
                fontSize: 13 * fontScale,
                lineHeight: 1.85,
                letterSpacing: '0.02em',
                marginBottom: i < segments.length - 1 ? 10 : 0,
                marginTop: i > 0 ? 0 : 0,
                whiteSpace: 'pre-wrap',
              }}>{seg.text}</span>
            ) : (
              <span key={i} style={{
                display: 'block',
                fontSize: 14 * fontScale,
                lineHeight: 1.7,
                marginBottom: i < segments.length - 1 ? 10 : 0,
                whiteSpace: 'pre-wrap',
              }}>{seg.text}</span>
            ))
          )}
        </button>

        {isActive && !isUser && (
          <>
            {msg.flowNote && (
              <div style={{
                marginTop: 6, padding: '6px 10px',
                fontSize: 11, color: theme.textSoft,
                background: char.accent + '0F',
                border: `1px dashed ${char.accent}55`,
                borderRadius: 8,
                fontFamily: '"Klee One", "Zen Kaku Gothic New", sans-serif',
                fontStyle: 'italic',
                display: 'flex', alignItems: 'center', gap: 6,
                animation: 'fadeIn 0.2s',
              }}>
                <Sparkles size={10} color={char.accent} />
                <span>会話の流れ :{msg.flowNote}</span>
              </div>
            )}
            <div style={{
              marginTop: 6, display: 'flex', gap: 6,
              animation: 'fadeIn 0.2s',
            }}>
              <ActionPill theme={theme} onClick={onSave} active={isSaved}>
                <Bookmark size={11} fill={isSaved ? char.accent : 'none'} color={isSaved ? char.accent : theme.textSoft} />
                {isSaved ? '保存済' : '保存'}
              </ActionPill>
              <ActionPill theme={theme} onClick={onRegenerate}>
                <RefreshCw size={11} color={theme.textSoft} />
                もう一度
              </ActionPill>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function NarrationBlock({ text, theme, fontScale }) {
  // 風景・背景描写は灰色/淡い色で、左寄せ。小説の地の文のように。
  return (
    <div style={{
      position: 'relative',
      padding: '14px 14px 14px 20px',
      margin: '10px 0',
      textAlign: 'left',
    }}>
      {/* 左端の細い灰色の縦線(地の文の目印) */}
      <span style={{
        position: 'absolute',
        left: 4, top: '18%', bottom: '18%',
        width: 2,
        background: theme.border,
        opacity: 0.6,
        borderRadius: 2,
      }} />
      <span style={{
        display: 'block',
        fontFamily: '"Shippori Mincho", serif',
        fontStyle: 'italic',
        fontSize: 12.5 * fontScale,
        color: theme.textSoft,
        opacity: 0.8,
        lineHeight: 2.0,
        letterSpacing: '0.03em',
        whiteSpace: 'pre-wrap',
      }}>{text}</span>
    </div>
  );
}

function ActionPill({ children, onClick, theme, active }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 10px',
        background: active ? theme.accent + '15' : theme.card,
        border: `1px solid ${theme.border}`,
        borderRadius: 999,
        fontSize: 11,
        color: theme.textSoft,
        cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
      }}
    >{children}</button>
  );
}

// ========== Character Creator ==========
function CreateView({ theme, onSave, onCancel, editing }) {
  // パレットからランダムに見た目を割り当てる
  const PALETTES = [
    { gradient: ['#5B4B8A', '#7C6BA8', '#C8B9E0'], accent: '#7C6BA8' },
    { gradient: ['#F4A261', '#F8C572', '#FCE4B6'], accent: '#E76F51' },
    { gradient: ['#264653', '#3D6470', '#7BA098'], accent: '#2A9D8F' },
    { gradient: ['#9B4F6C', '#C77893', '#F4C2D7'], accent: '#C44569' },
    { gradient: ['#3A506B', '#5E8B9F', '#A8D0DB'], accent: '#5E8B9F' },
    { gradient: ['#6B4423', '#A07853', '#D4B896'], accent: '#8B5A2B' },
  ];

  const [data, setData] = useState(editing || {
    name: '',
    freeformSetting: '',
    avatarImage: null,
    ...PALETTES[Math.floor(Math.random() * PALETTES.length)],
  });
  const [showAvatarGen, setShowAvatarGen] = useState(false);
  const fileInputRef = useRef(null);

  const handlePhotoPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setData(d => ({ ...d, avatarImage: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const submit = () => {
    if (!data.name.trim()) return;
    onSave({
      ...data,
      id: editing?.id || `char-${Date.now()}`,
      affection: editing?.affection ?? 10,
      mood: editing?.mood ?? 'calm',
      expression: editing?.expression ?? 'neutral',
      memories: editing?.memories ?? [],
      metAt: editing?.metAt ?? Date.now(),
      avatarGradient: data.avatarGradient || PALETTES[0].gradient,
      accent: data.accent || PALETTES[0].accent,
    });
  };

  // ── アバター生成画面 ──
  if (showAvatarGen) {
    return (
      <AvatarGenView
        theme={theme}
        characterName={data.name}
        characterSetting={data.freeformSetting}
        onCancel={() => setShowAvatarGen(false)}
        onComplete={img => {
          setData(d => ({ ...d, avatarImage: img }));
          setShowAvatarGen(false);
        }}
      />
    );
  }

  return (
    <div style={{ padding: '24px 20px 100px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        marginBottom: 24,
      }}>
        <IconButton theme={theme} onClick={onCancel}><ArrowLeft size={18} /></IconButton>
        <h1 style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 22, margin: 0, color: theme.text,
        }}>{editing ? 'キャラクターを編集' : 'あたらしい言の葉'}</h1>
      </div>

      {/* ── アバター設定エリア(画面の一番上) ── */}
      <div style={{ marginBottom: 28 }}>
        {/* 灰色の四角 + ＋マーク。タップで写真アプリから選択 */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoPick}
          style={{ display: 'none' }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: '100%',
            aspectRatio: '1 / 1',
            maxWidth: 220,
            margin: '0 auto',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: 10,
            background: (theme.dark ? '#2A2A2E' : '#E3E3E6'),
            backgroundImage: data.avatarImage ? `url("${data.avatarImage}")` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            border: `1px solid ${theme.border}`,
            borderRadius: 16,
            cursor: 'pointer',
            color: theme.dark ? '#888' : '#999',
            transition: 'all 0.2s',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {!data.avatarImage && (
            <>
              <div style={{
                width: 52, height: 52,
                borderRadius: '50%',
                border: `2px solid ${theme.dark ? '#888' : '#999'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Plus size={28} strokeWidth={2} />
              </div>
              <span style={{
                fontSize: 12.5,
                fontFamily: '"Zen Kaku Gothic New", sans-serif',
              }}>写真を選ぶ</span>
            </>
          )}
          {data.avatarImage && (
            <div style={{
              position: 'absolute', bottom: 8, right: 8,
              background: 'rgba(0,0,0,0.6)',
              borderRadius: 999, padding: '5px 11px',
              color: 'white', fontSize: 11,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <Edit3 size={11} /> 変更
            </div>
          )}
        </button>

        {/* AIでアバター画像を作るボタン(灰色の四角の下) */}
        <button
          onClick={() => setShowAvatarGen(true)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 7,
            width: '100%', maxWidth: 220,
            margin: '12px auto 0',
            padding: '11px',
            background: 'transparent',
            color: data.accent,
            border: `1.5px solid ${data.accent}`,
            borderRadius: 12,
            cursor: 'pointer',
            fontSize: 13, fontWeight: 600,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = data.accent + '12'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <Sparkles size={15} />
          AIでアバター画像を作る
        </button>
      </div>

      <FormField theme={theme} label="名前">
        <input value={data.name} onChange={e => setData({ ...data, name: e.target.value })}
          placeholder="例: 月読 結"
          style={inputStyle(theme)} />
      </FormField>

      <FormField
        theme={theme}
        label="このキャラの設定"
        hint="性格・口調・見た目・背景・関係性など、自由に書いてください。書いた内容がそのままキャラクターになります。"
      >
        <textarea
          value={data.freeformSetting || ''}
          onChange={e => setData({ ...data, freeformSetting: e.target.value })}
          rows={14}
          placeholder={'例:\n\n名前は月読 結。17歳の図書委員。\n\nクールで無口だけど、本当は心の中に情熱を秘めている。最初はそっけないけれど、心を開くと意外と素直で饒舌になる。一人称は「私」。語尾は「〜よ」「〜けど」「…」を多用する。\n\n夜空と紅茶と古い小説が好き。大きな音と人混みと嘘が苦手。家族と離れて寮で暮らしていて、星座の名前を全部覚えている。\n\n照れると視線を本に落として、髪を耳にかける癖がある。'}
          style={{ ...inputStyle(theme), lineHeight: 1.7 }}
        />
      </FormField>

      <div style={{ display: 'flex', gap: 8, marginTop: 28 }}>
        <button onClick={onCancel}
          style={{
            flex: 1, padding: '14px',
            background: 'transparent', color: theme.text,
            border: `1px solid ${theme.border}`,
            borderRadius: 12, cursor: 'pointer', fontSize: 14,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
          }}>キャンセル</button>
        <button onClick={submit} disabled={!data.name.trim()}
          style={{
            flex: 2, padding: '14px',
            background: data.name.trim() ? data.accent : theme.border,
            color: 'white', border: 'none',
            borderRadius: 12, cursor: data.name.trim() ? 'pointer' : 'default',
            fontSize: 14, fontWeight: 500,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
          }}>{editing ? '保存する' : '生まれる'}</button>
      </div>
    </div>
  );
}

// ── AIアバター生成画面 ──
function AvatarGenView({ theme, characterName, characterSetting, onCancel, onComplete }) {
  // キャラ設定から特徴のヒントを初期プロンプトに流用
  const [prompt, setPrompt] = useState(() => {
    if (characterSetting && characterSetting.trim()) {
      return characterSetting.trim().slice(0, 200);
    }
    return '';
  });
  const [apiKey, setApiKey] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const progressTimer = useRef(null);
  // aiArtDirector 用
  const [designing, setDesigning] = useState(false);
  const [artData, setArtData] = useState(null);   // 構造化プロンプト結果
  const [seedHint, setSeedHint] = useState(null);  // キャラ一貫性キーワード
  const [copied, setCopied] = useState(false);

  // キャラ設定から aiArtDirector に最適な画像プロンプトを設計させる
  const designPrompt = async () => {
    setDesigning(true);
    setError(null);
    try {
      const art = await generateImagePrompt({
        name: characterName,
        description: characterSetting || prompt,
        emotion: 'neutral',
        mode: 'avatar',
        targetModel: 'novelai',
        seedHint,
      });
      setArtData(art);
      if (art.seed_hint) setSeedHint(art.seed_hint);
      // NovelAIはタグベースなのでdanbooruタグを入力欄へ反映(なければ自然文)
      setPrompt(art.danbooru_tags || art.natural_language || prompt);
    } catch (e) {
      setError('プロンプトのAI設計に失敗しました。' + (e.message || ''));
    } finally {
      setDesigning(false);
    }
  };

  const copyTags = () => {
    if (!artData?.danbooru_tags) return;
    navigator.clipboard?.writeText(artData.danbooru_tags).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  const generate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError(null);
    setResult(null);
    setProgress(0);

    // 画像APIは進捗が取れないので、経過時間ベースで疑似進捗を出す
    const start = Date.now();
    progressTimer.current = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      setProgress(Math.min(95, Math.round(95 * (1 - Math.exp(-elapsed / 14)))));
    }, 200);

    try {
      // まだ aiArtDirector で最適化していなければ、ここで自動的に設計する
      let art = artData;
      if (!art) {
        try {
          art = await generateImagePrompt({
            name: characterName,
            description: characterSetting || prompt,
            emotion: 'neutral',
            mode: 'avatar',
            targetModel: 'novelai',
            seedHint,
          });
          setArtData(art);
          if (art.seed_hint) setSeedHint(art.seed_hint);
        } catch (e) { /* 最適化に失敗したら入力欄のプロンプトで続行 */ }
      }

      const img = await generateImageNovelAI(art, prompt.trim(), apiKey.trim());
      clearInterval(progressTimer.current);
      setProgress(100);
      setResult(img);
    } catch (e) {
      if (progressTimer.current) clearInterval(progressTimer.current);
      setError(e.message || '生成に失敗しました。もう一度お試しください。');
    } finally {
      setGenerating(false);
    }
  };

  // 円形プログレスリングの寸法
  const RING = 96, STROKE = 7, R = (RING - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;

  return (
    <div style={{ padding: '24px 20px 100px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8,
      }}>
        <IconButton theme={theme} onClick={onCancel}><ArrowLeft size={18} /></IconButton>
        <h1 style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 21, margin: 0, color: theme.text,
        }}>AIでアバターを作る</h1>
      </div>
      <p style={{
        fontSize: 12.5, color: theme.textSoft,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
        margin: '0 0 24px 42px', lineHeight: 1.6,
      }}>
        {characterName ? `「${characterName}」の` : 'キャラクターの'}見た目の特徴を入力してください。
      </p>

      {/* プレビュー枠 */}
      <div style={{
        width: '100%', maxWidth: 280,
        aspectRatio: '1 / 1',
        margin: '0 auto 20px',
        borderRadius: 18,
        background: (theme.dark ? '#222226' : '#ECECEF'),
        backgroundImage: result ? `url("${result}")` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        border: `1px solid ${theme.border}`,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 12,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {generating && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 14,
          }}>
            {/* 円形プログレスリング */}
            <div style={{ position: 'relative', width: RING, height: RING }}>
              <svg width={RING} height={RING} viewBox={`0 0 ${RING} ${RING}`}>
                <circle
                  cx={RING / 2} cy={RING / 2} r={R}
                  fill="none"
                  stroke={theme.border}
                  strokeWidth={STROKE}
                />
                <circle
                  cx={RING / 2} cy={RING / 2} r={R}
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  strokeDasharray={CIRC}
                  strokeDashoffset={CIRC * (1 - progress / 100)}
                  transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
                  style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                />
              </svg>
              {/* 中央のパーセンテージ */}
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{
                  fontSize: 26, fontWeight: 700,
                  color: theme.text,
                  fontFamily: '"DM Sans", sans-serif',
                  lineHeight: 1,
                }}>{progress}</span>
                <span style={{
                  fontSize: 11, color: theme.textSoft,
                  fontFamily: '"DM Sans", sans-serif',
                  marginTop: 1,
                }}>%</span>
              </div>
            </div>
            {/* 工程ラベル */}
            <span style={{
              fontSize: 12.5, color: theme.textSoft,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              textAlign: 'center',
            }}>{avatarPhaseLabel(progress)}</span>
          </div>
        )}
        {!generating && !result && (
          <span style={{
            fontSize: 12.5, color: theme.textSoft,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
            textAlign: 'center', padding: '0 24px', lineHeight: 1.6,
          }}>
            特徴を入力して<br />「生成する」を押してください
          </span>
        )}
      </div>

      {/* NovelAIキー入力 */}
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: 'block',
          fontSize: 12.5, fontWeight: 600,
          color: theme.text, marginBottom: 7,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>
          NovelAIキー <span style={{ fontWeight: 400, opacity: 0.6 }}>(任意)</span>
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          placeholder="pst-... (Persistent API Token)"
          style={{ ...inputStyle(theme), fontFamily: 'monospace', fontSize: 13 }}
        />
        <div style={{
          fontSize: 11, color: theme.textSoft,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
          marginTop: 6, lineHeight: 1.6, opacity: 0.85,
        }}>
          サーバー(Vercel)の環境変数 <span style={{ fontFamily: 'monospace' }}>NOVELAI_TOKEN</span> に設定済みなら空欄でOK。
          ここに入れる場合は、NovelAIの「ユーザー設定 → Account → Get Persistent API Token」で取得したトークンを貼り付けてください。
        </div>
      </div>

      {/* プロンプト入力 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 7,
        }}>
          <label style={{
            fontSize: 12.5, fontWeight: 600,
            color: theme.text,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
          }}>
            見た目の特徴(プロンプト)
          </label>
          {/* aiArtDirector に設定からプロンプトを設計させるボタン */}
          <button
            onClick={designPrompt}
            disabled={designing || generating}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 10px',
              background: 'transparent',
              color: theme.accent,
              border: `1px solid ${theme.accent}`,
              borderRadius: 999,
              cursor: (designing || generating) ? 'default' : 'pointer',
              fontSize: 11, fontWeight: 600,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              opacity: (designing || generating) ? 0.5 : 1,
              transition: 'all 0.15s',
            }}
          >
            <Sparkles size={12} />
            {designing ? '設計中…' : '設定からAI設計'}
          </button>
        </div>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          rows={8}
          placeholder={'できるだけ具体的に書くと、絵の精度が大きく上がります。\n「設定からAI設計」を押すと、キャラ設定から最適な英語プロンプトを自動生成します。\n\n例:\n10代後半の少女。腰まで届く黒のロングストレートヘア、前髪は眉の上で揃っている。大きなアーモンド型の濃い茶色の瞳、長いまつげ。色白の肌、両頬にほんのり赤み。柔らかく微笑んでいる。白いブラウスの上に薄いベージュのカーディガン。背景は淡い窓辺の光。物静かで落ち着いた雰囲気。'}
          style={{ ...inputStyle(theme), lineHeight: 1.7, fontFamily: '"Zen Kaku Gothic New", sans-serif' }}
        />
      </div>

      {/* aiArtDirectorが設計したdanbooruタグ(外部NovelAI等へのコピー用) */}
      {artData?.danbooru_tags && (
        <div style={{
          marginBottom: 8,
          padding: '10px 12px',
          background: theme.card,
          border: `1px solid ${theme.border}`,
          borderRadius: 10,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 6,
          }}>
            <span style={{
              fontSize: 10.5, fontWeight: 600, color: theme.textSoft,
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              letterSpacing: '0.03em',
            }}>
              NovelAI / SD系タグ(コピー用)
            </span>
            <button
              onClick={copyTags}
              style={{
                fontSize: 10.5, color: theme.accent,
                background: 'transparent', border: 'none', cursor: 'pointer',
                fontFamily: '"Zen Kaku Gothic New", sans-serif', padding: 0,
              }}
            >{copied ? 'コピーしました' : 'コピー'}</button>
          </div>
          <div style={{
            fontSize: 10.5, color: theme.textSoft, lineHeight: 1.6,
            fontFamily: 'monospace',
            maxHeight: 80, overflowY: 'auto',
            wordBreak: 'break-word',
          }}>
            {artData.danbooru_tags}
          </div>
          {seedHint && (
            <div style={{
              marginTop: 8, paddingTop: 8,
              borderTop: `1px solid ${theme.border}`,
              fontSize: 10, color: theme.textSoft, opacity: 0.85,
              fontFamily: '"Zen Kaku Gothic New", sans-serif', lineHeight: 1.5,
            }}>
              <span style={{ fontWeight: 600 }}>一貫性キー:</span> <span style={{ fontFamily: 'monospace' }}>{seedHint}</span>
              <br />このキャラを再生成するとき、同じ特徴が引き継がれます。
            </div>
          )}
        </div>
      )}

      {/* 生成時間の注記 */}
      <div style={{
        fontSize: 11, color: theme.textSoft,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
        marginTop: 8, marginBottom: 4,
        lineHeight: 1.6, opacity: 0.85,
      }}>
        ※ 生成にはNovelAIのAnlas(クレジット)を消費します。1枚あたり10〜20秒ほど。サーバー(プロキシ)経由で生成されます。
      </div>

      {error && (
        <div style={{
          fontSize: 12, color: '#D9534F',
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
          marginBottom: 8,
        }}>{error}</div>
      )}

      {/* 生成ボタン */}
      <button
        onClick={generate}
        disabled={generating || !prompt.trim()}
        style={{
          width: '100%', padding: '13px',
          marginTop: 8,
          background: (generating || !prompt.trim()) ? theme.border : theme.accent,
          color: 'white', border: 'none',
          borderRadius: 12,
          cursor: (generating || !prompt.trim()) ? 'default' : 'pointer',
          fontSize: 14, fontWeight: 600,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
        }}
      >
        <Sparkles size={15} />
        {generating ? `生成中… ${progress}%` : result ? 'もう一度生成する' : '生成する'}
      </button>

      {/* 採用ボタン(生成済みのときのみ) */}
      {result && !generating && (
        <button
          onClick={() => onComplete(result)}
          style={{
            width: '100%', padding: '13px',
            marginTop: 8,
            background: 'transparent',
            color: theme.accent,
            border: `1.5px solid ${theme.accent}`,
            borderRadius: 12, cursor: 'pointer',
            fontSize: 14, fontWeight: 600,
            fontFamily: '"Zen Kaku Gothic New", sans-serif',
          }}
        >
          この画像をアバターにする
        </button>
      )}
    </div>
  );
}

const inputStyle = (theme) => ({
  width: '100%',
  padding: '10px 14px',
  background: theme.bg,
  border: `1px solid ${theme.border}`,
  borderRadius: 10,
  fontSize: 14,
  color: theme.text,
  fontFamily: '"Zen Kaku Gothic New", sans-serif',
  outline: 'none',
  boxSizing: 'border-box',
  resize: 'vertical',
});

function FormField({ label, hint, children, theme }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{
        display: 'block',
        fontSize: 12,
        color: theme.textSoft,
        marginBottom: 6,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
        fontWeight: 500,
        letterSpacing: '0.05em',
      }}>{label}</label>
      {children}
      {hint && (
        <div style={{
          fontSize: 11, color: theme.textSoft, opacity: 0.7,
          marginTop: 4,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>{hint}</div>
      )}
    </div>
  );
}

// ========== Settings ==========
function SettingsView({ theme, dark, setDark, fontScale, setFontScale, onBack, onResetAll }) {
  return (
    <div style={{ padding: '24px 20px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <IconButton theme={theme} onClick={onBack}><ArrowLeft size={18} /></IconButton>
        <h1 style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 22, margin: 0, color: theme.text,
        }}>設定</h1>
      </div>

      <SettingRow theme={theme} label="外観" hint="昼の光・夜の静けさ">
        <div style={{ display: 'flex', gap: 6 }}>
          <ToggleBtn theme={theme} active={!dark} onClick={() => setDark(false)}><Sun size={14} />昼</ToggleBtn>
          <ToggleBtn theme={theme} active={dark} onClick={() => setDark(true)}><Moon size={14} />夜</ToggleBtn>
        </div>
      </SettingRow>

      <SettingRow theme={theme} label="文字サイズ">
        <div style={{ display: 'flex', gap: 6 }}>
          {[{v: 0.85, l: '小'}, {v: 1, l: '中'}, {v: 1.15, l: '大'}, {v: 1.3, l: '特大'}].map(s => (
            <ToggleBtn key={s.v} theme={theme} active={fontScale === s.v} onClick={() => setFontScale(s.v)}>
              <Type size={12} />{s.l}
            </ToggleBtn>
          ))}
        </div>
      </SettingRow>

      <SettingRow theme={theme} label="プライバシー" hint="この端末内のみに記録されます (デモ版)">
        <div style={{ fontSize: 12, color: theme.textSoft }}>ローカル保存</div>
      </SettingRow>

      <div style={{
        marginTop: 32, padding: 16,
        background: theme.card,
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
      }}>
        <div style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 14, marginBottom: 8, color: theme.text,
        }}>ことのは について</div>
        <div style={{
          fontSize: 12, color: theme.textSoft, lineHeight: 1.7,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>
          オリジナルキャラクターと深い対話を重ねるためのプロトタイプ。
          長期記憶、好感度、シチュエーション、日記出力を備えています。
        </div>
      </div>

      <button onClick={onResetAll}
        style={{
          marginTop: 16, width: '100%', padding: 12,
          background: 'transparent',
          color: theme.textSoft,
          border: `1px dashed ${theme.border}`,
          borderRadius: 10, cursor: 'pointer',
          fontSize: 12,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>すべて初期化</button>
    </div>
  );
}

function SettingRow({ label, hint, children, theme }) {
  return (
    <div style={{
      padding: '16px 0',
      borderBottom: `1px solid ${theme.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 16,
    }}>
      <div>
        <div style={{
          fontSize: 14, color: theme.text,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>{label}</div>
        {hint && <div style={{ fontSize: 11, color: theme.textSoft, marginTop: 2 }}>{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function ToggleBtn({ children, active, onClick, theme }) {
  return (
    <button onClick={onClick}
      style={{
        padding: '6px 12px',
        background: active ? theme.accent : 'transparent',
        color: active ? 'white' : theme.text,
        border: `1px solid ${active ? theme.accent : theme.border}`,
        borderRadius: 999,
        cursor: 'pointer',
        fontSize: 12,
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
      }}>{children}</button>
  );
}

// ========== Diary / Memory View ==========
function MemoriesView({ char, theme, savedQuotes, onBack }) {
  const days = Math.floor((Date.now() - char.metAt) / (24 * 60 * 60 * 1000));
  const charQuotes = savedQuotes.filter(q => q.charId === char.id);

  return (
    <div style={{ padding: '24px 20px 80px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <IconButton theme={theme} onClick={onBack}><ArrowLeft size={18} /></IconButton>
        <h1 style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 22, margin: 0, color: theme.text,
        }}>{char.name}の記憶</h1>
      </div>

      <div style={{
        padding: 20,
        background: `linear-gradient(135deg, ${char.avatarGradient[0]}15, ${char.avatarGradient[2]}25)`,
        border: `1px solid ${theme.border}`,
        borderRadius: 16, marginBottom: 24,
        textAlign: 'center',
      }}>
        <Avatar char={char} size={72} />
        <div style={{
          marginTop: 12,
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 18, color: theme.text,
        }}>出会って {days} 日</div>
        <div style={{
          fontSize: 12, color: theme.textSoft, marginTop: 4,
          fontFamily: '"Zen Kaku Gothic New", sans-serif',
        }}>
          好感度 {char.affection}/100 · {affectionLabel(char.affection)}
        </div>
      </div>

      <section style={{ marginBottom: 32 }}>
        <h2 style={sectionTitleStyle(theme)}>
          <Sparkles size={14} />覚えていること
        </h2>
        {char.memories.length === 0 ? (
          <div style={emptyStyle(theme)}>まだ大切な記憶はありません</div>
        ) : (() => {
          // 後方互換 :stringもobjectも受け付ける
          const normalized = char.memories.map((m, i) => (
            typeof m === 'string' ? { text: m, pinned: false, ts: 0, _idx: i } : { ...m, _idx: i }
          ));
          const pinned = normalized.filter(m => m.pinned);
          const regular = normalized.filter(m => !m.pinned);
          return (
            <>
              {pinned.length > 0 && (
                <>
                  <div style={{
                    fontSize: 11, color: char.accent, marginTop: 4, marginBottom: 8,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    fontFamily: '"DM Sans", sans-serif',
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Star size={11} fill={char.accent} stroke={char.accent} />
                    特別な記憶
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px' }}>
                    {pinned.map(m => (
                      <li key={m._idx} style={{
                        ...memoryItemStyle(theme, char.accent),
                        borderLeft: `3px solid ${char.accent}`,
                        background: `linear-gradient(90deg, ${char.accent}10, ${theme.card})`,
                      }}>
                        <Star size={12} fill={char.accent} stroke={char.accent}
                          style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        {m.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {regular.length > 0 && (
                <>
                  {pinned.length > 0 && (
                    <div style={{
                      fontSize: 11, color: theme.textSoft, marginTop: 4, marginBottom: 8,
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                      fontFamily: '"DM Sans", sans-serif',
                    }}>
                      その他の記憶
                    </div>
                  )}
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {regular.map(m => (
                      <li key={m._idx} style={memoryItemStyle(theme, char.accent)}>
                        <span style={{ color: char.accent, marginRight: 8 }}>◆</span>{m.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          );
        })()}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={sectionTitleStyle(theme)}>
          <Bookmark size={14} />お気に入りの言葉
        </h2>
        {charQuotes.length === 0 ? (
          <div style={emptyStyle(theme)}>会話中の言葉を長押しで保存できます</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {charQuotes.map(q => (
              <div key={q.id} style={{
                padding: 16,
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderLeft: `3px solid ${char.accent}`,
                borderRadius: 10,
                fontFamily: '"Shippori Mincho", serif',
                fontSize: 14, color: theme.text, lineHeight: 1.7,
              }}>
                「{q.text}」
                <div style={{
                  marginTop: 8, fontSize: 11, color: theme.textSoft,
                  fontFamily: '"DM Sans", sans-serif',
                  letterSpacing: '0.1em',
                }}>— {char.name}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const sectionTitleStyle = (theme) => ({
  fontFamily: '"Shippori Mincho", serif',
  fontSize: 15, color: theme.text,
  display: 'flex', alignItems: 'center', gap: 8,
  marginBottom: 12, fontWeight: 500,
});

const emptyStyle = (theme) => ({
  padding: 24, textAlign: 'center',
  fontSize: 12, color: theme.textSoft,
  fontFamily: '"Zen Kaku Gothic New", sans-serif',
  border: `1px dashed ${theme.border}`,
  borderRadius: 12,
});

const memoryItemStyle = (theme, accent) => ({
  padding: '10px 14px',
  marginBottom: 6,
  background: theme.card,
  border: `1px solid ${theme.border}`,
  borderRadius: 8,
  fontSize: 13, color: theme.text,
  fontFamily: '"Zen Kaku Gothic New", sans-serif',
  lineHeight: 1.6,
});

// ========== Diary (Novel-style export) ==========
function DiaryView({ characters, messagesAll, theme, onBack }) {
  const [selectedChar, setSelectedChar] = useState(null);

  const novel = useMemo(() => {
    if (!selectedChar) return '';
    const msgs = messagesAll[selectedChar.id] || [];
    if (msgs.length === 0) return '';
    let text = `『${selectedChar.name}との物語』\n\n`;
    msgs.forEach((m, i) => {
      if (m.role === 'user') {
        text += `「${m.text}」\nそう声をかけた。\n\n`;
      } else {
        text += `${selectedChar.name}は${EXPRESSION_TEXT(m.expression)}「${m.text}」と返した。\n\n`;
      }
    });
    return text;
  }, [selectedChar, messagesAll]);

  if (selectedChar) {
    return (
      <div style={{ padding: '24px 20px 80px', maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <IconButton theme={theme} onClick={() => setSelectedChar(null)}><ArrowLeft size={18} /></IconButton>
          <h1 style={{
            fontFamily: '"Shippori Mincho", serif',
            fontSize: 18, margin: 0, color: theme.text,
          }}>{selectedChar.name}との物語</h1>
        </div>
        <div style={{
          padding: 24,
          background: theme.card,
          border: `1px solid ${theme.border}`,
          borderRadius: 12,
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 14, lineHeight: 2,
          color: theme.text,
          whiteSpace: 'pre-wrap',
          minHeight: 200,
        }}>{novel || 'まだ綴られていない物語'}</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 20px 80px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <IconButton theme={theme} onClick={onBack}><ArrowLeft size={18} /></IconButton>
        <h1 style={{
          fontFamily: '"Shippori Mincho", serif',
          fontSize: 22, margin: 0, color: theme.text,
        }}>物語の本棚</h1>
      </div>
      <p style={{
        color: theme.textSoft, fontSize: 13, marginBottom: 24,
        fontFamily: '"Zen Kaku Gothic New", sans-serif',
      }}>
        交わした言葉を、小説のように綴り直して読めます。
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {characters.map(c => (
          <button key={c.id} onClick={() => setSelectedChar(c)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: 14, background: theme.card,
              border: `1px solid ${theme.border}`,
              borderRadius: 12, cursor: 'pointer', textAlign: 'left',
              color: theme.text, fontFamily: 'inherit',
            }}>
            <Avatar char={c} size={42} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: '"Shippori Mincho", serif',
                fontSize: 15,
              }}>{c.name}</div>
              <div style={{ fontSize: 11, color: theme.textSoft, marginTop: 2 }}>
                {(messagesAll[c.id] || []).length} 言葉
              </div>
            </div>
            <ChevronRight size={16} color={theme.textSoft} />
          </button>
        ))}
      </div>
    </div>
  );
}

function EXPRESSION_TEXT(e) {
  return ({
    smile: 'やわらかく笑って', happy: '嬉しそうに',
    shy: '少し頬を染めながら', sad: '寂しげに目を伏せて',
    angry: '頬をふくらませて', neutral: '静かに',
    love: '愛おしげに', sleepy: '眠そうに目を擦りながら',
    awkward: '気まずそうに視線を逸らして', thinking: '考え込みながら',
    surprised: '目を見開いて',
  }[e] || '');
}

// ========== Bottom Navigation (Zeta-style) ==========
function BottomNav({ activeView, theme, onNavigate }) {
  const items = [
    { key: 'home',     label: 'ホーム',     icon: Home },
    { key: 'diary',    label: 'トーク',     icon: MessageSquare },
    { key: 'create',   label: '作成',       icon: PlusCircle },
    { key: 'settings', label: 'マイページ', icon: User },
  ];

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      background: theme.bg,
      borderTop: `1px solid ${theme.border}`,
      display: 'flex',
      justifyContent: 'space-around',
      padding: '8px 0 calc(8px + env(safe-area-inset-bottom))',
      zIndex: 50,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    }}>
      {items.map(item => {
        const active = activeView === item.key;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            onClick={() => onNavigate(item.key)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 4px',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 4,
              color: active ? theme.accent : theme.textSoft,
              transition: 'color 0.15s',
              fontFamily: '"Zen Kaku Gothic New", sans-serif',
              opacity: active ? 1 : 0.7,
            }}
          >
            <Icon
              size={22}
              strokeWidth={active ? 2.2 : 1.7}
              fill={active && item.key === 'home' ? theme.accent : 'none'}
            />
            <span style={{
              fontSize: 10.5,
              fontWeight: active ? 600 : 500,
              letterSpacing: '0.03em',
            }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ========== Main App ==========
export default function App() {
  const [characters, setCharacters] = useState(DEFAULT_CHARACTERS);
  const [currentCharId, setCurrentCharId] = useState(null);
  const [view, setView] = useState('home');
  const [messagesAll, setMessagesAll] = useState({});
  const [situations, setSituations] = useState({});
  const [dark, setDark] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [savedQuotes, setSavedQuotes] = useState([]);
  const [sending, setSending] = useState(false);
  const [editing, setEditing] = useState(null);

  const theme = dark ? {
    bg: '#1A1625',
    card: '#25202F',
    border: '#3A3344',
    text: '#F0E8E8',
    textSoft: '#A89BAB',
    accent: '#FF8FA3',
  } : {
    bg: '#F5EDE2',
    card: '#FFFFFF',
    border: '#E5D9C8',
    text: '#2D2438',
    textSoft: '#7A6B7D',
    accent: '#C44569',
  };

  const currentChar = characters.find(c => c.id === currentCharId);
  const currentMessages = currentCharId ? (messagesAll[currentCharId] || []) : [];
  const currentSituation = currentCharId ? (situations[currentCharId] || 'default') : 'default';

  // 始まりのシーンを初回入場時に投入
  useEffect(() => {
    if (currentCharId && currentChar?.openingScene && !messagesAll[currentCharId]) {
      setMessagesAll(m => ({
        ...m,
        [currentCharId]: currentChar.openingScene.map(s => ({ ...s })),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCharId]);

  const updateChar = (id, patch) => {
    setCharacters(cs => cs.map(c => c.id === id ? { ...c, ...patch } : c));
  };

  const sendMessage = async (text) => {
    if (!currentChar) return;
    const userMsg = { id: `m-${Date.now()}`, role: 'user', text };
    const newHistory = [...currentMessages, userMsg];
    setMessagesAll(m => ({ ...m, [currentCharId]: newHistory }));
    setSending(true);

    try {
      // 地の文(narration)はAPIには送らずシステムプロンプト側に注入する
      const apiHistory = newHistory
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({
          role: m.role,
          content: m.role === 'user' ? m.text : (m.text + (m.metaRaw || ''))
        }));
      const avoidPhrases = extractAvoidPhrases(newHistory, currentCharId);
      let systemPrompt = buildSystemPrompt(currentChar, currentSituation, newHistory, avoidPhrases);

      // ネットワーク不調などに備えて最大3回リトライする
      const callWithRetry = async (sys, hist, attempts = 3) => {
        let lastErr;
        for (let i = 0; i < attempts; i++) {
          try {
            return await callClaude(sys, hist);
          } catch (err) {
            lastErr = err;
            await new Promise(r => setTimeout(r, 400 * (i + 1)));
          }
        }
        throw lastErr;
      };

      let raw = await callWithRetry(systemPrompt, apiHistory);
      let parsed = parseAIResponse(raw);

      // 出力バリデーション。NG混入や一人称ブレを検出したら1度だけ再生成
      const issues = validateResponse(parsed.message, currentChar);
      if (issues.length > 0) {
        const correctionPrompt = systemPrompt +
          `\n\n【重要 :直前の試行で品質違反を検出】\n` +
          `次の問題を起こさないでください: ${issues.join(' / ')}\n` +
          `一人称「${currentChar.firstPerson}」を厳守し、NG表現を完全に排除して書き直してください。`;
        try {
          const retryRaw = await callClaude(correctionPrompt, apiHistory);
          const retryParsed = parseAIResponse(retryRaw);
          // 再生成も問題があれば元の方を採用(無限ループ防止)
          if (validateResponse(retryParsed.message, currentChar).length <= issues.length) {
            parsed = retryParsed;
          }
        } catch (e) { /* retry fail → use original */ }
      }

      const { message, meta } = parsed;
      const assistantMsg = {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        text: message,
        expression: meta.expression,
        flowNote: meta.flow_note,
      };

      setMessagesAll(m => ({
        ...m,
        [currentCharId]: [...newHistory, assistantMsg]
      }));

      const newAffection = Math.max(0, Math.min(100, currentChar.affection + (meta.affection_delta || 0)));
      // memory は { text, pinned, ts } の構造化形式で保存(後方互換のためstring混在許容)
      const newMemories = meta.memory
        ? [...currentChar.memories, {
            text: meta.memory,
            pinned: !!meta.memory_important,
            ts: Date.now(),
          }].slice(-20)
        : currentChar.memories;

      updateChar(currentCharId, {
        expression: meta.expression,
        mood: meta.mood,
        affection: newAffection,
        memories: newMemories,
      });
    } catch (e) {
      // 応答が完全に得られなかった場合でも、エラー文ではなく
      // キャラの無言の心情描写(地の文のみ)を返す
      setMessagesAll(m => ({
        ...m,
        [currentCharId]: [...newHistory, {
          id: `m-silent-${Date.now()}`,
          role: 'assistant',
          text: silentNarrationFallback(currentChar),
          expression: 'thinking',
          flowNote: '沈黙',
        }]
      }));
    } finally {
      setSending(false);
    }
  };

  const regenerateAt = async (idx) => {
    if (!currentChar) return;
    const trimmed = currentMessages.slice(0, idx);
    setMessagesAll(m => ({ ...m, [currentCharId]: trimmed }));
    if (trimmed[trimmed.length - 1]?.role === 'user') {
      const lastUserText = trimmed[trimmed.length - 1].text;
      setMessagesAll(m => ({ ...m, [currentCharId]: trimmed.slice(0, -1) }));
      setTimeout(() => sendMessage(lastUserText), 50);
    }
  };

  const saveQuote = (msg) => {
    setSavedQuotes(q => {
      const exists = q.find(x => x.id === msg.id);
      if (exists) return q.filter(x => x.id !== msg.id);
      return [...q, { ...msg, charId: currentCharId, savedAt: Date.now() }];
    });
  };

  const fontStack = `'Zen Kaku Gothic New', 'DM Sans', -apple-system, sans-serif`;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;700&family=Zen+Kaku+Gothic+New:wght@300;400;500;700&family=DM+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.85); }
          40% { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 999px; }
        textarea, input { font-family: ${fontStack}; }
        button { font-family: ${fontStack}; }
      `}</style>
      <div style={{
        minHeight: '100vh',
        background: theme.bg,
        color: theme.text,
        fontFamily: fontStack,
        transition: 'background 0.4s, color 0.4s',
      }}>
        {/* Subtle paper texture overlay in light mode */}
        {!dark && (
          <div style={{
            position: 'fixed', inset: 0, pointerEvents: 'none',
            opacity: 0.4,
            backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.7  0 0 0 0 0.65  0 0 0 0 0.55  0 0 0 0.06 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`,
            zIndex: 0,
          }} />
        )}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {view === 'home' && (
            <HomeView
              characters={characters}
              messagesAll={messagesAll}
              theme={theme}
              onSelect={id => { setCurrentCharId(id); setView('chat'); }}
              onCreate={() => { setEditing(null); setView('create'); }}
              onSettings={() => setView('settings')}
              onDiary={() => setView('diary')}
            />
          )}
          {view === 'chat' && currentChar && (
            <ChatView
              char={currentChar}
              messages={currentMessages}
              situation={currentSituation}
              theme={theme}
              fontScale={fontScale}
              sending={sending}
              savedIds={savedQuotes.map(q => q.id)}
              onBack={() => setView('home')}
              onSend={sendMessage}
              onUpdateChar={p => updateChar(currentCharId, p)}
              onSaveQuote={saveQuote}
              onSituationChange={s => setSituations(x => ({ ...x, [currentCharId]: s }))}
              onRegenerate={regenerateAt}
              onShowMemories={() => setView('memories')}
            />
          )}
          {view === 'create' && (
            <CreateView
              theme={theme}
              editing={editing}
              onSave={c => {
                if (editing) {
                  updateChar(c.id, c);
                } else {
                  setCharacters(cs => [...cs, c]);
                }
                setView('home');
              }}
              onCancel={() => setView('home')}
            />
          )}
          {view === 'settings' && (
            <SettingsView
              theme={theme}
              dark={dark} setDark={setDark}
              fontScale={fontScale} setFontScale={setFontScale}
              onBack={() => setView('home')}
              onResetAll={() => {
                setCharacters(DEFAULT_CHARACTERS);
                setMessagesAll({});
                setSavedQuotes([]);
                setSituations({});
              }}
            />
          )}
          {view === 'memories' && currentChar && (
            <MemoriesView
              char={currentChar}
              theme={theme}
              savedQuotes={savedQuotes}
              onBack={() => setView('chat')}
            />
          )}
          {view === 'diary' && (
            <DiaryView
              characters={characters}
              messagesAll={messagesAll}
              theme={theme}
              onBack={() => setView('home')}
            />
          )}
        </div>

        {/* 下部ナビゲーション — タブ系のビューでのみ表示 */}
        {['home', 'diary', 'settings'].includes(view) && (
          <BottomNav
            activeView={view}
            theme={theme}
            onNavigate={key => {
              if (key === 'create') {
                setEditing(null);
                setView('create');
              } else {
                setView(key);
              }
            }}
          />
        )}
      </div>
    </>
  );
}
