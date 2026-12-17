# PostExecutionRunRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**code** | **string** | 完整的源代码内容。最大 65536 字节。 | [default to undefined]
**language** | **string** | 编程语言及其推荐标识符。 | [default to undefined]
**network** | [**PostExecutionRunRequestNetwork**](PostExecutionRunRequestNetwork.md) |  | [optional] [default to undefined]
**packs** | **Array&lt;string&gt;** | 请求加载的第三方库运行包。可选值：python-libs、node-libs（JavaScript/TypeScript 共用）、go-libs、c-libs、cpp-libs。各包包含的库请见[支持的库列表](#enum-list)。不需要时传空数组 [] 或不传。 | [optional] [default to undefined]
**stdin** | **string** | 传递给程序的标准输入流内容。最大 65536 字节。 | [optional] [default to undefined]
**timeout_ms** | **number** | 用户程序的执行超时时间（毫秒）。范围 1 - 30000。 | [optional] [default to undefined]

## Example

```typescript
import { PostExecutionRunRequest } from 'uapi-sdk-typescript';

const instance: PostExecutionRunRequest = {
    code,
    language,
    network,
    packs,
    stdin,
    timeout_ms,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
