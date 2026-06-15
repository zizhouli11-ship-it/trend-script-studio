# 协作规范 Contributing

## 分支 Branches

- **主分支：`master`** —— 受保护，不允许直接 push，所有改动通过 Pull Request 合入。
- **开发分支命名：`feature/姓名-日期/功能`**
  - 例：`feature/miaLiu-20260615/fix-button`
  - 姓名用英文/拼音，日期用 `YYYYMMDD`，功能用简短英文短横线描述。

## 工作流 Workflow

```bash
# 1. 从最新的 master 切出开发分支
git checkout master
git pull
git checkout -b feature/yourName-20260616/your-feature

# 2. 开发并提交
git add -A
git commit -m "feat: 描述你的改动"

# 3. 推到远程并发起 PR
git push -u origin feature/yourName-20260616/your-feature
# 然后在 GitHub 上对 master 发起 Pull Request，等待 review 通过后合并
```

## 提交信息 Commit messages

简短前缀 + 说明：`feat:` 新功能、`fix:` 修复、`docs:` 文档、`refactor:` 重构、`chore:` 杂项。
