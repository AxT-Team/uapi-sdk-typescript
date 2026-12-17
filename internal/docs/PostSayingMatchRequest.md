# PostSayingMatchRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**category** | **string** | 分类过滤（逗号分隔） | [optional] [default to undefined]
**limit** | **number** | 返回条数上限 | [optional] [default to undefined]
**source** | **string** | 语料库过滤（逗号分隔） | [optional] [default to undefined]
**tag** | **string** | 标签过滤（逗号分隔） | [optional] [default to undefined]
**text** | **string** | 待匹配的输入文本 | [default to undefined]

## Example

```typescript
import { PostSayingMatchRequest } from 'uapi-sdk-typescript';

const instance: PostSayingMatchRequest = {
    category,
    limit,
    source,
    tag,
    text,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
