/** Curated open APIs for dev mock — structure ref wanandroid.com/openapis */
export const OPEN_API_CATEGORIES = [
  { id: 'mock' },
  { id: 'news' },
  { id: 'weather' },
  { id: 'calendar' },
  { id: 'media' },
  { id: 'translate' },
  { id: 'utility' },
  { id: 'collections' },
]

export const OPEN_APIS = [
  // mock — daily dev
  {
    id: 'jsonplaceholder',
    category: 'mock',
    home: 'https://jsonplaceholder.typicode.com/',
    doc: 'https://jsonplaceholder.typicode.com/guide/',
    sample: 'https://jsonplaceholder.typicode.com/users/1',
    tags: ['free', 'mock'],
  },
  {
    id: 'reqres',
    category: 'mock',
    home: 'https://reqres.in/',
    doc: 'https://reqres.in/docs',
    sample: 'https://reqres.in/api/users/2',
    tags: ['free', 'mock'],
  },
  {
    id: 'httpbin',
    category: 'mock',
    home: 'https://httpbin.org/',
    doc: 'https://httpbin.org/#/HTTP%20Methods',
    sample: 'https://httpbin.org/get',
    tags: ['free', 'mock'],
  },
  {
    id: 'mocky',
    category: 'mock',
    home: 'https://designer.mocky.io/',
    doc: 'https://designer.mocky.io/',
    tags: ['free', 'mock'],
  },
  {
    id: 'randomuser',
    category: 'mock',
    home: 'https://randomuser.me/',
    doc: 'https://randomuser.me/documentation',
    sample: 'https://randomuser.me/api/',
    tags: ['free', 'mock'],
  },
  {
    id: 'dogceo',
    category: 'mock',
    home: 'https://dog.ceo/dog-api/',
    doc: 'https://dog.ceo/dog-api/documentation/',
    sample: 'https://dog.ceo/api/breeds/image/random',
    tags: ['free', 'mock'],
  },

  // news
  {
    id: 'wanandroid',
    category: 'news',
    home: 'https://www.wanandroid.com/',
    doc: 'https://www.wanandroid.com/blog/show/2',
    sample: 'https://www.wanandroid.com/article/list/0/json',
    tags: ['free'],
  },
  {
    id: 'github-api',
    category: 'news',
    home: 'https://github.com/',
    doc: 'https://docs.github.com/en/rest',
    sample: 'https://api.github.com/repos/skylot/jadx',
    tags: ['free'],
  },

  // weather
  {
    id: 'openmeteo',
    category: 'weather',
    home: 'https://open-meteo.com/',
    doc: 'https://open-meteo.com/en/docs',
    sample: 'https://api.open-meteo.com/v1/forecast?latitude=39.9&longitude=116.4&current=temperature_2m',
    tags: ['free'],
  },
  {
    id: 'seniverse',
    category: 'weather',
    home: 'https://www.seniverse.com/',
    doc: 'https://seniverse.yuque.com/hyper_data/api_v4/nyiu3t',
    tags: ['key'],
  },

  // calendar
  {
    id: 'timor-holiday',
    category: 'calendar',
    home: 'https://timor.tech/',
    doc: 'https://timor.tech/api/holiday',
    sample: 'https://timor.tech/api/holiday/info/2026-01-01',
    tags: ['free'],
  },

  // media
  {
    id: 'pixabay',
    category: 'media',
    home: 'https://pixabay.com/api/docs/',
    doc: 'https://pixabay.com/api/docs/',
    tags: ['key', 'free'],
  },
  {
    id: 'unsplash',
    category: 'media',
    home: 'https://unsplash.com/developers',
    doc: 'https://unsplash.com/documentation',
    tags: ['key', 'free'],
  },

  // translate
  {
    id: 'youdao',
    category: 'translate',
    home: 'https://ai.youdao.com/',
    doc: 'https://ai.youdao.com/DOCSIRMA/html/trans/api/wbfy/index.html',
    tags: ['key'],
  },
  {
    id: 'baidu-translate',
    category: 'translate',
    home: 'https://fanyi-api.baidu.com/',
    doc: 'https://fanyi-api.baidu.com/doc/21',
    tags: ['key'],
  },
  {
    id: 'mymemory',
    category: 'translate',
    home: 'https://mymemory.translated.net/',
    doc: 'https://mymemory.translated.net/doc/spec.php',
    sample: 'https://api.mymemory.translated.net/get?q=hello&langpair=en|zh',
    tags: ['free'],
  },

  // utility
  {
    id: 'restcountries',
    category: 'utility',
    home: 'https://restcountries.com/',
    doc: 'https://restcountries.com/#api-endpoints-v3-1',
    sample: 'https://restcountries.com/v3.1/name/china',
    tags: ['free'],
  },
  {
    id: 'exchangerate',
    category: 'utility',
    home: 'https://www.exchangerate-api.com/',
    doc: 'https://www.exchangerate-api.com/docs/overview',
    tags: ['free', 'key'],
  },

  // collections — meta links like wanandroid
  {
    id: 'wanandroid-openapis',
    category: 'collections',
    home: 'https://www.wanandroid.com/openapis',
    doc: 'https://www.wanandroid.com/openapis',
    tags: ['free'],
  },
  {
    id: 'public-apis',
    category: 'collections',
    home: 'https://github.com/public-apis/public-apis',
    doc: 'https://github.com/public-apis/public-apis',
    tags: ['free'],
  },
  {
    id: 'awesome-apis',
    category: 'collections',
    home: 'https://github.com/TonnyL/Awesome_APIs',
    doc: 'https://github.com/TonnyL/Awesome_APIs',
    tags: ['free'],
  },
]
