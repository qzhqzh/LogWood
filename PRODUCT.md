# Product

## Platform

Web

## Product Definition

LogWood 面向客户展示网页设计和视觉作品。首页是由木纹、字符和滚动驱动的交互序章，末尾接入油画展厅。访客可以在首屏直接进入 Works 或 Blog。

## Users

客户可以亲手体验网页作品，在同一份作品目录查阅作者的个人项目。读者可以在 Blog 按专栏找文章、阅读正文和了解作者。

## Core Flow

```text
首页 → 交互序章 → Gallery 画墙
Works → 精选网页 / 个人项目 → 实机体验或项目介绍
Blog → 文章目录 → 正文 / 关于秦
```

作者的思想写作流复用同一套内容生命周期。当前 AI 聊天框是主要创作入口，`/forge` 是需要站内保存逐轮讨论时的备用入口：

```text
当前 AI 聊天（默认，不逐轮入库）
  或私有思想讨论（Candidate，站内备用）
  → AI 追问 / 只记录
  → Article draft 或当前文章的新版本
  → 作者检查并确认当前版本
  → Published Article
```

默认情况下，作者与 AI 在当前聊天中完成讨论和改稿；完整审阅稿得到明确确认后，Agent 才通过 MCP 创建文章草稿并发表精确版本。LogWood 不要求作者重复输入讨论过程。公众号版本是已确认文章的派生稿，默认由 AI 在聊天中生成、作者自行发布。

站内历史内容包括以下记录。

- `Article` 解释实验、比较与长期判断；
- `App` 保存项目或视觉结果；
- `Review` 保存低门槛使用反馈；
- `Candidate` 保存尚未成熟的输入与放弃理由。

## Information Architecture

主导航有两个入口。

| 入口 | 路由 | 内容 |
|---|---|---|
| Works | `/works` | 同一页先展出精选网页，再列出个人项目。`/app` 直接定位至个人项目。 |
| Blog | `/articles`，也可从 `/blog` 进入 | 封面文章、按专栏和日期整理的文章目录、正文。作者署名链接至 `/about`。 |

管理员登录后可从 Blog 进入 `/articles/desk`，打开预选兴趣池或文章管理。从收集箱表单新建条目默认私有，历史条目沿用原可见性。

作者工作台属于二级入口：

| 工作台 | 路由 | 职责 |
|---|---|---|
| Prompt 档案 | `/skills` | 浏览、筛选、打开公开记录并选择 2–3 条提示词对比 |
| 收集箱 | `/candidates` | 低摩擦保存原始信号与来源 |
| 思想工作台 | `/forge` | 持续讨论并自动保存私有记录，幂等地生成或更新文章草稿；原结构化整理工具保留为次级入口 |
| 历史资源 | `/tools`、`/app`、`/compare` | 保持旧数据与 URL 可访问 |

旧 Skill Hub 书签转向外部参考目录；正式验证书签转向吐槽室；淘汰归档书签转向收集箱。原评测 API 保留历史读取，托管包 API 和评测写入接口返回 HTTP 410。

提示词对比使用 `/compare/prompts?ids=slug-a,slug-b[,slug-c]`。页面按同一行并排展示真实效果、完整正文、反馈、来源、更新时间和 AI 归属，不生成虚构综合评分。Awesome 的 1–5 兴趣分只代表“愿意投入的程度”，独立于 Review 与 Evaluation，不冒充质量或验证结论；同一登录或匿名身份对同一候选只有一份可修改评分。Awesome Skill 只提供来源、`SKILL.md`、兼容性、权限、成熟度与试用入口；目录本身不安装、不调用。绑定已发布 Prompt 的条目可打开其只读详情。

## Human + AI Contract

1. AI 默认只生成草稿，没有发布权限。
2. Candidate 晋升为 Skill 时默认 `draft`。
3. 新 Skill 未显式指定状态时默认 `draft`。
4. AI 归属需要完整记录 `provider`、`model`、`modelVersion`、`generatedAt`；部分字段会公开告警。
5. Forge 请求带幂等键；可恢复失败不会重复创建内容。
6. Article 审核只批准当前版本；正文变更会生成新版本、使旧批准失效并回到草稿。
7. “删除文章”执行可恢复归档，不物理级联删除来源、版本、贡献与评论。
8. 兼容运行接口只允许管理员调用服务器白名单模型；模型测试输出只存在当前会话，不会自动写入 Skill、Candidate、Article 或发布状态。
9. 图像类 Prompt 默认路由到 CPA 生图模型；CPA 客户端凭据只由服务端只读配置获取，图像结果经过 MIME、文件签名、体积和尺寸校验后才返回当前会话。
10. 第一阶段只有 `text` 和 `image` 可执行；`document`、`video` 与 `other` 是可检索、可编辑、可发布的管理类型。
11. 输出类型暂存为 Skill 的保留兼容标签 `output:*`；服务层会剥离该内部标签并返回 `outputKind`，因此无需生产 schema 迁移或历史数据回写。
12. 历史私有截图和候选记录继续沿用原有的可见性与访问权限。
13. 截图优先的 Candidate 允许正文为空，且不能直接晋升；补齐内容并完成明确的人工作业后，才可移除私有状态并进入原有发布链。
14. 思想讨论以私有 Candidate 保存；模型故障不回滚已经写入的作者消息，同一请求重试不会重复记录。
15. 思想工作台的“确认发表”同时批准并公开用户正在查看的版本；服务端必须校验版本号，任何后续正文变化都会重新回到草稿。
16. 聊天到文章的 Agent 流程不得自动保存逐轮对话；只有作者明确确认完整审阅稿后，才能先创建草稿，再以文章 ID、当前版本和固定确认令牌公开。公众号派生稿默认不外发。

## Visual Direction

提示词工作面采用 **ASCII character field**：Dark Terminal 默认使用近黑背景与磷光绿文字，Paper Terminal 使用米白纸面与深墨绿文字；两者共享硬边框、紧凑索引和无阴影层级，切换结果由 `logwood-theme` 在浏览器本地记忆。首页第一屏是完整的 `PROMPT / PROMPTS, PROVEN. / ENTER` 入口字符场，不在视口底部切入下一段内容。旧书签 `/workbench` 和 `/gallery/cover-forge` 跳转到 `/gallery`。专用网页已撤下，既有数据和受限 API 保持兼容。

Gallery 延续当前所选的 Dark/Paper 字符框架，但让作品保持全彩且不叠加染色。首屏采用“风格家族索引 / 主作品 / 配方与来源 Inspector / 同题材接触印样”结构；风格图谱支持按媒介筛选、全屏检查和 2–4 项并排比较。预填充图片必须标记为 synthetic seed，记录生成来源、日期、权利状态与验证状态；它们是研究起点，不冒充已稳定复现的客户案例。

约束：

- 有 `effectImageUrl` 时使用真实图片居中 `object-contain`，不裁切、不生成替代图；
- 不使用假指标、假模型、假版本、假日期或来源；
- 状态同时用文字、结构和 ARIA 表达，不只依赖颜色；
- 支持键盘焦点、减少动态效果与 390px 移动宽度。
- `PROMPT` 故障在进入时触发一次，随后每次独立抽样低频触发；页面失焦暂停，减少动态效果时完全关闭。

作者页可保留暖纸叙事 surface，但共享同一导航、字体纪律、来源 Inspector 和发布伦理。

## Compatibility and Source Projects

内网入口使用 `http://<LOGWOOD_LAN_IP>:<LOGWOOD_PORT>/`，默认端口为 8177。英文展厅为 `/gallery/room`，带放映的入口为 `/gallery/room?entry=sequence`。PostgreSQL 数据目录和私有上传目录可以分别通过 `LOGWOOD_POSTGRES_DIR` 和 `LOGWOOD_PRIVATE_UPLOAD_DIR` 指定。

- `personal_site`：只迁移作者内容与独特叙事，不迁 Astro、Three/R3F、Motion、Lenis 或独立主题脚本；
- `personal_site_x`：有价值的结构与内容已吸收后，不再作为构建或运行依赖；
- `design-preview`：概念图通过来源、hash 和权利状态进入 Candidate/VisualAsset 流程，未确认权利的资产不能公开发布；
- 旧 Target、App、Review、slug 和路由全部保留兼容，不做一次性破坏性合表。

来源项目在融合完成后可作为只读历史参考或另行归档；删除它们不是本次发布动作。

## Data Safety

- 不删除 migration、数据库 volume、上传目录或历史记录；
- 发布前创建 PostgreSQL custom dump、上传文件归档和代码回滚点，并做独立数据库恢复演练；
- `.env*` 不进入 Docker build context，备份目录权限为 `0700`，备份文件为 `0600`；
- Schema 变更只能先在恢复副本验证；Awesome 只新增 `candidate_interests` 表与索引，不改写现有表行，发布前仍必须完成 dump、恢复副本 `db push` 和表计数对照；
- 部署只重建/重启 Web，数据库与 Nginx 不随应用重启；
- 发布前后对核心表做计数与只读抽样，任何意外差异立即回滚。

## Anti-references

- 不做按热度堆内容的 AI 导航站；
- 不做只收藏正文、没有效果和来源的 Prompt 搬运站；
- 不把 Prompt、工具、App 和视觉稿混成同一种卡片；
- 不把 AI 草稿伪装成人工结论；
- 不把来源或权利未确认的图片直接放进公开目录；
- 不用堆叠解释与假指标的营销式 Hero、玻璃拟态、渐变发光或圆角卡片墙遮挡真实内容；
- 不把“归档”实现成不可恢复的物理删除。

## Success Criteria

- 首页 `ENTER` 进入 `/gallery/room?entry=sequence`；
- 2–3 条同类提示词可在独立 URL 并排比较；
- Gallery 可用同一场景比较至少 30 种视觉语言，复制每种风格配方，并明确区分合成种子与人工验证案例；
- 主库只显示已公开 Skill，草稿与历史 Target.prompt 不混入；
- 新内容默认草稿，AI 归属和人工门禁可审计；
- 历史 URL、数据、评论和上传文件保持可访问；
- 单测、TypeScript、生产构建、桌面/移动真实渲染和发布前后数据对账全部通过。
