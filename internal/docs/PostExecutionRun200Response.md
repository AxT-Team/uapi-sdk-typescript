# PostExecutionRun200Response


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**cached** | **boolean** | 是否命中执行缓存（当前总是为 false）。 | [optional] [default to undefined]
**compile_ms** | **number** | 编译耗时（毫秒）。解释型语言通常为 0。 | [optional] [default to undefined]
**error** | **string** | 环境层面的简短错误原因。无额外错误时为 null。 | [optional] [default to undefined]
**exit_code** | **number** | 进程退出码。若进程未正常产生退出码则返回 null。 | [optional] [default to undefined]
**language** | **string** | 执行环境实际使用的语言名称。 | [optional] [default to undefined]
**run_ms** | **number** | 用户程序实际运行的耗时（毫秒）。 | [optional] [default to undefined]
**security_mode** | **string** | 执行环境的安全策略说明，主要用于诊断回溯。 | [optional] [default to undefined]
**signal** | **number** | 导致进程终止的信号编号（非信号终止时为 null）。 | [optional] [default to undefined]
**status** | **string** | 用户程序的最终状态。 | [optional] [default to undefined]
**stderr** | **string** | 程序的标准错误或编译器诊断信息。 | [optional] [default to undefined]
**stderr_truncated** | **boolean** | 标准错误是否因为超出限制被截断。 | [optional] [default to undefined]
**stdout** | **string** | 程序的标准输出。 | [optional] [default to undefined]
**stdout_truncated** | **boolean** | 标准输出是否因为超出限制被截断。 | [optional] [default to undefined]
**timed_out** | **boolean** | 是否因超过 timeout_ms 限制被终止。 | [optional] [default to undefined]
**total_ms** | **number** | 执行环境内部调度的总耗时（毫秒）。 | [optional] [default to undefined]

## Example

```typescript
import { PostExecutionRun200Response } from 'uapi-sdk-typescript';

const instance: PostExecutionRun200Response = {
    cached,
    compile_ms,
    error,
    exit_code,
    language,
    run_ms,
    security_mode,
    signal,
    status,
    stderr,
    stderr_truncated,
    stdout,
    stdout_truncated,
    timed_out,
    total_ms,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
