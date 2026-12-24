---
title: JSON Schema Form
description: Render a JSON Schema into a real ew-solid-ui form using the library widgets and templates
---

`JsonSchemaForm` renders a JSON Schema into a real ew-solid-ui form: widgets are the library
`InputField` / `TextareaField` / `NumberInput` / `Select` / `Checkbox` / `Switch`, templates reuse
`Button` and `Alert`, with no rjsf or React runtime.

> Supported: scalars and enum, nested object, array (add / remove / move), required,
> minLength / maxLength / pattern, minimum / maximum, minItems / maxItems, email / date / textarea
> formats, plus `uiSchema` / `uiOrder` overrides.

## 01 Basic usage

Scalars, enums, textareas and booleans map to library components; after submit either `onError` or
`onSubmit` fires depending on validation.

The form on the original page is interactive and cannot be reproduced in Markdown; open the
[online demo](https://ew-solid-ui.github.io/ew-solid-ui/#/en/json-schema-form) to try it.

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

## 02 Objects and arrays

Nested objects render as fieldsets, array items group into dashed cards with add / remove / move
buttons, and `uiOrder` reorders fields.

The form on the original page is interactive and cannot be reproduced in Markdown; open the
[online demo](https://ew-solid-ui.github.io/ew-solid-ui/#/en/json-schema-form) to try it.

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

## 03 Validation

Required, length, range, pattern and email rules live in the schema; after the first submit an error
summary and field messages appear, and `liveValidate` switches to validating on input.

The form on the original page is interactive and cannot be reproduced in Markdown; open the
[online demo](https://ew-solid-ui.github.io/ew-solid-ui/#/en/json-schema-form) to try it.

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

## 04 uiSchema overrides

Override titles, placeholders, widget types and help text through `uiSchema` without touching the
schema; empty entries fall back to inference.

The form on the original page is interactive and cannot be reproduced in Markdown; open the
[online demo](https://ew-solid-ui.github.io/ew-solid-ui/#/en/json-schema-form) to try it.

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

| Prop | Type | Description |
| --- | --- | --- |
| `schema` | `JsonSchema` | JSON Schema model |
| `uiSchema` | `JsonSchemaUiSchema` | Per-field title, placeholder, widget and help |
| `uiOrder` | `Record<string, string[]>` | Field order per object path (empty string for root) |
| `defaultFormData / formData` | `Record<string, unknown>` | Uncontrolled initial data / controlled data |
| `onChange / onSubmit / onError / onReset` | `Function` | Data, submit, error and reset callbacks |
| `liveValidate` | `boolean` | Validate on input; defaults to validating after the first submit |
| `showErrorList / showActions` | `boolean` | Top error summary / footer actions |
| `columns` | `number` | Grid columns; objects and arrays span the full row |
| `disabled` | `boolean` | Disable every control and action |

> Every control and container references `--ew-*` tokens, so switching the theme re-skins the form;
> for bespoke layouts you can still drop back to `ProForm`.
