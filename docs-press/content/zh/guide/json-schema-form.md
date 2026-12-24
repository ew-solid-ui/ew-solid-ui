---
title: JSON Schema 表单
description: 把 JSON Schema 直接渲染成使用组件库控件与模板的 ew-solid-ui 表单
---

`JsonSchemaForm` 把 JSON Schema 直接渲染成 ew-solid-ui 表单：控件是库内真实的 `InputField` /
`TextareaField` / `NumberInput` / `Select` / `Checkbox` / `Switch`，模板复用 `Button` 与 `Alert`，
不依赖 rjsf 或 React 运行时。

> 支持范围：标量与 enum、嵌套 object、array（新增 / 删除 / 排序）、required、
> minLength / maxLength / pattern、minimum / maximum、minItems / maxItems、
> email / date / textarea 格式，以及 `uiSchema` / `uiOrder` 覆盖。

## 01 基础用法

标量、枚举、文本域与布尔开关都直接落到库内组件；提交后 `onError` / `onSubmit` 按校验结果二选一触发。

原页面上的表单是可交互的，Markdown 无法复现，请打开
[在线演示](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/json-schema-form) 体验。

```json
{
  "type": "object",
  "required": ["name", "email"],
  "properties": {
    "name": { "type": "string", "title": "Name" },
    "email": { "type": "string", "title": "Email", "format": "email" },
    "role": {
      "type": "string",
      "title": "Role",
      "enum": ["developer", "designer"],
      "enumNames": ["Developer", "Designer"]
    },
    "subscribe": { "type": "boolean", "title": "Newsletter", "default": true },
    "bio": { "type": "string", "title": "Bio", "format": "textarea" }
  }
}
```

```tsx
<JsonSchemaForm schema={schema} onSubmit={data => save(data)} />
```

## 02 对象与数组

嵌套对象渲染为 fieldset，数组项以虚线卡片分组，并自带新增 / 删除 / 上移下移按钮；`uiOrder` 可调整字段顺序。

原页面上的表单是可交互的，Markdown 无法复现，请打开
[在线演示](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/json-schema-form) 体验。

```json
{
  "type": "object",
  "properties": {
    "address": {
      "type": "object",
      "title": "Address",
      "required": ["city"],
      "properties": {
        "city": { "type": "string", "title": "City" },
        "zip": { "type": "string", "title": "ZIP", "pattern": "^\\d{5,6}$" }
      }
    },
    "tags": { "type": "array", "title": "Tags", "items": { "type": "string" }, "minItems": 1 }
  }
}
```

```tsx
<JsonSchemaForm
  schema={schema}
  uiOrder={{ '': ['tags', 'address'] }}
  onSubmit={data => save(data)}
/>
```

## 03 校验

必填、长度、范围、正则与邮箱规则直接写在 schema 中；首次提交后出现错误汇总与字段级提示，
`liveValidate` 可切换为输入即校验。

原页面上的表单是可交互的，Markdown 无法复现，请打开
[在线演示](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/json-schema-form) 体验。

```json
{
  "type": "object",
  "required": ["email"],
  "properties": {
    "email": { "type": "string", "title": "Email", "format": "email" },
    "age": { "type": "integer", "title": "Age", "minimum": 18, "maximum": 120 }
  }
}
```

```tsx
<JsonSchemaForm
  schema={schema}
  liveValidate={false}   // 首次提交后校验；设为 true 则输入即校验
  onError={errors => console.log(errors)}
/>
```

## 04 uiSchema 覆盖

不改 schema，只通过 `uiSchema` 覆盖标题、占位、控件类型与帮助文案；留空时会自动按 schema 推断控件。

原页面上的表单是可交互的，Markdown 无法复现，请打开
[在线演示](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/json-schema-form) 体验。

```json
{
  "name": { "ui:title": "Full name", "ui:placeholder": "Ada Lovelace" },
  "bio": { "ui:widget": "textarea", "ui:help": "Markdown is supported." },
  "role": { "ui:widget": "select" },
  "subscribe": { "ui:widget": "switch" }
}
```

```tsx
<JsonSchemaForm schema={schema} uiSchema={uiSchema} uiOrder={{ '': ['name', 'role', 'bio'] }} />
```

## 05 API

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `schema` | `JsonSchema` | JSON Schema 数据模型 |
| `uiSchema` | `JsonSchemaUiSchema` | 按字段覆盖标题 / 占位 / 控件 / 帮助 |
| `uiOrder` | `Record<string, string[]>` | 对象字段顺序，key 为对象路径（根对象为空字符串） |
| `defaultFormData / formData` | `Record<string, unknown>` | 非受控初始值 / 受控数据 |
| `onChange / onSubmit / onError / onReset` | `Function` | 数据、提交、校验失败与重置回调 |
| `liveValidate` | `boolean` | 输入即校验；默认首次提交后校验 |
| `showErrorList / showActions` | `boolean` | 顶部错误汇总 / 底部操作区 |
| `columns` | `number` | 栅格列数，对象与数组自动占满整行 |
| `disabled` | `boolean` | 禁用全部控件与操作 |

> 所有控件与容器样式只引用 `--ew-*` 令牌，切换主题时表单会同步换肤；复杂场景仍可退回 `ProForm` 手写字段。
