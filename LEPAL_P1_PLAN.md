# LePal P1 产品化方案

本文是 P1 的范围计划，不是已实现说明。P0 的边界见 [LEPAL_P0_PLAN.md](LEPAL_P0_PLAN.md)，产品差异入口见 [LEPAL.md](LEPAL.md)。P1 继续遵守“新增优于变更，变更优于删除”，并优先把 LePal 特有行为放在新增包、新增配置和新增文档中。

## P1 目标

P0 已解决独立品牌、`lepal` 命令、`~/.lepal`、一次性 Welcome、Desktop 身份、签名配置和更新禁用。P1 解决“品牌之后产品是否可用、可配置、可支持”：

1. 用户能明确知道问题该反馈到哪里。
2. LePal 不展示不打算提供的实验插件。
3. 首启或设置中能配置 LePal 的默认模型服务。
4. 能逐步加入 LePal 的 skill 发现能力。
5. 发布渠道和签名安装可重复执行。

P1 不改变 P0 的 fixed decisions：`lepal` 是唯一 npm CLI、默认数据在 `~/.lepal`、Python SDK/runtime 保持原样、内部 DSH 技术标识不变。

## 上游合并规则

- 先在新增文件/新包中实现；只有共享 composition、入口或默认值必须接线时才改上游文件。
- 不删除上游文件，不整体搬运 `le-pal-dev` 的 CI 和 packaging 改写。
- 不把品牌、私有模型网关、第三方插件和 CI 策略放在同一个提交。
- 每批改动都带自己的测试；文档先写到 `LEPAL*.md`、新升级指南或新包 README，不改写继承文档。
- 任何外部服务地址、凭据名、模型清单和反馈地址都必须作为显式配置，不硬编码为不可替换的逻辑。

## 候选功能与合并成本

| 功能 | 旧分支来源 | 主要改动 | 新增/变更 | 合并成本 | 外部依赖 |
|---|---|---|---|---|---|
| 反馈入口 | `feat(client): point feedback at the LePal collection form` | P0 已禁用账号 UI，不能只改 `ui-settings-account` 默认值；需要新增 LePal feedback 入口 | 新增包或新增设置行 | 低到中 | 需要确认 LePal 表单仍有效 |
| 隐藏实验 bundle | `feat(client): hide the badge and chat-import bundles from the plugin page` | 官方 bundle 列表加 2 个 hidden id | 新增 2 行 | 低 | 无 |
| Skill Explorer | `feat(web-app): ship the skill explorer as a built-in plugin` | Web bundle roster、package dependency、patch/lock | 新增依赖和一行 roster | 中高 | 第三方 npm 包、许可证、供应链审查 |
| LePal 模型网关 | `feat(llm): make LePal the built-in provider...` | Welcome 表单、welcome backend、base provider config、模型清单 | 变更多个共享文件 | 高 | 网关地址、密钥策略、模型目录、数据合规 |
| 首启模型发现 | `feat(desktop): fetch the gateway's models during first-run setup` | Welcome API/backend 和测试 | 变更 Welcome 流程 | 高 | 与网关一起决策 |
| Windows 签名与发布 | 旧分支 Windows workflow / WebDAV | workflow、packaging env、发布脚本 | 新增/变更 CI | 高 | Windows 证书、发布主机、存储 |
| 自动更新 | P0 之外 | updater feed、policy、发布服务 | 新增服务 | 很高 | LePal 自有更新域名和签名链路 |

## 推荐 P1 分批

### P1.1：合并安全的支持与页面整理

1. 新增 `packages/client/ui-lepal-feedback`，在 Settings 中贡献一个 LePal feedback 行，打开确认后的收集页；不重新启用账号菜单。如果该地址需要区分测试与生产，使用新增配置项而不是写死多个地址。
2. 在 `HIDDEN_BUNDLES` 中新增 badge 和 chat-import，只影响 LePal 的插件页，不删除上游包。
3. 为两处行为增加最小测试；不修改 README、包 README 或历史文档。

这一批不依赖私有网关，适合先落地。

### P1.2：Skill Explorer

首选方案是**新建 LePal 自有 Client 包**，只依赖已有公开 slot 和 Client 基础包；这样不引入外部包、patch 和额外 lockfile 修改。

只有确认第三方 `@linxin666/dsh-client-ui-skill-explorer` 的许可证、维护状态和安全边界后，才采用“新增依赖 + Web roster 一行”的方案。两种方案都不改上游 skill 包源码。

验收必须覆盖：插件页入口、无外部网络时的空态、卸载/重载、Desktop 与 Web 一致性和第三方许可证披露。

### P1.3：LePal 模型服务与首启配置

这一批必须等以下决策完成后再实现：

- 网关正式 base URL、测试/生产地址分离方式。
- API key 或设备凭据的签发、存储、轮换和撤销策略。
- 可公开的模型 ID、上下文窗口、默认模型和 fallback。
- 是否允许用户修改 base URL；如果允许，怎样避免 SSRF 和凭据误发。
- 网关不可用时的错误提示和离线启动行为。

实现优先采用新增 provider 包或新增 composition overlay，避免只改 `llm-pi-ai` 的共享默认配置。Welcome 的模型配置必须是可选路径：用户仍可进入工作区后在 Models 中配置。

### P1.4：发布、签名与更新

Windows 签名安装包和 macOS 签名/公证属于发布环境工作，不应混入产品功能提交。P1 只增加可复现的发布配置和验证清单：

```sh
pnpm run package:desktop:win:x64
pnpm run package:desktop:mac:arm64
pnpm run package:desktop:mac:x64
```

自动更新必须等 LePal 拥有自己的更新域名、签名密钥和回滚策略后单独立项；P1 不把上游 feed 重新打开。

## 明确不做

- 不修改 Python SDK/runtime；如果需要 Python 启动 LePal，另立新增适配包。
- 不整体移植旧分支的 workflow 改写、WebDAV 上传和 CI 策略。
- 不重写继承的 README、包 README 或 `docs/` 正文。
- 不删除账号、Welcome、安装器或测试文件；继续用禁用入口和带原因 skip 保留。

## 验收与交付顺序

每批独立提交，建议顺序：

1. `feat(client): add LePal feedback entry`（P1.1）
2. `feat(client): hide LePal-unsupported experimental bundles`（P1.1）
3. `feat(skill): add LePal skill explorer`（P1.2，先定实现方式）
4. `feat(llm): add LePal model provider`（P1.3，先定服务合同）
5. `build(release): add Windows signed packaging`（P1.4）
6. `docs(lepal): add P1 upgrade and support notes`

每批都要运行对应聚焦测试；最终批次再运行 `build:artifacts`、`build:check` 和文档门禁。P1 计划本身不产生可用功能，未完成的批次不得写成已交付。

## 待确认决策

1. P1.1 是否立即执行，还是与 Skill Explorer 一起评审？
2. 反馈表单使用旧分支的 CMB 收集页，还是提供新地址？
3. Skill Explorer 选择自研新增包，还是接受第三方依赖？
4. 模型网关是否进入 P1；如果进入，请提供正式 base URL、凭据方式和模型清单。
5. Windows 签名包是否与 P1 同批交付，还是单独发布批次？
