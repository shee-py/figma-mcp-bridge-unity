# 改动说明 (Modifications)

本仓库派生自 [gethopp/figma-mcp-bridge](https://github.com/gethopp/figma-mcp-bridge)（MIT License, © GETHOPP LTD），
为《维常链》Unity 项目做了定制增强。所有改动集中在插件端 `plugin/dist/code.js` 的 `serializeNode` / 请求处理逻辑。

## 1. 主组件 (main component) 解析

`get_node` / `get_selection` 在遇到 `INSTANCE` 时，自动用异步 `getMainComponentAsync()`
（适配 `documentAccess: "dynamic-page"`）解析其主组件，并附带返回：

- `mainComponent.id` / `name` / `type`
- `mainComponent.componentSetId` / `componentSetName`（若主组件属于某个 Component Set）
- `mainComponent.propertyDefinitions`：**完整的组件属性定义**（含 `type` / `defaultValue` / `variantOptions`）

对 `COMPONENT` / `COMPONENT_SET` 节点本身也会返回 `componentPropertyDefinitions`。

> 解决了原版只能从实例读到已赋值的 `componentProperties`、无法获取主组件全部属性定义的问题
>（等价于「Go to main component」+ 读属性表，全自动）。

## 2. 自定义 UI 绑定标注 (sharedPluginData) 读取

`serializeNode` 会读取命名空间 `"wcl"` 下的 `sharedPluginData`，作为节点的 `wclBinding` 字段返回。

这些绑定由配套的「维常链 UI 绑定标注」Figma 插件写入，用于声明「该 UI 节点对应哪个游戏数据字段」，
使 AI 能据此自动到策划表/工程取数并打包。绑定值为 JSON，结构示例：

```jsonc
{ "kind": "field", "field": "node.hp", "fmt": "pair", "pairMax": "node.hpMax" }
```

## 维护提示

改动写在编译产物 `plugin/dist/code.js` 中。通过 `npx @gethopp/figma-mcp-bridge` 更新插件版本时，
该文件可能被覆盖，需要重新套用以上两处增强。
