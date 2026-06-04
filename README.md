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
