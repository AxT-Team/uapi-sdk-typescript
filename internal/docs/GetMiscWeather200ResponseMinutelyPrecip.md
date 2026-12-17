# GetMiscWeather200ResponseMinutelyPrecip

分钟级降水预报（minutely=true 时返回）。国内城市精确到2分钟，国际城市通常为15分钟粒度，部分欧洲城市可达5分钟

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**data** | [**Array&lt;GetMiscWeather200ResponseMinutelyPrecipDataInner&gt;**](GetMiscWeather200ResponseMinutelyPrecipDataInner.md) | 分钟级降水数据点，相邻点间隔见 granularity_minutes | [optional] [default to undefined]
**granularity_minutes** | **number** | 相邻数据点的时间间隔（分钟）。国内城市为1-2分钟，国际城市通常为15分钟，部分欧洲城市为5分钟 | [optional] [default to undefined]
**summary** | **string** | 降水描述 | [optional] [default to undefined]
**update_time** | **string** | 更新时间 | [optional] [default to undefined]

## Example

```typescript
import { GetMiscWeather200ResponseMinutelyPrecip } from 'uapi-sdk-typescript';

const instance: GetMiscWeather200ResponseMinutelyPrecip = {
    data,
    granularity_minutes,
    summary,
    update_time,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
