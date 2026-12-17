# PostSensitiveWordQuickCheckRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**text** | **string** | 需要检测的文本内容。支持简体和繁体中文。单次请求文本上限为 256KB（按 UTF-8 编码字节数计，纯中文约 8.7 万字），超出将返回 413 错误。 | [default to undefined]

## Example

```typescript
import { PostSensitiveWordQuickCheckRequest } from 'uapi-sdk-typescript';

const instance: PostSensitiveWordQuickCheckRequest = {
    text,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
