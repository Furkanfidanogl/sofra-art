import builtinArtworks from '../functions/builtin-artworks.json' with {type:'json'};

export const moods = [
  { id: 'all', label: 'Hepsi', symbol: '✳' },
  { id: 'calm', label: 'Biraz huzur', symbol: '◡' },
  { id: 'dream', label: 'Biraz hayal', symbol: '☾' },
  { id: 'smile', label: 'Biraz tebessüm', symbol: '☺' },
  { id: 'thought', label: 'Biraz düşünce', symbol: '◈' },
  { id:'longing',label:'Biraz özlem' },
  { id:'courage',label:'Biraz cesaret' },
];

export const daily = {
  quote: 'Bazen hiçbir yere yetişmemek, kendine yetişmektir.',
  quoteCredit: 'Sofra notu · Özgün metin',
  songTitle: 'Akşam Aralığı',
  songArtist: 'Sofra Sessions',
  artwork: 'moon',
};

export const artworks = builtinArtworks.filter(art => !art.archived);

export const readings = [
  {
    id: 'slow', slug: 'yavaslamak-da-bir-yere-varmaktir', category: 'KENDİNE BİR ALAN', title: 'Yavaşlamak da bir yere varmaktır.',
    intro: 'Her boşluğu doldurmadan geçen birkaç dakika üzerine.', time: '3 dk', image: '/images/night/read-slow.webp',
    paragraphs: [
      'Sabahın ilk dakikasından akşamın son mesajına kadar bir şeylere yetişiyoruz. Bir işi bitirince diğerini düşünüyor, dinlenirken bile dinlenmeyi doğru yapıp yapmadığımızı tartıyoruz. Bazen en yorucu şey, durduğumuzda bile kendimizden bir sonuç beklemek.',
      'Küçük bir deneme yap: Önündeki birkaç dakikadan bir şey elde etmeye çalışma. Bir şarkıyı sonuna kadar dinle. Pencereden geçen ışığın yer değiştirmesini izle. Bir görsele bak ve onu anlamak zorunda olmadığını hatırla.',
      'Böyle anlar sana büyük bir cevap vermeyebilir. Yine de günün içinde sana ait küçük bir yer açarlar. Bugün o yer, bu sayfa olabilir. Sonra kalkıp hayatına devam edersin; belki biraz daha kendi hızında.',
    ],
  },
  {
    id: 'look', slug: 'bir-resmi-anlamak-zorunda-miyiz', category: 'SANATA BAKMAK', title: 'Bir resmi anlamak zorunda mıyız?',
    intro: 'Bazen sadece bakmak, yeterince iyi bir başlangıçtır.', time: '2 dk', image: '/images/night/read-look.webp',
    paragraphs: [
      'Bir resmin karşısında durunca aklımıza hemen doğru soruyu bulmak geliyor: Sanatçı ne anlatmış? Bu renk neyi simgeliyor? Oysa ilk karşılaşmada bunların hiçbirini bilmek zorunda değiliz.',
      'Önce gözünün nereye gittiğini fark et. Hangi renk seni tutuyor, hangi köşe sessiz kalıyor? Sonra kendi anıların devreye girsin. Bir resmin sana hatırlattığı yer, sanatçının hiç gitmediği bir yer de olabilir.',
      'Eserin hikâyesini öğrenmek bu karşılaşmayı büyütebilir. Ama ilk izlenimini bir sınav cevabı gibi düzeltmen gerekmez. Bazen “burada biraz kalmak istiyorum” demek, başlangıç için yeterlidir.',
    ],
  },
  {
    id: 'small', slug: 'kucuk-seylerin-tarafini-tutmak', category: 'GÜNLÜK HAYAT', title: 'Küçük şeylerin tarafını tutmak.',
    intro: 'Soğumadan içilen bir kahve ve beklenmedik bir gülümseme.', time: '2 dk', image: '/images/night/read-small.webp',
    paragraphs: [
      'Günün güzel geçmesi için bazen büyük bir olay bekliyoruz. Beklediğimiz haber, uzun zamandır planlanan yolculuk, tamamlanan iş. Bunları beklerken arada olanları kolayca kaçırabiliyoruz.',
      'Bir kedinin güneşte bulduğu kusursuz yer. Sevdiğin şarkının rastgele başlaması. Birinin kapıyı sana tutması. Küçük şeylerin hayatı değiştirdiği iddiasında değiliz; sadece günün içinde onlara da bir sandalye ayırmak istiyoruz.',
      'Bugün fark ettiğin küçük bir şeyi düşün. Kimseye anlatmaya değmez gibi gelen bir şey de olabilir. Yine de sen fark ettin. Belki güzel bir günü başlatan şey, tam olarak budur.',
    ],
  },
];

export const quizQuestions = [
  { title: 'Şu an bir kapı açılsa…', options: [
    { text: 'Sessiz bir gölün kıyısına çıksın.', mood: 'calm' },
    { text: 'Yerçekiminin pek işlemediği bir yere.', mood: 'dream' },
    { text: 'Arkadaşlarımın güldüğü bir odaya.', mood: 'smile' },
    { text: 'Pencereli, kitap dolu bir köşeye.', mood: 'thought' },
  ] },
  { title: 'Bugünün sesini seç.', options: [
    { text: 'Ağaçların arasından geçen rüzgâr.', mood: 'calm' },
    { text: 'Uzaklardan gelen tuhaf bir melodi.', mood: 'dream' },
    { text: 'Tutamadığım bir kahkaha.', mood: 'smile' },
    { text: 'Bir plak, biraz da sessizlik.', mood: 'thought' },
  ] },
  { title: 'Yanına tek bir şey alıyorsun.', options: [
    { text: 'Hiçbir şey. Ellerim boş olsun.', mood: 'calm' },
    { text: 'Henüz çizilmemiş bir harita.', mood: 'dream' },
    { text: 'Saçma ama çok sevdiğim bir oyuncak.', mood: 'smile' },
    { text: 'Kenarlarına not aldığım bir kitap.', mood: 'thought' },
  ] },
];

export const quizResults = {
  calm: { title: 'Bugün biraz göl kıyısısın.', text: 'Az ses, geniş bir manzara, telaşsız bir saat. Kendine sakin bir köşe ayırmak iyi gelebilir.', art: 'museum-moonrise' },
  dream: { title: 'Bugün ayın biraz yakınında.', text: 'Tanıdık şeylere başka bir açıdan bakmak istiyorsun. Hayaline küçük bir kapı aralık kalsın.', art: 'moon' },
  smile: { title: 'Bugün ciddiyete küçük bir ara.', text: 'Biraz oyun, biraz absürtlük, sebepsiz bir tebessüm. Hayatın komik tarafına bir sandalye çek.', art: 'museum-sisters' },
  thought: { title: 'Bugün manzaranın karşısındasın.', text: 'Sorulara yer var; hemen cevap bulmak zorunda değilsin. Bir resim, bir yazı, biraz kendinle kalmak.', art: 'wanderer' },
};
