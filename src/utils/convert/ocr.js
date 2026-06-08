import { buildTesseractOptions } from './tesseractConfig.js'

let workerInstance = null
let workerLang = null
let workerInitPromise = null

const INIT_TIMEOUT_MS = 180_000

export async function recognizeImage(file, lang, onProgress) {
  const worker = await getWorker(lang, onProgress)
  const { data: { text } } = await worker.recognize(file)
  return text.trim()
}

async function getWorker(lang, onProgress) {
  if (workerInstance && workerLang === lang) {
    return workerInstance
  }

  await terminateOcrWorker()

  workerLang = lang
  workerInitPromise = createWorkerWithTimeout(lang, onProgress)
  workerInstance = await workerInitPromise
  return workerInstance
}

async function createWorkerWithTimeout(lang, onProgress) {
  const { createWorker } = await import('tesseract.js')

  let rejectInit
  const initFailed = new Promise((_, reject) => {
    rejectInit = reject
  })

  const options = buildTesseractOptions({
    logger: (m) => {
      onProgress?.({
        status: m.status,
        progress: typeof m.progress === 'number' ? m.progress : 0,
      })
    },
    errorHandler: (err) => {
      console.error('[joyjoy] tesseract error:', err)
      rejectInit?.(new Error(String(err)))
    },
  })

  const workerPromise = createWorker(lang, 1, options)

  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('OCR init timeout')), INIT_TIMEOUT_MS)
  })

  try {
    return await Promise.race([workerPromise, initFailed, timeout])
  } catch (err) {
    await terminateOcrWorker()
    throw err
  }
}

export async function terminateOcrWorker() {
  workerInitPromise = null
  if (workerInstance) {
    await workerInstance.terminate()
    workerInstance = null
    workerLang = null
  }
}

export const OCR_LANGUAGES = [
  { id: 'chi_sim+eng', labelKey: 'langMixed' },
  { id: 'chi_sim', labelKey: 'langZh' },
  { id: 'eng', labelKey: 'langEn' },
]
