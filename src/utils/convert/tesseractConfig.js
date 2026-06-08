import workerUrl from 'tesseract.js/dist/worker.min.js?url'

/** Local tessdata served from public/tessdata (see scripts/copy-tessdata.js) */
export const TESSERACT_LANG_PATH = '/tessdata'

export const TESSERACT_CORE_PATH = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0'

export function buildTesseractOptions({ logger, errorHandler } = {}) {
  return {
    workerPath: workerUrl,
    workerBlobURL: false,
    corePath: TESSERACT_CORE_PATH,
    langPath: TESSERACT_LANG_PATH,
    gzip: true,
    logger,
    errorHandler,
  }
}
