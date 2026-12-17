# GetMiscPhoneinfo200Response


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**area_code** | **string** | 归属城市的固定电话区号，带前导 0 的字符串（如 &#x60;010&#x60;、&#x60;0755&#x60;）。直辖市统一返回北京 &#x60;010&#x60;、上海 &#x60;021&#x60;、天津 &#x60;022&#x60;、重庆 &#x60;023&#x60;；港澳台、特殊号段或无法识别城市时返回空字符串。 | [optional] [default to undefined]
**city** | **string** |  | [optional] [default to undefined]
**province** | **string** |  | [optional] [default to undefined]
**sp** | **string** | 运营商名称。 | [optional] [default to undefined]

## Example

```typescript
import { GetMiscPhoneinfo200Response } from 'uapi-sdk-typescript';

const instance: GetMiscPhoneinfo200Response = {
    area_code,
    city,
    province,
    sp,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
