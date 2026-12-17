# AIModelsApi

All URIs are relative to *https://uapis.cn*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getAiModels**](#getaimodels) | **GET** /ai/models | 查询 AI 模型列表|

# **getAiModels**
> GetAiModels200Response getAiModels()

想要在你的 AI 应用里做一个动态的“模型选择器”？或者想对比一下市面上各类大模型的参数和计费价格？这个接口帮你一网打尽全网主流的 AI 模型信息。  ## 功能概述 调用此接口，即可获取全网主流 AI 模型的详细名录。不仅包含模型的 ID、名称和所属厂商，还详细标注了该模型支持的输入/输出模态（文本、图像、文件等）以及进阶能力（如深度推理 Reasoning、工具调用 Tools）。  **多维度的筛选与排序** 你可以通过参数对庞大的模型库进行精准过滤。例如，只筛选 `deepseek` 厂商的模型，或者只看支持 `image` 视觉模态的模型；同时还支持按模型发布时间或上下文窗口大小进行排序。  **分页与数量控制** 如果需要完整拉取，可以直接将 `limit` 设为 `0`（默认值）。若仅作展示测试，推荐设定合理的 `limit` 数值。

### Example

```typescript
import {
    AIModelsApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new AIModelsApi(configuration);

let q: string; //全局模糊搜索关键词，支持匹配模型 ID、名称、厂商或模型描述。 (optional) (default to undefined)
let provider: 'openai' | 'anthropic' | 'google' | 'deepseek' | 'meta' | 'mistral' | 'xai' | 'alibaba' | 'tencent' | 'baidu' | 'bytedance' | 'zhipu' | 'minimax' | 'moonshot'; //按模型所属厂商过滤。支持逗号分隔多选，例如 `deepseek,openai`。查看[全部支持厂商](#enum-list)。 (optional) (default to undefined)
let type: 'language' | 'embedding' | 'reranking' | 'image' | 'video' | 'speech' | 'transcription' | 'ocr'; //按模型的基础用途类型过滤。 (optional) (default to undefined)
let modality: 'text' | 'image' | 'audio' | 'video' | 'file' | 'pdf'; //按模型支持的模态过滤。只要模型的输入或输出支持该模态即算命中。 (optional) (default to undefined)
let capability: 'reasoning' | 'tools' | 'structured_output' | 'web_search' | 'long_context'; //按模型支持的进阶功能能力过滤。 (optional) (default to undefined)
let sort: 'released_at' | 'name' | 'provider' | 'context_window'; //排序字段。不传则使用系统默认排序。 (optional) (default to undefined)
let order: 'asc' | 'desc'; //排序方向。 (optional) (default to undefined)
let page: number; //当前请求的页码。默认为 1。 (optional) (default to 1)
let limit: number; //单次返回的最大数量。范围 0 - 5000。默认值为 0，表示不做分页限制，直接返回全部。 (optional) (default to 0)

const { status, data } = await apiInstance.getAiModels(
    q,
    provider,
    type,
    modality,
    capability,
    sort,
    order,
    page,
    limit
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | [**string**] | 全局模糊搜索关键词，支持匹配模型 ID、名称、厂商或模型描述。 | (optional) defaults to undefined|
| **provider** | [**&#39;openai&#39; | &#39;anthropic&#39; | &#39;google&#39; | &#39;deepseek&#39; | &#39;meta&#39; | &#39;mistral&#39; | &#39;xai&#39; | &#39;alibaba&#39; | &#39;tencent&#39; | &#39;baidu&#39; | &#39;bytedance&#39; | &#39;zhipu&#39; | &#39;minimax&#39; | &#39;moonshot&#39;**]**Array<&#39;openai&#39; &#124; &#39;anthropic&#39; &#124; &#39;google&#39; &#124; &#39;deepseek&#39; &#124; &#39;meta&#39; &#124; &#39;mistral&#39; &#124; &#39;xai&#39; &#124; &#39;alibaba&#39; &#124; &#39;tencent&#39; &#124; &#39;baidu&#39; &#124; &#39;bytedance&#39; &#124; &#39;zhipu&#39; &#124; &#39;minimax&#39; &#124; &#39;moonshot&#39;>** | 按模型所属厂商过滤。支持逗号分隔多选，例如 &#x60;deepseek,openai&#x60;。查看[全部支持厂商](#enum-list)。 | (optional) defaults to undefined|
| **type** | [**&#39;language&#39; | &#39;embedding&#39; | &#39;reranking&#39; | &#39;image&#39; | &#39;video&#39; | &#39;speech&#39; | &#39;transcription&#39; | &#39;ocr&#39;**]**Array<&#39;language&#39; &#124; &#39;embedding&#39; &#124; &#39;reranking&#39; &#124; &#39;image&#39; &#124; &#39;video&#39; &#124; &#39;speech&#39; &#124; &#39;transcription&#39; &#124; &#39;ocr&#39;>** | 按模型的基础用途类型过滤。 | (optional) defaults to undefined|
| **modality** | [**&#39;text&#39; | &#39;image&#39; | &#39;audio&#39; | &#39;video&#39; | &#39;file&#39; | &#39;pdf&#39;**]**Array<&#39;text&#39; &#124; &#39;image&#39; &#124; &#39;audio&#39; &#124; &#39;video&#39; &#124; &#39;file&#39; &#124; &#39;pdf&#39;>** | 按模型支持的模态过滤。只要模型的输入或输出支持该模态即算命中。 | (optional) defaults to undefined|
| **capability** | [**&#39;reasoning&#39; | &#39;tools&#39; | &#39;structured_output&#39; | &#39;web_search&#39; | &#39;long_context&#39;**]**Array<&#39;reasoning&#39; &#124; &#39;tools&#39; &#124; &#39;structured_output&#39; &#124; &#39;web_search&#39; &#124; &#39;long_context&#39;>** | 按模型支持的进阶功能能力过滤。 | (optional) defaults to undefined|
| **sort** | [**&#39;released_at&#39; | &#39;name&#39; | &#39;provider&#39; | &#39;context_window&#39;**]**Array<&#39;released_at&#39; &#124; &#39;name&#39; &#124; &#39;provider&#39; &#124; &#39;context_window&#39;>** | 排序字段。不传则使用系统默认排序。 | (optional) defaults to undefined|
| **order** | [**&#39;asc&#39; | &#39;desc&#39;**]**Array<&#39;asc&#39; &#124; &#39;desc&#39;>** | 排序方向。 | (optional) defaults to undefined|
| **page** | [**number**] | 当前请求的页码。默认为 1。 | (optional) defaults to 1|
| **limit** | [**number**] | 单次返回的最大数量。范围 0 - 5000。默认值为 0，表示不做分页限制，直接返回全部。 | (optional) defaults to 0|


### Return type

**GetAiModels200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回符合条件的模型列表及分页元数据。 |  -  |
|**400** | 查询参数不合法。例如给定的 limit 超出范围，或传入了不支持的模态/排序类型。 |  -  |
|**502** | 模型目录服务暂时不可用，请稍后重试。 |  -  |
|**504** | 模型目录加载超时，系统在处理海量模型数据时耗时过长，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

