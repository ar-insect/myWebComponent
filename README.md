# My Web Component

基于 `Vue 3 + TypeScript + Vite` 的 `Web Component` 项目模板，已内置以下能力：

- `Vue Custom Element` 构建模式
- `TypeScript` 与自定义装饰器支持
- `ESLint 9` + `eslint.config.ts`
- `SCSS` + `PostCSS` + `autoprefixer`
- `Fetch`、`Cookie`、`Storage` 工具类
- `Vite` 环境变量与类型声明

适合用于：

- 封装独立可复用的前端组件
- 以 `Web Component` 形式嵌入任意宿主系统
- 快速搭建带工具层和装饰器能力的基础项目

## 技术栈

- `Vue 3`
- `TypeScript`
- `Vite 6`
- `ESLint 9`
- `Sass`
- `PostCSS`

## 项目特性

- **Web Component 模式**：通过 `defineCustomElement()` 注册自定义元素
- **装饰器支持**：已启用 `experimentalDecorators`
- **样式体系**：支持 `scss`、全局变量注入、`autoprefixer`
- **请求能力**：内置 `FetchClient` 和基于环境变量的默认 `request`
- **存储能力**：内置 `cookie`、`localStorage`、`sessionStorage`
- **环境变量**：内置 `.env`、`.env.development`、`.env.production`

## 快速开始

```bash
npm install
npm run dev
```

常用命令：

```bash
npm run dev
npm run build
npm run preview
npm run type-check
npm run lint
npm run lint:fix
```

## 打包结果

项目以库模式构建，入口位于 `src/main.ts`，产物默认输出为：

```bash
dist/my-web-component.js
```

## Web Component 注册方式

入口文件位于 [main.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/main.ts#L1-L10)：

```ts
import { defineCustomElement } from 'vue'
import MyGreetingElement from './MyGreeting.ce.vue'

const MyGreeting = defineCustomElement(MyGreetingElement)

if (!customElements.get('my-greeting')) {
  customElements.define('my-greeting', MyGreeting)
}
```

页面中可直接使用：

```html
<my-greeting name="Vue Web Component"></my-greeting>
```

## 目录结构

```text
myWebComponent
├── src
│   ├── decorators        # 装饰器能力
│   ├── styles            # 全局 SCSS 变量
│   ├── utils             # 请求、Cookie、Storage 工具
│   ├── MyGreeting.ce.vue # Web Component 示例组件
│   ├── main.ts           # 自定义元素注册入口
│   └── vite-env.d.ts     # Vite 环境变量类型声明
├── .env
├── .env.development
├── .env.production
├── eslint.config.ts
├── postcss.config.js
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 架构说明

### 1. 组件层

- 示例组件位于 [MyGreeting.ce.vue](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/MyGreeting.ce.vue)
- 使用 `<script setup lang="ts">` 编写
- 使用 `<style lang="scss">` 编写组件样式
- 最终由 `defineCustomElement()` 转换成浏览器原生自定义元素

### 2. 装饰器层

装饰器统一导出位于 [decorators/index.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/decorators/index.ts#L1-L7)。

当前已实现：

- `@Catch`：自动捕获同步/异步异常
- `@debounce`：方法防抖
- `@Loading`：自动切换加载状态
- `@measureTime`：统计方法耗时
- `@Retry`：失败自动重试
- `@Throttle`：高频调用节流
- `@sealed`：类密封
- `@logInvocation`：方法调用日志

示例服务位于 [counter-service.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/decorators/counter-service.ts)。

### 3. 工具层

工具统一导出位于 [utils/index.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/index.ts#L1-L16)。

当前包含：

- **请求工具**
  - [fetch.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/fetch.ts)
  - [request.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/request.ts)
- **Cookie 工具**
  - [cookie.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/cookie.ts)
- **Storage 工具**
  - [storage.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/storage.ts)

### 4. 配置层

- [vite.config.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/vite.config.ts#L1-L21)：Vite 构建、Vue Custom Element、SCSS 预处理配置
- [eslint.config.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/eslint.config.ts)：ESLint Flat Config
- [tsconfig.json](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/tsconfig.json)：TypeScript 与装饰器支持配置
- [postcss.config.js](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/postcss.config.js#L1-L5)：PostCSS 配置

## 环境变量

项目已内置以下环境变量：

- `VITE_APP_TITLE`
- `VITE_API_BASE_URL`
- `VITE_API_TIMEOUT`
- `VITE_ENABLE_MOCK`

类型声明位于 [vite-env.d.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/vite-env.d.ts#L1-L23)。

使用方式：

```ts
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
const apiTimeout = Number(import.meta.env.VITE_API_TIMEOUT)
const enableMock = import.meta.env.VITE_ENABLE_MOCK === 'true'
```

## 样式体系

项目已支持：

- `scss`
- `PostCSS`
- `autoprefixer`
- 全局 SCSS 变量自动注入

全局变量文件位于 [src/styles/_variables.scss](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/styles/_variables.scss#L1-L9)。

在任何 `Vue SFC` 中都可以直接使用：

```scss
<style lang="scss">
.button {
  border-radius: $radius-pill;
  background: $color-primary;

  &:hover {
    background: $color-primary-hover;
  }
}
</style>
```

## 请求工具说明

### 1. FetchClient

[fetch.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/fetch.ts#L157-L235) 提供通用请求能力：

- `baseURL`
- `timeout`
- `params`
- 自动 `JSON body`
- 自动解析 `json / text / blob`
- 非 `2xx` 抛出 `FetchClientError`

示例：

```ts
import { FetchClient } from './utils'

const api = new FetchClient({
  baseURL: 'https://api.example.com',
  timeout: 5000
})

const user = await api.get('/users/1')
```

### 2. 默认 request 单例

[request.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/src/utils/request.ts#L1-L25) 已基于环境变量创建默认请求实例。

示例：

```ts
import { request, requestConfig } from './utils'

const data = await request.get('/users')
console.log(requestConfig.apiBaseURL)
```

## Cookie 与 Storage 工具

### Cookie

```ts
import { cookie } from './utils'

cookie.set('token', 'abc123', { maxAge: 3600, sameSite: 'Lax' })
const token = cookie.get('token')
cookie.remove('token')
```

### Storage

```ts
import { localStorageManager, sessionStorageManager, StorageManager } from './utils'

localStorageManager.set('user', { id: 1, name: 'Tom' })
const user = localStorageManager.get<{ id: number; name: string }>('user')

sessionStorageManager.set('step', 2)
const step = sessionStorageManager.getNumber('step')

const appStorage = new StorageManager({
  type: 'local',
  namespace: 'my-app'
})
```

## ESLint 说明

项目使用 `ESLint 9 Flat Config`，配置文件位于 [eslint.config.ts](file:///Users/mac/Documents/Vue3_Projects/myWebComponent/eslint.config.ts)。

已支持：

- `Vue 3`
- `TypeScript`
- `.vue` 单文件组件
- `eslint.config.ts`

## 当前示例说明

示例组件 `my-greeting` 已展示以下能力：

- `Web Component` 注册与使用
- `CounterService` 装饰器调用
- `SCSS` 样式编写
- 响应式状态更新
- 防抖同步计数展示

## 后续可扩展方向

- 增加请求拦截器
- 增加业务错误码统一处理
- 增加主题系统和暗黑模式
- 增加全局样式入口 `src/styles/index.scss`
- 增加单元测试与组件测试
- 增加 CI/CD 与发布脚本

## 说明

- 本项目当前是一个可直接二次开发的基础模板
- 如果继续扩展，建议保持“组件层 / 装饰器层 / 工具层 / 配置层”的目录职责划分
