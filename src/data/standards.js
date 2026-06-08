export const CODING_STANDARDS = [
  {
    id: 'naming-google',
    source: 'google',
    title: { zh: '命名规范 — Google', en: 'Naming — Google Style' },
    rules: [
      {
        title: { zh: '类名：大驼峰', en: 'Classes: UpperCamelCase' },
        bad: 'class user_profile {}',
        good: 'class UserProfile {}',
        note: { zh: '类名应为名词，首字母大写。', en: 'Class names are nouns in UpperCamelCase.' },
      },
      {
        title: { zh: '方法名：小驼峰', en: 'Methods: lowerCamelCase' },
        bad: 'fun GetUserName(): String',
        good: 'fun getUserName(): String',
        note: { zh: '方法名应为动词或动词短语。', en: 'Method names are verbs in lowerCamelCase.' },
      },
      {
        title: { zh: '常量：全大写下划线', en: 'Constants: UPPER_SNAKE_CASE' },
        bad: 'const val maxRetry = 3',
        good: 'const val MAX_RETRY = 3',
        note: { zh: '编译期常量使用全大写。', en: 'Use UPPER_SNAKE_CASE for compile-time constants.' },
      },
    ],
  },
  {
    id: 'naming-alibaba',
    source: 'alibaba',
    title: { zh: '命名规范 — 阿里', en: 'Naming — Alibaba Style' },
    rules: [
      {
        title: { zh: '禁止拼音命名', en: 'No pinyin naming' },
        bad: 'int dingdanShu',
        good: 'int orderCount',
        note: { zh: '使用英文单词，避免拼音与中文混用。', en: 'Use English words, avoid pinyin.' },
      },
      {
        title: { zh: '布尔变量加 is/has 前缀', en: 'Boolean: is/has prefix' },
        bad: 'boolean login',
        good: 'boolean isLoggedIn',
        note: { zh: '表达状态含义，避免歧义。', en: 'Express state clearly with is/has/can.' },
      },
    ],
  },
  {
    id: 'format-google',
    source: 'google',
    title: { zh: '格式规范 — Google', en: 'Formatting — Google Style' },
    rules: [
      {
        title: { zh: '行宽不超过 100 字符', en: 'Line length max 100 chars' },
        bad: 'val result = repository.fetchUserProfileWithCacheAndNetworkFallback(userId, forceRefresh, callback)',
        good: 'val result = repository.fetchUserProfile(\n    userId = userId,\n    forceRefresh = forceRefresh,\n)',
        note: { zh: '过长行应换行，参数对齐。', en: 'Break long lines; align parameters.' },
      },
      {
        title: { zh: '缩进 4 空格（Kotlin/Java）', en: 'Indent with 4 spaces' },
        bad: 'if (x) {\n\t doSomething()\n}',
        good: 'if (x) {\n    doSomething()\n}',
        note: { zh: '禁止使用 Tab 缩进。', en: 'Never use tabs for indentation.' },
      },
    ],
  },
  {
    id: 'android-alibaba',
    source: 'alibaba',
    title: { zh: 'Android 专项 — 阿里', en: 'Android — Alibaba Style' },
    rules: [
      {
        title: { zh: '布局文件：类型_模块_描述', en: 'Layout: type_module_desc' },
        bad: 'main.xml',
        good: 'activity_login.xml / item_user_card.xml',
        note: { zh: '便于检索与区分模块。', en: 'Easier to search and organize by module.' },
      },
      {
        title: { zh: '资源 id：模块_控件_描述', en: 'View id: module_widget_desc' },
        bad: 'android:id="@+id/button1"',
        good: 'android:id="@+id/login_btn_submit"',
        note: { zh: '避免 button1/textView2 等无意义命名。', en: 'Avoid meaningless button1/textView2 ids.' },
      },
    ],
  },
]
