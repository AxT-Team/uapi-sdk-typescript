# DictionaryApi

All URIs are relative to *https://uapis.cn*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getDictionaryAudio**](#getdictionaryaudio) | **GET** /dictionary/audio | 单词发音|
|[**getDictionaryLookup**](#getdictionarylookup) | **GET** /dictionary/lookup | 单词查询|
|[**getDictionarySuggest**](#getdictionarysuggest) | **GET** /dictionary/suggest | 词典推荐语|

# **getDictionaryAudio**
> File getDictionaryAudio()

光看音标不知道怎么读？用这个接口为单词配上纯正的真人发音，并且支持英式与美式两种口音自由切换。  ## 功能概述 只需传入单词文本和所需的口音类型，接口就会直接响应 `.mp3` 格式的二进制音频流。你可以直接把接口地址塞进前端的 `<audio>` 标签里播放，或者将其下载保存为本地音频文件。另外，“单词查询”接口中返回的 `audio` 字段，实际上也就是直接拼装好的本接口地址。  ## 使用须知 > [!NOTE] > 本接口成功调用时返回的是 `audio/mpeg` 格式的二进制音频流，而不是常规的 JSON。如果在代码里使用 Fetch 或 Axios 调用并处理返回数据，请务必以 `blob` 或 `arraybuffer` 的形式接收响应内容。

### Example

```typescript
import {
    DictionaryApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DictionaryApi(configuration);

let word: string; //要发音的英文单词，长度不超过 64 个字符。 (default to undefined)
let accent: 'uk' | 'us'; //口音偏好：uk（英式）或 us（美式），默认 uk。 (optional) (default to 'uk')

const { status, data } = await apiInstance.getDictionaryAudio(
    word,
    accent
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **word** | [**string**] | 要发音的英文单词，长度不超过 64 个字符。 | defaults to undefined|
| **accent** | [**&#39;uk&#39; | &#39;us&#39;**]**Array<&#39;uk&#39; &#124; &#39;us&#39;>** | 口音偏好：uk（英式）或 us（美式），默认 uk。 | (optional) defaults to 'uk'|


### Return type

**File**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: audio/mpeg, application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 请求成功，响应体为 MP3 格式的二进制音频数据。 |  -  |
|**400** | 参数错误。例如 word 参数为空或 accent 指定了不支持的口音。 |  -  |
|**404** | 未找到该单词的音频文件。 |  -  |
|**502** | 发音服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getDictionaryLookup**
> GetDictionaryLookup200Response getDictionaryLookup()

想在自己的背单词应用、阅读插件或聊天机器人里加个查词功能？输入一个英文单词，就能立刻拿到一本详尽的“微型词典”。  ## 功能概述 传入你要查询的英文单词，接口会返回一整份全方位的词条数据。数据结构是高度动态的——如果某个单词没有常见词组或近义词，对应的字段会自动省略，方便前端精简渲染。  ## 返回内容涵盖 - **音标与发音** (`phonetics`)：包含英式（UK）与美式（US）音标，以及可直接在前端播放的发音音频链接。 - **中文释义** (`definitions`)：按词性归类的中文翻译。 - **英英释义** (`english_definitions`)：英文原汁原味的解释及附带的短例句。 - **词形变化** (`word_forms`)：复数、过去式、比较级等形态转换。 - **词组与近义词** (`phrases` / `synonyms`)：常见的搭配词组，以及按词性归类的近义词。 - **双语例句** (`examples`)：真实语境下的中英双语例句。

### Example

```typescript
import {
    DictionaryApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DictionaryApi(configuration);

let word: string; //要查询的英文单词，长度不超过 64 个字符。 (default to undefined)
let lang: 'en'; //目标语种。目前仅支持 en（默认）。 (optional) (default to 'en')
let engine: 'local'; //查询引擎。设为 local 时走高速模式，延迟更低；不传则使用默认查询方式。 (optional) (default to undefined)

const { status, data } = await apiInstance.getDictionaryLookup(
    word,
    lang,
    engine
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **word** | [**string**] | 要查询的英文单词，长度不超过 64 个字符。 | defaults to undefined|
| **lang** | [**&#39;en&#39;**]**Array<&#39;en&#39;>** | 目标语种。目前仅支持 en（默认）。 | (optional) defaults to 'en'|
| **engine** | [**&#39;local&#39;**]**Array<&#39;local&#39;>** | 查询引擎。设为 local 时走高速模式，延迟更低；不传则使用默认查询方式。 | (optional) defaults to undefined|


### Return type

**GetDictionaryLookup200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回该单词的完整词条数据。 |  -  |
|**400** | 参数错误。例如 word 参数为空或超过了最大长度限制。 |  -  |
|**404** | 未找到该单词的释义，可能是由于拼写错误或词库暂未收录。 |  -  |
|**502** | 查词服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getDictionarySuggest**
> GetDictionarySuggest200Response getDictionarySuggest()

想在查词框里加上“边输入边联想”的丝滑体验？用户刚敲下几个字母，就能立刻看到相关的候选词，这就是这个接口的拿手好戏。  ## 功能概述 传入用户正在输入的前缀 `q`（也兼容参数名 `word`），接口会快速返回一组匹配的候选单词，并附带简短的中文释义。用户选中某个词后，你可以再拿它去调用[单词查询](/docs/api-reference/get-dictionary-lookup)接口获取完整的词条详情。  ## 返回内容涵盖 - **query**：本次实际参与匹配的查询前缀。 - **count**：返回的候选词数量。 - **suggestions**：推荐列表数组。每项包含 `word`（候选词）和可选的 `meaning`（简短释义）。  ## 使用须知 **空结果处理** 当输入的前缀没有匹配到任何单词时，接口会正常返回 HTTP 200，并且 `suggestions` 会是一个空数组 `[]`。在前端对接时，直接将候选列表置空即可，无需将其当做异常错误来处理。

### Example

```typescript
import {
    DictionaryApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DictionaryApi(configuration);

let q: string; //要联想的英文前缀，长度不超过 64 个字符（也支持使用参数名 word）。 (default to undefined)
let limit: number; //最多返回多少条候选词。默认 10，最大 30。 (optional) (default to 10)

const { status, data } = await apiInstance.getDictionarySuggest(
    q,
    limit
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | [**string**] | 要联想的英文前缀，长度不超过 64 个字符（也支持使用参数名 word）。 | defaults to undefined|
| **limit** | [**number**] | 最多返回多少条候选词。默认 10，最大 30。 | (optional) defaults to 10|


### Return type

**GetDictionarySuggest200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回单词推荐列表。如果没有匹配项，suggestions 将为空数组。 |  -  |
|**400** | 参数错误。例如 q 参数为空、长度超限，或 limit 不在合法范围内。 |  -  |
|**502** | 服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

