# Tetris 项目规范

## 项目规范

### 1. Team Agents 模式

**重要：** 本项目使用 Team Agents 模式进行开发。

- **team lead（本会话）** 负责：需求分析、设计决策、任务分配、进度把控
- **下属 agents** 负责：代码编写、具体实现
- team lead **不直接写代码**，所有代码任务分派给下属 agents

### 2. 开发工作流

1. 任务分解 → 分派给 agents 并行开发
2. agent 完成 → team lead 审查整合
3. 整合完成 → 运行验证命令确认正确性
4. 报告完成

### 3. 构建验证

代码修改完成后，报告完成前必须运行编译/构建验证正确性。

### 4. 目录结构

```
/tetris
├── index.html          # 主入口
├── css/
│   ├── base.css        # 基础布局 + CSS变量定义
│   └── themes/
│       ├── minimalist.css
│       ├── neon.css
│       ├── pixel.css
│       └── glass.css
├── js/
│   ├── main.js         # 游戏入口 + 初始化
│   ├── game.js         # 游戏核心逻辑
│   ├── board.js        # 棋盘渲染
│   ├── pieces.js       # 方块定义 + 旋转逻辑
│   ├── input.js        # 键盘/触屏输入处理
│   ├── audio.js        # 音效 + BGM管理
│   ├── score.js        # 计分 + 难度系统
│   ├── storage.js      # localStorage存档
│   └── ui.js           # 界面切换、菜单、设置
└── assets/
    └── audio/
```

---

## 设计规格

详见：`docs/superpowers/specs/2026-04-10-tetris-design.md`
