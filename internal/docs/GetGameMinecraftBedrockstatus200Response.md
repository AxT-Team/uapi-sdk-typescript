# GetGameMinecraftBedrockstatus200Response


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**edition** | **string** | 服务端类型标识，MCPE 代表基岩版，MCEE 代表教育版。 | [optional] [default to undefined]
**gamemode** | **string** | 服务器的默认游戏模式。 | [optional] [default to undefined]
**ip** | **string** | 服务器域名解析后的 IP 地址。 | [optional] [default to undefined]
**latency_ms** | **number** | 云端接口服务器到目标服务器的网络测速耗时（毫秒）。 | [optional] [default to undefined]
**max_players** | **number** | 服务器配置的最大玩家容量（大型服务器常伪造此数值以显示热度）。 | [optional] [default to undefined]
**motd_clean** | **string** | 第一行 MOTD 的纯文本格式。 | [optional] [default to undefined]
**motd_html** | **string** | 第一行 MOTD 的 HTML 渲染格式，内置的颜色码已被转为内联样式，可直接在前端渲染展示。 | [optional] [default to undefined]
**online** | **boolean** | 服务器当前是否在线。为 false 时其余字段均不会被返回。 | [optional] [default to undefined]
**players** | **number** | 当前在线的玩家数量。 | [optional] [default to undefined]
**port** | **number** | 实际查询的基岩版端口。 | [optional] [default to undefined]
**port_v4** | **number** | 服务端广播的 IPv4 端口（部分服务器可能不返回此字段）。 | [optional] [default to undefined]
**port_v6** | **number** | 服务端广播的 IPv6 端口（部分服务器可能不返回此字段）。 | [optional] [default to undefined]
**protocol** | **number** | 基岩版底层的网络协议版本号。 | [optional] [default to undefined]
**server_guid** | **string** | 服务端唯一的 GUID（以字符串格式返回，防止 JavaScript 大整数精度丢失）。 | [optional] [default to undefined]
**sub_motd_clean** | **string** | 第二行 MOTD 的纯文本格式。 | [optional] [default to undefined]
**sub_motd_html** | **string** | 基岩版特有的第二行 MOTD 的 HTML 渲染格式（部分服务器此字段可能为空）。 | [optional] [default to undefined]
**version** | **string** | 服务端上报的版本字符串。注意：部分服务器可能会将此字段修改为任意的广告文本。 | [optional] [default to undefined]

## Example

```typescript
import { GetGameMinecraftBedrockstatus200Response } from 'uapi-sdk-typescript';

const instance: GetGameMinecraftBedrockstatus200Response = {
    edition,
    gamemode,
    ip,
    latency_ms,
    max_players,
    motd_clean,
    motd_html,
    online,
    players,
    port,
    port_v4,
    port_v6,
    protocol,
    server_guid,
    sub_motd_clean,
    sub_motd_html,
    version,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
