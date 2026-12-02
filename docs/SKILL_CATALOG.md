# 外部 Skill 参考目录

管理员在 `/awesome/skills/manage` 收录、编辑、按成熟度筛选、标记归档并导出 JSON；这部分没有托管 ZIP，不可通过本站下载或同步。

- 目录记录保存在 `Candidate`（`awesome` + `catalog:skill` 标签）；结构化审计资料按 `awesome-skill.v1` 放在 `rawContent`。创建时默认收录状态，`slug` 创建后不变，旧链接和评分保留。
- 手工更改是以数据库记录为准的。`src/content/awesome-skills.ts` 和 `scripts/sync-awesome-skills.ts` 用于首次导入及补全缺失的种子字段；同步不会覆盖已填写的档案和分类标签。新建条目不会自动反写静态种子。
- “归档”将状态改为 `dropped`，公开目录继续可查并显示 `ARCHIVED`；不删除条目或兴趣评分。受损的结构化数据仍列在管理和导出结果中，但管理表单拒绝覆盖，需要先修复原始记录。
- 管理接口仅允许已登录管理员；写入有格式检查和冲突保护。`?export=1` 导出包含原始资料的 `logwood.skill-catalog.export.v1` JSON，供整理或备份；没有自动导入或执行第三方 Skill 的能力。生产环境还需按既有数据库备份策略保存记录，导出不是自动备份。
