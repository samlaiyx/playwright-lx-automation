# Playwright 自动化测试项目

## 项目简介

本项目使用 Playwright 自动化测试框架，实现以下功能：
1. 自动登录到开发环境系统
2. 导航到商品页面
3. 提取并返回当前页码和商品总数

## 技术栈

- **Playwright**: ^1.42.0 - 端到端测试框架
- **TypeScript**: ^5.3.0 - 类型安全的 JavaScript
- **Node.js**: 建议使用 v18 或更高版本

## 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

## 安装步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 安装 Playwright 浏览器

```bash
npx playwright install chromium
```

如果需要安装所有浏览器（可选）：

```bash
npx playwright install
```

## 运行测试

### 方式1: 标准测试（无头模式）

```bash
npm test
```

### 方式2: 有头模式（可以看到浏览器操作）

```bash
npm run test:headed
```

**推荐首次运行使用此模式**，可以直观看到测试执行过程。

### 方式3: 调试模式

```bash
npm run test:debug
```

此模式会打开 Playwright Inspector，可以逐步执行测试。

### 方式4: 查看测试报告

```bash
npm run test:report
```

测试完成后会自动生成 HTML 报告，使用此命令可以在浏览器中查看详细报告。

## 测试用例说明

### 测试文件位置

`tests/login-and-products.spec.ts`

### 测试流程

1. **登录阶段**
   - 访问登录页: `http://yuhu-platform-dev.shushangyun.com:12880/user/login`
   - 输入账号: `18800000001`
   - 输入密码: `888888`
   - 点击登录按钮
   - 等待登录成功

2. **商品页阶段**
   - 导航到商品页: `http://yuhu-platform-dev.shushangyun.com:12880/commodityAbility/commodity/products`
   - 等待页面加载完成
   - 提取当前页码
   - 提取商品总数

3. **验证阶段**
   - 验证页码 > 0
   - 验证总数 >= 0
   - 输出结果到控制台

## 预期输出

测试成功后，控制台会显示类似以下内容：

```
========== 开始测试 ==========

步骤1: 执行登录...
✓ 使用选择器填充用户名: input[type="text"]
✓ 使用选择器填充密码: input[type="password"]
✓ 使用选择器点击登录: button[type="submit"]
✓ 登录成功

步骤2: 导航到商品页面...
✓ 商品表格加载完成

步骤3: 提取商品页信息...
✓ 从 Ant Design 分页获取页码: 1
✓ 从 Ant Design 获取总数: 150

========== 测试结果 ==========
商品页面信息:
- 当前页码: 1
- 商品总数: 150
==============================

✓ 测试通过！
```

## 项目结构

```
playwright-lx/
├── package.json                    # 项目配置和依赖
├── playwright.config.ts            # Playwright 配置
├── tsconfig.json                   # TypeScript 配置
├── .gitignore                      # Git 忽略文件
├── README.md                       # 本文档
├── tests/
│   └── login-and-products.spec.ts  # 主测试文件
└── pages/
    ├── LoginPage.ts                # 登录页面对象模型
    └── ProductsPage.ts             # 商品页面对象模型
```

## 故障排查

### 问题1: 无法找到用户名/密码输入框

**原因**: 页面结构可能发生变化，选择器不匹配。

**解决方案**:
1. 使用 Playwright Inspector 查看页面元素：
   ```bash
   npx playwright codegen http://yuhu-platform-dev.shushangyun.com:12880/user/login
   ```
2. 更新 `pages/LoginPage.ts` 中的选择器数组

### 问题2: 无法获取页码或总数

**原因**: 分页组件使用了不同的 UI 框架或自定义实现。

**解决方案**:
1. 在测试中添加调试代码：
   ```typescript
   await page.pause(); // 暂停测试，手动检查页面
   ```
2. 使用浏览器开发者工具查看分页元素的 class 和结构
3. 更新 `pages/ProductsPage.ts` 中的选择器策略

### 问题3: 登录后跳转失败

**原因**: 登录成功后的 URL 模式不匹配。

**解决方案**:
1. 检查登录成功后的实际 URL
2. 修改 `pages/LoginPage.ts` 中的 `waitForURL` 正则表达式

### 问题4: 测试超时

**原因**: 网络慢或页面加载时间长。

**解决方案**:
1. 增加 `playwright.config.ts` 中的超时时间：
   ```typescript
   timeout: 90000, // 增加到 90 秒
   ```
2. 或在特定步骤增加超时：
   ```typescript
   await page.waitForSelector('selector', { timeout: 60000 });
   ```

### 问题5: 浏览器安装失败

**解决方案**:
```bash
# 使用国内镜像
set PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright/
npx playwright install chromium
```

## 选择器更新指南

如果页面结构发生变化，需要更新选择器：

### 登录页选择器 (LoginPage.ts)

```typescript
// 用户名输入框
const selectors = [
  'input[type="text"]',           // 通用文本输入
  'input[name="username"]',       // name 属性
  'input[placeholder*="手机"]',   // placeholder 包含"手机"
  // 添加新的选择器...
];
```

### 商品页选择器 (ProductsPage.ts)

```typescript
// 页码选择器
'.ant-pagination-item-active'     // Ant Design
'.el-pagination .active'          // Element UI
// 添加新的选择器...

// 总数选择器
'.ant-pagination-total-text'      // Ant Design
'.el-pagination__total'           // Element UI
// 添加新的选择器...
```

## 高级用法

### 使用 Playwright Inspector 调试

```bash
npx playwright test --debug
```

### 生成测试代码

```bash
npx playwright codegen http://yuhu-platform-dev.shushangyun.com:12880
```

### 查看测试追踪

```bash
npx playwright show-trace trace.zip
```

## 注意事项

1. 测试账号密码已硬编码在测试文件中，生产环境建议使用环境变量
2. 默认使用 Chromium 浏览器，可在 `playwright.config.ts` 中配置其他浏览器
3. 失败时会自动截图，保存在 `test-results` 目录
4. 测试报告保存在 `playwright-report` 目录

## 联系支持

如遇到问题，请检查：
1. Node.js 版本是否符合要求
2. 依赖是否正确安装
3. 浏览器是否成功安装
4. 网络连接是否正常

## 许可证

ISC
