import { fromHtml } from 'hast-util-from-html';
import { visit } from 'unist-util-visit';

const text = node => {
  if (!node) return undefined;
  const values = [];
  visit(node, 'text', child => { values.push(child.value); });
  return values.join('');
};

export function readSourceSections(html) {
  const sections = [];
  visit(fromHtml(html), 'element', section => {
    if (section.tagName !== 'section') return;
    const element = tag => section.children.find(node => node.type === 'element' && node.tagName === tag);
    const name = text(element('h2'));
    if (name !== 'Abstract' && name !== 'Preface') return;
    const link = element('a');
    sections.push({
      name,
      text: text(element('blockquote')),
      href: link?.properties.href,
      embedUrl: element('iframe')?.properties.src,
      linkLabel: text(link),
    });
  });
  return sections;
}
