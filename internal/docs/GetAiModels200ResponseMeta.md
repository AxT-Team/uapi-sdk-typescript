# GetAiModels200ResponseMeta

列表分页与状态元数据。

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**generated_at** | **string** | 目录快照的生成时间。 | [optional] [default to undefined]
**has_more** | **boolean** | 是否还有下一页。 | [optional] [default to undefined]
**limit** | **number** | 单次请求数量上限。 | [optional] [default to undefined]
**page** | **number** | 当前页码。 | [optional] [default to undefined]
**returned** | **number** | 本次实际返回的数量。 | [optional] [default to undefined]
**stale** | **boolean** | 当前目录数据是否陈旧（长时间未更新）。 | [optional] [default to undefined]
**total** | **number** | 符合条件的总模型数。 | [optional] [default to undefined]

## Example

```typescript
import { GetAiModels200ResponseMeta } from 'uapi-sdk-typescript';

const instance: GetAiModels200ResponseMeta = {
    generated_at,
    has_more,
    limit,
    page,
    returned,
    stale,
    total,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
