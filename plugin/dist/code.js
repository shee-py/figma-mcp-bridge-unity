var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
(function() {
  "use strict";
  const isMixed = (value) => typeof value === "symbol";
  const toHex = (color) => {
    const clamp = (value) => Math.min(255, Math.max(0, Math.round(value * 255)));
    const [r, g, b] = [clamp(color.r), clamp(color.g), clamp(color.b)];
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const serializeGradientStops = (stops) => stops.map((stop) => ({
    color: toHex(stop.color),
    opacity: stop.color.a,
    position: stop.position
  }));
  const serializePaints = (paints) => {
    if (isMixed(paints)) return "mixed";
    if (!paints || !Array.isArray(paints)) return [];
    return paints.filter((paint) => paint.visible !== false).flatMap((paint) => {
      switch (paint.type) {
        case "SOLID":
          return [
            {
              type: "SOLID",
              color: toHex(paint.color),
              opacity: paint.opacity
            }
          ];
        case "GRADIENT_LINEAR":
        case "GRADIENT_RADIAL":
        case "GRADIENT_ANGULAR":
        case "GRADIENT_DIAMOND":
          return [
            {
              type: paint.type,
              gradientStops: serializeGradientStops(paint.gradientStops),
              gradientTransform: paint.gradientTransform,
              opacity: paint.opacity
            }
          ];
        case "IMAGE":
          return [
            {
              type: "IMAGE",
              scaleMode: paint.scaleMode,
              imageHash: paint.imageHash,
              imageTransform: paint.imageTransform,
              opacity: paint.opacity
            }
          ];
        default:
          return [];
      }
    });
  };
  const serializeEffects = (effects) => effects.filter((effect) => effect.visible !== false).flatMap((effect) => {
    switch (effect.type) {
      case "DROP_SHADOW":
      case "INNER_SHADOW":
        return [
          {
            type: effect.type,
            color: toHex(effect.color),
            opacity: effect.color.a,
            offset: effect.offset,
            radius: effect.radius,
            spread: effect.spread,
            blendMode: effect.blendMode
          }
        ];
      case "LAYER_BLUR":
      case "BACKGROUND_BLUR":
        return [{ type: effect.type, radius: effect.radius }];
      default:
        return [];
    }
  });
  const serializeLineHeight = (lineHeight) => {
    if (isMixed(lineHeight)) return "mixed";
    if ("value" in lineHeight) {
      return { value: lineHeight.value, unit: lineHeight.unit };
    }
    return { unit: lineHeight.unit };
  };
  const serializeLetterSpacing = (letterSpacing) => {
    if (isMixed(letterSpacing)) return "mixed";
    return { value: letterSpacing.value, unit: letterSpacing.unit };
  };
  const serializeReaction = (reaction) => {
    const result = {};
    if (reaction.action) {
      const action = reaction.action;
      result.action = { type: action.type };
      if (action.type === "NODE") {
        if (action.destinationId != null) result.action.destinationId = action.destinationId;
        if (action.navigation != null) result.action.navigation = action.navigation;
        if (action.transition != null) result.action.transition = action.transition;
        if ("resetScrollPosition" in action && action.resetScrollPosition != null) result.action.resetScrollPosition = action.resetScrollPosition;
        if ("resetVideoPosition" in action && action.resetVideoPosition != null) result.action.resetVideoPosition = action.resetVideoPosition;
        if ("resetInteractiveComponents" in action && action.resetInteractiveComponents != null) result.action.resetInteractiveComponents = action.resetInteractiveComponents;
        if ("overlayRelativePosition" in action && action.overlayRelativePosition != null) result.action.overlayRelativePosition = action.overlayRelativePosition;
        if ("scrollOffset" in action && action.scrollOffset != null) result.action.scrollOffset = action.scrollOffset;
      } else if (action.type === "NAVIGATE" && action.destinationId) {
        result.action.destinationId = action.destinationId;
        result.action.navigation = action.navigation;
        result.action.transition = action.transition;
      } else if (action.type === "URL" && action.url) {
        result.action.url = action.url;
      } else if (action.type === "BACK") {
        // no extra fields
      } else if (action.type === "CLOSE") {
        // no extra fields
      }
    }
    if (reaction.trigger) {
      const trigger = reaction.trigger;
      result.trigger = { type: trigger.type };
      if (trigger.type === "AFTER_TIMEOUT" && "delay" in trigger) {
        result.trigger.delay = trigger.delay;
      }
      if (trigger.type === "ON_CLICK" || trigger.type === "ON_HOVER" || trigger.type === "ON_PRESS" || trigger.type === "ON_DRAG") {
        // standard triggers, no extra params
      }
    }
    return result;
  };
  const serializeStyledTextRanges = (node) => {
    try {
      const styledText = node.getRangeAllStyledText(0, node.characters.length);
      const ranges = styledText.segments || [];
      if (ranges.length <= 1) return void 0;
      return ranges.map((segment) => {
        const range = { start: segment.start, end: segment.end, style: {} };
        if (segment.style.fontFamily) range.style.fontFamily = segment.style.fontFamily;
        if (segment.style.fontStyle) range.style.fontStyle = segment.style.fontStyle;
        if (segment.style.fontSize) range.style.fontSize = segment.style.fontSize;
        if (segment.style.fontWeight) range.style.fontWeight = segment.style.fontWeight;
        if (segment.style.fills) range.style.fills = serializePaints(segment.style.fills);
        if (segment.style.lineHeight && segment.style.lineHeight.unit !== "AUTO") {
          range.style.lineHeight = serializeLineHeight(segment.style.lineHeight);
        }
        if (segment.style.letterSpacing) {
          range.style.letterSpacing = serializeLetterSpacing(segment.style.letterSpacing);
        }
        if (segment.style.textDecoration && segment.style.textDecoration !== "NONE") {
          range.style.textDecoration = segment.style.textDecoration;
        }
        return range;
      });
    } catch (e) {
      return void 0;
    }
  };
  const serializeComponentProperties = (props) => {
    if (!props) return void 0;
    const result = {};
    for (const [key, prop] of Object.entries(props)) {
      result[key] = {
        type: prop.type,
        value: prop.value,
        preferredValues: prop.preferredValues,
        readonly: prop.inherent
      };
    }
    return Object.keys(result).length > 0 ? result : void 0;
  };
  const getBounds = (node) => {
    if ("x" in node && "y" in node && "width" in node && "height" in node) {
      return {
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height
      };
    }
    return void 0;
  };
  const serializeText = (node, base) => {
    let fontFamily;
    let fontStyle;
    if (typeof node.fontName === "symbol") {
      fontFamily = "mixed";
      fontStyle = "mixed";
    } else if (node.fontName) {
      fontFamily = node.fontName.family;
      fontStyle = node.fontName.style;
    }
    const result = __spreadProps(__spreadValues({}, base), {
      characters: node.characters,
      styles: __spreadProps(__spreadValues({}, base.styles), {
        fontSize: isMixed(node.fontSize) ? "mixed" : node.fontSize,
        fontFamily,
        fontStyle,
        fontWeight: isMixed(node.fontWeight) ? "mixed" : node.fontWeight,
        textDecoration: isMixed(node.textDecoration) ? "mixed" : node.textDecoration,
        lineHeight: serializeLineHeight(node.lineHeight),
        letterSpacing: serializeLetterSpacing(node.letterSpacing),
        textAlignHorizontal: isMixed(node.textAlignHorizontal) ? "mixed" : node.textAlignHorizontal,
        textAlignVertical: isMixed(node.textAlignVertical) ? "mixed" : node.textAlignVertical,
        textAutoResize: node.textAutoResize
      })
    });
    const styledRanges = serializeStyledTextRanges(node);
    if (styledRanges) {
      result.styledTextRanges = styledRanges;
    }
    return result;
  };
  const serializeStyles = (node) => {
    const styles = {};
    if ("opacity" in node) {
      styles.opacity = node.opacity;
    }
    if ("blendMode" in node) {
      styles.blendMode = node.blendMode;
    }
    if ("visible" in node) {
      styles.visible = node.visible;
    }
    if ("fills" in node) {
      styles.fills = serializePaints(node.fills);
    }
    if ("strokes" in node) {
      styles.strokes = serializePaints(node.strokes);
    }
    if ("strokeWeight" in node) {
      styles.strokeWeight = isMixed(node.strokeWeight) ? "mixed" : node.strokeWeight;
    }
    if ("strokeAlign" in node) {
      styles.strokeAlign = node.strokeAlign;
    }
    if ("dashPattern" in node) {
      const pattern = node.dashPattern;
      if (pattern.length > 0) {
        styles.dashPattern = [...pattern];
      }
    }
    if ("effects" in node) {
      const effects = node.effects;
      if (effects.length > 0) {
        styles.effects = serializeEffects(effects);
      }
    }
    if ("cornerRadius" in node) {
      styles.cornerRadius = isMixed(node.cornerRadius) ? "mixed" : node.cornerRadius;
    }
    if ("topLeftRadius" in node) {
      const tl = node.topLeftRadius;
      const tr = node.topRightRadius;
      const br = node.bottomRightRadius;
      const bl = node.bottomLeftRadius;
      if (tl !== tr || tr !== br || br !== bl) {
        styles.cornerRadii = {
          topLeft: tl,
          topRight: tr,
          bottomRight: br,
          bottomLeft: bl
        };
      }
    }
    if ("cornerSmoothing" in node) {
      const smoothing = node.cornerSmoothing;
      if (smoothing > 0) {
        styles.cornerSmoothing = smoothing;
      }
    }
    if ("layoutMode" in node) {
      const mode = node.layoutMode;
      if (mode !== "NONE") {
        styles.autoLayout = {
          direction: mode,
          gap: node.itemSpacing,
          primaryAxisAlign: node.primaryAxisAlignItems,
          counterAxisAlign: node.counterAxisAlignItems,
          primaryAxisSizing: node.primaryAxisSizingMode,
          counterAxisSizing: node.counterAxisSizingMode,
          wrap: "layoutWrap" in node ? node.layoutWrap : void 0,
          counterAxisSpacing: "counterAxisSpacing" in node ? node.counterAxisSpacing : void 0
        };
      }
    }
    if ("paddingLeft" in node) {
      const top = node.paddingTop;
      const right = node.paddingRight;
      const bottom = node.paddingBottom;
      const left = node.paddingLeft;
      if (top > 0 || right > 0 || bottom > 0 || left > 0) {
        styles.padding = { top, right, bottom, left };
      }
    }
    if ("clipsContent" in node) {
      styles.clipsContent = node.clipsContent;
    }
    if ("rotation" in node) {
      const rotation = node.rotation;
      if (rotation !== 0) {
        styles.rotation = rotation;
      }
    }
    if ("constraints" in node) {
      const c = node.constraints;
      styles.constraints = { horizontal: c.horizontal, vertical: c.vertical };
    }
    if ("layoutSizingHorizontal" in node) {
      styles.layoutSizing = {
        horizontal: node.layoutSizingHorizontal,
        vertical: node.layoutSizingVertical
      };
    }
    if ("minWidth" in node && node.minWidth !== null && node.minWidth !== void 0) {
      styles.minWidth = node.minWidth;
    }
    if ("maxWidth" in node && node.maxWidth !== null && node.maxWidth !== void 0) {
      styles.maxWidth = node.maxWidth;
    }
    if ("minHeight" in node && node.minHeight !== null && node.minHeight !== void 0) {
      styles.minHeight = node.minHeight;
    }
    if ("maxHeight" in node && node.maxHeight !== null && node.maxHeight !== void 0) {
      styles.maxHeight = node.maxHeight;
    }
    if ("exportSettings" in node && node.exportSettings && node.exportSettings.length > 0) {
      styles.exportSettings = node.exportSettings.map((s) => ({
        format: s.format,
        suffix: s.suffix,
        constraint: s.constraint
      }));
    }
    return styles;
  };
  const serializeNode = (node) => {
    const base = {
      id: node.id,
      name: node.name,
      type: node.type,
      bounds: getBounds(node),
      styles: serializeStyles(node)
    };
    // Component metadata (COMPONENT / COMPONENT_SET)
    if (node.type === "COMPONENT" || node.type === "COMPONENT_SET") {
      base.componentName = node.name;
      if (node.description) base.description = node.description;
    }
    // Instance metadata
    if (node.type === "INSTANCE") {
      const props = serializeComponentProperties(node.componentProperties);
      if (props) base.componentProperties = props;
      try {
        if (node.mainComponent) {
          base.mainComponent = {
            id: node.mainComponent.id,
            name: node.mainComponent.name,
            type: node.mainComponent.type
          };
        }
      } catch (e) {}
      if (node.overrides && node.overrides.length > 0) {
        base.overrides = node.overrides;
      }
    }
    // WCL UI 绑定标注（sharedPluginData 命名空间 "wcl"，由绑定插件写入）
    try {
      if (typeof node.getSharedPluginDataKeys === "function") {
        const wclKeys = node.getSharedPluginDataKeys("wcl");
        if (wclKeys && wclKeys.length > 0) {
          const wcl = {};
          for (const k of wclKeys) {
            const v = node.getSharedPluginData("wcl", k);
            if (v === "" || v == null) continue;
            try {
              wcl[k] = JSON.parse(v);
            } catch (e) {
              wcl[k] = v;
            }
          }
          if (Object.keys(wcl).length > 0) base.wclBinding = wcl;
        }
      }
    } catch (e) {
    }
    // Prototype reactions
    if ("reactions" in node && node.reactions && node.reactions.length > 0) {
      base.reactions = node.reactions.map(serializeReaction);
    }
    if (node.type === "TEXT") {
      return serializeText(node, base);
    }
    if ("children" in node) {
      return __spreadProps(__spreadValues({}, base), {
        children: node.children.filter((child) => child.visible !== false).map((child) => serializeNode(child))
      });
    }
    return base;
  };
  const getFileKey = () => {
    try {
      if (typeof figma.fileKey === "string" && figma.fileKey) {
        return figma.fileKey;
      }
    } catch (e) {
    }
    return figma.root.name;
  };
  const sendStatus = () => {
    figma.ui.postMessage({
      type: "plugin-status",
      payload: {
        fileName: figma.root.name,
        fileKey: getFileKey(),
        selectionCount: figma.currentPage.selection.length
      }
    });
  };
  const serializeVariableValue = (value) => {
    if (typeof value === "object" && value !== null) {
      if ("type" in value && value.type === "VARIABLE_ALIAS") {
        return { type: "VARIABLE_ALIAS", id: value.id };
      }
      if ("r" in value && "g" in value && "b" in value) {
        const color = value;
        return {
          type: "COLOR",
          r: color.r,
          g: color.g,
          b: color.b,
          a: "a" in color ? color.a : 1
        };
      }
    }
    return value;
  };
  const enrichMainComponentInfo = (node, serialized) => __async(this, null, function* () {
    try {
      if (node.type === "INSTANCE") {
        let main = null;
        try {
          main = node.getMainComponentAsync ? yield node.getMainComponentAsync() : node.mainComponent;
        } catch (e) {
          main = null;
        }
        if (main) {
          let defSource = main;
          if (main.parent && main.parent.type === "COMPONENT_SET") {
            defSource = main.parent;
          }
          let defs = null;
          try {
            defs = defSource.componentPropertyDefinitions;
          } catch (e) {
          }
          serialized.mainComponent = {
            id: main.id,
            name: main.name,
            type: main.type,
            componentSetId: defSource.id !== main.id ? defSource.id : void 0,
            componentSetName: defSource.id !== main.id ? defSource.name : void 0,
            propertyDefinitions: defs || null
          };
        }
      } else if (node.type === "COMPONENT" || node.type === "COMPONENT_SET") {
        let defSource = node;
        if (node.type === "COMPONENT" && node.parent && node.parent.type === "COMPONENT_SET") {
          defSource = node.parent;
        }
        try {
          serialized.componentPropertyDefinitions = defSource.componentPropertyDefinitions;
        } catch (e) {
        }
        if (defSource.id !== node.id) {
          serialized.componentSetId = defSource.id;
          serialized.componentSetName = defSource.name;
        }
      }
    } catch (e) {
    }
    return serialized;
  });
  const handleRequest = (request) => __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
      switch (request.type) {
        case "get_document":
          return {
            type: request.type,
            requestId: request.requestId,
            data: serializeNode(figma.currentPage)
          };
        case "get_selection": {
          const selData = [];
          for (const node of figma.currentPage.selection) {
            const s = serializeNode(node);
            yield enrichMainComponentInfo(node, s);
            selData.push(s);
          }
          return {
            type: request.type,
            requestId: request.requestId,
            data: selData
          };
        }
        case "get_node": {
          const nodeId = request.nodeIds && request.nodeIds[0];
          if (!nodeId) {
            throw new Error("nodeIds is required for get_node");
          }
          const node = yield figma.getNodeByIdAsync(nodeId);
          if (!node || node.type === "DOCUMENT") {
            throw new Error(`Node not found: ${nodeId}`);
          }
          const nodeData = serializeNode(node);
          yield enrichMainComponentInfo(node, nodeData);
          return {
            type: request.type,
            requestId: request.requestId,
            data: nodeData
          };
        }
        case "get_styles": {
          const [paintStyles, textStyles, effectStyles, gridStyles] = yield Promise.all([
            figma.getLocalPaintStylesAsync(),
            figma.getLocalTextStylesAsync(),
            figma.getLocalEffectStylesAsync(),
            figma.getLocalGridStylesAsync()
          ]);
          return {
            type: request.type,
            requestId: request.requestId,
            data: {
              paints: paintStyles.map((style) => ({
                id: style.id,
                name: style.name,
                paints: style.paints
              })),
              text: textStyles.map((style) => ({
                id: style.id,
                name: style.name,
                fontSize: style.fontSize,
                fontName: style.fontName,
                textDecoration: style.textDecoration,
                lineHeight: style.lineHeight,
                letterSpacing: style.letterSpacing
              })),
              effects: effectStyles.map((style) => ({
                id: style.id,
                name: style.name,
                effects: style.effects
              })),
              grids: gridStyles.map((style) => ({
                id: style.id,
                name: style.name,
                layoutGrids: style.layoutGrids
              }))
            }
          };
        }
        case "get_metadata": {
          return {
            type: request.type,
            requestId: request.requestId,
            data: {
              fileName: figma.root.name,
              currentPageId: figma.currentPage.id,
              currentPageName: figma.currentPage.name,
              pageCount: figma.root.children.length,
              pages: figma.root.children.map((page) => ({
                id: page.id,
                name: page.name
              }))
            }
          };
        }
        case "get_design_context": {
          const depth = (_b = (_a = request.params) == null ? void 0 : _a.depth) != null ? _b : 2;
          const serializeWithDepth = (node, currentDepth) => __async(this, null, function* () {
            var _a2, _b2;
            const serialized = serializeNode(node);
            if (currentDepth >= depth && serialized.children) {
              return __spreadProps(__spreadValues({}, serialized), {
                children: void 0,
                childCount: (_b2 = (_a2 = node.children) == null ? void 0 : _a2.filter(
                  (c) => c.visible !== false
                ).length) != null ? _b2 : 0
              });
            }
            if (serialized.children) {
              const childNodes = yield Promise.all(
                serialized.children.map(
                  (child) => figma.getNodeByIdAsync(child.id)
                )
              );
              const serializedChildren = yield Promise.all(
                childNodes.filter(
                  (n) => n !== null && n.type !== "DOCUMENT" && "visible" in n && n.visible !== false
                ).map((n) => serializeWithDepth(n, currentDepth + 1))
              );
              return __spreadProps(__spreadValues({}, serialized), {
                children: serializedChildren
              });
            }
            return serialized;
          });
          const selection = figma.currentPage.selection;
          const contextNodes = selection.length > 0 ? yield Promise.all(
            selection.map((node) => serializeWithDepth(node, 0))
          ) : [
            yield serializeWithDepth(
              figma.currentPage,
              0
            )
          ];
          return {
            type: request.type,
            requestId: request.requestId,
            data: {
              fileName: figma.root.name,
              currentPage: {
                id: figma.currentPage.id,
                name: figma.currentPage.name
              },
              selectionCount: selection.length,
              context: contextNodes
            }
          };
        }
        case "get_variable_defs": {
          const collections = yield figma.variables.getLocalVariableCollectionsAsync();
          const variableData = yield Promise.all(
            collections.map((collection) => __async(this, null, function* () {
              const variables = yield Promise.all(
                collection.variableIds.map(
                  (id) => figma.variables.getVariableByIdAsync(id)
                )
              );
              return {
                id: collection.id,
                name: collection.name,
                modes: collection.modes.map((mode) => ({
                  modeId: mode.modeId,
                  name: mode.name
                })),
                variables: variables.filter((v) => v !== null).map((variable) => ({
                  id: variable.id,
                  name: variable.name,
                  resolvedType: variable.resolvedType,
                  valuesByMode: Object.fromEntries(
                    Object.entries(variable.valuesByMode).map(
                      ([modeId, value]) => [
                        modeId,
                        serializeVariableValue(value)
                      ]
                    )
                  )
                }))
              };
            }))
          );
          return {
            type: request.type,
            requestId: request.requestId,
            data: {
              collections: variableData
            }
          };
        }
        case "get_screenshot": {
          const format = (_d = (_c = request.params) == null ? void 0 : _c.format) != null ? _d : "PNG";
          const scale = (_f = (_e = request.params) == null ? void 0 : _e.scale) != null ? _f : 2;
          let targetNodes;
          if (request.nodeIds && request.nodeIds.length > 0) {
            const nodes = yield Promise.all(
              request.nodeIds.map((id) => figma.getNodeByIdAsync(id))
            );
            targetNodes = nodes.filter(
              (node) => node !== null && node.type !== "DOCUMENT" && node.type !== "PAGE"
            );
          } else {
            targetNodes = [...figma.currentPage.selection];
          }
          if (targetNodes.length === 0) {
            throw new Error(
              "No nodes to export. Select nodes or provide nodeIds."
            );
          }
          const exports$1 = yield Promise.all(
            targetNodes.map((node) => __async(this, null, function* () {
              const settings = format === "SVG" ? { format: "SVG" } : format === "PDF" ? { format: "PDF" } : format === "JPG" ? {
                format: "JPG",
                constraint: { type: "SCALE", value: scale }
              } : {
                format: "PNG",
                constraint: { type: "SCALE", value: scale }
              };
              const bytes = yield node.exportAsync(settings);
              const base64 = figma.base64Encode(bytes);
              return {
                nodeId: node.id,
                nodeName: node.name,
                format,
                base64,
                width: node.width,
                height: node.height
              };
            }))
          );
          return {
            type: request.type,
            requestId: request.requestId,
            data: {
              exports: exports$1
            }
          };
        }
        case "get_components": {
          yield figma.loadAllPagesAsync();
          const componentSets = figma.root.findAllWithCriteria({ types: ["COMPONENT_SET"] });
          const components = figma.root.findAllWithCriteria({ types: ["COMPONENT"] });
          const serializeComponent = (node) => {
            const base = {
              id: node.id,
              name: node.name,
              type: node.type,
              bounds: getBounds(node),
              styles: serializeStyles(node),
              description: node.description || ""
            };
            if (node.type === "COMPONENT") {
              const variants = {};
              if (node.componentProperties) {
                for (const [key, prop] of Object.entries(node.componentProperties)) {
                  variants[key] = { type: prop.type, value: prop.value };
                }
              }
              base.variantProperties = Object.keys(variants).length > 0 ? variants : void 0;
            }
            if ("children" in node) {
              base.children = node.children.filter((child) => child.visible !== false).map((child) => serializeComponent(child));
            }
            return base;
          };
          const resultData = {
            componentSets: componentSets.map((cs) => serializeComponent(cs)),
            components: components.filter((c) => c.parent && c.parent.type !== "COMPONENT_SET").map((c) => serializeComponent(c))
          };
          return {
            type: request.type,
            requestId: request.requestId,
            data: resultData
          };
        }
        case "export_image_assets": {
          const nodeId = (_a = request.nodeIds) == null ? void 0 : _a[0];
          if (!nodeId) throw new Error("nodeId is required for export_image_assets");
          const targetNode = yield figma.getNodeByIdAsync(nodeId);
          if (!targetNode) throw new Error(`Node not found: ${nodeId}`);
          const imageNodes = [];
          const collectImageNodes = (node) => {
            if ("fills" in node && Array.isArray(node.fills)) {
              const hasImageFill = node.fills.some((f) => f.type === "IMAGE" && f.visible !== false);
              if (hasImageFill) {
                imageNodes.push(node);
              }
            }
            if ("children" in node) {
              for (const child of node.children) {
                if (child.visible !== false) collectImageNodes(child);
              }
            }
          };
          collectImageNodes(targetNode);
          const imageAssets = yield Promise.all(
            imageNodes.map((node2) => __async(this, null, function* () {
              const bytes = yield node2.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } });
              return {
                nodeId: node2.id,
                nodeName: node2.name,
                width: node2.width,
                height: node2.height,
                base64: figma.base64Encode(bytes)
              };
            }))
          );
          return {
            type: request.type,
            requestId: request.requestId,
            data: { assets: imageAssets, total: imageAssets.length }
          };
        }
        default:
          throw new Error(`Unknown request type: ${request.type}`);
      }
    } catch (error) {
      return {
        type: request.type,
        requestId: request.requestId,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  });
  figma.showUI(__html__, { width: 320, height: 180 });
  sendStatus();
  figma.on("selectionchange", () => {
    sendStatus();
  });
  figma.ui.onmessage = (message) => __async(this, null, function* () {
    if (message.type === "ui-ready") {
      sendStatus();
      return;
    }
    if (message.type === "server-request") {
      const response = yield handleRequest(message.payload);
      try {
        figma.ui.postMessage(response);
      } catch (err) {
        figma.ui.postMessage({
          type: response.type,
          requestId: response.requestId,
          error: err instanceof Error ? err.message : String(err)
        });
      }
    }
  });
})();
