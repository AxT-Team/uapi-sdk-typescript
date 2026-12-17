# StatusApi

All URIs are relative to *https://uapis.cn*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getStatusInfo**](#getstatusinfo) | **GET** /status/info | 获取应用版本信息|
|[**getStatusOverview**](#getstatusoverview) | **GET** /status/overview | 获取公开状态概览|
|[**getStatusRatelimit**](#getstatusratelimit) | **GET** /status/ratelimit | 限流状态|
|[**getStatusUsage**](#getstatususage) | **GET** /status/usage | 获取API端点使用统计|

# **getStatusInfo**
> GetStatusInfo200Response getStatusInfo()

获取 UAPI 后端服务的版本号、Go 版本及运行平台等公开基本信息。

### Example

```typescript
import {
    StatusApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new StatusApi(configuration);

const { status, data } = await apiInstance.getStatusInfo();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**GetStatusInfo200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 成功返回应用信息 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStatusOverview**
> GetStatusOverview200Response getStatusOverview()

获取系统整体健康状态、服务状态、接口分类与可用性历史。

### Example

```typescript
import {
    StatusApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new StatusApi(configuration);

let days: number; //历史天数（1-90，默认 90）。 (optional) (default to 90)

const { status, data } = await apiInstance.getStatusOverview(
    days
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **days** | [**number**] | 历史天数（1-90，默认 90）。 | (optional) defaults to 90|


### Return type

**GetStatusOverview200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 成功返回公开状态概览 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStatusRatelimit**
> GetStatusRatelimit200Response getStatusRatelimit()

想了解当前服务的运行状态吗？这个接口可以返回关键监控指标。  ## 功能概述 此接口用于查看当前服务状态，包括并发请求数、当前限制值、系统负载等信息，适合管理员排查运行情况。  > [!IMPORTANT] > 此接口为管理接口，需要提供有效的管理员级别API密钥才能访问。  ### 认证方式 请在请求头中添加 `Authorization: Bearer <你的API密钥>`。  > 注意：该接口在 `uapipro` 中属于 `ManagementStatus` 权限，仅限管理密钥（`Authorization: Bearer <management_key>`）调用，普通用户 API Key 无法访问。

### Example

```typescript
import {
    StatusApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new StatusApi(configuration);

let authorization: string; //Bearer类型的API密钥认证头。例如：`Bearer sk-xxx` (default to undefined)

const { status, data } = await apiInstance.getStatusRatelimit(
    authorization
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **authorization** | [**string**] | Bearer类型的API密钥认证头。例如：&#x60;Bearer sk-xxx&#x60; | defaults to undefined|


### Return type

**GetStatusRatelimit200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询成功，返回限流器的详细状态数据。 |  -  |
|**401** | 未授权 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStatusUsage**
> GetStatusUsage200Response getStatusUsage()

想知道哪个API接口最受欢迎吗？这个接口提供了详细的“账单”。  ## 功能概述 此接口用于获取每个API端点（Endpoint）的使用情况统计。你可以查询所有端点的列表，也可以通过 `path` 参数指定查询某一个特定端点。返回信息包括调用次数和平均处理时长

### Example

```typescript
import {
    StatusApi,
    Configuration
} from 'uapi-sdk-typescript';

const configuration = new Configuration();
const apiInstance = new StatusApi(configuration);

let path: string; //（可选）如果你想查询某个特定的端点，请提供它的路径，例如 \'/api/v1/image/motou\'。如果留空，则返回所有端点的统计列表。 (optional) (default to undefined)

const { status, data } = await apiInstance.getStatusUsage(
    path
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **path** | [**string**] | （可选）如果你想查询某个特定的端点，请提供它的路径，例如 \&#39;/api/v1/image/motou\&#39;。如果留空，则返回所有端点的统计列表。 | (optional) defaults to undefined|


### Return type

**GetStatusUsage200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 查询某条路径时 |  -  |
|**404** | 未找到 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

