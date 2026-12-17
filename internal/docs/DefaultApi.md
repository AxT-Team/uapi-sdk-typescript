# DefaultApi

All URIs are relative to *https://uapis.cn*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getSearchEngines**](#getsearchengines) | **GET** /search/engines | 搜索引擎配置|
|[**getSensitiveWordAnalyzeQuery**](#getsensitivewordanalyzequery) | **GET** /sensitive-word/analyze-query | 敏感词分析 (GET)|
|[**postExecutionRun**](#postexecutionrun) | **POST** /execution/run | 在线运行代码|
|[**postSearchAggregate**](#postsearchaggregate) | **POST** /search/aggregate | 智能搜索|
|[**postSensitiveWordAnalyze**](#postsensitivewordanalyze) | **POST** /sensitive-word/analyze | 分析敏感词|
|[**postSensitiveWordQuickCheck**](#postsensitivewordquickcheck) | **POST** /text/profanitycheck | 敏感词检测（快速）|

# **getSearchEngines**
> GetSearchEngines200Response getSearchEngines()

获取搜索功能的详细信息，包括支持的能力、参数限制和使用说明。  ## 功能概述  此接口返回搜索功能的完整配置信息，你可以用它来： - 了解当前可用的搜索能力（如站内搜索、文件类型过滤等） - 获取参数的默认值和限制范围 - 查看当前配置版本和可用状态  适合在应用初始化时调用，或用于动态配置搜索界面。       

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.getSearchEngines();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**GetSearchEngines200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 成功返回搜索引擎的详细信息 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getSensitiveWordAnalyzeQuery**
> PostSensitiveWordAnalyze200Response getSensitiveWordAnalyzeQuery()

通过URL查询参数分析单个关键词，便于GET请求调用。

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let keyword: string; //要分析的关键词，最长1,000字符。 (default to undefined)

const { status, data } = await apiInstance.getSensitiveWordAnalyzeQuery(
    keyword
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **keyword** | [**string**] | 要分析的关键词，最长1,000字符。 | defaults to undefined|


### Return type

**PostSensitiveWordAnalyze200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 分析成功 |  -  |
|**400** | 请求参数错误 |  -  |
|**401** | 未授权访问 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **postExecutionRun**
> PostExecutionRun200Response postExecutionRun(postExecutionRunRequest)

想给你的编程学习网站、算法刷题平台或者聊天机器人加一个“在线运行代码”的功能？这个接口为你提供了一个安全、隔离的云端代码执行环境。  ## 功能概述 提交一段源代码，指定对应的编程语言（支持 Python、JS、C/C++、Go 等），系统会在云端沙盒中编译并执行它，随后返回完整的标准输出（`stdout`）、标准错误（`stderr`）以及程序的运行耗时和退出状态。  **灵活的输入控制** 你可以通过 `stdin` 参数，向用户程序传递所需的标准输入流，完美支持算法题的用例测试场景。  **安全受控的网络策略** 代码默认在断网的封闭环境下运行（`offline` 模式）。如果用户的代码需要拉取外部数据，你可以开启 `public` 模式，并严格限制允许访问的公网主机（如 `api.github.com`）和端口，从根源上杜绝恶意网络探测；也可以使用 `internal` 模式自由访问网络。  **第三方库运行包** 通过 `packs` 参数可以为代码加载常用第三方库（如 Python 的 `requests`、Node 的 `axios` 等），开箱即用，无需安装。  ## 使用须知 > [!IMPORTANT] > 接口返回 HTTP `200` 仅仅代表“云端成功接收并跑完了这个任务”，**并不代表用户的代码成功运行**。请务必在前端业务逻辑中，严格依靠响应体内的 `status` 字段来判断结果（`success` 为成功，其余可能为 `compile_error`、`runtime_error` 或 `timeout`）。  **容量限制**： - 传入的源代码（`code`）以及标准输入（`stdin`）最大均不可超过 65536 字节（按 UTF-8 编码计算）。 - 执行超时时间最高可设置为 30000 毫秒（30秒）。

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    PostExecutionRunRequest
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let postExecutionRunRequest: PostExecutionRunRequest; //包含了编程语言、源代码主体及各项执行策略参数。必须采用严格 JSON 格式校验。

const { status, data } = await apiInstance.postExecutionRun(
    postExecutionRunRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **postExecutionRunRequest** | **PostExecutionRunRequest**| 包含了编程语言、源代码主体及各项执行策略参数。必须采用严格 JSON 格式校验。 | |


### Return type

**PostExecutionRun200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 云端执行服务成功处理了任务。请通过响应体内的 status 字段判断代码真实运行结果。 |  -  |
|**400** | 请求参数错误或 JSON 语法校验失败（例如：携带了未定义的未知字段、长度越界等）。 |  -  |
|**413** | 提交的内容过大。可能是源码 (code) 或输入流 (stdin) 超出了 65536 字节的限制。 |  -  |
|**503** | 代码执行沙盒服务暂时不可用或排队队列已满，请稍后重试。 |  -  |
|**504** | 服务等待执行结果超时，通常由于系统处于高负载状态导致。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **postSearchAggregate**
> PostSearchAggregate200Response postSearchAggregate(postSearchAggregateRequest)

想在你的应用中集成搜索功能？这个接口可以帮你轻松实现实时网页搜索。  ## 功能概述  UAPI Pro Search 可以根据查询内容返回更相关的搜索结果。你可以用它搜索任何关键词，也可以限定在特定网站或特定文件类型中搜索。  - **实时网页搜索**: 毫秒级响应，快速返回搜索结果 - **智能排序**: 根据查询内容返回更相关的结果 - **时间排序**: 支持按发布时间排序，获取最新内容 - **时间范围过滤**: 支持按天/周/月/年过滤结果 - **站内搜索**: 支持 `site:` 操作符，在指定网站内搜索 - **文件类型过滤**: 支持 `filetype:` 操作符，快速找到 PDF、Word 等特定格式文件       

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    PostSearchAggregateRequest
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let postSearchAggregateRequest: PostSearchAggregateRequest; //

const { status, data } = await apiInstance.postSearchAggregate(
    postSearchAggregateRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **postSearchAggregateRequest** | **PostSearchAggregateRequest**|  | |


### Return type

**PostSearchAggregate200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 搜索成功，返回经过智能排序的搜索结果、本次命中的搜索源信息和请求元数据 |  -  |
|**400** | 请求参数错误 |  -  |
|**401** | 未授权 |  -  |
|**429** | 请求过于频繁 |  -  |
|**500** | 服务器内部错误 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **postSensitiveWordAnalyze**
> PostSensitiveWordAnalyze200Response postSensitiveWordAnalyze(postSensitiveWordAnalyzeRequest)

分析单个或多个关键词的敏感程度，返回标准化风险标签与置信度结果。  ## 功能概述  - **风险分析**: 结合文本内容给出语义层面的风险判断。 - **响应稳定**: 兼顾高频调用场景下的处理效率和响应速度。 - **并发支持**: 支持批量并发处理，单次最多可分析100个关键词。 - **输入限制**: 单条关键词最多 1,000 字符，总字符数最多 20,000。 - **标准标签**: 返回 `label` 字段，明确区分 `sensitive` 与 `normal`。 - **分类清晰**: 返回 `category` 字段，用于标识具体风险类别。 - **置信度输出**: 返回 `confidence` 字段，范围为0.0到1.0。  ## 响应字段说明  | 字段 | 类型 | 说明 | |------|------|------| | `results` | array | 分析结果对象的数组。 | | `results[].k` | string | 您在请求中提供的原始关键词。 | | `results[].label` | string | 核心判断字段：`sensitive`(敏感)、`normal`(正常)。 | | `results[].category` | string | 风险分类：`safe`(安全)、`threat`(威胁)、`porn`(色情)、`fraud`(欺诈)、`insult`(辱骂)、`political`(政治敏感)。 | | `results[].confidence` | number | 当前分类的置信度，范围0.0到1.0。 | | `total` | integer | 本次请求成功分析的关键词总数。 |       

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    PostSensitiveWordAnalyzeRequest
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let postSensitiveWordAnalyzeRequest: PostSensitiveWordAnalyzeRequest; //包含待检测关键词 `keyword` 的 JSON 对象。最长 1,000 字符。

const { status, data } = await apiInstance.postSensitiveWordAnalyze(
    postSensitiveWordAnalyzeRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **postSensitiveWordAnalyzeRequest** | **PostSensitiveWordAnalyzeRequest**| 包含待检测关键词 &#x60;keyword&#x60; 的 JSON 对象。最长 1,000 字符。 | |


### Return type

**PostSensitiveWordAnalyze200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 分析成功 |  -  |
|**400** | 请求参数错误 |  -  |
|**401** | 未授权访问 |  -  |
|**429** | 请求频率超限 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **postSensitiveWordQuickCheck**
> PostSensitiveWordQuickCheck200Response postSensitiveWordQuickCheck(postSensitiveWordQuickCheckRequest)

在你的社区或应用中，需要过滤不适合展示的内容时，这个接口可以帮你快速完成检测。  ## 功能概述  这个接口可以识别文本中的敏感词，并返回是否命中、命中词列表等结果，适合用于评论区、社区、论坛和内容发布场景。  ### 主要特性  - **快速检测**：能够一次处理整段文本中的多个命中内容 - **简繁体支持**：支持简体中文、繁体中文和混合文本检测 - **结果直观**：返回清晰的检测结果，方便直接接入审核流程 - **响应稳定**：适合日常内容审核和批量检查场景  无论是论坛、社交平台还是评论系统，这个接口都能帮你快速构建内容审核功能。

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    PostSensitiveWordQuickCheckRequest
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let postSensitiveWordQuickCheckRequest: PostSensitiveWordQuickCheckRequest; //包含待检测文本 \'text\' 的JSON对象

const { status, data } = await apiInstance.postSensitiveWordQuickCheck(
    postSensitiveWordQuickCheckRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **postSensitiveWordQuickCheckRequest** | **PostSensitiveWordQuickCheckRequest**| 包含待检测文本 \&#39;text\&#39; 的JSON对象 | |


### Return type

**PostSensitiveWordQuickCheck200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 成功响应 |  -  |
|**400** | 请求体无效或文本为空 |  -  |
|**413** | 文本超过大小限制（单次请求最大 256KB） |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

