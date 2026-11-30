# LePal P1 产品化方案

本文是 P1 的范围计划，不是已实现说明。P0 的边界见 [LEPAL_P0_PLAN.md](LEPAL_P0_PLAN.md)，产品差异入口见 [LEPAL.md](LEPAL.md)。

P1 只做三项：

1. 新增 LePal feedback 设置入口。
2. 隐藏 LePal 不提供的实验 bundle。
3. 自建 LePal Skill Explorer，并随包提供内置 skills。

模型网关、首启模型发现、签名安装、发布 CI 和自动更新不在本阶段范围。

## 上游合并原则

- 新增包、新增 locale、新增 assets 和新文档承载功能。
- 只在 Web roster、依赖清单和测试接线处修改上游文件。
- 不删除账号、Welcome、安装器或测试文件。
- 不复制 `@linxin666/dsh-client-ui-skill-explorer` 的代码。参考其公开 UI 行为，独立实现，避免许可证和升级耦合。该参考包的 `package.json` 声明 BSD-3-Clause，README 徽章写 Apache-2.0；在许可证澄清前也不复用其源文件或构建产物。
- 继承的 README、包 README 和 `docs/` 正文不改写；P1 文档写入本文件和新增包 README。

## 分支策略

P1 使用独立分支：

```text
lepal/p1-product-experience
```

基线为 `lepal/p0-independent-brand` 的当前顶端。原因：

- P1 依赖 P0 的 `ui-lepal-brand`、`lepal` CLI、一次性 Welcome 和 Web composition。
- 从 upstream 直接开分支无法单独验证 P1。
- 继续在 P0 分支开发会把产品功能和品牌底座混在同一审阅面。

PR 先以 P0 分支为 base；P0 合并后再把 P1 PR 重定向到 master。P0 收到审阅修改时，先把 P1 rebase 到更新后的 P0，再继续 P1。P1 不 force-push 到 P0 分支。

## P1-A：LePal feedback 包

新增：

```text
packages/client/ui-lepal-feedback/
```

职责：

- 在 Settings 中贡献一个独立的 LePal feedback 行。
- 点击后在系统浏览器打开配置的收集页。
- 不重新启用账号菜单，不依赖 `ui-settings-account`。
- 收集页 URL 作为显式配置，默认值为 `https://infocol.paas.cmbchina.com/web/collectionDown.html?colId=0ffd5926-5bb7-44f5-aa20-40f50cf6adb3`；测试环境可用配置覆盖，不在代码中维护第二份默认地址。

实现边界：

- Client 包只负责入口、locale 和外部打开请求。
- 不采集账号、设备或 Session 数据；如果将来需要上下文参数，先新增字段契约和隐私审查。
- 新增 8 个 shipped locale 的文案和 package README。
- 上游只增加 Web roster 一行、依赖和 `tsconfig.client` reference。

验收：

- Settings 显示 LePal feedback 行。
- 无账号登录也能使用。
- 点击只打开 HTTPS 收集页，不改变工作区状态。
- 账号 UI 仍不存在。
- 测试覆盖入口、locale、URL 校验和外部打开失败。

## P1-B：隐藏不提供的实验 bundle

修改范围：

- `packages/util/official-bundles/src/plugin-manager.ts` 的 `HIDDEN_BUNDLES` 增加：
  - `@deepseek-ai/dsh-experimental-badge-skill-bundle`
  - `@deepseek-ai/dsh-deepseek-chat-import`
- 更新对应测试。

约束：

- 只隐藏插件页条目，不删除包、不删除 locale、不改变安装能力。
- 不批量改插件页排序或其他实验插件。

验收：

- LePal 插件页不再展示这两个 bundle。
- 直接安装和已有 profile 不受影响。
- 其他 hidden bundle 行为不变。

## P1-C：自建 LePal Skill Explorer

新增：

```text
packages/client/ui-lepal-skill-explorer/
```

包名：

```text
@deepseek-ai/dsh-client-ui-lepal-skill-explorer
```

### C1：包骨架与内置 skills

- Host half 注册 `SkillProvider`，从包内 `skills/` 读取内置 skills。
- 首批内置 `skill-creator`：指导模型按官方格式创建 `SKILL.md`、资源文件和触发描述。
- 推荐同时内置 `skill-reviewer`：在导入第三方 skill 或启用前检查提示注入、凭据/网络请求、破坏性命令、过宽触发词和不可信资源引用。
- 推荐内置 `skill-packager`：把一个 skill 目录整理为可分享的 zip（规范目录、`SKILL.md` 和资源清单），与默认 zip 导入形成闭环；如果首版不做导出，可延后。
- 内置 skills 使用 `BUNDLED_SKILL_RANK`，显示为 bundled 来源；不写入用户 home。只增加有明确职责的 skill，避免目录描述膨胀。
- 资源通过 package `files` 和 `exports` 随包发布。
- 新增 package README、icon、locale 和 skill provider 测试。

内置 skills 不做网络下载，不执行安装脚本。后续新增 skill 必须随包发布并经过相同测试。

### C2：Skill Explorer UI

参考 `@linxin666/dsh-client-ui-skill-explorer` 的信息架构，独立实现：

- 侧边栏 Skill Center 行。
- 中心页面签：Skills、Import、Create、Edit。
- Skills 按来源分组：bundled、project、user、custom、runtime。
- 搜索、来源筛选、启用/禁用筛选、分组折叠。
- 行操作：启用/禁用、复制为草稿、编辑、移入 `.trash`。
- Create/Edit 读取和写入官方 `SKILL.md` 格式。
- Import 首版同时支持 zip 和目录；zip 是默认选项，目录作为第二入口。浏览器端复用已有 `fflate` 解压，不新增另一套 zip 依赖。
- zip 只接受包含有效 `SKILL.md` 的候选；导入永远只创建文件，不覆盖已有 skill，并对重复名称、路径穿越、符号链接和超大归档做拒绝或限额处理。
- 所有用户可见文案进入 locale 字典。

实现使用官方 Client slot/layout 服务，不新增核心 slot，不接管 DOM。注册失败只降级面板，不让 shell boot 失败。

### C3：Host 文件操作与安全

- 列表只返回元数据；读取正文、创建、编辑、删除分别有独立操作。
- 所有写路由先重新扫描，确认 skill name 和 path 与展示身份一致；拒绝任意路径和同名 fallback。
- 删除只移动到 `.trash`，不永久删除。
- 路由默认 loopback-only，复用 Host 的认证、Host/Origin 和浏览器会话策略。
- 不读取 `.env`、凭据、Session 或 skill 根之外的任意文件。
- 新增 provider toggle 持久化时使用原子写；损坏文件降级为“未关闭任何 skill”。

## 提交拆分

1. `feat(client): add LePal feedback settings row`
2. `feat(client): hide unsupported LePal bundle entries`
3. `feat(skill): add LePal skill explorer package`
4. `feat(skill): ship bundled skill-creator`
5. `feat(skill): add explorer create, edit and trash operations`
6. `feat(skill): add explorer import flow`
7. `docs(lepal): document P1 support and skill management`

每个提交带对应测试；C1 完成前不把 Skill Explorer 加入 Web roster，避免半成品出现在产品中。

## 验收

- `ui-lepal-feedback` 在 Settings 可见，账号 UI 仍隐藏。
- 两个实验 bundle 在插件页隐藏，包本身仍存在。
- Skill Explorer 在 Web 和 Desktop 显示同一侧栏入口和页面。
- 内置 `skill-creator` 出现在 bundled 来源，模型和用户都能调用。
- 创建、编辑、禁用、删除、导入只影响合法 skill 路径。
- 无网络时面板和内置 skills 仍可用。
- 新增包通过 Client i18n、Cordis config、package meta、依赖策略和 `test:gui`。
- 兼容性检查：`build:artifacts`、`build:check`、文档门禁。

## 暂不实施

以下项目不进入本 P1 分支：

- 私有模型网关、首启模型连接、模型目录。
- macOS/Windows 正式签名、Windows 打包、发布 CI。
- LePal 自有自动更新服务。
- Python SDK/runtime 修改。
- 整体移植旧 `le-pal-dev` 分支的 workflow 或 CI 策略。

## 待确认

1. 首批内置 skills 是否采用推荐的 `skill-creator` + `skill-reviewer` + `skill-packager` 三项；如果不需要导出，可去掉 `skill-packager`。
2. Feedback 是否需要测试环境覆盖地址；默认生产地址已确定为 CMB 收集页。
3. zip 导入的单包大小上限和允许的文件类型是否需要额外限制。
