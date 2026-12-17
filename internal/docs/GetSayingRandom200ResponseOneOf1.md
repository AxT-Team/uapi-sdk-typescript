# GetSayingRandom200ResponseOneOf1

包装对象。外层字段随 mode 不同而不同，语录本体统一放在 item 中。

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**currentTime** | **string** | 仅 moment 模式返回，服务器当前时间，ISO 8601 格式。 | [optional] [default to undefined]
**date** | **string** | 仅 daily 模式返回，对应日期，格式 YYYY-MM-DD。 | [optional] [default to undefined]
**item** | [**GetSayingRandom200ResponseOneOf1Item**](GetSayingRandom200ResponseOneOf1Item.md) |  | [optional] [default to undefined]
**mode** | **string** | 当前运行模式。 | [optional] [default to undefined]
**scene** | [**GetSayingRandom200ResponseOneOf1Scene**](GetSayingRandom200ResponseOneOf1Scene.md) |  | [optional] [default to undefined]
**seed** | **string** | 当次结果的确定性种子。 | [optional] [default to undefined]
**timeSegment** | **string** | 仅 moment 模式返回，命中的时段标识。 | [optional] [default to undefined]

## Example

```typescript
import { GetSayingRandom200ResponseOneOf1 } from 'uapi-sdk-typescript';

const instance: GetSayingRandom200ResponseOneOf1 = {
    currentTime,
    date,
    item,
    mode,
    scene,
    seed,
    timeSegment,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
