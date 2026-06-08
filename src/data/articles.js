export const ARTICLES = [
  {
    id: 'mvvm-android',
    tag: 'architecture',
    minRead: 8,
    title: {
      zh: 'Android MVVM 架构实践：从 Activity 臃肿到 ViewModel 分离',
      en: 'Android MVVM in Practice: From Bloated Activity to ViewModel',
    },
    summary: {
      zh: '用 StateFlow + Repository 模式重构典型页面，对比迁移前后代码结构与可测试性。',
      en: 'Refactor a typical screen with StateFlow + Repository; compare structure and testability before/after.',
    },
    content: {
      zh: `## 问题

Activity 里同时处理 UI、网络、数据库，导致类超过 500 行，难以单测。

## 方案

1. **ViewModel** 持有 UI 状态（\`StateFlow<UiState>\`）
2. **Repository** 统一数据来源（网络 + 本地缓存）
3. **Activity/Fragment** 只做观察与渲染

\`\`\`kotlin
class UserViewModel(
    private val repo: UserRepository
) : ViewModel() {
    private val _state = MutableStateFlow<UiState>(UiState.Loading)
    val state: StateFlow<UiState> = _state.asStateFlow()

    fun load(userId: Long) {
        viewModelScope.launch {
            _state.value = UiState.Loading
            repo.getUser(userId)
                .onSuccess { _state.value = UiState.Success(it) }
                .onFailure { _state.value = UiState.Error(it.message) }
        }
    }
}
\`\`\`

## 收益

- UI 层代码减少 60%+
- ViewModel 可独立单元测试
- 配置变更（旋转）不丢状态`,
      en: `## Problem

Activities mixing UI, network, and DB often exceed 500 lines and are hard to test.

## Approach

1. **ViewModel** holds UI state (\`StateFlow<UiState>\`)
2. **Repository** unifies data sources
3. **Activity/Fragment** only observes and renders

(See Kotlin snippet in zh version — same pattern applies.)

## Benefits

- 60%+ less UI-layer code
- ViewModel unit tests in isolation
- State survives configuration changes`,
    },
  },
  {
    id: 'compose-performance',
    tag: 'performance',
    minRead: 6,
    title: {
      zh: 'Compose 重组优化：remember、key 与 LazyColumn 最佳实践',
      en: 'Compose Recomposition: remember, keys, and LazyColumn tips',
    },
    summary: {
      zh: '避免无效重组的 5 个检查点，含 Layout Inspector 与 Composition 计数调试。',
      en: 'Five checkpoints to avoid useless recompositions, with Layout Inspector tips.',
    },
    content: {
      zh: `## 核心原则

重组 ≠ 重绘，但频繁重组仍浪费 CPU。

## 检查清单

1. 稳定参数：数据类加 \`@Stable\` 或使用 immutable list
2. \`remember(key)\` 缓存昂贵计算
3. LazyColumn 必须提供稳定 \`key\`
4. 避免在 Composable 内创建 lambda 闭包（用 \`rememberUpdatedState\`）
5. 大列表用 \`derivedStateOf\` 过滤，而非每次重组全量 filter

\`\`\`kotlin
LazyColumn {
    items(users, key = { it.id }) { user ->
        UserRow(user = user, onClick = remember(user.id) { { onUserClick(user.id) } })
    }
}
\`\`\``,
      en: `## Core idea

Recomposition ≠ redraw, but excessive recomposition wastes CPU.

## Checklist

1. Stable parameters: \`@Stable\` or immutable collections
2. \`remember(key)\` for expensive work
3. LazyColumn items need stable \`key\`
4. Avoid fresh lambdas each recomposition
5. Use \`derivedStateOf\` for filtered lists`,
    },
  },
  {
    id: 'singleton-vs-di',
    tag: 'pattern',
    minRead: 5,
    title: {
      zh: '单例 vs 依赖注入：App 里到底该怎么选？',
      en: 'Singleton vs DI: What to Use in Your App',
    },
    summary: {
      zh: '对比 object 单例、Hilt 作用域与手动工厂，给出团队可落地的选择标准。',
      en: 'Compare object singletons, Hilt scopes, and manual factories with practical guidance.',
    },
    content: {
      zh: `## 单例适用

- 真正的全局唯一（如 Application 级配置）
- 无外部依赖或依赖固定

## DI 适用

- 需要 mock 做单元测试
- 生命周期绑定（ActivityRetained、ViewModelScope）
- 多实现切换（Debug/Release 不同 API）

## 建议

新代码优先 Hilt；遗留 \`object\` 单例逐步迁移，不要一次性大爆炸重构。`,
      en: `## Use singleton when

- Truly global unique instance
- Fixed or no external deps

## Use DI when

- You need mocks for tests
- Scoped lifecycles matter
- Multiple implementations (debug/release)

## Recommendation

Prefer Hilt for new code; migrate legacy \`object\` singletons incrementally.`,
    },
  },
]
