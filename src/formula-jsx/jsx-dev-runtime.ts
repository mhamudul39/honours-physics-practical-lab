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
  'pre',
]);

const SVG_TEXT_TAGS = new Set(['text', 'tspan']);

function renderHtmlFormulaNodes(text: string, depth = 0): unknown {
  const segments = parseFormulaSubscripts(text);
  if (!segments) return text;
  const nodes: unknown[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'text') {
      nodes.push(seg.text);
    } else if (seg.type === 'sub') {
      nodes.push(seg.base);
      nodes.push(
        reactJsxDEV(
          'sub',
          {
            className: 'phys-sub',
            children: seg.sub,
          },
          `ps-${depth}-${i}`,
          false,
          undefined,
          undefined
        )
      );
    } else if (seg.type === 'sup') {
      if (seg.base) nodes.push(seg.base);
      const supChildren =
        depth < 1 && hasPotentialFormulaSubscript(seg.sup)
          ? renderHtmlFormulaNodes(seg.sup, depth + 1)
          : seg.sup;
      nodes.push(
        reactJsxDEV(
          'sup',
          {
            className: 'phys-sup',
            children: supChildren,
          },
          `pp-${depth}-${i}`,
          false,
          undefined,
          undefined
        )
      );
    } else if (seg.type === 'sci') {
      nodes.push(`${seg.mantissa} × 10`);
      nodes.push(
        reactJsxDEV(
          'sup',
          {
            className: 'phys-sup',
            children: seg.exp,
          },
          `pe-${depth}-${i}`,
          false,
          undefined,
          undefined
        )
      );
    }
  }
  return reactJsxDEV(Fragment, { children: nodes }, undefined, true, undefined, undefined);
}

function renderSvgFormulaNodes(text: string, hasFollowingSibling: boolean): unknown {
  const segments = parseFormulaSubscripts(text);
  if (!segments) return text;
  const nodes: unknown[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'text') {
      nodes.push(seg.text);
    } else if (seg.type === 'sub') {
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
    } else if (seg.type === 'sup' || seg.type === 'sci') {
      const prefix = seg.type === 'sci' ? `${seg.mantissa} × 10` : seg.base;
      const expText = seg.type === 'sci' ? seg.exp : seg.sup;
      if (prefix) nodes.push(prefix);
      nodes.push(
        reactJsxDEV(
          'tspan',
          {
            fontSize: '72%',
            dy: '-0.36em',
            children: expText,
          },
          `sp-${i}`,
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
              dy: '0.26em',
              children: next.text,
            },
            `spr-${i}`,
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
              dy: '0.26em',
              children: '\u200B',
            },
            `spr-${i}`,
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
      ? renderSvgFormulaNodes(children, false)
      : renderHtmlFormulaNodes(children);
  }

  if (Array.isArray(children)) {
    let changed = false;
    const out: unknown[] = [];
    let i = 0;
    while (i < children.length) {
      const item = children[i];
      if (typeof item === 'string' || typeof item === 'number') {
        let merged = String(item);
        let j = i + 1;
        while (
          j < children.length &&
          (typeof children[j] === 'string' || typeof children[j] === 'number')
        ) {
          merged += String(children[j]);
          j++;
        }
        const hasFollowing = j < children.length;
        if (hasPotentialFormulaSubscript(merged)) {
          const transformed = isSvgText
            ? renderSvgFormulaNodes(merged, hasFollowing)
            : renderHtmlFormulaNodes(merged);
          if (transformed !== merged) {
            changed = true;
            out.push(transformed);
            i = j;
            continue;
          }
        }
        for (let k = i; k < j; k++) {
          out.push(children[k]);
        }
        i = j;
      } else {
        out.push(item);
        i++;
      }
    }
    return changed ? out : children;
  }

  return children;
}

function maybeTransformProps(
  type: unknown,
  props: Record<string, unknown> | null
): Record<string, unknown> | null {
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
