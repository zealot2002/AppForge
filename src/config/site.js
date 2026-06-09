const DEFAULT_SITE_URL = 'https://appforge.pages.dev'

export const SITE_URL =
  import.meta.env.VITE_SITE_URL || import.meta.env.VITE_BUILD_SITE_URL || DEFAULT_SITE_URL

export const SITE_NAME = 'AppForge'

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.svg`

export const CONTACT_EMAIL = 'zzy_2002@126.com'

export const MAX_FILES = 50
