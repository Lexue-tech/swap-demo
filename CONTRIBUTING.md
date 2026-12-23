# 贡献指南

请使用英文撰写 Pull Request（PR）的标题和描述。

## PR 标题

标题遵循 [约定式提交（Conventional Commits）](https://www.conventionalcommits.org/zh-hans/v1.0.0/) 规范，格式为 `type: description` 或 `type(scope): description`。

- `type` 表示变更类型，常用值有 `feat`、`fix`、`docs`、`refactor`、`test`、`ci` 和 `chore`。
- `scope` 表示变更涉及的模块，可省略。
- `description` 用简短的祈使句概括变更，以动词原形开头。

### 标题示例

- `ci: validate development and production builds`
- `fix(payment): handle already-paid results`
- `docs: clarify pull request title conventions`

## PR 描述

每个 PR 的描述都应包含以下两个部分，保留英文小标题。

### 变更概述（`Summary`）

说明为什么需要这次变更，以及具体改了什么。如有相关 Issue，请附上链接。

### 测试说明（`How did you test this change?`）

说明做了哪些检查以及实际结果。涉及界面调整时，可附上截图或录屏，方便评审者查看效果。如果未测试，请说明原因。
