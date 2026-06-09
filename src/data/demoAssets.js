/** 资源预览示例项目 — 静态文件位于 public/demo-assets/ */
export const DEMO_PROJECT_NAME = 'AppForge 示例项目'

export const DEMO_ASSETS = [
  {
    name: 'ic_app_logo.svg',
    path: 'app/src/main/res/drawable/ic_app_logo.svg',
    type: 'svg',
    url: '/demo-assets/app/src/main/res/drawable/ic_app_logo.svg',
  },
  {
    name: 'ic_tab_home.svg',
    path: 'app/src/main/res/drawable/ic_tab_home.svg',
    type: 'svg',
    url: '/demo-assets/app/src/main/res/drawable/ic_tab_home.svg',
  },
  {
    name: 'ic_add.xml',
    path: 'app/src/main/res/drawable/ic_add.xml',
    type: 'vector',
    url: '/demo-assets/app/src/main/res/drawable/ic_add.xml',
  },
  {
    name: 'img_banner.png',
    path: 'app/src/main/res/drawable-xxhdpi/img_banner.png',
    type: 'png',
    url: '/demo-assets/app/src/main/res/drawable-xxhdpi/img_banner.png',
  },
  {
    name: 'img_avatar.webp',
    path: 'app/src/main/res/drawable-xhdpi/img_avatar.webp',
    type: 'webp',
    url: '/demo-assets/app/src/main/res/drawable-xhdpi/img_avatar.webp',
  },
  {
    name: 'img_cover.jpg',
    path: 'app/src/main/res/drawable-mdpi/img_cover.jpg',
    type: 'jpeg',
    url: '/demo-assets/app/src/main/res/drawable-mdpi/img_cover.jpg',
  },
  {
    name: 'img_spinner.gif',
    path: 'app/src/main/res/drawable/img_spinner.gif',
    type: 'gif',
    url: '/demo-assets/app/src/main/res/drawable/img_spinner.gif',
  },
  {
    name: 'loading.json',
    path: 'app/src/main/assets/lottie/loading.json',
    type: 'lottie',
    url: '/demo-assets/app/src/main/assets/lottie/loading.json',
  },
  {
    name: 'success.json',
    path: 'app/src/main/assets/lottie/success.json',
    type: 'lottie',
    url: '/demo-assets/app/src/main/assets/lottie/success.json',
  },
  {
    name: 'iconfont.css',
    path: 'app/src/main/assets/iconfont/iconfont.css',
    type: 'iconfont_css',
    url: '/demo-assets/app/src/main/assets/iconfont/iconfont.css',
  },
  {
    name: 'iconfont.woff2',
    path: 'app/src/main/assets/iconfont/iconfont.woff2',
    type: 'iconfont',
    url: '/demo-assets/app/src/main/assets/iconfont/iconfont.woff2',
  },
]

export function buildDemoEntries() {
  return DEMO_ASSETS.map(({ name, path, type, url }) => ({
    name,
    path,
    type,
    presetUrl: url,
  }))
}
