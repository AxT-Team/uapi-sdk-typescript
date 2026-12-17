# PostSensitiveWordAnalyzeRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**keyword** | **string** | 要分析的单个关键词。最长 1,000 字符。 | [optional] [default to undefined]
**keywords** | **Array&lt;string&gt;** | 待分析的关键词列表（兼容批量模式，单条最多 1000 字符，整次请求合计最多 20000 字符；若同时传入 keyword 则优先使用 keyword）。 | [optional] [default to undefined]

## Example

```typescript
import { PostSensitiveWordAnalyzeRequest } from 'uapi-sdk-typescript';

const instance: PostSensitiveWordAnalyzeRequest = {
    keyword,
    keywords,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
