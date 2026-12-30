import {
  Fragment,
  jsxDEV as reactJsxDEV,
} from 'react/jsx-dev-runtime';
import type { JSX } from 'react/jsx-runtime';
import {
  hasPotentialFormulaSubscript,
  parseFormulaSubscripts,
} from '../utils/formulaSubscript';

export { Fragment };
export type { JSX };

const SKIP_TAGS = new Set([
  'textarea',
  'input',
  'script',
  'style',
  'title',
  'option',
]);

const SVG_TEXT_TAGS = new Set(['text', 'tspan']);

function renderHtmlSubscriptNodes(text: string): unknown {
  const segments = parseFormulaSubscripts(text);
  if (!segments) return text;
  const nodes: unknown[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'text') {
      nodes.push(seg.text);
    } else {
      nodes.push(seg.base);
      nodes.push(
        reactJsxDEV(
          'sub',
          {
            className: 'phys-sub',
            children: seg.sub,
          },
          `ps-${i}`,
          false,
          undefined,
          undefined
        )
      );
    }
  }
  return reactJsxDEV(Fragment, { children: nodes }, undefined, true, undefined, undefined);
}

function renderSvgSubscriptNodes(text: string, hasFollowingSibling: boolean): unknown {
  const segments = parseFormulaSubscripts(text);
  if (!segments) return text;
  const nodes: unknown[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'text') {
      nodes.push(seg.text);
    } else {
      nodes.push(seg.base);
      nodes.push(
        reactJsxDEV(
          'tspan',
          {
            fontSize: '72%',
            dy: '0.28em',
            children: seg.sub,
          },
          `ss-${i}`,
          false,
          undefined,
          undefined
        )
      );
      const next = segments[i + 1];
      if (next && next.type === 'text') {
        nodes.push(
          reactJsxDEV(
            'tspan',
            {
              dy: '-0.20em',
              children: next.text,
            },
            `sr-${i}`,
            false,
            undefined,
            undefined
          )
        );
        i++;
      } else if (i < segments.length - 1 || hasFollowingSibling) {
        nodes.push(
          reactJsxDEV(
            'tspan',
            {
              dy: '-0.20em',
              children: '\u200B',
            },
            `sr-${i}`,
            false,
            undefined,
            undefined
          )
        );
      }
    }
  }
  return reactJsxDEV(Fragment, { children: nodes }, undefined, true, undefined, undefined);
}

function transformChildren(children: unknown, isSvgText: boolean): unknown {
  if (typeof children === 'string') {
    if (!hasPotentialFormulaSubscript(children)) return children;
    return isSvgText
      ? renderSvgSubscriptNodes(children, false)
      : renderHtmlSubscriptNodes(children);
  }

  if (Array.isArray(children)) {
    let changed = false;
    const out = new Array(children.length);
    for (let i = 0; i < children.length; i++) {
      const item = children[i];
      if (typeof item === 'string' && hasPotentialFormulaSubscript(item)) {
        const hasFollowing = i < children.length - 1;
        const transformed = isSvgText
          ? renderSvgSubscriptNodes(item, hasFollowing)
          : renderHtmlSubscriptNodes(item);
        if (transformed !== item) {
          changed = true;
        }
        out[i] = transformed;
      } else {
        out[i] = item;
      }
    }
    return changed ? out : children;
  }

  return children;
}

function maybeTransformProps(type: unknown, props: Record<string, unknown> | null): Record<string, unknown> | null {
  if (typeof type !== 'string' || !props || props.children === undefined) {
    return props;
  }
  if (SKIP_TAGS.has(type) || props['data-no-subscript']) {
    return props;
  }

  const isSvgText = SVG_TEXT_TAGS.has(type);
  const nextChildren = transformChildren(props.children, isSvgText);
  if (nextChildren === props.children) {
    return props;
  }
  return { ...props, children: nextChildren };
}

export function jsxDEV(
  type: any,
  props: any,
  key?: any,
  isStaticChildren?: boolean,
  source?: any,
  self?: any
) {
  return reactJsxDEV(
    type,
    maybeTransformProps(type, props),
    key,
    Boolean(isStaticChildren),
    source,
    self
  );
}
