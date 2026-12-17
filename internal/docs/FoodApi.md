# FoodApi

All URIs are relative to *https://uapis.cn*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getFoodIngredient**](#getfoodingredient) | **GET** /food/ingredient | 食材搜索|
|[**getFoodIngredientDetail**](#getfoodingredientdetail) | **GET** /food/ingredient/detail | 食材营养详情|
|[**getFoodRecipe**](#getfoodrecipe) | **GET** /food/recipe | 菜谱搜索|
|[**getFoodRecipeDetail**](#getfoodrecipedetail) | **GET** /food/recipe/detail | 菜谱详情|

# **getFoodIngredient**
> GetFoodIngredient200Response getFoodIngredient()

正在开发减脂打卡 App 或是健康饮食工具？只需输入如“白菜”、“鸡胸肉”等日常食材，立刻返回它的热量和健康评级。  ## 功能概述 调用此接口，你将获得一组按相关度排序的食材列表，通常第一页的第一条就是你要找的最佳匹配项。每条结果包含： - **食材编码 (`code`)**：食材的唯一标识，用于请求其完整的营养详情。 - **热量 (`calory`)**：食材每 100 克的基础热量（大卡）。 - **健康红绿灯 (`health_light`)**：直观的食用建议（1 为绿灯推荐食用，2 为黄灯适量食用，3 为红灯少量食用）。

### Example

```typescript
import {
    FoodApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new FoodApi(configuration);

let keyword: string; //食材关键词，长度不超过 64 个字符。 (default to undefined)
let page: number; //分页页码。范围 1-100。 (optional) (default to 1)

const { status, data } = await apiInstance.getFoodIngredient(
    keyword,
    page
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **keyword** | [**string**] | 食材关键词，长度不超过 64 个字符。 | defaults to undefined|
| **page** | [**number**] | 分页页码。范围 1-100。 | (optional) defaults to 1|


### Return type

**GetFoodIngredient200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 搜索成功，返回匹配的食材概览列表。 |  -  |
|**400** | 参数错误，请检查 keyword 是否为空或超出长度限制。 |  -  |
|**404** | 没有找到匹配的食材。 |  -  |
|**502** | 服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getFoodIngredientDetail**
> GetFoodIngredientDetail200Response getFoodIngredientDetail()

想要精确计算一顿健身餐的碳水和蛋白质？或者为用户提供 GI/GL 升糖指数参考？这个接口能为你提供最详尽的食材营养档案。  ## 返回内容涵盖 - **核心营养素**：热量（大卡/千焦）、蛋白质、脂肪、碳水化合物、膳食纤维、钠含量。 - **血糖指标**：升糖指数 (`gi`) 与血糖负荷 (`gl`)，非常适合糖尿病饮食管理或低 GI 饮食场景。 - **饮食评价**：具体的食用健康建议（如“推荐食用”）。 - **度量单位换算 (`units`)**：提供类似“1 颗 ≈ 89 克 ≈ 12 大卡”的日常单位换算，解决用户“没带厨房秤”的痛点。  ## 查询方式二选一 接口支持传入 `name` (食材名称) 或 `code` (食材编码)。如果直接传入 `name`，系统会自动获取搜索匹配度最高的第一条数据；如果想确保 100% 精确，建议先调用「食材搜索」接口拿到 `code` 后再传入。

### Example

```typescript
import {
    FoodApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new FoodApi(configuration);

let name: string; //食材名称，如：小白菜。与 code 参数二选一。 (optional) (default to undefined)
let code: string; //食材独有编码。与 name 参数二选一。 (optional) (default to undefined)

const { status, data } = await apiInstance.getFoodIngredientDetail(
    name,
    code
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **name** | [**string**] | 食材名称，如：小白菜。与 code 参数二选一。 | (optional) defaults to undefined|
| **code** | [**string**] | 食材独有编码。与 name 参数二选一。 | (optional) defaults to undefined|


### Return type

**GetFoodIngredientDetail200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回该食材的完整营养成分与换算档案。 |  -  |
|**400** | 参数缺失，name 和 code 必须至少提供一个。 |  -  |
|**404** | 没有找到该食材的营养数据。 |  -  |
|**502** | 服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getFoodRecipe**
> GetFoodRecipe200Response getFoodRecipe()

不知道今晚吃什么？或者想做一个“冰箱里剩什么就查什么”的智能助手？只需输入菜名或任意几样食材，接口就能返回海量的匹配菜谱。  ## 功能概述 搜索结果会返回菜谱的标题、精美封面图以及一个十分重要的 `id` 字段。这个 `id` 是一串特殊的标识符，你不需要关心它的组成规则，只需将它原封不动地传给「菜谱详情」接口，就能调出对应菜谱的详细图文教程。

### Example

```typescript
import {
    FoodApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new FoodApi(configuration);

let keyword: string; //菜名或食材关键词，长度不超过 64 个字符。 (default to undefined)

const { status, data } = await apiInstance.getFoodRecipe(
    keyword
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **keyword** | [**string**] | 菜名或食材关键词，长度不超过 64 个字符。 | defaults to undefined|


### Return type

**GetFoodRecipe200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 搜索成功，返回相关的菜谱列表。 |  -  |
|**400** | 参数错误，请检查 keyword 是否为空或超出长度限制。 |  -  |
|**404** | 没有找到匹配的菜谱。 |  -  |
|**502** | 服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getFoodRecipeDetail**
> GetFoodRecipeDetail200Response getFoodRecipeDetail()

拿到菜谱 ID 后，如何展示一份保姆级的做菜教程？这个接口直接为你返回完整的图文步骤。  ## 返回内容涵盖 - **食材用量清单 (`ingredients`)**：精确到具体用量（如“鸡蛋 4个”、“生抽 1勺”），方便用户准备备菜。 - **分步图文教程 (`steps`)**：将每一步的文字说明与配图按操作顺序排好，便于前端做滑动播放或列表渲染。 - **附加属性**：菜谱分类、综合评分（满分10分）等周边信息。  ## 参数说明 务必直接复用「菜谱搜索」接口返回的完整 `id` 字符串。不要对其进行截取或修改，否则可能导致无法识别。

### Example

```typescript
import {
    FoodApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new FoodApi(configuration);

let id: string; //菜谱的唯一标识 ID。 (default to undefined)

const { status, data } = await apiInstance.getFoodRecipeDetail(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 菜谱的唯一标识 ID。 | defaults to undefined|


### Return type

**GetFoodRecipeDetail200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回该菜谱的完整图文教程。 |  -  |
|**400** | 参数错误，请检查 id 是否为空或格式有误。 |  -  |
|**404** | 该菜谱不存在或已被下架。 |  -  |
|**502** | 服务暂时不可用，请稍后重试。 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

