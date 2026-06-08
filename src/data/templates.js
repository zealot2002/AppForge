export const CODE_TEMPLATES = [
  {
    id: 'try-catch-kotlin',
    category: 'error',
    platform: 'android',
    lang: 'kotlin',
    title: { zh: 'Kotlin try-catch 网络请求', en: 'Kotlin try-catch for network' },
    code: `suspend fun fetchUser(): Result<User> = withContext(Dispatchers.IO) {
    try {
        val user = api.getUser()
        Result.success(user)
    } catch (e: IOException) {
        Log.e("joyjoy", "Network error", e)
        Result.failure(e)
    } catch (e: HttpException) {
        Log.e("joyjoy", "HTTP \${e.code()}", e)
        Result.failure(e)
    }
}`,
  },
  {
    id: 'singleton-kotlin',
    category: 'pattern',
    platform: 'android',
    lang: 'kotlin',
    title: { zh: 'Kotlin 单例（线程安全）', en: 'Kotlin thread-safe singleton' },
    code: `object UserManager {
    private var cache: User? = null

    fun getUser(): User? = cache

    fun setUser(user: User) {
        cache = user
    }
}

// 或使用 lazy 委托
class ApiClient private constructor() {
    companion object {
        val instance: ApiClient by lazy { ApiClient() }
    }
}`,
  },
  {
    id: 'recyclerview-adapter',
    category: 'android',
    platform: 'android',
    lang: 'kotlin',
    title: { zh: 'RecyclerView Adapter 模板', en: 'RecyclerView Adapter template' },
    code: `class ItemAdapter(
    private val onClick: (Item) -> Unit
) : ListAdapter<Item, ItemAdapter.VH>(DiffCallback()) {

    inner class VH(private val binding: ItemRowBinding) :
        RecyclerView.ViewHolder(binding.root) {
        fun bind(item: Item) {
            binding.title.text = item.title
            binding.root.setOnClickListener { onClick(item) }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemRowBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) =
        holder.bind(getItem(position))
}`,
  },
  {
    id: 'retrofit-service',
    category: 'network',
    platform: 'android',
    lang: 'kotlin',
    title: { zh: 'Retrofit Service 定义', en: 'Retrofit service definition' },
    code: `interface ApiService {
    @GET("users/{id}")
    suspend fun getUser(@Path("id") id: Long): User

    @POST("login")
    suspend fun login(@Body req: LoginRequest): LoginResponse
}

// Module 注入
@Provides
@Singleton
fun provideApi(retrofit: Retrofit): ApiService =
    retrofit.create(ApiService::class.java)`,
  },
  {
    id: 'room-dao',
    category: 'storage',
    platform: 'android',
    lang: 'kotlin',
    title: { zh: 'Room DAO 模板', en: 'Room DAO template' },
    code: `@Dao
interface UserDao {
    @Query("SELECT * FROM users WHERE id = :id")
    suspend fun getById(id: Long): User?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(user: User)

    @Query("DELETE FROM users")
    suspend fun clearAll()
}`,
  },
  {
    id: 'swift-singleton',
    category: 'pattern',
    platform: 'ios',
    lang: 'swift',
    title: { zh: 'Swift 单例', en: 'Swift singleton' },
    code: `final class NetworkManager {
    static let shared = NetworkManager()
    private init() {}

    func fetch<T: Decodable>(_ type: T.Type, from url: URL) async throws -> T {
        let (data, _) = try await URLSession.shared.data(from: url)
        return try JSONDecoder().decode(T.self, from: data)
    }
}`,
  },
]
