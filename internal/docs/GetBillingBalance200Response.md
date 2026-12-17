# GetBillingBalance200Response


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**accountId** | **number** |  | [optional] [default to undefined]
**activeQuotaBuckets** | **number** |  | [optional] [default to undefined]
**authenticated** | **boolean** |  | [optional] [default to undefined]
**balance** | **number** |  | [optional] [default to undefined]
**balanceFallback** | **boolean** |  | [optional] [default to undefined]
**balanceLimit** | **number** |  | [optional] [default to undefined]
**balanceRemaining** | **number** |  | [optional] [default to undefined]
**creditsLimit** | **number** |  | [optional] [default to undefined]
**creditsRemaining** | **number** |  | [optional] [default to undefined]
**creditsUsed** | **number** |  | [optional] [default to undefined]
**currency** | **string** |  | [optional] [default to undefined]
**defaultStopOnEmpty** | **boolean** |  | [optional] [default to undefined]
**limits** | [**Array&lt;GetBillingBalance200ResponseLimitsInner&gt;**](GetBillingBalance200ResponseLimitsInner.md) |  | [optional] [default to undefined]
**quotaBuckets** | [**Array&lt;GetBillingBalance200ResponseQuotaBucketsInner&gt;**](GetBillingBalance200ResponseQuotaBucketsInner.md) |  | [optional] [default to undefined]
**quotaLimit** | **number** |  | [optional] [default to undefined]
**quotaRemaining** | **number** |  | [optional] [default to undefined]
**quotaResetAt** | **string** |  | [optional] [default to undefined]
**quotaUsed** | **number** |  | [optional] [default to undefined]
**quotaWindowSeconds** | **number** |  | [optional] [default to undefined]
**source** | **string** |  | [optional] [default to undefined]
**unit** | **string** |  | [optional] [default to undefined]
**visitorQuotaLimit** | **number** |  | [optional] [default to undefined]
**visitorQuotaRemaining** | **number** |  | [optional] [default to undefined]
**visitorQuotaResetAt** | **string** |  | [optional] [default to undefined]
**visitorQuotaUsed** | **number** |  | [optional] [default to undefined]

## Example

```typescript
import { GetBillingBalance200Response } from 'uapi-sdk-typescript';

const instance: GetBillingBalance200Response = {
    accountId,
    activeQuotaBuckets,
    authenticated,
    balance,
    balanceFallback,
    balanceLimit,
    balanceRemaining,
    creditsLimit,
    creditsRemaining,
    creditsUsed,
    currency,
    defaultStopOnEmpty,
    limits,
    quotaBuckets,
    quotaLimit,
    quotaRemaining,
    quotaResetAt,
    quotaUsed,
    quotaWindowSeconds,
    source,
    unit,
    visitorQuotaLimit,
    visitorQuotaRemaining,
    visitorQuotaResetAt,
    visitorQuotaUsed,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
