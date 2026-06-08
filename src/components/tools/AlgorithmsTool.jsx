import { useState } from 'react'
import { useI18n } from '../../i18n'
import { CopyButton, TabBar, ToolPanel } from '../ui'

const ARRAY = [2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 78]

function binarySearchSteps(arr, target) {
  const steps = []
  let lo = 0
  let hi = arr.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    steps.push({ lo, hi, mid, arr: [...arr], target, found: arr[mid] === target })
    if (arr[mid] === target) return steps
    if (arr[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  steps.push({ lo, hi, mid: -1, arr: [...arr], target, found: false })
  return steps
}

function quickSortSteps(arr) {
  const steps = []
  const a = [...arr]

  function partition(low, high) {
    const pivot = a[high]
    let i = low - 1
    for (let j = low; j < high; j++) {
      steps.push({ arr: [...a], comparing: [j, high], pivot: high })
      if (a[j] <= pivot) {
        i++
        ;[a[i], a[j]] = [a[j], a[i]]
      }
    }
    ;[a[i + 1], a[high]] = [a[high], a[i + 1]]
    steps.push({ arr: [...a], pivot: i + 1, done: false })
    return i + 1
  }

  function sort(low, high) {
    if (low < high) {
      const pi = partition(low, high)
      sort(low, pi - 1)
      sort(pi + 1, high)
    }
  }

  sort(0, a.length - 1)
  steps.push({ arr: [...a], done: true })
  return steps
}

const HASH_DEMO = [
  { key: 'userId', value: '10086', hash: 3 },
  { key: 'token', value: 'abc123', hash: 7 },
  { key: 'platform', value: 'android', hash: 1 },
]

const SNIPPETS = {
  binarySearch: `// Kotlin — 二分查找
fun binarySearch(arr: IntArray, target: Int): Int {
    var lo = 0
    var hi = arr.lastIndex
    while (lo <= hi) {
        val mid = (lo + hi) ushr 1
        when {
            arr[mid] == target -> return mid
            arr[mid] < target -> lo = mid + 1
            else -> hi = mid - 1
        }
    }
    return -1
}`,
  quickSort: `// Kotlin — 快速排序
fun quickSort(arr: IntArray, low: Int = 0, high: Int = arr.lastIndex) {
    if (low < high) {
        val pi = partition(arr, low, high)
        quickSort(arr, low, pi - 1)
        quickSort(arr, pi + 1, high)
    }
}`,
  hashMap: `// Kotlin — HashMap 常用
val map = hashMapOf<String, String>()
map["userId"] = "10086"
map.getOrDefault("token", "")
map.entries.forEach { (k, v) -> Log.d("joyjoy", "$k=$v") }`,
}

function ArrayBar({ arr, highlight = [], pivot = -1 }) {
  const max = Math.max(...arr, 1)
  return (
    <div className="flex h-40 items-end justify-center gap-1">
      {arr.map((v, i) => (
        <div
          key={i}
          className={`w-6 rounded-t transition-all ${
            highlight.includes(i)
              ? 'bg-amber-400'
              : i === pivot
                ? 'bg-rose-500'
                : 'bg-brand-500'
          }`}
          style={{ height: `${(v / max) * 100}%` }}
          title={String(v)}
        />
      ))}
    </div>
  )
}

export default function AlgorithmsTool() {
  const { t } = useI18n()
  const [tab, setTab] = useState('binarySearch')
  const [target, setTarget] = useState(23)
  const [stepIdx, setStepIdx] = useState(0)

  const tabs = [
    { id: 'binarySearch', label: t('algorithms.binarySearch') },
    { id: 'quickSort', label: t('algorithms.quickSort') },
    { id: 'hashMap', label: t('algorithms.hashMap') },
  ]

  const binarySteps = binarySearchSteps(ARRAY, target)
  const sortSteps = quickSortSteps(ARRAY)
  const currentBinary = binarySteps[Math.min(stepIdx, binarySteps.length - 1)]
  const currentSort = sortSteps[Math.min(stepIdx, sortSteps.length - 1)]

  const reset = () => setStepIdx(0)
  const step = () => setStepIdx((i) => i + 1)

  return (
    <ToolPanel>
      <TabBar tabs={tabs} active={tab} onChange={(id) => { setTab(id); reset() }} />

      {tab === 'binarySearch' && (
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm">
            {t('algorithms.target')}
            <input
              type="number"
              value={target}
              onChange={(e) => { setTarget(Number(e.target.value)); reset() }}
              className="w-24 rounded border px-2 py-1"
            />
          </label>
          <ArrayBar
            arr={currentBinary.arr}
            highlight={[currentBinary.mid].filter((i) => i >= 0)}
          />
          <p className="text-sm text-slate-600">
            lo={currentBinary.lo} hi={currentBinary.hi} mid={currentBinary.mid}
            {currentBinary.found && ` — ${t('algorithms.foundAt', { index: currentBinary.mid })}`}
            {stepIdx >= binarySteps.length - 1 && !currentBinary.found && currentBinary.mid === -1 && ` — ${t('algorithms.notFound')}`}
          </p>
        </div>
      )}

      {tab === 'quickSort' && (
        <div className="space-y-4">
          <ArrayBar
            arr={currentSort.arr}
            highlight={currentSort.comparing || []}
            pivot={currentSort.pivot ?? -1}
          />
          {currentSort.done && <p className="text-sm text-emerald-600">{t('algorithms.result')}: sorted</p>}
        </div>
      )}

      {tab === 'hashMap' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="py-2">Key</th>
                <th className="py-2">Value</th>
                <th className="py-2">Bucket</th>
              </tr>
            </thead>
            <tbody>
              {HASH_DEMO.map((row) => (
                <tr key={row.key} className="border-b border-slate-100">
                  <td className="py-2 font-mono">{row.key}</td>
                  <td className="py-2 font-mono">{row.value}</td>
                  <td className="py-2">{row.hash}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab !== 'hashMap' && (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={step} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
            {t('algorithms.step')}
          </button>
          <button type="button" onClick={reset} className="rounded-lg border px-4 py-2 text-sm">
            {t('algorithms.reset')}
          </button>
        </div>
      )}

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">Kotlin</span>
          <CopyButton text={SNIPPETS[tab]} />
        </div>
        <pre className="overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
          {SNIPPETS[tab]}
        </pre>
      </div>
    </ToolPanel>
  )
}
