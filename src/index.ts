import axios, { AxiosInstance } from 'axios'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import type * as Internal from '../internal/index.js'
import { UapiError, type ResponseMeta, extractMetaFromHeaders, mapError } from './errors.js'
export { UapiError, mapError, extractMetaFromHeaders } from './errors.js'
export type { RateLimitPolicyEntry, RateLimitStateEntry, ResponseMeta } from './errors.js'

export interface UapiClientOptions {
  timeout?: number
  disableCache?: boolean
}

type Config = { baseURL: string; token?: string; timeout?: number; disableCache?: boolean }
type RequestOptions = { disableCache?: boolean }
type RequestBodyPayload = Record<string, unknown> | FormData
export type NodeUpload = string | Blob | ArrayBuffer | ArrayBufferView

const API_PREFIX = '/api/v1'

function normalizeBaseURL(baseURL: string): string {
  const trimmed = baseURL.replace(/\/+$/, '')
  return trimmed.endsWith(API_PREFIX) ? trimmed.slice(0, -API_PREFIX.length) : trimmed
}

function applyCacheControl(
  method: string,
  params?: Record<string, unknown>,
  defaultDisableCache = false,
  requestDisableCache?: boolean,
): Record<string, unknown> | undefined {
  if (method.toUpperCase() !== 'GET') {
    return params
  }
  if (params?.["_t"] !== undefined && params?.["_t"] !== null) {
    return params
  }
  const disableCache = requestDisableCache ?? defaultDisableCache
  if (!disableCache) {
    return params
  }
  return {
    ...(params ?? {}),
    _t: Date.now(),
  }
}

async function toNodeFilePart(value: NodeUpload): Promise<{ value: Blob; fileName: string }> {
  if (typeof value === 'string') {
    const content = await readFile(value)
    return {
      value: new Blob([content]),
      fileName: basename(value) || 'upload.bin',
    }
  }
  if (value instanceof Blob) {
    return { value, fileName: 'upload.bin' }
  }
  if (value instanceof ArrayBuffer) {
    return {
      value: new Blob([new Uint8Array(value)]),
      fileName: 'upload.bin',
    }
  }
  if (ArrayBuffer.isView(value)) {
    const bytes = new Uint8Array(value.byteLength)
    bytes.set(new Uint8Array(value.buffer, value.byteOffset, value.byteLength))
    return {
      value: new Blob([bytes]),
      fileName: 'upload.bin',
    }
  }
  throw new TypeError('Unsupported multipart file value')
}

function toMultipartText(value: unknown): string {
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false'
  }
  return String(value)
}

class HTTP {
  private cli: AxiosInstance
  private lastMeta?: ResponseMeta
  private disableCache: boolean

  constructor(cfg: Config) {
    this.cli = axios.create({ baseURL: normalizeBaseURL(cfg.baseURL), timeout: cfg.timeout ?? 15000 })
    if (cfg.token) this.cli.defaults.headers.common['Authorization'] = `Bearer ${cfg.token}`
    this.disableCache = cfg.disableCache ?? false
  }

  getLastResponseMeta(): ResponseMeta | undefined {
    return this.lastMeta
  }

  async request(
    method: string,
    path: string,
    params?: Record<string, unknown>,
    body?: RequestBodyPayload,
    headers?: Record<string, string>,
    responseKind: 'json' | 'text' | 'arrayBuffer' = 'json',
    requestOptions?: RequestOptions,
    ) {
    try {
      const finalParams = applyCacheControl(method, params, this.disableCache, requestOptions?.disableCache)
      const isFormDataBody = typeof FormData !== 'undefined' && body instanceof FormData
      const requestHeaders: Record<string, string> = {
        ...(headers ?? {}),
      }
      if (!isFormDataBody && body !== undefined && requestHeaders['Content-Type'] === undefined) {
        requestHeaders['Content-Type'] = 'application/json'
      }
      const res = await this.cli.request({
        method,
        url: path,
        params: finalParams,
        data: body,
        headers: Object.keys(requestHeaders).length > 0 ? requestHeaders : undefined,
        responseType: responseKind === 'arrayBuffer' ? 'arraybuffer' : responseKind,
      })
      this.lastMeta = extractMetaFromHeaders(res.headers)
      if (responseKind === 'arrayBuffer' && ArrayBuffer.isView(res.data)) {
        return res.data.buffer.slice(res.data.byteOffset, res.data.byteOffset + res.data.byteLength)
      }
      return res.data
    } catch (e: any) {
      if (e.response) {
        const mapped = mapError(e.response, e.response.data)
        this.lastMeta = mapped.meta
        throw mapped
      }
      throw new UapiError('API_ERROR', 500, e.message)
    }
  }
}
export type GetAiModelsResponse =
  Internal.GetAiModels200Response
export interface GetAiModelsArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 全局模糊搜索关键词，支持匹配模型 ID、名称、厂商或模型描述。 */
  q?: string;
  /** 按模型所属厂商过滤。支持逗号分隔多选，例如 `deepseek,openai`。查看[全部支持厂商](#enum-list)。 */
  provider?: string;
  /** 按模型的基础用途类型过滤。 */
  type?: string;
  /** 按模型支持的模态过滤。只要模型的输入或输出支持该模态即算命中。 */
  modality?: string;
  /** 按模型支持的进阶功能能力过滤。 */
  capability?: string;
  /** 排序字段。不传则使用系统默认排序。 */
  sort?: string;
  /** 排序方向。 */
  order?: string;
  /** 当前请求的页码。默认为 1。 */
  page?: number;
  /** 单次返回的最大数量。范围 0 - 5000。默认值为 0，表示不做分页限制，直接返回全部。 */
  limit?: number;
}
export type GetBillingBalanceResponse =
  Internal.GetBillingBalance200Response
export type GetClipzyGetResponse =
  Internal.GetClipzyGet200Response
export interface GetClipzyGetArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 片段的唯一 ID。 */
  id: string;
}
export type GetClipzyRawResponse =
  string
export interface GetClipzyRawArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 片段的唯一 ID。 */
  id: string;
  /** 用于解密的 Base64 编码的 AES 密钥。 */
  key: string;
}
export type PostClipzyStoreResponse =
  Internal.PostClipzyStore200Response
export interface PostClipzyStoreArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 必需：经过加密和 LZString 压缩后的 Base64 字符串。请参考文档首页的JS代码示例。 */
  compressedData: string;
  /** 可选：片段的留存时间（秒）。正数表示秒数（最大约30天），-1 表示永久存储。默认为 3600。 */
  ttl?: number;
}
export type GetConvertUnixtimeResponse =
  Internal.GetConvertUnixtime200Response
export interface GetConvertUnixtimeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 一个智能时间参数，可传入Unix时间戳（10位或13位）或标准日期字符串（如 '2023-10-27 10:30:00'），系统将自动识别并转换。 */
  time: string;
}
export type PostConvertJsonResponse =
  Internal.PostConvertJson200Response
export interface PostConvertJsonArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要被格式化的原始JSON字符串。 */
  content: string;
}
export type GetDailyNewsImageResponse =
  ArrayBuffer
export type GetDailyWordResponse =
  Internal.GetDailyWord200Response
export interface GetDailyWordArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 语种，目前支持 en，默认 en。 */
  lang?: string;
  /** 词库范围：all/cet4/cet6/ielts/toefl/gre，默认 all。 */
  category?: string;
  /** 返回数量，1-20，默认 1。 */
  count?: number;
  /** 日期，格式 YYYY-MM-DD，作为每日单词的种子基准。 */
  date?: string;
  /** 固定种子，结果可复现；不可与 date 同时使用。 */
  seed?: number;
  /** 是否返回例句，默认 true。 */
  example?: boolean;
  /** 是否返回音标，默认 true。 */
  phonetic?: boolean;
  /** 是否为每个单词附带详细释义（音标发音、中英释义、词形、词组、近义词、双语例句），默认 false。 */
  define?: boolean;
}
export type GetDictionaryAudioResponse =
  ArrayBuffer
export interface GetDictionaryAudioArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要发音的英文单词，长度不超过 64 个字符。 */
  word: string;
  /** 口音偏好：uk（英式）或 us（美式），默认 uk。 */
  accent?: string;
}
export type GetDictionaryLookupResponse =
  Internal.GetDictionaryLookup200Response
export interface GetDictionaryLookupArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要查询的英文单词，长度不超过 64 个字符。 */
  word: string;
  /** 目标语种。目前仅支持 en（默认）。 */
  lang?: string;
  /** 查询引擎。设为 local 时走高速模式，延迟更低；不传则使用默认查询方式。 */
  engine?: string;
}
export type GetDictionarySuggestResponse =
  Internal.GetDictionarySuggest200Response
export interface GetDictionarySuggestArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要联想的英文前缀，长度不超过 64 个字符（也支持使用参数名 word）。 */
  q: string;
  /** 最多返回多少条候选词。默认 10，最大 30。 */
  limit?: number;
}
export type GetFoodIngredientResponse =
  Internal.GetFoodIngredient200Response
export interface GetFoodIngredientArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 食材关键词，长度不超过 64 个字符。 */
  keyword: string;
  /** 分页页码。范围 1-100。 */
  page?: number;
}
export type GetFoodIngredientDetailResponse =
  Internal.GetFoodIngredientDetail200Response
export interface GetFoodIngredientDetailArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 食材名称，如：小白菜。与 code 参数二选一。 */
  name?: string;
  /** 食材独有编码。与 name 参数二选一。 */
  code?: string;
}
export type GetFoodRecipeResponse =
  Internal.GetFoodRecipe200Response
export interface GetFoodRecipeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 菜名或食材关键词，长度不超过 64 个字符。 */
  keyword: string;
}
export type GetFoodRecipeDetailResponse =
  Internal.GetFoodRecipeDetail200Response
export interface GetFoodRecipeDetailArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 菜谱的唯一标识 ID。 */
  id: string;
}
export type GetGameEpicFreeResponse =
  Internal.GetGameEpicFree200Response
export type GetGameMinecraftBedrockstatusResponse =
  Internal.GetGameMinecraftBedrockstatus200Response
export interface GetGameMinecraftBedrockstatusArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 基岩版服务器的地址，支持域名或 IP:端口 的格式。若省略端口，则默认使用基岩版的标准端口 19132。 */
  server: string;
}
export type GetGameMinecraftHistoryidResponse =
  Internal.GetGameMinecraftHistoryid200Response
export interface GetGameMinecraftHistoryidArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 玩家的 Minecraft 用户名。使用此参数查询时，会返回所有匹配用户的列表（包括当前用户名或曾用名匹配的玩家）。 */
  name?: string;
  /** 玩家的 Minecraft UUID，支持带连字符或不带连字符格式。 */
  uuid?: string;
}
export type GetGameMinecraftModsResponse =
  Internal.GetGameMinecraftMods200Response
export interface GetGameMinecraftModsArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 搜索关键词，也可使用别名 `q`。 */
  query: string;
  /** 搜索来源，默认 all。 */
  source?: string;
  /** 资源类型过滤，例如 mod 或 plugin。 */
  type?: string;
  /** 每个来源返回的最大条数，默认 10，最大 50。 */
  limit?: number;
  /** 是否补全下载直链与作者名，默认 true；传 false 可降低延迟。 */
  enrich?: boolean;
}
export type GetGameMinecraftServerstatusResponse =
  Internal.GetGameMinecraftServerstatus200Response
export interface GetGameMinecraftServerstatusArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** Minecraft服务器的地址，可以是域名（如 `hypixel.net`）或 `IP:端口` 的形式（如 `mc.example.com:25565`）。如果省略端口，将默认使用 `25565`。 */
  server: string;
}
export type GetGameMinecraftUserinfoResponse =
  Internal.GetGameMinecraftUserinfo200Response
export interface GetGameMinecraftUserinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 玩家的 Minecraft 游戏内名称（正版ID）。 */
  username: string;
}
export type GetGameMinecraftVersionResponse =
  Internal.GetGameMinecraftVersion200Response
export type GetGameSteamServersResponse =
  Internal.GetGameSteamServers200Response
export interface GetGameSteamServersArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** Steam 游戏 AppID，必须是正整数。 */
  appid: number;
  /** 服务器名称关键词，可选，支持模糊搜索。 */
  name?: string;
  /** 返回数量上限，默认 20，最大 100。 */
  limit?: number;
}
export type GetGameSteamSummaryResponse =
  Internal.GetGameSteamSummary200Response
export interface GetGameSteamSummaryArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 用户的 Steam 标识。可以是以下任意一种格式：
- 纯数字的 **SteamID64**
- 用户的 **自定义 URL 名称** (Vanity URL)
- 完整的 **个人资料链接** (包含 SteamID64 或自定义名称)
- 好友代码 (如 `22202`) */
  steamid?: string;
  /** 用户的 Steam 自定义URL名称（Vanity URL）。例如个人资料链接中 `/id/` 后面的部分。 */
  id?: string;
  /** 用户的 Steam ID3 格式标识符。传统的 Steam ID 格式，形如 STEAM_X:Y:Z。 */
  id3?: string;
  /** 这个接口可以传的访问凭证。此参数选填，如果传入，将优先使用您提供的值。请注意妥善保管，不要把它写进公开的前端代码中。 */
  key?: string;
}
export type GetAvatarGravatarResponse =
  ArrayBuffer
export interface GetAvatarGravatarArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 用户的 Email 地址。如果未提供 `hash` 参数，则此参数为必需。 */
  email?: string;
  /** 用户 Email 地址的小写 MD5 哈希值。如果提供此参数，将忽略 `email` 参数。 */
  hash?: string;
  /** 头像的尺寸，单位为像素。有效范围是 1 到 2048。 */
  s?: number;
  /** 当用户没有自己的 Gravatar 头像时，显示的默认头像类型。可选值包括 `mp`, `identicon`, `monsterid`, `wavatar`, `retro`, `robohash`, `blank`, `404`。 */
  d?: string;
  /** 头像分级。可选值：`g`, `pg`, `r`, `x`。 */
  r?: string;
}
export type GetImageBingDailyResponse =
  ArrayBuffer | Internal.FormatJson
export interface GetImageBingDailyArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 壁纸日期，格式是 `YYYY-MM-DD`。不传时返回当天壁纸。 */
  date?: string;
  /** 是否每次请求随机返回一张历史壁纸。传 `true` 时生效；不能和 `date` 同时使用。不传或传 `false` 时保持默认当天/指定日期逻辑。 */
  random?: boolean;
  /** 返回图片的目标分辨率。可以传 `4k` 或 `1080`，不传时默认是 `4k`。 */
  resolution?: string;
  /** 壁纸地区。不传时默认 `zh-CN`。传其他地区时返回该地区当天或指定日期的壁纸，只能查询最近 8 天，不能和 `random` 同时使用；副标题、说明文案和问答信息可能为空。 */
  market?: string;
  /** 响应格式。可以传 `image`、`json` 或 `redirect`。不传时默认是 `image`。 */
  format?: string;
}
export type GetImageBingDailyHistoryResponse =
  Internal.GetImageBingDailyHistory200Response
export interface GetImageBingDailyHistoryArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 壁纸日期，格式是 `YYYY-MM-DD`。传了以后会按日期精确查询，并且忽略 `page` 和 `page_size`。 */
  date?: string;
  /** 返回图片的目标分辨率。可以传 `4k` 或 `1080`，不传时默认是 `4k`。 */
  resolution?: string;
  /** 分页页码，必须是正整数。不传时默认是 `1`。只有在不传 `date` 时才生效。 */
  page?: number;
  /** 每页条数，必须是正整数。不传时默认是 `30`，最大是 `100`。只有在不传 `date` 时才生效。 */
  pageSize?: number;
  /** Same as `pageSize`. Kept for compatibility. */
  "page_size"?: number;
}
export type GetImageMotouResponse =
  ArrayBuffer
export interface GetImageMotouArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你想要摸头的对象的QQ号码。 */
  qq: string;
  /** GIF的背景颜色。留空则由后端服务决定默认值。 */
  bgColor?: string;
  /** Same as `bgColor`. Kept for compatibility. */
  "bg_color"?: string;
}
export type GetImageQrcodeResponse =
  Internal.GetImageQrcode200Response
export interface GetImageQrcodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你希望编码到二维码中的任何文本内容，比如一个URL、一段话或者一个JSON字符串。 */
  text: string;
  /** 二维码图片的边长（正方形），单位是像素。有效范围是 256 到 2048 之间。 */
  size?: number;
  /** 指定响应内容的格式。可选值为 `image`, `json`, `json_url`。 */
  format?: string;
  /** 是否使用透明背景。启用后生成的 PNG 图片将具有 alpha 通道，背景透明。 */
  transparent?: boolean;
  /** 二维码前景色（即二维码本身的颜色），使用十六进制格式。URL 中需要将 `#` 编码为 `%23`。 */
  fgcolor?: string;
  /** 二维码背景色，使用十六进制格式。当 `transparent=true` 时此参数会被忽略。URL 中需要将 `#` 编码为 `%23`。 */
  bgcolor?: string;
}
export type GetImageTobase64Response =
  Internal.GetImageTobase64200Response
export interface GetImageTobase64Args {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要转换为Base64的、可公开访问的图片URL地址。 */
  url: string;
}
export type PostImageCompressResponse =
  ArrayBuffer
export interface PostImageCompressArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 压缩强度 (1-5)，默认为 3。数字越小，压缩率越高。 */
  level?: number;
  /** 输出图片格式，可以是 'png' 或 'jpeg'。 */
  format?: string;
  /** 支持PNG, JPG, JPEG等常见图片格式。文件大小不超过15MB。 */
  file: NodeUpload;
}
export type PostImageDecodeResponse =
  ArrayBuffer
export interface PostImageDecodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 目标宽度，单位是像素。可以单独传，也可以和 `height` 一起传。与 `max_width`、`max_height` 互斥。 */
  width?: number;
  /** 目标高度，单位是像素。可以单独传，也可以和 `width` 一起传。与 `max_width`、`max_height` 互斥。 */
  height?: number;
  /** 最大宽度，单位是像素。只有在不传 `width`、`height` 时才生效，会按原比例缩放。 */
  maxWidth?: number;
  /** Same as `maxWidth`. Kept for compatibility. */
  "max_width"?: number;
  /** 最大高度，单位是像素。只有在不传 `width`、`height` 时才生效，会按原比例缩放。 */
  maxHeight?: number;
  /** Same as `maxHeight`. Kept for compatibility. */
  "max_height"?: number;
  /** 输出格式。可以传 `bmp`、`rgb565` 或 `rgb888`，不传时默认是 `bmp`。 */
  format?: string;
  /** BMP 输出的颜色模式。只有在 `format=bmp` 时才生效，可以传 `RGB565` 或 `RGB888`，不传时默认是 `RGB888`。 */
  colorMode?: string;
  /** Same as `colorMode`. Kept for compatibility. */
  "color_mode"?: string;
  /** 缩放模式。可以传 `contain`、`cover` 或 `fill`，不传时默认是 `contain`。当传 `cover` 或 `fill` 时，`width` 和 `height` 都要传。 */
  fit?: string;
  /** 背景色。可以传 `black`、`white` 或 `#RRGGBB`，不传时默认是 `black`。 */
  background?: string;
  /** 要处理的图片文件。这个接口适合直接上传 JPG、JPEG、PNG、WebP、BMP 等常见格式。 */
  file?: NodeUpload;
  /** 要处理的图片链接。适合不方便直接上传文件时使用。 */
  url?: string;
}
export type PostImageFrombase64Response =
  Internal.PostImageFrombase64200Response
export interface PostImageFrombase64Args {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 图片的Base64 Data URI，必须包含MIME类型头。例如：`data:image/png;base64,...` */
  imageData: string;
}
export type PostImageMattingResponse =
  Internal.PostImageMatting200Response
export interface PostImageMattingArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 合成的底色。仅在 output=background 时生效。 */
  backgroundColor?: string;
  /** Same as `backgroundColor`. Kept for compatibility. */
  "background_color"?: string;
  /** 对 alpha 蒙版进行高斯羽化的像素半径，范围 [0, 64]。边缘显得生硬时可以用来柔化边缘。 */
  featherPx?: number;
  /** Same as `featherPx`. Kept for compatibility. */
  "feather_px"?: number;
  /** 待抠图的本地图片文件。支持 PNG、JPEG、WebP 等常见格式。请勿与 url 或 image_base64 同时提交。 */
  file?: NodeUpload;
  /** 图片的 Base64 字符串。可以携带完整的 Data URI 前缀。请勿与 file 或 url 同时提交。 */
  imageBase64?: string;
  /** Same as `imageBase64`. Kept for compatibility. */
  "image_base64"?: string;
  /** 自定义图片文件名。传链接或纯 Base64 时建议一起传，便于保留扩展名特征；此名称也会体现在响应结构中。 */
  imageName?: string;
  /** Same as `imageName`. Kept for compatibility. */
  "image_name"?: string;
  /** JPEG 压缩质量，范围 1 到 100。仅在 out_format=jpeg 时才生效。 */
  jpegQuality?: number;
  /** Same as `jpegQuality`. Kept for compatibility. */
  "jpeg_quality"?: number;
  /** 选择图像分割模型。不同模型适用不同场景，不传时默认使用通用场景模型。 */
  model?: string;
  /** 期望返回的图片文件格式。不传默认 png。注意 jpeg 格式不支持透明。 */
  outFormat?: string;
  /** Same as `outFormat`. Kept for compatibility. */
  "out_format"?: string;
  /** 输出内容的形态。不传时默认输出 cutout。 */
  output?: string;
  /** alpha 二值化阈值，范围 [0, 1)。设置大于 0 时会滤除半透明像素，边缘更锐利。不传则保持原生渐变。 */
  threshold?: number;
  /** 公网可直接访问的图片地址。请勿与 file 或 image_base64 同时提交。 */
  url?: string;
}
export type PostImageMotouResponse =
  ArrayBuffer
export interface PostImageMotouArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** GIF的背景颜色。可选值为 'white', 'black', 'transparent'。 */
  bgColor?: string;
  /** Same as `bgColor`. Kept for compatibility. */
  "bg_color"?: string;
  /** 上传的图片文件。支持JPG、PNG、GIF等常见格式。 */
  file?: NodeUpload;
  /** 图片的URL地址。如果提供此项，将优先使用该URL的图片。 */
  imageUrl?: string;
  /** Same as `imageUrl`. Kept for compatibility. */
  "image_url"?: string;
}
export type PostImageNsfwResponse =
  Internal.PostImageNsfw200Response
export interface PostImageNsfwArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要检测的图片文件。支持 JPG、JPEG、PNG、GIF、WebP 格式，最大 20MB。 */
  file?: NodeUpload;
  /** 图片的 URL 地址。如果同时提供 file 和 url，将优先使用 file。 */
  url?: string;
}
export type PostImageOcrResponse =
  Internal.PostImageOcr200Response
export interface PostImageOcrArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 是否开启额外的文字方向校正。请传 `true` 或 `false`，不传时默认是 `false`。 */
  enableCls?: string;
  /** Same as `enableCls`. Kept for compatibility. */
  "enable_cls"?: string;
  /** 待识别的图片文件。支持 JPG、JPEG、PNG、BMP、GIF、WebP 等常见格式，最大不超过 10MB。请勿与 url 或 image_base64 同时提交。 */
  file?: NodeUpload;
  /** 图片的 Base64 字符串。可以传完整 Data URI，也可以只传纯 Base64 内容。请勿与 file 或 url 同时提交。 */
  imageBase64?: string;
  /** Same as `imageBase64`. Kept for compatibility. */
  "image_base64"?: string;
  /** 自定义图片文件名。传链接或纯 Base64 时建议一起传，便于保留或推断扩展名。 */
  imageName?: string;
  /** Same as `imageName`. Kept for compatibility. */
  "image_name"?: string;
  /** 是否返回文字坐标信息。请传 `true` 或 `false`，不传时默认是 `true`。 */
  needLocation?: string;
  /** Same as `needLocation`. Kept for compatibility. */
  "need_location"?: string;
  /** 是否额外返回整理后的 Markdown 文本。请传 `true` 或 `false`，不传时默认是 `false`。 */
  returnMarkdown?: string;
  /** Same as `returnMarkdown`. Kept for compatibility. */
  "return_markdown"?: string;
  /** 公网可直接访问的图片地址。请勿与 file 或 image_base64 同时提交。 */
  url?: string;
}
export type PostImageSpeechlessResponse =
  ArrayBuffer
export interface PostImageSpeechlessArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 表情包下方的文字内容。求求你_______ */
  bottomText?: string;
  /** Same as `bottomText`. Kept for compatibility. */
  "bottom_text"?: string;
  /** 表情包上方的文字内容。你们怎么不说话了，是不是都在偷偷 _______ */
  topText?: string;
  /** Same as `topText`. Kept for compatibility. */
  "top_text"?: string;
}
export type PostImageSvgResponse =
  ArrayBuffer
export interface PostImageSvgArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 输出图像的目标格式。支持的值：`png`, `jpeg`, `jpg`, `gif`, `tiff`, `bmp`。 */
  format?: string;
  /** 输出图像的宽度（像素）。如果省略，将根据 `height` 保持宽高比，或者使用 SVG 的原始宽度。 */
  width?: number;
  /** 输出图像的高度（像素）。如果省略，将根据 `width` 保持宽高比，或者使用 SVG 的原始高度。 */
  height?: number;
  /** JPEG 图像的压缩质量（1-100）。仅当 `format` 为 `jpeg` 或 `jpg` 时有效。 */
  quality?: number;
  /** 支持SVG文件 */
  file?: NodeUpload;
}
export type GetHistoryProgrammerResponse =
  Internal.GetHistoryProgrammer200Response
export interface GetHistoryProgrammerArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 月份，1-12之间的整数。 */
  month: number;
  /** 日期，1-31之间的整数。 */
  day: number;
}
export type GetHistoryProgrammerTodayResponse =
  Internal.GetHistoryProgrammerToday200Response
export type GetMiscDistrictResponse =
  Internal.GetMiscDistrict200Response
export interface GetMiscDistrictArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 关键词搜索（城市名、区县名，支持中英文）。 */
  keywords?: string;
  /** 中国行政区划代码精确查询（如 `110000`），同时返回下级行政区。 */
  adcode?: string;
  /** 纬度，与 `lng` 配合使用，坐标反查附近地点。 */
  lat?: number;
  /** 经度，与 `lat` 配合使用。 */
  lng?: number;
  /** 过滤行政级别。 */
  level?: string;
  /** 过滤国家代码（ISO 3166-1 alpha-2），如 `CN`、`JP`、`US`、`GB`。 */
  country?: string;
  /** 返回数量上限，默认 `20`，最大 `100`。 */
  limit?: number;
}
export type GetMiscHolidayCalendarResponse =
  Internal.GetMiscHolidayCalendar200Response
export interface GetMiscHolidayCalendarArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 按天查询时填写这个参数，例如查某一天。格式：`YYYY-MM-DD`。和 `month`、`year` 三选一。 */
  date?: string;
  /** 按月查询时填写这个参数，例如查某个月。格式：`YYYY-MM`。和 `date`、`year` 三选一。 */
  month?: string;
  /** 按年查询时填写这个参数，例如查某一年。格式：`YYYY`。和 `date`、`month` 三选一。 */
  year?: string;
  /** 时区名称，默认 Asia/Shanghai。 */
  timezone?: string;
  /** 节日筛选类型，默认 all。 */
  holidayType?: string;
  /** Same as `holidayType`. Kept for compatibility. */
  "holiday_type"?: string;
  /** 节假日地区，默认 CN（中国大陆）。传 HK 返回香港公众假期，目前覆盖 2025 至 2027 年。timezone 不会切换地区，查询香港假期需显式传 region=HK。 */
  region?: string;
  /** 是否返回前后最近节日，仅 date 模式生效，默认 false。month/year 模式会忽略此参数。 */
  includeNearby?: boolean;
  /** Same as `includeNearby`. Kept for compatibility. */
  "include_nearby"?: boolean;
  /** 返回最近节日数量限制，默认 7，最大 30。仅 date 模式 + include_nearby=true 生效。 */
  nearbyLimit?: number;
  /** Same as `nearbyLimit`. Kept for compatibility. */
  "nearby_limit"?: number;
  /** 传 true 时，会过滤今天之前已经过去的节日。默认 false。 */
  excludePast?: boolean;
  /** Same as `excludePast`. Kept for compatibility. */
  "exclude_past"?: boolean;
}
export type GetMiscHotboardResponse =
  Internal.GetMiscHotboard200Response
export interface GetMiscHotboardArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你想要查询的热榜平台。请从[支持的平台列表](#enum-list)中选择。 */
  type: string;
  /** 时光机模式：毫秒时间戳，返回该时间附近最近可展示的历史热榜快照。不传则返回当前实时热榜。 */
  time?: number;
  /** 搜索模式：搜索关键词，在指定历史时间范围内搜索包含该关键词的条目。需配合 time_start 和 time_end 使用。 */
  keyword?: string;
  /** 搜索模式必填：搜索起始时间戳（毫秒），需位于该平台历史数据覆盖范围内。 */
  timeStart?: number;
  /** Same as `timeStart`. Kept for compatibility. */
  "time_start"?: number;
  /** 搜索模式必填：搜索结束时间戳（毫秒），需晚于 time_start 且位于该平台历史数据覆盖范围内。 */
  timeEnd?: number;
  /** Same as `timeEnd`. Kept for compatibility. */
  "time_end"?: number;
  /** 搜索模式下最大返回条数，默认 50，最大 200。 */
  limit?: number;
}
export type GetMiscLunartimeResponse =
  Internal.GetMiscLunartime200Response
export interface GetMiscLunartimeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** Unix 时间戳，支持 10 位秒级或 13 位毫秒级。不传则默认当前时间。 */
  ts?: string;
  /** 时区名称。支持 IANA 时区（如 Asia/Shanghai）和别名（Shanghai、Beijing）。默认 Asia/Shanghai。 */
  timezone?: string;
}
export type GetMiscMovieBoxOfficeResponse =
  Internal.GetMiscMovieBoxOffice200Response
export type GetMiscMovieRatingRankResponse =
  Internal.GetMiscMovieRatingRank200Response
export interface GetMiscMovieRatingRankArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 渠道：all（全网）、tv（卫视）、web（网络平台）、cinema（院线），默认 all。 */
  channel?: string;
  /** 按渠道或平台关键字过滤，例如 卫视、爱奇艺。 */
  platform?: string;
  /** 每个渠道仅返回前 N 条。 */
  limit?: number;
  /** 排行周期：realtime、day、week、month，默认 realtime。 */
  period?: string;
  /** 历史快照日期，格式 YYYY-MM-DD；用于 day/week/month。 */
  date?: string;
}
export type GetMiscPhoneinfoResponse =
  Internal.GetMiscPhoneinfo200Response
export interface GetMiscPhoneinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要查询的11位中国大陆手机号码。 */
  phone: string;
}
export type GetMiscRandomnumberResponse =
  Internal.GetMiscRandomnumber200Response
export interface GetMiscRandomnumberArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 生成随机数的最小值（包含）。 */
  min?: number;
  /** 生成随机数的最大值（包含）。 */
  max?: number;
  /** 需要生成的随机数的数量。 */
  count?: number;
  /** 是否允许生成的多个数字中出现重复值。 */
  allowRepeat?: boolean;
  /** Same as `allowRepeat`. Kept for compatibility. */
  "allow_repeat"?: boolean;
  /** 是否生成小（浮点）数。如果为 false，则只生成整数。 */
  allowDecimal?: boolean;
  /** Same as `allowDecimal`. Kept for compatibility. */
  "allow_decimal"?: boolean;
  /** 如果 `allow_decimal=true`，这里可以指定小数的位数。 */
  decimalPlaces?: number;
  /** Same as `decimalPlaces`. Kept for compatibility. */
  "decimal_places"?: number;
}
export type GetMiscTimestampResponse =
  Internal.GetMiscTimestamp200Response
export interface GetMiscTimestampArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要转换的Unix时间戳，支持10位（秒）或13位（毫秒）。 */
  ts: string;
}
export type GetMiscTrackingCarriersResponse =
  Internal.GetMiscTrackingCarriers200Response
export type GetMiscTrackingDetectResponse =
  Internal.GetMiscTrackingDetect200Response
export interface GetMiscTrackingDetectArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要识别的快递单号。 */
  trackingNumber: string;
  /** Same as `trackingNumber`. Kept for compatibility. */
  "tracking_number"?: string;
}
export type GetMiscTrackingQueryResponse =
  Internal.GetMiscTrackingQuery200Response
export interface GetMiscTrackingQueryArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 快递单号，通常是一串10-20位的数字或字母数字组合。 */
  trackingNumber: string;
  /** Same as `trackingNumber`. Kept for compatibility. */
  "tracking_number"?: string;
  /** 快递公司编码（可选）。不填写时系统会自动识别，填写后可加快查询速度。 */
  carrierCode?: string;
  /** Same as `carrierCode`. Kept for compatibility. */
  "carrier_code"?: string;
  /** 收件人手机尾号，4位数字（可选）。部分快递公司需要验证手机尾号才能查询详细物流信息。 */
  phone?: string;
  /** 是否重新获取最新物流信息。 */
  refresh?: boolean;
}
export type GetMiscWeatherResponse =
  Internal.GetMiscWeather200Response
export interface GetMiscWeatherArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 城市名称，支持中文（`北京`）和英文（`Tokyo`）。可选参数，不传时会尝试 IP 自动定位。 */
  city?: string;
  /** 城市行政区划代码（如 `110000`），优先级高于 city。可选参数，不传时会尝试 IP 自动定位。 */
  adcode?: string;
  /** 返回扩展气象字段（体感温度、能见度、气压、紫外线、降水量、云量、空气质量指数及污染物分项数据）。 */
  extended?: boolean;
  /** 返回多天预报数据（最多7天），含每天的最高温度、最低温度、白天夜间天气、风向风力、日出日落等。 */
  forecast?: boolean;
  /** 返回逐小时预报（24小时），含温度、天气、风向风速、湿度、降水概率等。 */
  hourly?: boolean;
  /** 返回分钟级降水预报。国内城市精确到2分钟，国际城市通常为15分钟粒度，实际间隔以 granularity_minutes 字段为准。 */
  minutely?: boolean;
  /** 返回18项生活指数（穿衣、紫外线、洗车、晾晒、空调、感冒、运动、舒适度、出行、钓鱼、过敏、防晒、心情、啤酒、雨伞、交通、空气净化器、花粉）。 */
  indices?: boolean;
  /** 返回语言。`zh` 返回中文（默认），`en` 返回英文。城市名翻译覆盖 7000+ 城市。生活指数（`indices`）目前仅支持中文。 */
  lang?: string;
}
export type GetMiscWeatherHistoryResponse =
  Internal.GetMiscWeatherHistory200Response
export interface GetMiscWeatherHistoryArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 城市名称，支持中文或英文；可选，不传 city/adcode 时会尝试 IP 自动定位。 */
  city?: string;
  /** 6 位行政区划代码，优先级高于 city。 */
  adcode?: string;
  /** 起始日期，格式 YYYY-MM-DD；与 end_date 搭配使用。 */
  startDate?: string;
  /** Same as `startDate`. Kept for compatibility. */
  "start_date"?: string;
  /** 结束日期，格式 YYYY-MM-DD，默认昨天。 */
  endDate?: string;
  /** Same as `endDate`. Kept for compatibility. */
  "end_date"?: string;
  /** 回看天数，1-366，默认 365；仅在未指定 start_date 时生效。 */
  days?: number;
  /** 返回语言：zh（默认）或 en。 */
  lang?: string;
}
export type GetMiscWorldtimeResponse =
  Internal.GetMiscWorldtime200Response
export interface GetMiscWorldtimeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要查询的城市或地区。请从[支持的时区列表](#enum-list)中选择标准 IANA 时区名称，例如 'Asia/Shanghai', 'Asia/Tokyo', 'America/New_York'。 */
  city: string;
}
export type PostMiscDateDiffResponse =
  Internal.PostMiscDateDiff200Response
export interface PostMiscDateDiffArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 结束日期，支持多种格式自动识别 */
  endDate: string;
  /** Same as `endDate`. Kept for compatibility. */
  "end_date"?: string;
  /** 日期格式（可选），如DD-MM-YYYY。不指定则自动识别 */
  format?: string;
  /** 开始日期，支持多种格式自动识别 */
  startDate: string;
  /** Same as `startDate`. Kept for compatibility. */
  "start_date"?: string;
}
export type GetNetworkDnsResponse =
  Internal.GetNetworkDns200Response
export interface GetNetworkDnsArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要查询的域名，例如 'cn.bing.com'。 */
  domain: string;
  /** 你想要查询的DNS记录类型。 */
  type?: string;
}
export type GetNetworkIcpResponse =
  Internal.GetNetworkIcp200Response
export interface GetNetworkIcpArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要查询的域名或URL */
  domain: string;
}
export type GetNetworkIpinfoResponse =
  Internal.GetNetworkIpinfo200Response
export interface GetNetworkIpinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要查询的公网IP地址或域名（支持IPv4和IPv6）。 */
  ip: string;
  /** 查询数据源。设置为 `commercial` 时使用商业数据源，返回更完整的地理位置信息，消耗 2 积分，响应时间可能会稍长；不传此参数时使用标准数据源，消耗 1 积分。 */
  source?: string;
}
export type GetNetworkMyipResponse =
  Internal.GetNetworkMyip200Response
export interface GetNetworkMyipArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 查询数据源。设置为 `commercial` 时使用商业数据源，返回更完整的地理位置信息，消耗 2 积分，响应时间可能会稍长；不传此参数时使用标准数据源，消耗 1 积分。 */
  source?: string;
}
export type GetNetworkPingResponse =
  Internal.GetNetworkPing200Response
export interface GetNetworkPingArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要 Ping 的目标主机，可以是域名或IP地址。 */
  host: string;
}
export type GetNetworkPingmyipResponse =
  Internal.GetNetworkPingmyip200Response
export type GetNetworkPortscanResponse =
  Internal.GetNetworkPortscan200Response
export interface GetNetworkPortscanArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要扫描的目标主机，可以是域名或IP地址。 */
  host: string;
  /** 需要扫描的端口号，范围是 1 到 65535。 */
  port: number;
  /** 扫描使用的协议，可以是 'tcp' 或 'udp'。 */
  protocol?: string;
}
export type GetNetworkUrlstatusResponse =
  Internal.GetNetworkUrlstatus200Response
export interface GetNetworkUrlstatusArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要检查其可访问性状态的完整URL。 */
  url: string;
}
export type GetNetworkWhoisResponse =
  Internal.GetNetworkWhois200Response
export interface GetNetworkWhoisArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你需要查询WHOIS信息的域名。 */
  domain: string;
  /** 返回格式。留空或为 'text' 时返回原始WHOIS文本，设为 'json' 时返回结构化JSON。 */
  format?: string;
}
export type GetNetworkWxdomainResponse =
  Internal.GetNetworkWxdomain200Response
export interface GetNetworkWxdomainArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要查询的域名。 */
  domain: string;
}
export type GetSayingResponse =
  Internal.GetSaying200Response
export type GetSayingDailyResponse =
  Internal.GetSayingDaily200Response
export interface GetSayingDailyArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 语料库来源过滤，支持逗号分隔多个值。 */
  source?: string;
  /** 语料分类过滤，支持逗号分隔多个值。 */
  category?: string;
  /** 语料标签过滤，支持逗号分隔多个值。 */
  tag?: string;
}
export type GetSayingListResponse =
  Internal.GetSayingList200Response
export interface GetSayingListArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 按语料库来源过滤，支持逗号分隔多个值。 */
  source?: string;
}
export type GetSayingMomentResponse =
  Internal.GetSayingMoment200Response
export interface GetSayingMomentArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 语料库来源过滤，支持逗号分隔多个值。 */
  source?: string;
  /** 语料分类过滤，支持逗号分隔多个值。 */
  category?: string;
  /** 语料标签过滤，支持逗号分隔多个值。 */
  tag?: string;
}
export type GetSayingRandomResponse =
  Internal.GetSayingRandom200Response
export interface GetSayingRandomArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 运行模式。不传或 random 为随机一言；可选 daily、recommend、moment。 */
  mode?: string;
  /** 推荐场景。当 mode=recommend 时必填，例如 night、morning、work 等。请从[支持的场景列表](#enum-list)中选择。 */
  scene?: string;
  /** 语料来源过滤。支持重复传参，或使用逗号/分号分隔多个值。请从[支持的来源列表](#enum-list)中选择。 */
  source?: string;
  /** 分类过滤。支持重复传参，或使用逗号/分号分隔多个值。请从[支持的分类列表](#enum-list)中选择。 */
  category?: string;
  /** 标签过滤。支持重复传参，或使用逗号/分号分隔多个值。请从[支持的标签列表](#enum-list)中选择。 */
  tag?: string;
}
export type GetSayingRecommendResponse =
  Internal.GetSayingRecommend200Response
export interface GetSayingRecommendArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 推荐场景标识。 */
  scene?: string;
  /** 语料库来源过滤，支持逗号分隔多个值。 */
  source?: string;
  /** 语料分类过滤，支持逗号分隔多个值。 */
  category?: string;
  /** 语料标签过滤，支持逗号分隔多个值。 */
  tag?: string;
}
export type PostSayingMatchResponse =
  Internal.PostSayingMatch200Response
export interface PostSayingMatchArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 分类过滤（逗号分隔） */
  category?: string;
  /** 返回条数上限 */
  limit?: number;
  /** 语料库过滤（逗号分隔） */
  source?: string;
  /** 标签过滤（逗号分隔） */
  tag?: string;
  /** 待匹配的输入文本 */
  text: string;
}
export type GetAnswerbookAskResponse =
  Internal.GetAnswerbookAsk200Response
export interface GetAnswerbookAskArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你想要提问的问题。问题不能为空。 */
  question: string;
}
export type GetRandomImageResponse =
  ArrayBuffer
export interface GetRandomImageArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** （可选）指定图片主类别。

**支持的主类别：**
- `acg`（二次元动漫，UapiPro服务器）
- `landscape`（风景图，外部图床）
- `anime`（混合动漫）
- `pc_wallpaper`（电脑壁纸，外部图床）
- `mobile_wallpaper`（手机壁纸，外部图床）
- `general_anime`（动漫图，外部图床）
- `ai_drawing`（AI绘画，外部图床）
- `bq`（表情包/趣图，UapiPro服务器）
- `furry`（福瑞，UapiPro服务器）

> [!TIP]
> 如果不指定，将从所有图片中随机抽取（不包含 `ikun` 和 `ai_drawing`）。
 */
  category?: string;
  /** （可选，仅UapiPro服务器图片支持）指定图片子类别。

- **bq**: `xiongmao`, `waiguoren`, `maomao`, `ikun`, `eciyuan`
- **acg**: `pc`, `mb`
- **furry**: `z4k`, `szs8k`, `s4k`, `4k`

> [!TIP]
> 外部图床类别和 `anime` 混合类别不支持 `type` 参数。
 */
  type?: string;
}
export type GetRandomStringResponse =
  Internal.GetRandomString200Response
export interface GetRandomStringArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你希望生成的字符串的长度。有效范围是 1 到 1024。 */
  length?: number;
  /** 指定构成字符串的字符类型。 */
  type?: string;
}
export type PostAnswerbookAskResponse =
  Internal.PostAnswerbookAsk200Response
export interface PostAnswerbookAskArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 你想要提问的问题 */
  question: string;
}
export type GetGithubRepoResponse =
  Internal.GetGithubRepo200Response
export interface GetGithubRepoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 目标仓库的标识，格式为 `owner/repo`。 */
  repo: string;
}
export type GetGithubUserResponse =
  Internal.GetGithubUser200Response
export interface GetGithubUserArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** GitHub 用户名（必需符合 GitHub 命名规范：仅限字母、数字、连字符，最长 39 位）。 */
  user: string;
  /** 是否获取最近一年的贡献活动数据（如贡献图、时间线）。传入 true 开启，其他值均视为不开启。 */
  activity?: boolean;
  /** 活动数据范围。可选 all 或 organization。只有开启 activity 时才有意义。 */
  activityScope?: string;
  /** Same as `activityScope`. Kept for compatibility. */
  "activity_scope"?: string;
  /** 组织登录名。如果传入此参数，会自动视为开启 organization 级别的贡献查询，切勿再同时传 activity_scope=all。 */
  org?: string;
  /** 是否附带该用户在 GitHub 主页展示的 pinned 仓库数据。传入 true 开启，其他值均视为不开启。 */
  pinned?: boolean;
  /** 是否附带该用户最近活跃的公开仓库列表。传入 true 开启，其他值均视为不开启。 */
  repos?: boolean;
  /** 公开仓库列表的返回数量。只有开启 repos 时才有意义；如果单独传入 repos_limit，也会自动视为开启 repos。 */
  reposLimit?: number;
  /** Same as `reposLimit`. Kept for compatibility. */
  "repos_limit"?: number;
}
export type GetSocialBilibiliArchivesResponse =
  Internal.GetSocialBilibiliArchives200Response
export interface GetSocialBilibiliArchivesArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** B站用户的mid（用户ID） */
  mid: string;
  /** 搜索关键词，可为空 */
  keywords?: string;
  /** 排序方式。`pubdate`=最新发布，`views`=最多播放 */
  orderby?: string;
  /** 每页条数，默认20 */
  ps?: string;
  /** 页码，默认1 */
  pn?: string;
}
export type GetSocialBilibiliLiveroomResponse =
  Internal.GetSocialBilibiliLiveroom200Response
export interface GetSocialBilibiliLiveroomArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 主播的用户ID (`mid`)。与 `room_id` 任选其一。 */
  mid?: string;
  /** 直播间ID，可以是长号（真实ID）或短号（靓号）。与 `mid` 任选其一。 */
  roomId?: string;
  /** Same as `roomId`. Kept for compatibility. */
  "room_id"?: string;
}
export type GetSocialBilibiliRepliesResponse =
  Internal.GetSocialBilibiliReplies200Response
export interface GetSocialBilibiliRepliesArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 目标评论区的ID。对于视频，这通常就是它的 `aid`。 */
  oid: string;
  /** 排序方式。支持 `0/time`（按时间）、`1/like`（按点赞）、`2/reply`（按回复数）、`3/hot/hottest/最热`（按最热）。默认为 `0/time`。 */
  sort?: string;
  /** 每页获取的评论数量，范围是1到20。默认为 `20`。 */
  ps?: string;
  /** 要获取的页码，从1开始。默认为 `1`。 */
  pn?: string;
}
export type GetSocialBilibiliUserinfoResponse =
  Internal.GetSocialBilibiliUserinfo200Response
export interface GetSocialBilibiliUserinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** Bilibili用户的UID */
  uid: string;
}
export type GetSocialBilibiliVideoinfoResponse =
  Internal.GetSocialBilibiliVideoinfo200Response
export interface GetSocialBilibiliVideoinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 视频的AV号 (aid)，纯数字格式。`aid`和`bvid`任选其一即可。 */
  aid?: string;
  /** 视频的BV号 (bvid)，例如 `BV117411r7R1`。`aid`和`bvid`任选其一即可。 */
  bvid?: string;
}
export type GetSocialQqGroupinfoResponse =
  Internal.GetSocialQqGroupinfo200Response
export interface GetSocialQqGroupinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** QQ群号，长度5-12位 */
  groupId: string;
  /** Same as `groupId`. Kept for compatibility. */
  "group_id"?: string;
}
export type GetSocialQqUserinfoResponse =
  Internal.GetSocialQqUserinfo200Response
export interface GetSocialQqUserinfoArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要查询的QQ号 */
  qq: string;
}
export type GetStatusInfoResponse =
  Internal.GetStatusInfo200Response
export type GetStatusOverviewResponse =
  Internal.GetStatusOverview200Response
export interface GetStatusOverviewArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 历史天数（1-90，默认 90）。 */
  days?: number;
}
export type GetStatusRatelimitResponse =
  Internal.GetStatusRatelimit200Response
export interface GetStatusRatelimitArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** Bearer类型的API密钥认证头。例如：`Bearer sk-xxx` */
  authorization: string;
  /** Same as `authorization`. Kept for compatibility. */
  "Authorization"?: string;
}
export type GetStatusUsageResponse =
  Internal.GetStatusUsage200Response
export interface GetStatusUsageArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** （可选）如果你想查询某个特定的端点，请提供它的路径，例如 '/api/v1/image/motou'。如果留空，则返回所有端点的统计列表。 */
  path?: string;
}
export type GetTextMd5Response =
  Internal.GetTextMd5200Response
export interface GetTextMd5Args {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要计算哈希值的文本 */
  text: string;
}
export type PostTextAesDecryptResponse =
  Internal.PostTextAesDecrypt200Response
export interface PostTextAesDecryptArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 密钥，长度必须为16、24或32字节，对应AES-128/192/256。 */
  key: string;
  /** 16字节的IV/Nonce，必须为16个字符 */
  nonce?: string;
  /** Base64编码的密文。 */
  text: string;
}
export type PostTextAesDecryptAdvancedResponse =
  Internal.PostTextAesDecryptAdvanced200Response
export interface PostTextAesDecryptAdvancedArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 初始化向量（非GCM模式必须提供，Base64编码）。此值来自加密接口返回的iv字段 */
  iv?: string;
  /** 解密密钥（必须与加密时相同） */
  key: string;
  /** 加密模式（必须与加密时相同）：GCM/CBC/ECB/CTR/OFB/CFB */
  mode: string;
  /** 填充方式（可选，必须与加密时相同）：PKCS7/ZERO/NONE。GCM模式默认为NONE */
  padding?: string;
  /** 待解密的密文（Base64编码）。此值来自加密接口返回的ciphertext字段 */
  text: string;
}
export type PostTextAesEncryptResponse =
  Internal.PostTextAesEncrypt200Response
export interface PostTextAesEncryptArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 密钥长度必须为 16、24 或 32 字节，分别对应 AES-128、AES-192、AES-256。 */
  key: string;
  /** 待加密的明文文本。 */
  text: string;
}
export type PostTextAesEncryptAdvancedResponse =
  Internal.PostTextAesEncryptAdvanced200Response
export interface PostTextAesEncryptAdvancedArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 自定义IV（可选，Base64编码，16字节）。GCM模式无需此参数 */
  iv?: string;
  /** 加密密钥（支持任意长度） */
  key: string;
  /** 加密模式：GCM/CBC/ECB/CTR/OFB/CFB（可选，默认GCM） */
  mode?: string;
  /** 输出格式：base64（默认）或hex */
  outputFormat?: string;
  /** Same as `outputFormat`. Kept for compatibility. */
  "output_format"?: string;
  /** 填充方式：PKCS7/ZERO/NONE（可选，默认PKCS7） */
  padding?: string;
  /** 待加密的明文文本 */
  text: string;
}
export type PostTextAnalyzeResponse =
  Internal.PostTextAnalyze200Response
export interface PostTextAnalyzeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /**  */
  text: string;
}
export type PostTextBase64DecodeResponse =
  Internal.PostTextBase64Decode200Response
export interface PostTextBase64DecodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /**  */
  text: string;
}
export type PostTextBase64EncodeResponse =
  Internal.PostTextBase64Encode200Response
export interface PostTextBase64EncodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /**  */
  text: string;
}
export type PostTextConvertResponse =
  Internal.PostTextConvert200Response
export interface PostTextConvertArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 源格式类型 */
  from: string;
  /** 可选参数（预留，当前未使用） */
  options?: Record<string, unknown>;
  /** 待转换的文本内容 */
  text: string;
  /** 目标格式类型 */
  to: string;
}
export type PostTextMarkdownToHtmlResponse =
  Internal.PostTextMarkdownToHtml200Response
export interface PostTextMarkdownToHtmlArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 响应格式。传 `json` 时返回 JSON 包裹的 HTML 片段；传 `html` 时直接返回 `text/html`，并且响应内容会自动带完整的网页结构，适合浏览器预览或直接保存为网页文件。默认是 `json`。 */
  format?: string;
  /** 是否开启安全模式，过滤掉用户输入中的风险脚本。默认是 `true`。 */
  sanitize?: boolean;
  /** 原始 Markdown 字符串，最大不超过 1MB。 */
  text: string;
}
export type PostTextMarkdownToPdfResponse =
  ArrayBuffer
export interface PostTextMarkdownToPdfArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** PDF 的纸张大小。可选 `A4` 或 `Letter`，默认是 `A4`。 */
  paperSize?: string;
  /** Same as `paperSize`. Kept for compatibility. */
  "paper_size"?: string;
  /** 原始 Markdown 字符串，最大不超过 1MB。 */
  text: string;
  /** PDF 的排版主题。可选 `github`、`minimal`、`light`、`dark`，默认是 `github`。 */
  theme?: string;
}
export type PostTextMd5Response =
  Internal.GetTextMd5200Response
export interface PostTextMd5Args {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要计算哈希值的文本 */
  text: string;
}
export type PostTextMd5VerifyResponse =
  Internal.PostTextMd5Verify200Response
export interface PostTextMd5VerifyArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 用于比对的 MD5 哈希值（32 位小写十六进制字符串）。 */
  hash: string;
  /** 待校验的原始文本，会先计算其 MD5 再与 hash 进行比对。 */
  text: string;
}
export type GetAiTranslateLanguagesResponse =
  Internal.GetAiTranslateLanguages200Response
export type PostAiTranslateResponse =
  Internal.PostAiTranslate200Response
export interface PostAiTranslateArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 目标语言代码。请从[支持的语言列表](#enum-list)中选择一个语言代码。 */
  targetLang: string;
  /** Same as `targetLang`. Kept for compatibility. */
  "target_lang"?: string;
  /** 翻译上下文场景，可选。支持general(通用，默认)、business(商务)、technical(技术)、medical(医疗)、legal(法律)、marketing(市场营销)、entertainment(娱乐)、education(教育)、news(新闻)。 */
  context?: string;
  /** 是否保留原文格式，包括换行、缩进等。 */
  preserveFormat?: boolean;
  /** Same as `preserveFormat`. Kept for compatibility. */
  "preserve_format"?: boolean;
  /** 源语言代码，可选。如果不指定，系统会自动检测源语言。 */
  sourceLang?: string;
  /** Same as `sourceLang`. Kept for compatibility. */
  "source_lang"?: string;
  /** 翻译风格，可选。支持casual(随意口语化)、professional(专业商务，默认)、academic(学术正式)、literary(文学艺术)。 */
  style?: string;
  /** 待翻译的文本内容。最大长度10,000字符。 */
  text: string;
}
export type PostTranslateStreamResponse =
  string
export interface PostTranslateStreamArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 源语言，支持：中文、英文、auto（自动检测）。默认为auto */
  fromLang?: string;
  /** Same as `fromLang`. Kept for compatibility. */
  "from_lang"?: string;
  /** 待翻译的文本内容 */
  query: string;
  /** 目标语言，支持：中文、英文 */
  toLang: string;
  /** Same as `toLang`. Kept for compatibility. */
  "to_lang"?: string;
  /** 语气参数，可选 */
  tone?: string;
}
export type PostTranslateTextResponse =
  Internal.PostTranslateText200Response
export interface PostTranslateTextArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 目标语言代码。请从[支持的语言列表](#enum-list)中选择一个语言代码。 */
  toLang: string;
  /** Same as `toLang`. Kept for compatibility. */
  "to_lang"?: string;
  /** 待翻译的文本内容，最大长度3000字符。 */
  text: string;
}
export type GetWebTomarkdownAsyncStatusResponse =
  Internal.GetWebTomarkdownAsyncStatus200Response
export interface GetWebTomarkdownAsyncStatusArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 任务ID（由提交接口返回） */
  taskId: string;
  /** Same as `taskId`. Kept for compatibility. */
  "task_id"?: string;
}
export type GetWebparseExtractimagesResponse =
  Internal.GetWebparseExtractimages200Response
export interface GetWebparseExtractimagesArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要提取图片的网页URL */
  url: string;
}
export type GetWebparseMetadataResponse =
  Internal.GetWebparseMetadata200Response
export interface GetWebparseMetadataArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要提取元数据的网页URL */
  url: string;
}
export type PostWebTomarkdownAsyncResponse =
  Internal.PostWebTomarkdownAsync202Response
export interface PostWebTomarkdownAsyncArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要转换的网页URL。URL必须经过编码。 */
  url: string;
}
export type PostExecutionRunResponse =
  Internal.PostExecutionRun200Response
export interface PostExecutionRunArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 完整的源代码内容。最大 65536 字节。 */
  code: string;
  /** 编程语言及其推荐标识符。 */
  language: string;
  /** 沙盒的网络访问策略。未提供时默认采用 offline 断网模式。 */
  network?: Record<string, unknown>;
  /** 请求加载的第三方库运行包。可选值：python-libs、node-libs（JavaScript/TypeScript 共用）、go-libs、c-libs、cpp-libs。各包包含的库请见[支持的库列表](#enum-list)。不需要时传空数组 [] 或不传。 */
  packs?: unknown[];
  /** 传递给程序的标准输入流内容。最大 65536 字节。 */
  stdin?: string;
  /** 用户程序的执行超时时间（毫秒）。范围 1 - 30000。 */
  timeoutMs?: number;
  /** Same as `timeoutMs`. Kept for compatibility. */
  "timeout_ms"?: number;
}
export type GetSensitiveWordAnalyzeQueryResponse =
  Internal.PostSensitiveWordAnalyze200Response
export interface GetSensitiveWordAnalyzeQueryArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要分析的关键词，最长1,000字符。 */
  keyword: string;
}
export type PostSensitiveWordAnalyzeResponse =
  Internal.PostSensitiveWordAnalyze200Response
export interface PostSensitiveWordAnalyzeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 要分析的单个关键词。最长 1,000 字符。 */
  keyword?: string;
  /** 待分析的关键词列表（兼容批量模式，单条最多 1000 字符，整次请求合计最多 20000 字符；若同时传入 keyword 则优先使用 keyword）。 */
  keywords?: unknown[];
}
export type PostSensitiveWordQuickCheckResponse =
  Internal.PostSensitiveWordQuickCheck200Response
export interface PostSensitiveWordQuickCheckArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 需要检测的文本内容。支持简体和繁体中文。单次请求文本上限为 256KB（按 UTF-8 编码字节数计，纯中文约 8.7 万字），超出将返回 413 错误。 */
  text: string;
}
export type GetSearchEnginesResponse =
  Internal.GetSearchEngines200Response
export type PostSearchAggregateResponse =
  Internal.PostSearchAggregate200Response
export interface PostSearchAggregateArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 是否获取页面完整正文（会影响响应时间） */
  fetchFull?: boolean;
  /** Same as `fetchFull`. Kept for compatibility. */
  "fetch_full"?: boolean;
  /** 限制文件类型，不需要 `filetype:` 前缀。支持 pdf、doc、docx、ppt、pptx、xls、xlsx、txt 等 */
  filetype?: string;
  /** 搜索查询关键词，支持中英文 */
  query: string;
  /** 限制搜索特定网站，不需要 `site:` 前缀 */
  site?: string;
  /** 排序方式 */
  sort?: string;
  /** 时间范围过滤 */
  timeRange?: string;
  /** Same as `timeRange`. Kept for compatibility. */
  "time_range"?: string;
}
export type PostWatermarkDecodeResponse =
  Internal.PostWatermarkDecode200Response
export interface PostWatermarkDecodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 纠错强度，必须和嵌入时填的一致，否则无法正确提取。[查看各档位](#enum-list) */
  ecc?: string;
  /** 要提取水印的图片文件，支持 PNG、JPEG、WebP。 */
  file?: NodeUpload;
  /** 图片的 Base64 编码，可携带或省略 data: 前缀。 */
  imageBase64?: string;
  /** Same as `imageBase64`. Kept for compatibility. */
  "image_base64"?: string;
  /** 水印档位，必须和嵌入时用的一致，否则无法正确提取。[查看各档位](#enum-list) */
  modelType?: string;
  /** Same as `modelType`. Kept for compatibility. */
  "model_type"?: string;
  /** 图片链接，需确保公网可直接访问。 */
  url?: string;
}
export type PostWatermarkEmbedResponse =
  Internal.PostWatermarkEmbed200Response
export interface PostWatermarkEmbedArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 纠错强度，决定水印能抗多少损坏、最多能嵌入多少字符：纠错越强，图片被压缩、裁剪后越容易读回，但能嵌入的字符越少。不填默认 `BCH_4`。[查看各档位](#enum-list) */
  ecc?: string;
  /** 要加水印的图片文件，支持 PNG、JPEG、WebP。 */
  file?: NodeUpload;
  /** 图片的 Base64 编码，可携带或省略 data: 前缀。 */
  imageBase64?: string;
  /** Same as `imageBase64`. Kept for compatibility. */
  "image_base64"?: string;
  /** 输出 JPEG 时的图像质量，范围 1 到 100。 */
  jpegQuality?: number;
  /** Same as `jpegQuality`. Kept for compatibility. */
  "jpeg_quality"?: number;
  /** 水印档位，在稳健性和画质之间取舍。不填默认 `B`。[查看各档位](#enum-list) */
  modelType?: string;
  /** Same as `modelType`. Kept for compatibility. */
  "model_type"?: string;
  /** 输出的图片格式。不填则默认保持与原图一致。 */
  outFormat?: string;
  /** Same as `outFormat`. Kept for compatibility. */
  "out_format"?: string;
  /** 需要嵌入图片的隐形标识内容。 */
  payload: string;
  /** 水印写入强度，默认 `1.0`。调高更不容易被压缩、转发破坏，但更可能被肉眼看出；调低更隐蔽，但抗损坏能力下降。 */
  strength?: number;
  /** 图片链接，需确保公网可直接访问。 */
  url?: string;
}
export type PostWatermarkLabelResponse =
  Internal.PostWatermarkLabel200Response
export interface PostWatermarkLabelArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 必需：生成此图片的服务提供者编码（27 位）。 */
  contentProducer: string;
  /** Same as `contentProducer`. Kept for compatibility. */
  "content_producer"?: string;
  /** 负责内容传播的服务提供者编码（27 位，可选）。 */
  contentPropagator?: string;
  /** Same as `contentPropagator`. Kept for compatibility. */
  "content_propagator"?: string;
  /** 是否额外注入抗压缩的隐形水印。默认不开启。 */
  embedWatermark?: boolean;
  /** Same as `embedWatermark`. Kept for compatibility. */
  "embed_watermark"?: boolean;
  /** 角标文字高度占画面短边的比例。低于 0.05 会自动补偿至国标下限要求。 */
  explicitHeightRatio?: number;
  /** Same as `explicitHeightRatio`. Kept for compatibility. */
  "explicit_height_ratio"?: number;
  /** 是否叠加可见的角标文字标识。默认不开启。 */
  explicitLabel?: boolean;
  /** Same as `explicitLabel`. Kept for compatibility. */
  "explicit_label"?: boolean;
  /** 角标所处的相对位置，默认为右下角。 */
  explicitPosition?: string;
  /** Same as `explicitPosition`. Kept for compatibility. */
  "explicit_position"?: string;
  /** 角标显示的具体文案，默认为“AI 生成”。 */
  explicitText?: string;
  /** Same as `explicitText`. Kept for compatibility. */
  "explicit_text"?: string;
  /** 待处理的图片文件，支持 PNG、JPEG、WebP。 */
  file?: NodeUpload;
  /** 图片的 Base64 编码，可携带或省略 data: 前缀。 */
  imageBase64?: string;
  /** Same as `imageBase64`. Kept for compatibility. */
  "image_base64"?: string;
  /** 输出 JPEG 时的图像质量，范围 1 到 100。 */
  jpegQuality?: number;
  /** Same as `jpegQuality`. Kept for compatibility. */
  "jpeg_quality"?: number;
  /** 生成场景分类：1 代表 AI 生成合成，2 代表人机协同，3 代表其他情况。默认取值为 1。 */
  label?: string;
  /** 输出的图片格式。不填则默认保持与原图一致。 */
  outFormat?: string;
  /** Same as `outFormat`. Kept for compatibility. */
  "out_format"?: string;
  /** 服务侧内部生成的内容编号（可选）。 */
  produceId?: string;
  /** Same as `produceId`. Kept for compatibility. */
  "produce_id"?: string;
  /** 传播方侧的内容编号（可选）。 */
  propagateId?: string;
  /** Same as `propagateId`. Kept for compatibility. */
  "propagate_id"?: string;
  /** 是否跳过写入元数据标识。若设置为 true，则必须开启另外两项中的至少一项。 */
  skipMetadata?: boolean;
  /** Same as `skipMetadata`. Kept for compatibility. */
  "skip_metadata"?: boolean;
  /** 图片链接，需确保公网可直接访问。 */
  url?: string;
  /** 隐形水印中所记载的标识内容。 */
  watermarkPayload?: string;
  /** Same as `watermarkPayload`. Kept for compatibility. */
  "watermark_payload"?: string;
}
export type PostWatermarkProducerCodeResponse =
  Internal.PostWatermarkProducerCode200Response
export interface PostWatermarkProducerCodeArgs {
  /** 为 true 时会自动附加 `_t` 时间戳，绕过服务端缓存。 */
  disableCache?: boolean;
  /** Same as `disableCache`. Kept for compatibility. */
  "disable_cache"?: boolean;
  /** 手动指定缓存穿透时间戳。传入后会原样带到查询参数中。 */
  _t?: string | number;
  /** 主体绑定的证件类型。组织需使用统一社会信用代码；个人可选身份证、手机号、护照或网号。 */
  binding?: string;
  /** 待校验的 27 位现成编码。填写后接口将直接执行合法性校验。 */
  code?: string;
  /** 证件号实际内容。长度需匹配选择的类型（如统一社会信用代码 18 位、手机号 11 位）。 */
  identifier?: string;
  /** 4 位自定义模型或应用码（可选）。未提供时扩展段将默认填充 00000。 */
  modelCode?: string;
  /** Same as `modelCode`. Kept for compatibility. */
  "model_code"?: string;
  /** 服务角色类型（仅在提供模型应用码时一同生效）。 */
  serviceType?: string;
  /** Same as `serviceType`. Kept for compatibility. */
  "service_type"?: string;
  /** 主体类型是组织还是个人。 */
  subjectType?: string;
  /** Same as `subjectType`. Kept for compatibility. */
  "subject_type"?: string;
}

// Facade per tag.
export class UapiClient {
  private http: HTTP
  readonly aiAndModels: AiAndModelsApi
  readonly "AI & Models": AiAndModelsApi
  readonly billing: BillingApi
  readonly "Billing": BillingApi
  readonly clipzyZaiXianJianTieBan: ClipzyZaiXianJianTieBanApi
  readonly "Clipzy 在线剪贴板": ClipzyZaiXianJianTieBanApi
  readonly convert: ConvertApi
  readonly "Convert": ConvertApi
  readonly daily: DailyApi
  readonly "Daily": DailyApi
  readonly dictionary: DictionaryApi
  readonly "Dictionary": DictionaryApi
  readonly food: FoodApi
  readonly "Food": FoodApi
  readonly game: GameApi
  readonly "Game": GameApi
  readonly image: ImageApi
  readonly "Image": ImageApi
  readonly misc: MiscApi
  readonly "Misc": MiscApi
  readonly network: NetworkApi
  readonly "Network": NetworkApi
  readonly poem: PoemApi
  readonly "Poem": PoemApi
  readonly random: RandomApi
  readonly "Random": RandomApi
  readonly social: SocialApi
  readonly "Social": SocialApi
  readonly status: StatusApi
  readonly "Status": StatusApi
  readonly text: TextApi
  readonly "Text": TextApi
  readonly translate: TranslateApi
  readonly "Translate": TranslateApi
  readonly webparse: WebparseApi
  readonly "WebParse": WebparseApi
  readonly daiMaZhiXing: DaiMaZhiXingApi
  readonly "代码执行": DaiMaZhiXingApi
  readonly minGanCiShiBie: MinGanCiShiBieApi
  readonly "敏感词识别": MinGanCiShiBieApi
  readonly zhiNengSouSuo: ZhiNengSouSuoApi
  readonly "智能搜索": ZhiNengSouSuoApi
  readonly shuiYinYuAigcBiaoShi: ShuiYinYuAigcBiaoShiApi
  readonly "水印与 AIGC 标识": ShuiYinYuAigcBiaoShiApi

  constructor(baseURL: string, tokenOrOptions?: string | UapiClientOptions, maybeOptions: UapiClientOptions = {}) {
    const token = typeof tokenOrOptions === 'string' ? tokenOrOptions : undefined
    const options = typeof tokenOrOptions === 'string' ? maybeOptions : (tokenOrOptions ?? {})
    this.http = new HTTP({ baseURL, token, ...options })
    const aiAndModels = new AiAndModelsApi(this.http)
    this.aiAndModels = aiAndModels
    this["AI & Models"] = aiAndModels
    const billing = new BillingApi(this.http)
    this.billing = billing
    this["Billing"] = billing
    const clipzyZaiXianJianTieBan = new ClipzyZaiXianJianTieBanApi(this.http)
    this.clipzyZaiXianJianTieBan = clipzyZaiXianJianTieBan
    this["Clipzy 在线剪贴板"] = clipzyZaiXianJianTieBan
    const convert = new ConvertApi(this.http)
    this.convert = convert
    this["Convert"] = convert
    const daily = new DailyApi(this.http)
    this.daily = daily
    this["Daily"] = daily
    const dictionary = new DictionaryApi(this.http)
    this.dictionary = dictionary
    this["Dictionary"] = dictionary
    const food = new FoodApi(this.http)
    this.food = food
    this["Food"] = food
    const game = new GameApi(this.http)
    this.game = game
    this["Game"] = game
    const image = new ImageApi(this.http)
    this.image = image
    this["Image"] = image
    const misc = new MiscApi(this.http)
    this.misc = misc
    this["Misc"] = misc
    const network = new NetworkApi(this.http)
    this.network = network
    this["Network"] = network
    const poem = new PoemApi(this.http)
    this.poem = poem
    this["Poem"] = poem
    const random = new RandomApi(this.http)
    this.random = random
    this["Random"] = random
    const social = new SocialApi(this.http)
    this.social = social
    this["Social"] = social
    const status = new StatusApi(this.http)
    this.status = status
    this["Status"] = status
    const text = new TextApi(this.http)
    this.text = text
    this["Text"] = text
    const translate = new TranslateApi(this.http)
    this.translate = translate
    this["Translate"] = translate
    const webparse = new WebparseApi(this.http)
    this.webparse = webparse
    this["WebParse"] = webparse
    const daiMaZhiXing = new DaiMaZhiXingApi(this.http)
    this.daiMaZhiXing = daiMaZhiXing
    this["代码执行"] = daiMaZhiXing
    const minGanCiShiBie = new MinGanCiShiBieApi(this.http)
    this.minGanCiShiBie = minGanCiShiBie
    this["敏感词识别"] = minGanCiShiBie
    const zhiNengSouSuo = new ZhiNengSouSuoApi(this.http)
    this.zhiNengSouSuo = zhiNengSouSuo
    this["智能搜索"] = zhiNengSouSuo
    const shuiYinYuAigcBiaoShi = new ShuiYinYuAigcBiaoShiApi(this.http)
    this.shuiYinYuAigcBiaoShi = shuiYinYuAigcBiaoShi
    this["水印与 AIGC 标识"] = shuiYinYuAigcBiaoShi
  }

  get lastResponseMeta(): ResponseMeta | undefined {
    return this.http.getLastResponseMeta()
  }
}
export class AiAndModelsApi {
  constructor(private http: HTTP) {}

  /** 查询 AI 模型列表 */
  async getAiModels(args: GetAiModelsArgs = {} as GetAiModelsArgs
  ): Promise<GetAiModelsResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQ = args.q
    if (argQ !== undefined) query["q"] = argQ
    const argProvider = args.provider
    if (argProvider !== undefined) query["provider"] = argProvider
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    const argModality = args.modality
    if (argModality !== undefined) query["modality"] = argModality
    const argCapability = args.capability
    if (argCapability !== undefined) query["capability"] = argCapability
    const argSort = args.sort
    if (argSort !== undefined) query["sort"] = argSort
    const argOrder = args.order
    if (argOrder !== undefined) query["order"] = argOrder
    const argPage = args.page
    if (argPage !== undefined) query["page"] = argPage
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    let requestPath = '/api/v1/ai/models'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetAiModelsResponse
  }
}
export class BillingApi {
  constructor(private http: HTTP) {}

  /** 查询账户余额与配额快照 */
  async getBillingBalance(
  ): Promise<GetBillingBalanceResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/billing/balance'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetBillingBalanceResponse
  }
}
export class ClipzyZaiXianJianTieBanApi {
  constructor(private http: HTTP) {}

  /** 步骤2 (方法一): 获取加密数据 */
  async getClipzyGet(args: GetClipzyGetArgs
  ): Promise<GetClipzyGetResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argId = args.id
    if (argId !== undefined) query["id"] = argId
    let requestPath = '/api/v1/api/get'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetClipzyGetResponse
  }

  /** 步骤2 (方法二): 获取原始文本 */
  async getClipzyRaw(args: GetClipzyRawArgs
  ): Promise<GetClipzyRawResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argId = args.id
    const argKey = args.key
    if (argKey !== undefined) query["key"] = argKey
    let requestPath = '/api/v1/api/raw/{id}'
    if (argId !== undefined) requestPath = requestPath.replace('{'+ 'id' +'}', String(argId))
    const responseKind = 'text'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetClipzyRawResponse
  }

  /** 步骤1：上传加密数据 */
  async postClipzyStore(args: PostClipzyStoreArgs
  ): Promise<PostClipzyStoreResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCompressedData = args.compressedData
    if (argCompressedData !== undefined) {
      body["compressedData"] = argCompressedData
    }
    const argTtl = args.ttl
    if (argTtl !== undefined) {
      body["ttl"] = argTtl
    }
    let requestPath = '/api/v1/api/store'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostClipzyStoreResponse
  }
}
export class ConvertApi {
  constructor(private http: HTTP) {}

  /** 时间戳转换 */
  async getConvertUnixtime(args: GetConvertUnixtimeArgs
  ): Promise<GetConvertUnixtimeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTime = args.time
    if (argTime !== undefined) query["time"] = argTime
    let requestPath = '/api/v1/convert/unixtime'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetConvertUnixtimeResponse
  }

  /** JSON 格式化 */
  async postConvertJson(args: PostConvertJsonArgs
  ): Promise<PostConvertJsonResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argContent = args.content
    if (argContent !== undefined) {
      body["content"] = argContent
    }
    let requestPath = '/api/v1/convert/json'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostConvertJsonResponse
  }
}
export class DailyApi {
  constructor(private http: HTTP) {}

  /** 每日新闻图 */
  async getDailyNewsImage(
  ): Promise<GetDailyNewsImageResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/daily/news-image'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetDailyNewsImageResponse
  }

  /** 每日单词 */
  async getDailyWord(args: GetDailyWordArgs = {} as GetDailyWordArgs
  ): Promise<GetDailyWordResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argLang = args.lang
    if (argLang !== undefined) query["lang"] = argLang
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argCount = args.count
    if (argCount !== undefined) query["count"] = argCount
    const argDate = args.date
    if (argDate !== undefined) query["date"] = argDate
    const argSeed = args.seed
    if (argSeed !== undefined) query["seed"] = argSeed
    const argExample = args.example
    if (argExample !== undefined) query["example"] = argExample
    const argPhonetic = args.phonetic
    if (argPhonetic !== undefined) query["phonetic"] = argPhonetic
    const argDefine = args.define
    if (argDefine !== undefined) query["define"] = argDefine
    let requestPath = '/api/v1/daily/word'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetDailyWordResponse
  }
}
export class DictionaryApi {
  constructor(private http: HTTP) {}

  /** 单词发音 */
  async getDictionaryAudio(args: GetDictionaryAudioArgs
  ): Promise<GetDictionaryAudioResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argWord = args.word
    if (argWord !== undefined) query["word"] = argWord
    const argAccent = args.accent
    if (argAccent !== undefined) query["accent"] = argAccent
    let requestPath = '/api/v1/dictionary/audio'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetDictionaryAudioResponse
  }

  /** 单词查询 */
  async getDictionaryLookup(args: GetDictionaryLookupArgs
  ): Promise<GetDictionaryLookupResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argWord = args.word
    if (argWord !== undefined) query["word"] = argWord
    const argLang = args.lang
    if (argLang !== undefined) query["lang"] = argLang
    const argEngine = args.engine
    if (argEngine !== undefined) query["engine"] = argEngine
    let requestPath = '/api/v1/dictionary/lookup'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetDictionaryLookupResponse
  }

  /** 词典推荐语 */
  async getDictionarySuggest(args: GetDictionarySuggestArgs
  ): Promise<GetDictionarySuggestResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQ = args.q
    if (argQ !== undefined) query["q"] = argQ
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    let requestPath = '/api/v1/dictionary/suggest'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetDictionarySuggestResponse
  }
}
export class FoodApi {
  constructor(private http: HTTP) {}

  /** 食材搜索 */
  async getFoodIngredient(args: GetFoodIngredientArgs
  ): Promise<GetFoodIngredientResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKeyword = args.keyword
    if (argKeyword !== undefined) query["keyword"] = argKeyword
    const argPage = args.page
    if (argPage !== undefined) query["page"] = argPage
    let requestPath = '/api/v1/food/ingredient'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetFoodIngredientResponse
  }

  /** 食材营养详情 */
  async getFoodIngredientDetail(args: GetFoodIngredientDetailArgs = {} as GetFoodIngredientDetailArgs
  ): Promise<GetFoodIngredientDetailResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argName = args.name
    if (argName !== undefined) query["name"] = argName
    const argCode = args.code
    if (argCode !== undefined) query["code"] = argCode
    let requestPath = '/api/v1/food/ingredient/detail'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetFoodIngredientDetailResponse
  }

  /** 菜谱搜索 */
  async getFoodRecipe(args: GetFoodRecipeArgs
  ): Promise<GetFoodRecipeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKeyword = args.keyword
    if (argKeyword !== undefined) query["keyword"] = argKeyword
    let requestPath = '/api/v1/food/recipe'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetFoodRecipeResponse
  }

  /** 菜谱详情 */
  async getFoodRecipeDetail(args: GetFoodRecipeDetailArgs
  ): Promise<GetFoodRecipeDetailResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argId = args.id
    if (argId !== undefined) query["id"] = argId
    let requestPath = '/api/v1/food/recipe/detail'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetFoodRecipeDetailResponse
  }
}
export class GameApi {
  constructor(private http: HTTP) {}

  /** Epic 免费游戏 */
  async getGameEpicFree(
  ): Promise<GetGameEpicFreeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/game/epic-free'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameEpicFreeResponse
  }

  /** 查询 MC 基岩版服务器 */
  async getGameMinecraftBedrockstatus(args: GetGameMinecraftBedrockstatusArgs
  ): Promise<GetGameMinecraftBedrockstatusResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argServer = args.server
    if (argServer !== undefined) query["server"] = argServer
    let requestPath = '/api/v1/game/minecraft/bedrockstatus'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftBedrockstatusResponse
  }

  /** 查询 MC 曾用名 */
  async getGameMinecraftHistoryid(args: GetGameMinecraftHistoryidArgs = {} as GetGameMinecraftHistoryidArgs
  ): Promise<GetGameMinecraftHistoryidResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argName = args.name
    if (argName !== undefined) query["name"] = argName
    const argUuid = args.uuid
    if (argUuid !== undefined) query["uuid"] = argUuid
    let requestPath = '/api/v1/game/minecraft/historyid'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftHistoryidResponse
  }

  /** 搜索 MC Mod/插件 */
  async getGameMinecraftMods(args: GetGameMinecraftModsArgs
  ): Promise<GetGameMinecraftModsResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQuery = args.query
    if (argQuery !== undefined) query["query"] = argQuery
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    const argEnrich = args.enrich
    if (argEnrich !== undefined) query["enrich"] = argEnrich
    let requestPath = '/api/v1/game/minecraft/mods'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftModsResponse
  }

  /** 查询 MC 服务器 */
  async getGameMinecraftServerstatus(args: GetGameMinecraftServerstatusArgs
  ): Promise<GetGameMinecraftServerstatusResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argServer = args.server
    if (argServer !== undefined) query["server"] = argServer
    let requestPath = '/api/v1/game/minecraft/serverstatus'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftServerstatusResponse
  }

  /** 查询 MC 玩家 */
  async getGameMinecraftUserinfo(args: GetGameMinecraftUserinfoArgs
  ): Promise<GetGameMinecraftUserinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUsername = args.username
    if (argUsername !== undefined) query["username"] = argUsername
    let requestPath = '/api/v1/game/minecraft/userinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftUserinfoResponse
  }

  /** Minecraft 最新版本 */
  async getGameMinecraftVersion(
  ): Promise<GetGameMinecraftVersionResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/game/minecraft/version'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameMinecraftVersionResponse
  }

  /** 查询 Steam 游戏服务器 */
  async getGameSteamServers(args: GetGameSteamServersArgs
  ): Promise<GetGameSteamServersResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argAppid = args.appid
    if (argAppid !== undefined) query["appid"] = argAppid
    const argName = args.name
    if (argName !== undefined) query["name"] = argName
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    let requestPath = '/api/v1/game/steam/servers'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameSteamServersResponse
  }

  /** 查询 Steam 用户 */
  async getGameSteamSummary(args: GetGameSteamSummaryArgs = {} as GetGameSteamSummaryArgs
  ): Promise<GetGameSteamSummaryResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argSteamid = args.steamid
    if (argSteamid !== undefined) query["steamid"] = argSteamid
    const argId = args.id
    if (argId !== undefined) query["id"] = argId
    const argId3 = args.id3
    if (argId3 !== undefined) query["id3"] = argId3
    const argKey = args.key
    if (argKey !== undefined) query["key"] = argKey
    let requestPath = '/api/v1/game/steam/summary'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGameSteamSummaryResponse
  }
}
export class ImageApi {
  constructor(private http: HTTP) {}

  /** 获取Gravatar头像 */
  async getAvatarGravatar(args: GetAvatarGravatarArgs = {} as GetAvatarGravatarArgs
  ): Promise<GetAvatarGravatarResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argEmail = args.email
    if (argEmail !== undefined) query["email"] = argEmail
    const argHash = args.hash
    if (argHash !== undefined) query["hash"] = argHash
    const argS = args.s
    if (argS !== undefined) query["s"] = argS
    const argD = args.d
    if (argD !== undefined) query["d"] = argD
    const argR = args.r
    if (argR !== undefined) query["r"] = argR
    let requestPath = '/api/v1/avatar/gravatar'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetAvatarGravatarResponse
  }

  /** 获取必应每日壁纸 */
  async getImageBingDaily(args: GetImageBingDailyArgs = {} as GetImageBingDailyArgs
  ): Promise<GetImageBingDailyResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDate = args.date
    if (argDate !== undefined) query["date"] = argDate
    const argRandom = args.random
    if (argRandom !== undefined) query["random"] = argRandom
    const argResolution = args.resolution
    if (argResolution !== undefined) query["resolution"] = argResolution
    const argMarket = args.market
    if (argMarket !== undefined) query["market"] = argMarket
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    let requestPath = '/api/v1/image/bing-daily'
    const responseKind = argFormat === 'json' ? 'json' : 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetImageBingDailyResponse
  }

  /** 查询必应壁纸历史 */
  async getImageBingDailyHistory(args: GetImageBingDailyHistoryArgs = {} as GetImageBingDailyHistoryArgs
  ): Promise<GetImageBingDailyHistoryResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDate = args.date
    if (argDate !== undefined) query["date"] = argDate
    const argResolution = args.resolution
    if (argResolution !== undefined) query["resolution"] = argResolution
    const argPage = args.page
    if (argPage !== undefined) query["page"] = argPage
    const argPageSize = args.pageSize ?? args["page_size"]
    if (argPageSize !== undefined) query["page_size"] = argPageSize
    let requestPath = '/api/v1/image/bing-daily/history'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetImageBingDailyHistoryResponse
  }

  /** 生成摸摸头GIF (QQ号) */
  async getImageMotou(args: GetImageMotouArgs
  ): Promise<GetImageMotouResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQq = args.qq
    if (argQq !== undefined) query["qq"] = argQq
    const argBgColor = args.bgColor ?? args["bg_color"]
    if (argBgColor !== undefined) query["bg_color"] = argBgColor
    let requestPath = '/api/v1/image/motou'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetImageMotouResponse
  }

  /** 生成二维码 */
  async getImageQrcode(args: GetImageQrcodeArgs
  ): Promise<GetImageQrcodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) query["text"] = argText
    const argSize = args.size
    if (argSize !== undefined) query["size"] = argSize
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    const argTransparent = args.transparent
    if (argTransparent !== undefined) query["transparent"] = argTransparent
    const argFgcolor = args.fgcolor
    if (argFgcolor !== undefined) query["fgcolor"] = argFgcolor
    const argBgcolor = args.bgcolor
    if (argBgcolor !== undefined) query["bgcolor"] = argBgcolor
    let requestPath = '/api/v1/image/qrcode'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetImageQrcodeResponse
  }

  /** 图片转 Base64 */
  async getImageTobase64(args: GetImageTobase64Args
  ): Promise<GetImageTobase64Response> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUrl = args.url
    if (argUrl !== undefined) query["url"] = argUrl
    let requestPath = '/api/v1/image/tobase64'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetImageTobase64Response
  }

  /** 无损压缩图片 */
  async postImageCompress(args: PostImageCompressArgs
  ): Promise<PostImageCompressResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argLevel = args.level
    if (argLevel !== undefined) query["level"] = argLevel
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    let requestPath = '/api/v1/image/compress'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageCompressResponse
  }

  /** 解码并缩放图片 */
  async postImageDecode(args: PostImageDecodeArgs
  ): Promise<PostImageDecodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argWidth = args.width
    if (argWidth !== undefined) query["width"] = argWidth
    const argHeight = args.height
    if (argHeight !== undefined) query["height"] = argHeight
    const argMaxWidth = args.maxWidth ?? args["max_width"]
    if (argMaxWidth !== undefined) query["max_width"] = argMaxWidth
    const argMaxHeight = args.maxHeight ?? args["max_height"]
    if (argMaxHeight !== undefined) query["max_height"] = argMaxHeight
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    const argColorMode = args.colorMode ?? args["color_mode"]
    if (argColorMode !== undefined) query["color_mode"] = argColorMode
    const argFit = args.fit
    if (argFit !== undefined) query["fit"] = argFit
    const argBackground = args.background
    if (argBackground !== undefined) query["background"] = argBackground
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/image/decode'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageDecodeResponse
  }

  /** 通过Base64编码上传图片 */
  async postImageFrombase64(args: PostImageFrombase64Args
  ): Promise<PostImageFrombase64Response> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argImageData = args.imageData
    if (argImageData !== undefined) {
      body["imageData"] = argImageData
    }
    let requestPath = '/api/v1/image/frombase64'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageFrombase64Response
  }

  /** 图片抠图（背景移除） */
  async postImageMatting(args: PostImageMattingArgs
  ): Promise<PostImageMattingResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argBackgroundColor = args.backgroundColor ?? args["background_color"]
    if (argBackgroundColor !== undefined) {
      body.append("background_color", toMultipartText(argBackgroundColor))
    }
    const argFeatherPx = args.featherPx ?? args["feather_px"]
    if (argFeatherPx !== undefined) {
      body.append("feather_px", toMultipartText(argFeatherPx))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageBase64 = args.imageBase64 ?? args["image_base64"]
    if (argImageBase64 !== undefined) {
      body.append("image_base64", toMultipartText(argImageBase64))
    }
    const argImageName = args.imageName ?? args["image_name"]
    if (argImageName !== undefined) {
      body.append("image_name", toMultipartText(argImageName))
    }
    const argJpegQuality = args.jpegQuality ?? args["jpeg_quality"]
    if (argJpegQuality !== undefined) {
      body.append("jpeg_quality", toMultipartText(argJpegQuality))
    }
    const argModel = args.model
    if (argModel !== undefined) {
      body.append("model", toMultipartText(argModel))
    }
    const argOutFormat = args.outFormat ?? args["out_format"]
    if (argOutFormat !== undefined) {
      body.append("out_format", toMultipartText(argOutFormat))
    }
    const argOutput = args.output
    if (argOutput !== undefined) {
      body.append("output", toMultipartText(argOutput))
    }
    const argThreshold = args.threshold
    if (argThreshold !== undefined) {
      body.append("threshold", toMultipartText(argThreshold))
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/image/matting'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageMattingResponse
  }

  /** 生成摸摸头GIF */
  async postImageMotou(args: PostImageMotouArgs
  ): Promise<PostImageMotouResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argBgColor = args.bgColor ?? args["bg_color"]
    if (argBgColor !== undefined) {
      body.append("bg_color", toMultipartText(argBgColor))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageUrl = args.imageUrl ?? args["image_url"]
    if (argImageUrl !== undefined) {
      body.append("image_url", toMultipartText(argImageUrl))
    }
    let requestPath = '/api/v1/image/motou'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageMotouResponse
  }

  /** 图片敏感检测 */
  async postImageNsfw(args: PostImageNsfwArgs
  ): Promise<PostImageNsfwResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/image/nsfw'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageNsfwResponse
  }

  /** 通用 OCR 文字识别 */
  async postImageOcr(args: PostImageOcrArgs
  ): Promise<PostImageOcrResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argEnableCls = args.enableCls ?? args["enable_cls"]
    if (argEnableCls !== undefined) {
      body.append("enable_cls", toMultipartText(argEnableCls))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageBase64 = args.imageBase64 ?? args["image_base64"]
    if (argImageBase64 !== undefined) {
      body.append("image_base64", toMultipartText(argImageBase64))
    }
    const argImageName = args.imageName ?? args["image_name"]
    if (argImageName !== undefined) {
      body.append("image_name", toMultipartText(argImageName))
    }
    const argNeedLocation = args.needLocation ?? args["need_location"]
    if (argNeedLocation !== undefined) {
      body.append("need_location", toMultipartText(argNeedLocation))
    }
    const argReturnMarkdown = args.returnMarkdown ?? args["return_markdown"]
    if (argReturnMarkdown !== undefined) {
      body.append("return_markdown", toMultipartText(argReturnMarkdown))
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/image/ocr'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageOcrResponse
  }

  /** 生成你们怎么不说话了表情包 */
  async postImageSpeechless(args: PostImageSpeechlessArgs
  ): Promise<PostImageSpeechlessResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argBottomText = args.bottomText ?? args["bottom_text"]
    if (argBottomText !== undefined) {
      body["bottom_text"] = argBottomText
    }
    const argTopText = args.topText ?? args["top_text"]
    if (argTopText !== undefined) {
      body["top_text"] = argTopText
    }
    let requestPath = '/api/v1/image/speechless'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageSpeechlessResponse
  }

  /** SVG转图片 */
  async postImageSvg(args: PostImageSvgArgs
  ): Promise<PostImageSvgResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    const argWidth = args.width
    if (argWidth !== undefined) query["width"] = argWidth
    const argHeight = args.height
    if (argHeight !== undefined) query["height"] = argHeight
    const argQuality = args.quality
    if (argQuality !== undefined) query["quality"] = argQuality
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    let requestPath = '/api/v1/image/svg'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostImageSvgResponse
  }
}
export class MiscApi {
  constructor(private http: HTTP) {}

  /** 程序员历史事件 */
  async getHistoryProgrammer(args: GetHistoryProgrammerArgs
  ): Promise<GetHistoryProgrammerResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argMonth = args.month
    if (argMonth !== undefined) query["month"] = argMonth
    const argDay = args.day
    if (argDay !== undefined) query["day"] = argDay
    let requestPath = '/api/v1/history/programmer'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetHistoryProgrammerResponse
  }

  /** 程序员历史上的今天 */
  async getHistoryProgrammerToday(
  ): Promise<GetHistoryProgrammerTodayResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/history/programmer/today'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetHistoryProgrammerTodayResponse
  }

  /** Adcode 国内外行政区域查询 */
  async getMiscDistrict(args: GetMiscDistrictArgs = {} as GetMiscDistrictArgs
  ): Promise<GetMiscDistrictResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKeywords = args.keywords
    if (argKeywords !== undefined) query["keywords"] = argKeywords
    const argAdcode = args.adcode
    if (argAdcode !== undefined) query["adcode"] = argAdcode
    const argLat = args.lat
    if (argLat !== undefined) query["lat"] = argLat
    const argLng = args.lng
    if (argLng !== undefined) query["lng"] = argLng
    const argLevel = args.level
    if (argLevel !== undefined) query["level"] = argLevel
    const argCountry = args.country
    if (argCountry !== undefined) query["country"] = argCountry
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    let requestPath = '/api/v1/misc/district'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscDistrictResponse
  }

  /** 查询节假日与万年历 */
  async getMiscHolidayCalendar(args: GetMiscHolidayCalendarArgs = {} as GetMiscHolidayCalendarArgs
  ): Promise<GetMiscHolidayCalendarResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDate = args.date
    if (argDate !== undefined) query["date"] = argDate
    const argMonth = args.month
    if (argMonth !== undefined) query["month"] = argMonth
    const argYear = args.year
    if (argYear !== undefined) query["year"] = argYear
    const argTimezone = args.timezone
    if (argTimezone !== undefined) query["timezone"] = argTimezone
    const argHolidayType = args.holidayType ?? args["holiday_type"]
    if (argHolidayType !== undefined) query["holiday_type"] = argHolidayType
    const argRegion = args.region
    if (argRegion !== undefined) query["region"] = argRegion
    const argIncludeNearby = args.includeNearby ?? args["include_nearby"]
    if (argIncludeNearby !== undefined) query["include_nearby"] = argIncludeNearby
    const argNearbyLimit = args.nearbyLimit ?? args["nearby_limit"]
    if (argNearbyLimit !== undefined) query["nearby_limit"] = argNearbyLimit
    const argExcludePast = args.excludePast ?? args["exclude_past"]
    if (argExcludePast !== undefined) query["exclude_past"] = argExcludePast
    let requestPath = '/api/v1/misc/holiday-calendar'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscHolidayCalendarResponse
  }

  /** 查询热榜 */
  async getMiscHotboard(args: GetMiscHotboardArgs
  ): Promise<GetMiscHotboardResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    const argTime = args.time
    if (argTime !== undefined) query["time"] = argTime
    const argKeyword = args.keyword
    if (argKeyword !== undefined) query["keyword"] = argKeyword
    const argTimeStart = args.timeStart ?? args["time_start"]
    if (argTimeStart !== undefined) query["time_start"] = argTimeStart
    const argTimeEnd = args.timeEnd ?? args["time_end"]
    if (argTimeEnd !== undefined) query["time_end"] = argTimeEnd
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    let requestPath = '/api/v1/misc/hotboard'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscHotboardResponse
  }

  /** 查询农历时间 */
  async getMiscLunartime(args: GetMiscLunartimeArgs = {} as GetMiscLunartimeArgs
  ): Promise<GetMiscLunartimeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTs = args.ts
    if (argTs !== undefined) query["ts"] = argTs
    const argTimezone = args.timezone
    if (argTimezone !== undefined) query["timezone"] = argTimezone
    let requestPath = '/api/v1/misc/lunartime'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscLunartimeResponse
  }

  /** 查询电影票房 */
  async getMiscMovieBoxOffice(
  ): Promise<GetMiscMovieBoxOfficeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/misc/movie-box-office'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscMovieBoxOfficeResponse
  }

  /** 电影收视排行查询 */
  async getMiscMovieRatingRank(args: GetMiscMovieRatingRankArgs = {} as GetMiscMovieRatingRankArgs
  ): Promise<GetMiscMovieRatingRankResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argChannel = args.channel
    if (argChannel !== undefined) query["channel"] = argChannel
    const argPlatform = args.platform
    if (argPlatform !== undefined) query["platform"] = argPlatform
    const argLimit = args.limit
    if (argLimit !== undefined) query["limit"] = argLimit
    const argPeriod = args.period
    if (argPeriod !== undefined) query["period"] = argPeriod
    const argDate = args.date
    if (argDate !== undefined) query["date"] = argDate
    let requestPath = '/api/v1/misc/movie-rating-rank'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscMovieRatingRankResponse
  }

  /** 查询手机归属地 */
  async getMiscPhoneinfo(args: GetMiscPhoneinfoArgs
  ): Promise<GetMiscPhoneinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argPhone = args.phone
    if (argPhone !== undefined) query["phone"] = argPhone
    let requestPath = '/api/v1/misc/phoneinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscPhoneinfoResponse
  }

  /** 随机数生成 */
  async getMiscRandomnumber(args: GetMiscRandomnumberArgs = {} as GetMiscRandomnumberArgs
  ): Promise<GetMiscRandomnumberResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argMin = args.min
    if (argMin !== undefined) query["min"] = argMin
    const argMax = args.max
    if (argMax !== undefined) query["max"] = argMax
    const argCount = args.count
    if (argCount !== undefined) query["count"] = argCount
    const argAllowRepeat = args.allowRepeat ?? args["allow_repeat"]
    if (argAllowRepeat !== undefined) query["allow_repeat"] = argAllowRepeat
    const argAllowDecimal = args.allowDecimal ?? args["allow_decimal"]
    if (argAllowDecimal !== undefined) query["allow_decimal"] = argAllowDecimal
    const argDecimalPlaces = args.decimalPlaces ?? args["decimal_places"]
    if (argDecimalPlaces !== undefined) query["decimal_places"] = argDecimalPlaces
    let requestPath = '/api/v1/misc/randomnumber'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscRandomnumberResponse
  }

  /** 转换时间戳 (旧版，推荐使用/convert/unixtime) */
  async getMiscTimestamp(args: GetMiscTimestampArgs
  ): Promise<GetMiscTimestampResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTs = args.ts
    if (argTs !== undefined) query["ts"] = argTs
    let requestPath = '/api/v1/misc/timestamp'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscTimestampResponse
  }

  /** 获取支持的快递公司列表 */
  async getMiscTrackingCarriers(
  ): Promise<GetMiscTrackingCarriersResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/misc/tracking/carriers'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscTrackingCarriersResponse
  }

  /** 识别快递公司 */
  async getMiscTrackingDetect(args: GetMiscTrackingDetectArgs
  ): Promise<GetMiscTrackingDetectResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTrackingNumber = args.trackingNumber ?? args["tracking_number"]
    if (argTrackingNumber !== undefined) query["tracking_number"] = argTrackingNumber
    let requestPath = '/api/v1/misc/tracking/detect'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscTrackingDetectResponse
  }

  /** 查询快递物流信息 */
  async getMiscTrackingQuery(args: GetMiscTrackingQueryArgs
  ): Promise<GetMiscTrackingQueryResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTrackingNumber = args.trackingNumber ?? args["tracking_number"]
    if (argTrackingNumber !== undefined) query["tracking_number"] = argTrackingNumber
    const argCarrierCode = args.carrierCode ?? args["carrier_code"]
    if (argCarrierCode !== undefined) query["carrier_code"] = argCarrierCode
    const argPhone = args.phone
    if (argPhone !== undefined) query["phone"] = argPhone
    const argRefresh = args.refresh
    if (argRefresh !== undefined) query["refresh"] = argRefresh
    let requestPath = '/api/v1/misc/tracking/query'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscTrackingQueryResponse
  }

  /** 查询天气 */
  async getMiscWeather(args: GetMiscWeatherArgs = {} as GetMiscWeatherArgs
  ): Promise<GetMiscWeatherResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCity = args.city
    if (argCity !== undefined) query["city"] = argCity
    const argAdcode = args.adcode
    if (argAdcode !== undefined) query["adcode"] = argAdcode
    const argExtended = args.extended
    if (argExtended !== undefined) query["extended"] = argExtended
    const argForecast = args.forecast
    if (argForecast !== undefined) query["forecast"] = argForecast
    const argHourly = args.hourly
    if (argHourly !== undefined) query["hourly"] = argHourly
    const argMinutely = args.minutely
    if (argMinutely !== undefined) query["minutely"] = argMinutely
    const argIndices = args.indices
    if (argIndices !== undefined) query["indices"] = argIndices
    const argLang = args.lang
    if (argLang !== undefined) query["lang"] = argLang
    let requestPath = '/api/v1/misc/weather'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscWeatherResponse
  }

  /** 查询历史天气 */
  async getMiscWeatherHistory(args: GetMiscWeatherHistoryArgs = {} as GetMiscWeatherHistoryArgs
  ): Promise<GetMiscWeatherHistoryResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCity = args.city
    if (argCity !== undefined) query["city"] = argCity
    const argAdcode = args.adcode
    if (argAdcode !== undefined) query["adcode"] = argAdcode
    const argStartDate = args.startDate ?? args["start_date"]
    if (argStartDate !== undefined) query["start_date"] = argStartDate
    const argEndDate = args.endDate ?? args["end_date"]
    if (argEndDate !== undefined) query["end_date"] = argEndDate
    const argDays = args.days
    if (argDays !== undefined) query["days"] = argDays
    const argLang = args.lang
    if (argLang !== undefined) query["lang"] = argLang
    let requestPath = '/api/v1/misc/weather/history'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscWeatherHistoryResponse
  }

  /** 查询世界时间 */
  async getMiscWorldtime(args: GetMiscWorldtimeArgs
  ): Promise<GetMiscWorldtimeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCity = args.city
    if (argCity !== undefined) query["city"] = argCity
    let requestPath = '/api/v1/misc/worldtime'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetMiscWorldtimeResponse
  }

  /** 计算两个日期之间的时间差值 */
  async postMiscDateDiff(args: PostMiscDateDiffArgs
  ): Promise<PostMiscDateDiffResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argEndDate = args.endDate ?? args["end_date"]
    if (argEndDate !== undefined) {
      body["end_date"] = argEndDate
    }
    const argFormat = args.format
    if (argFormat !== undefined) {
      body["format"] = argFormat
    }
    const argStartDate = args.startDate ?? args["start_date"]
    if (argStartDate !== undefined) {
      body["start_date"] = argStartDate
    }
    let requestPath = '/api/v1/misc/date-diff'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostMiscDateDiffResponse
  }
}
export class NetworkApi {
  constructor(private http: HTTP) {}

  /** 执行DNS解析查询 */
  async getNetworkDns(args: GetNetworkDnsArgs
  ): Promise<GetNetworkDnsResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDomain = args.domain
    if (argDomain !== undefined) query["domain"] = argDomain
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    let requestPath = '/api/v1/network/dns'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkDnsResponse
  }

  /** 查询域名ICP备案信息 */
  async getNetworkIcp(args: GetNetworkIcpArgs
  ): Promise<GetNetworkIcpResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDomain = args.domain
    if (argDomain !== undefined) query["domain"] = argDomain
    let requestPath = '/api/v1/network/icp'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkIcpResponse
  }

  /** 查询 IP */
  async getNetworkIpinfo(args: GetNetworkIpinfoArgs
  ): Promise<GetNetworkIpinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argIp = args.ip
    if (argIp !== undefined) query["ip"] = argIp
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    let requestPath = '/api/v1/network/ipinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkIpinfoResponse
  }

  /** 查询我的 IP */
  async getNetworkMyip(args: GetNetworkMyipArgs = {} as GetNetworkMyipArgs
  ): Promise<GetNetworkMyipResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    let requestPath = '/api/v1/network/myip'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkMyipResponse
  }

  /** Ping 主机 */
  async getNetworkPing(args: GetNetworkPingArgs
  ): Promise<GetNetworkPingResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argHost = args.host
    if (argHost !== undefined) query["host"] = argHost
    let requestPath = '/api/v1/network/ping'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkPingResponse
  }

  /** Ping 我的 IP */
  async getNetworkPingmyip(
  ): Promise<GetNetworkPingmyipResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/network/pingmyip'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkPingmyipResponse
  }

  /** 端口扫描 */
  async getNetworkPortscan(args: GetNetworkPortscanArgs
  ): Promise<GetNetworkPortscanResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argHost = args.host
    if (argHost !== undefined) query["host"] = argHost
    const argPort = args.port
    if (argPort !== undefined) query["port"] = argPort
    const argProtocol = args.protocol
    if (argProtocol !== undefined) query["protocol"] = argProtocol
    let requestPath = '/api/v1/network/portscan'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkPortscanResponse
  }

  /** 检查URL的可访问性状态 */
  async getNetworkUrlstatus(args: GetNetworkUrlstatusArgs
  ): Promise<GetNetworkUrlstatusResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUrl = args.url
    if (argUrl !== undefined) query["url"] = argUrl
    let requestPath = '/api/v1/network/urlstatus'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkUrlstatusResponse
  }

  /** 查询域名的WHOIS注册信息 */
  async getNetworkWhois(args: GetNetworkWhoisArgs
  ): Promise<GetNetworkWhoisResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDomain = args.domain
    if (argDomain !== undefined) query["domain"] = argDomain
    const argFormat = args.format
    if (argFormat !== undefined) query["format"] = argFormat
    let requestPath = '/api/v1/network/whois'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkWhoisResponse
  }

  /** 检查域名在微信中的访问状态 */
  async getNetworkWxdomain(args: GetNetworkWxdomainArgs
  ): Promise<GetNetworkWxdomainResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDomain = args.domain
    if (argDomain !== undefined) query["domain"] = argDomain
    let requestPath = '/api/v1/network/wxdomain'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetNetworkWxdomainResponse
  }
}
export class PoemApi {
  constructor(private http: HTTP) {}

  /** 一言 */
  async getSaying(
  ): Promise<GetSayingResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/saying'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingResponse
  }

  /** 每日一言 */
  async getSayingDaily(args: GetSayingDailyArgs = {} as GetSayingDailyArgs
  ): Promise<GetSayingDailyResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argTag = args.tag
    if (argTag !== undefined) query["tag"] = argTag
    let requestPath = '/api/v1/saying/daily'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingDailyResponse
  }

  /** 一言语料库目录 */
  async getSayingList(args: GetSayingListArgs = {} as GetSayingListArgs
  ): Promise<GetSayingListResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    let requestPath = '/api/v1/saying/list'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingListResponse
  }

  /** 按当前时段推荐一言 */
  async getSayingMoment(args: GetSayingMomentArgs = {} as GetSayingMomentArgs
  ): Promise<GetSayingMomentResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argTag = args.tag
    if (argTag !== undefined) query["tag"] = argTag
    let requestPath = '/api/v1/saying/moment'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingMomentResponse
  }

  /** 一言（随机/每日/场景/此刻） */
  async getSayingRandom(args: GetSayingRandomArgs = {} as GetSayingRandomArgs
  ): Promise<GetSayingRandomResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argMode = args.mode
    if (argMode !== undefined) query["mode"] = argMode
    const argScene = args.scene
    if (argScene !== undefined) query["scene"] = argScene
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argTag = args.tag
    if (argTag !== undefined) query["tag"] = argTag
    let requestPath = '/api/v1/saying/random'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingRandomResponse
  }

  /** 按场景推荐一言 */
  async getSayingRecommend(args: GetSayingRecommendArgs = {} as GetSayingRecommendArgs
  ): Promise<GetSayingRecommendResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argScene = args.scene
    if (argScene !== undefined) query["scene"] = argScene
    const argSource = args.source
    if (argSource !== undefined) query["source"] = argSource
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argTag = args.tag
    if (argTag !== undefined) query["tag"] = argTag
    let requestPath = '/api/v1/saying/recommend'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSayingRecommendResponse
  }

  /** 按文本关键词匹配一言 */
  async postSayingMatch(args: PostSayingMatchArgs
  ): Promise<PostSayingMatchResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCategory = args.category
    if (argCategory !== undefined) {
      body["category"] = argCategory
    }
    const argLimit = args.limit
    if (argLimit !== undefined) {
      body["limit"] = argLimit
    }
    const argSource = args.source
    if (argSource !== undefined) {
      body["source"] = argSource
    }
    const argTag = args.tag
    if (argTag !== undefined) {
      body["tag"] = argTag
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/saying/match'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostSayingMatchResponse
  }
}
export class RandomApi {
  constructor(private http: HTTP) {}

  /** 答案之书 */
  async getAnswerbookAsk(args: GetAnswerbookAskArgs
  ): Promise<GetAnswerbookAskResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQuestion = args.question
    if (argQuestion !== undefined) query["question"] = argQuestion
    let requestPath = '/api/v1/answerbook/ask'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetAnswerbookAskResponse
  }

  /** 随机图片 */
  async getRandomImage(args: GetRandomImageArgs = {} as GetRandomImageArgs
  ): Promise<GetRandomImageResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCategory = args.category
    if (argCategory !== undefined) query["category"] = argCategory
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    let requestPath = '/api/v1/random/image'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetRandomImageResponse
  }

  /** 随机字符串 */
  async getRandomString(args: GetRandomStringArgs = {} as GetRandomStringArgs
  ): Promise<GetRandomStringResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argLength = args.length
    if (argLength !== undefined) query["length"] = argLength
    const argType = args.type
    if (argType !== undefined) query["type"] = argType
    let requestPath = '/api/v1/random/string'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetRandomStringResponse
  }

  /** 答案之书 (POST) */
  async postAnswerbookAsk(args: PostAnswerbookAskArgs
  ): Promise<PostAnswerbookAskResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQuestion = args.question
    if (argQuestion !== undefined) {
      body["question"] = argQuestion
    }
    let requestPath = '/api/v1/answerbook/ask'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostAnswerbookAskResponse
  }
}
export class SocialApi {
  constructor(private http: HTTP) {}

  /** 查询 GitHub 仓库 */
  async getGithubRepo(args: GetGithubRepoArgs
  ): Promise<GetGithubRepoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argRepo = args.repo
    if (argRepo !== undefined) query["repo"] = argRepo
    let requestPath = '/api/v1/github/repo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGithubRepoResponse
  }

  /** 查询 GitHub 用户信息 */
  async getGithubUser(args: GetGithubUserArgs
  ): Promise<GetGithubUserResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUser = args.user
    if (argUser !== undefined) query["user"] = argUser
    const argActivity = args.activity
    if (argActivity !== undefined) query["activity"] = argActivity
    const argActivityScope = args.activityScope ?? args["activity_scope"]
    if (argActivityScope !== undefined) query["activity_scope"] = argActivityScope
    const argOrg = args.org
    if (argOrg !== undefined) query["org"] = argOrg
    const argPinned = args.pinned
    if (argPinned !== undefined) query["pinned"] = argPinned
    const argRepos = args.repos
    if (argRepos !== undefined) query["repos"] = argRepos
    const argReposLimit = args.reposLimit ?? args["repos_limit"]
    if (argReposLimit !== undefined) query["repos_limit"] = argReposLimit
    let requestPath = '/api/v1/github/user'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetGithubUserResponse
  }

  /** 查询 B站投稿 */
  async getSocialBilibiliArchives(args: GetSocialBilibiliArchivesArgs
  ): Promise<GetSocialBilibiliArchivesResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argMid = args.mid
    if (argMid !== undefined) query["mid"] = argMid
    const argKeywords = args.keywords
    if (argKeywords !== undefined) query["keywords"] = argKeywords
    const argOrderby = args.orderby
    if (argOrderby !== undefined) query["orderby"] = argOrderby
    const argPs = args.ps
    if (argPs !== undefined) query["ps"] = argPs
    const argPn = args.pn
    if (argPn !== undefined) query["pn"] = argPn
    let requestPath = '/api/v1/social/bilibili/archives'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialBilibiliArchivesResponse
  }

  /** 查询 B站直播间 */
  async getSocialBilibiliLiveroom(args: GetSocialBilibiliLiveroomArgs = {} as GetSocialBilibiliLiveroomArgs
  ): Promise<GetSocialBilibiliLiveroomResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argMid = args.mid
    if (argMid !== undefined) query["mid"] = argMid
    const argRoomId = args.roomId ?? args["room_id"]
    if (argRoomId !== undefined) query["room_id"] = argRoomId
    let requestPath = '/api/v1/social/bilibili/liveroom'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialBilibiliLiveroomResponse
  }

  /** 查询 B站评论 */
  async getSocialBilibiliReplies(args: GetSocialBilibiliRepliesArgs
  ): Promise<GetSocialBilibiliRepliesResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argOid = args.oid
    if (argOid !== undefined) query["oid"] = argOid
    const argSort = args.sort
    if (argSort !== undefined) query["sort"] = argSort
    const argPs = args.ps
    if (argPs !== undefined) query["ps"] = argPs
    const argPn = args.pn
    if (argPn !== undefined) query["pn"] = argPn
    let requestPath = '/api/v1/social/bilibili/replies'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialBilibiliRepliesResponse
  }

  /** 查询 B站用户 */
  async getSocialBilibiliUserinfo(args: GetSocialBilibiliUserinfoArgs
  ): Promise<GetSocialBilibiliUserinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUid = args.uid
    if (argUid !== undefined) query["uid"] = argUid
    let requestPath = '/api/v1/social/bilibili/userinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialBilibiliUserinfoResponse
  }

  /** 查询 B站视频 */
  async getSocialBilibiliVideoinfo(args: GetSocialBilibiliVideoinfoArgs = {} as GetSocialBilibiliVideoinfoArgs
  ): Promise<GetSocialBilibiliVideoinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argAid = args.aid
    if (argAid !== undefined) query["aid"] = argAid
    const argBvid = args.bvid
    if (argBvid !== undefined) query["bvid"] = argBvid
    let requestPath = '/api/v1/social/bilibili/videoinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialBilibiliVideoinfoResponse
  }

  /** 查询 QQ 群信息 */
  async getSocialQqGroupinfo(args: GetSocialQqGroupinfoArgs
  ): Promise<GetSocialQqGroupinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argGroupId = args.groupId ?? args["group_id"]
    if (argGroupId !== undefined) query["group_id"] = argGroupId
    let requestPath = '/api/v1/social/qq/groupinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialQqGroupinfoResponse
  }

  /** 查询 QQ 信息 */
  async getSocialQqUserinfo(args: GetSocialQqUserinfoArgs
  ): Promise<GetSocialQqUserinfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argQq = args.qq
    if (argQq !== undefined) query["qq"] = argQq
    let requestPath = '/api/v1/social/qq/userinfo'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSocialQqUserinfoResponse
  }
}
export class StatusApi {
  constructor(private http: HTTP) {}

  /** 获取应用版本信息 */
  async getStatusInfo(
  ): Promise<GetStatusInfoResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/status/info'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetStatusInfoResponse
  }

  /** 获取公开状态概览 */
  async getStatusOverview(args: GetStatusOverviewArgs = {} as GetStatusOverviewArgs
  ): Promise<GetStatusOverviewResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argDays = args.days
    if (argDays !== undefined) query["days"] = argDays
    let requestPath = '/api/v1/status/overview'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetStatusOverviewResponse
  }

  /** 限流状态 */
  async getStatusRatelimit(args: GetStatusRatelimitArgs
  ): Promise<GetStatusRatelimitResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argAuthorization = args.authorization ?? args["Authorization"]
    if (argAuthorization !== undefined) headers["Authorization"] = String(argAuthorization)
    let requestPath = '/api/v1/status/ratelimit'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetStatusRatelimitResponse
  }

  /** 获取API端点使用统计 */
  async getStatusUsage(args: GetStatusUsageArgs = {} as GetStatusUsageArgs
  ): Promise<GetStatusUsageResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argPath = args.path
    if (argPath !== undefined) query["path"] = argPath
    let requestPath = '/api/v1/status/usage'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetStatusUsageResponse
  }
}
export class TextApi {
  constructor(private http: HTTP) {}

  /** MD5 哈希 */
  async getTextMd5(args: GetTextMd5Args
  ): Promise<GetTextMd5Response> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) query["text"] = argText
    let requestPath = '/api/v1/text/md5'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetTextMd5Response
  }

  /** AES 解密 */
  async postTextAesDecrypt(args: PostTextAesDecryptArgs
  ): Promise<PostTextAesDecryptResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKey = args.key
    if (argKey !== undefined) {
      body["key"] = argKey
    }
    const argNonce = args.nonce
    if (argNonce !== undefined) {
      body["nonce"] = argNonce
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/aes/decrypt'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextAesDecryptResponse
  }

  /** AES高级解密 */
  async postTextAesDecryptAdvanced(args: PostTextAesDecryptAdvancedArgs
  ): Promise<PostTextAesDecryptAdvancedResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argIv = args.iv
    if (argIv !== undefined) {
      body["iv"] = argIv
    }
    const argKey = args.key
    if (argKey !== undefined) {
      body["key"] = argKey
    }
    const argMode = args.mode
    if (argMode !== undefined) {
      body["mode"] = argMode
    }
    const argPadding = args.padding
    if (argPadding !== undefined) {
      body["padding"] = argPadding
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/aes/decrypt-advanced'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextAesDecryptAdvancedResponse
  }

  /** AES 加密 */
  async postTextAesEncrypt(args: PostTextAesEncryptArgs
  ): Promise<PostTextAesEncryptResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKey = args.key
    if (argKey !== undefined) {
      body["key"] = argKey
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/aes/encrypt'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextAesEncryptResponse
  }

  /** AES高级加密 */
  async postTextAesEncryptAdvanced(args: PostTextAesEncryptAdvancedArgs
  ): Promise<PostTextAesEncryptAdvancedResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argIv = args.iv
    if (argIv !== undefined) {
      body["iv"] = argIv
    }
    const argKey = args.key
    if (argKey !== undefined) {
      body["key"] = argKey
    }
    const argMode = args.mode
    if (argMode !== undefined) {
      body["mode"] = argMode
    }
    const argOutputFormat = args.outputFormat ?? args["output_format"]
    if (argOutputFormat !== undefined) {
      body["output_format"] = argOutputFormat
    }
    const argPadding = args.padding
    if (argPadding !== undefined) {
      body["padding"] = argPadding
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/aes/encrypt-advanced'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextAesEncryptAdvancedResponse
  }

  /** 文本分析 */
  async postTextAnalyze(args: PostTextAnalyzeArgs
  ): Promise<PostTextAnalyzeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/analyze'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextAnalyzeResponse
  }

  /** Base64 解码 */
  async postTextBase64Decode(args: PostTextBase64DecodeArgs
  ): Promise<PostTextBase64DecodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/base64/decode'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextBase64DecodeResponse
  }

  /** Base64 编码 */
  async postTextBase64Encode(args: PostTextBase64EncodeArgs
  ): Promise<PostTextBase64EncodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/base64/encode'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextBase64EncodeResponse
  }

  /** 格式转换 */
  async postTextConvert(args: PostTextConvertArgs
  ): Promise<PostTextConvertResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFrom = args.from
    if (argFrom !== undefined) {
      body["from"] = argFrom
    }
    const argOptions = args.options
    if (argOptions !== undefined) {
      body["options"] = argOptions
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    const argTo = args.to
    if (argTo !== undefined) {
      body["to"] = argTo
    }
    let requestPath = '/api/v1/text/convert'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextConvertResponse
  }

  /** Markdown 转 HTML */
  async postTextMarkdownToHtml(args: PostTextMarkdownToHtmlArgs
  ): Promise<PostTextMarkdownToHtmlResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFormat = args.format
    if (argFormat !== undefined) {
      body["format"] = argFormat
    }
    const argSanitize = args.sanitize
    if (argSanitize !== undefined) {
      body["sanitize"] = argSanitize
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/markdown-to-html'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextMarkdownToHtmlResponse
  }

  /** Markdown 转 PDF */
  async postTextMarkdownToPdf(args: PostTextMarkdownToPdfArgs
  ): Promise<PostTextMarkdownToPdfResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argPaperSize = args.paperSize ?? args["paper_size"]
    if (argPaperSize !== undefined) {
      body["paper_size"] = argPaperSize
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    const argTheme = args.theme
    if (argTheme !== undefined) {
      body["theme"] = argTheme
    }
    let requestPath = '/api/v1/text/markdown-to-pdf'
    const responseKind = 'arrayBuffer'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextMarkdownToPdfResponse
  }

  /** MD5 哈希 (POST) */
  async postTextMd5(args: PostTextMd5Args
  ): Promise<PostTextMd5Response> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/md5'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextMd5Response
  }

  /** MD5 校验 */
  async postTextMd5Verify(args: PostTextMd5VerifyArgs
  ): Promise<PostTextMd5VerifyResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argHash = args.hash
    if (argHash !== undefined) {
      body["hash"] = argHash
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/md5/verify'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTextMd5VerifyResponse
  }
}
export class TranslateApi {
  constructor(private http: HTTP) {}

  /** AI翻译配置 */
  async getAiTranslateLanguages(
  ): Promise<GetAiTranslateLanguagesResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/ai/translate/languages'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetAiTranslateLanguagesResponse
  }

  /** AI智能翻译 */
  async postAiTranslate(args: PostAiTranslateArgs
  ): Promise<PostAiTranslateResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTargetLang = args.targetLang ?? args["target_lang"]
    if (argTargetLang !== undefined) query["target_lang"] = argTargetLang
    const argContext = args.context
    if (argContext !== undefined) {
      body["context"] = argContext
    }
    const argPreserveFormat = args.preserveFormat ?? args["preserve_format"]
    if (argPreserveFormat !== undefined) {
      body["preserve_format"] = argPreserveFormat
    }
    const argSourceLang = args.sourceLang ?? args["source_lang"]
    if (argSourceLang !== undefined) {
      body["source_lang"] = argSourceLang
    }
    const argStyle = args.style
    if (argStyle !== undefined) {
      body["style"] = argStyle
    }
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/ai/translate'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostAiTranslateResponse
  }

  /** 流式翻译（中英互译） */
  async postTranslateStream(args: PostTranslateStreamArgs
  ): Promise<PostTranslateStreamResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFromLang = args.fromLang ?? args["from_lang"]
    if (argFromLang !== undefined) {
      body["from_lang"] = argFromLang
    }
    const argQuery = args.query
    if (argQuery !== undefined) {
      body["query"] = argQuery
    }
    const argToLang = args.toLang ?? args["to_lang"]
    if (argToLang !== undefined) {
      body["to_lang"] = argToLang
    }
    const argTone = args.tone
    if (argTone !== undefined) {
      body["tone"] = argTone
    }
    let requestPath = '/api/v1/translate/stream'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTranslateStreamResponse
  }

  /** 翻译 */
  async postTranslateText(args: PostTranslateTextArgs
  ): Promise<PostTranslateTextResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argToLang = args.toLang ?? args["to_lang"]
    if (argToLang !== undefined) query["to_lang"] = argToLang
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/translate/text'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostTranslateTextResponse
  }
}
export class WebparseApi {
  constructor(private http: HTTP) {}

  /** 转换任务状态 */
  async getWebTomarkdownAsyncStatus(args: GetWebTomarkdownAsyncStatusArgs
  ): Promise<GetWebTomarkdownAsyncStatusResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argTaskId = args.taskId ?? args["task_id"]
    let requestPath = '/api/v1/web/tomarkdown/async/{task_id}'
    if (argTaskId !== undefined) requestPath = requestPath.replace('{'+ 'task_id' +'}', String(argTaskId))
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetWebTomarkdownAsyncStatusResponse
  }

  /** 提取网页图片 */
  async getWebparseExtractimages(args: GetWebparseExtractimagesArgs
  ): Promise<GetWebparseExtractimagesResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUrl = args.url
    if (argUrl !== undefined) query["url"] = argUrl
    let requestPath = '/api/v1/webparse/extractimages'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetWebparseExtractimagesResponse
  }

  /** 提取网页元数据 */
  async getWebparseMetadata(args: GetWebparseMetadataArgs
  ): Promise<GetWebparseMetadataResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUrl = args.url
    if (argUrl !== undefined) query["url"] = argUrl
    let requestPath = '/api/v1/webparse/metadata'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetWebparseMetadataResponse
  }

  /** 网页转 Markdown */
  async postWebTomarkdownAsync(args: PostWebTomarkdownAsyncArgs
  ): Promise<PostWebTomarkdownAsyncResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argUrl = args.url
    if (argUrl !== undefined) query["url"] = argUrl
    let requestPath = '/api/v1/web/tomarkdown/async'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostWebTomarkdownAsyncResponse
  }
}
export class DaiMaZhiXingApi {
  constructor(private http: HTTP) {}

  /** 在线运行代码 */
  async postExecutionRun(args: PostExecutionRunArgs
  ): Promise<PostExecutionRunResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argCode = args.code
    if (argCode !== undefined) {
      body["code"] = argCode
    }
    const argLanguage = args.language
    if (argLanguage !== undefined) {
      body["language"] = argLanguage
    }
    const argNetwork = args.network
    if (argNetwork !== undefined) {
      body["network"] = argNetwork
    }
    const argPacks = args.packs
    if (argPacks !== undefined) {
      body["packs"] = argPacks
    }
    const argStdin = args.stdin
    if (argStdin !== undefined) {
      body["stdin"] = argStdin
    }
    const argTimeoutMs = args.timeoutMs ?? args["timeout_ms"]
    if (argTimeoutMs !== undefined) {
      body["timeout_ms"] = argTimeoutMs
    }
    let requestPath = '/api/v1/execution/run'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostExecutionRunResponse
  }
}
export class MinGanCiShiBieApi {
  constructor(private http: HTTP) {}

  /** 敏感词分析 (GET) */
  async getSensitiveWordAnalyzeQuery(args: GetSensitiveWordAnalyzeQueryArgs
  ): Promise<GetSensitiveWordAnalyzeQueryResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKeyword = args.keyword
    if (argKeyword !== undefined) query["keyword"] = argKeyword
    let requestPath = '/api/v1/sensitive-word/analyze-query'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSensitiveWordAnalyzeQueryResponse
  }

  /** 分析敏感词 */
  async postSensitiveWordAnalyze(args: PostSensitiveWordAnalyzeArgs
  ): Promise<PostSensitiveWordAnalyzeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argKeyword = args.keyword
    if (argKeyword !== undefined) {
      body["keyword"] = argKeyword
    }
    const argKeywords = args.keywords
    if (argKeywords !== undefined) {
      body["keywords"] = argKeywords
    }
    let requestPath = '/api/v1/sensitive-word/analyze'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostSensitiveWordAnalyzeResponse
  }

  /** 敏感词检测（快速） */
  async postSensitiveWordQuickCheck(args: PostSensitiveWordQuickCheckArgs
  ): Promise<PostSensitiveWordQuickCheckResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argText = args.text
    if (argText !== undefined) {
      body["text"] = argText
    }
    let requestPath = '/api/v1/text/profanitycheck'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostSensitiveWordQuickCheckResponse
  }
}
export class ZhiNengSouSuoApi {
  constructor(private http: HTTP) {}

  /** 搜索引擎配置 */
  async getSearchEngines(
  ): Promise<GetSearchEnginesResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    let requestPath = '/api/v1/search/engines'
    const responseKind = 'json'
    return await this.http.request(
      'GET',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as GetSearchEnginesResponse
  }

  /** 智能搜索 */
  async postSearchAggregate(args: PostSearchAggregateArgs
  ): Promise<PostSearchAggregateResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argFetchFull = args.fetchFull ?? args["fetch_full"]
    if (argFetchFull !== undefined) {
      body["fetch_full"] = argFetchFull
    }
    const argFiletype = args.filetype
    if (argFiletype !== undefined) {
      body["filetype"] = argFiletype
    }
    const argQuery = args.query
    if (argQuery !== undefined) {
      body["query"] = argQuery
    }
    const argSite = args.site
    if (argSite !== undefined) {
      body["site"] = argSite
    }
    const argSort = args.sort
    if (argSort !== undefined) {
      body["sort"] = argSort
    }
    const argTimeRange = args.timeRange ?? args["time_range"]
    if (argTimeRange !== undefined) {
      body["time_range"] = argTimeRange
    }
    let requestPath = '/api/v1/search/aggregate'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostSearchAggregateResponse
  }
}
export class ShuiYinYuAigcBiaoShiApi {
  constructor(private http: HTTP) {}

  /** 提取图片隐水印 */
  async postWatermarkDecode(args: PostWatermarkDecodeArgs
  ): Promise<PostWatermarkDecodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argEcc = args.ecc
    if (argEcc !== undefined) {
      body.append("ecc", toMultipartText(argEcc))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageBase64 = args.imageBase64 ?? args["image_base64"]
    if (argImageBase64 !== undefined) {
      body.append("image_base64", toMultipartText(argImageBase64))
    }
    const argModelType = args.modelType ?? args["model_type"]
    if (argModelType !== undefined) {
      body.append("model_type", toMultipartText(argModelType))
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/watermark/decode'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostWatermarkDecodeResponse
  }

  /** 添加图片隐水印 */
  async postWatermarkEmbed(args: PostWatermarkEmbedArgs
  ): Promise<PostWatermarkEmbedResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argEcc = args.ecc
    if (argEcc !== undefined) {
      body.append("ecc", toMultipartText(argEcc))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageBase64 = args.imageBase64 ?? args["image_base64"]
    if (argImageBase64 !== undefined) {
      body.append("image_base64", toMultipartText(argImageBase64))
    }
    const argJpegQuality = args.jpegQuality ?? args["jpeg_quality"]
    if (argJpegQuality !== undefined) {
      body.append("jpeg_quality", toMultipartText(argJpegQuality))
    }
    const argModelType = args.modelType ?? args["model_type"]
    if (argModelType !== undefined) {
      body.append("model_type", toMultipartText(argModelType))
    }
    const argOutFormat = args.outFormat ?? args["out_format"]
    if (argOutFormat !== undefined) {
      body.append("out_format", toMultipartText(argOutFormat))
    }
    const argPayload = args.payload
    if (argPayload !== undefined) {
      body.append("payload", toMultipartText(argPayload))
    }
    const argStrength = args.strength
    if (argStrength !== undefined) {
      body.append("strength", toMultipartText(argStrength))
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    let requestPath = '/api/v1/watermark/embed'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostWatermarkEmbedResponse
  }

  /** 添加 AI 生成内容标识 */
  async postWatermarkLabel(args: PostWatermarkLabelArgs
  ): Promise<PostWatermarkLabelResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body = new FormData()
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argContentProducer = args.contentProducer ?? args["content_producer"]
    if (argContentProducer !== undefined) {
      body.append("content_producer", toMultipartText(argContentProducer))
    }
    const argContentPropagator = args.contentPropagator ?? args["content_propagator"]
    if (argContentPropagator !== undefined) {
      body.append("content_propagator", toMultipartText(argContentPropagator))
    }
    const argEmbedWatermark = args.embedWatermark ?? args["embed_watermark"]
    if (argEmbedWatermark !== undefined) {
      body.append("embed_watermark", toMultipartText(argEmbedWatermark))
    }
    const argExplicitHeightRatio = args.explicitHeightRatio ?? args["explicit_height_ratio"]
    if (argExplicitHeightRatio !== undefined) {
      body.append("explicit_height_ratio", toMultipartText(argExplicitHeightRatio))
    }
    const argExplicitLabel = args.explicitLabel ?? args["explicit_label"]
    if (argExplicitLabel !== undefined) {
      body.append("explicit_label", toMultipartText(argExplicitLabel))
    }
    const argExplicitPosition = args.explicitPosition ?? args["explicit_position"]
    if (argExplicitPosition !== undefined) {
      body.append("explicit_position", toMultipartText(argExplicitPosition))
    }
    const argExplicitText = args.explicitText ?? args["explicit_text"]
    if (argExplicitText !== undefined) {
      body.append("explicit_text", toMultipartText(argExplicitText))
    }
    const argFile = args.file
    if (argFile !== undefined) {
      const multipartPartFile = await toNodeFilePart(argFile)
      body.append("file", multipartPartFile.value, multipartPartFile.fileName)
    }
    const argImageBase64 = args.imageBase64 ?? args["image_base64"]
    if (argImageBase64 !== undefined) {
      body.append("image_base64", toMultipartText(argImageBase64))
    }
    const argJpegQuality = args.jpegQuality ?? args["jpeg_quality"]
    if (argJpegQuality !== undefined) {
      body.append("jpeg_quality", toMultipartText(argJpegQuality))
    }
    const argLabel = args.label
    if (argLabel !== undefined) {
      body.append("label", toMultipartText(argLabel))
    }
    const argOutFormat = args.outFormat ?? args["out_format"]
    if (argOutFormat !== undefined) {
      body.append("out_format", toMultipartText(argOutFormat))
    }
    const argProduceId = args.produceId ?? args["produce_id"]
    if (argProduceId !== undefined) {
      body.append("produce_id", toMultipartText(argProduceId))
    }
    const argPropagateId = args.propagateId ?? args["propagate_id"]
    if (argPropagateId !== undefined) {
      body.append("propagate_id", toMultipartText(argPropagateId))
    }
    const argSkipMetadata = args.skipMetadata ?? args["skip_metadata"]
    if (argSkipMetadata !== undefined) {
      body.append("skip_metadata", toMultipartText(argSkipMetadata))
    }
    const argUrl = args.url
    if (argUrl !== undefined) {
      body.append("url", toMultipartText(argUrl))
    }
    const argWatermarkPayload = args.watermarkPayload ?? args["watermark_payload"]
    if (argWatermarkPayload !== undefined) {
      body.append("watermark_payload", toMultipartText(argWatermarkPayload))
    }
    let requestPath = '/api/v1/watermark/label'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      body,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostWatermarkLabelResponse
  }

  /** 生成 AIGC 服务提供者编码 */
  async postWatermarkProducerCode(args: PostWatermarkProducerCodeArgs
  ): Promise<PostWatermarkProducerCodeResponse> {
    const query: Record<string, unknown> = {}
    const headers: Record<string, string> = {}
    const body: Record<string, unknown> = {}
    let disableCache: boolean | undefined
    disableCache = args.disableCache ?? args["disable_cache"]
    const argCacheBuster = args._t
    if (argCacheBuster !== undefined) query["_t"] = argCacheBuster
    const argBinding = args.binding
    if (argBinding !== undefined) {
      body["binding"] = argBinding
    }
    const argCode = args.code
    if (argCode !== undefined) {
      body["code"] = argCode
    }
    const argIdentifier = args.identifier
    if (argIdentifier !== undefined) {
      body["identifier"] = argIdentifier
    }
    const argModelCode = args.modelCode ?? args["model_code"]
    if (argModelCode !== undefined) {
      body["model_code"] = argModelCode
    }
    const argServiceType = args.serviceType ?? args["service_type"]
    if (argServiceType !== undefined) {
      body["service_type"] = argServiceType
    }
    const argSubjectType = args.subjectType ?? args["subject_type"]
    if (argSubjectType !== undefined) {
      body["subject_type"] = argSubjectType
    }
    let requestPath = '/api/v1/watermark/producer-code'
    const responseKind = 'json'
    return await this.http.request(
      'POST',
      requestPath,
      Object.keys(query).length > 0 ? query : undefined,
      Object.keys(body).length > 0 ? body : undefined,
      Object.keys(headers).length > 0 ? headers : undefined,
      responseKind,
      disableCache !== undefined ? { disableCache } : undefined,
    ) as PostWatermarkProducerCodeResponse
  }
}
