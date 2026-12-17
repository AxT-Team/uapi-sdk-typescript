# GetFoodRecipeDetail200Response


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**category** | **string** |  | [optional] [default to undefined]
**cover** | **string** |  | [optional] [default to undefined]
**description** | **string** |  | [optional] [default to undefined]
**id** | **string** |  | [optional] [default to undefined]
**ingredients** | **Array&lt;string&gt;** |  | [optional] [default to undefined]
**rating** | **string** | 综合评分（满分 10 分） | [optional] [default to undefined]
**steps** | [**Array&lt;GetFoodRecipeDetail200ResponseStepsInner&gt;**](GetFoodRecipeDetail200ResponseStepsInner.md) |  | [optional] [default to undefined]
**title** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { GetFoodRecipeDetail200Response } from 'uapi-sdk-typescript';

const instance: GetFoodRecipeDetail200Response = {
    category,
    cover,
    description,
    id,
    ingredients,
    rating,
    steps,
    title,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
