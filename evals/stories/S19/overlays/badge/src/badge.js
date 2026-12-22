// A status badge drawn as SVG, like the ones at the top of a README: a grey
// label box on the left and a coloured value box on the right.

const fontSize = 11;
// Verdana at 11px averages about 6.5px a character.
const charWidth = 6.5;
const padding = 10;

/**
 * Draw a badge.
 *
 * @param {string} label  the grey left-hand text, such as "coverage"
 * @param {string} value  the coloured right-hand text, such as "94%"
 * @param {string} [color]  the value box's fill
 * @returns {string} the SVG
 */
export function badge(label, value, color = '#4c1') {
  const labelWidth = Math.round(label.length * 4 + padding);
  const valueWidth = Math.round(value.length * charWidth + padding);
  const width = labelWidth + valueWidth;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label}: ${value}">`,
    `  <rect width="${labelWidth}" height="20" fill="#555"/>`,
    `  <rect x="${labelWidth}" width="${valueWidth}" height="20" fill="${color}"/>`,
    `  <g fill="#fff" font-family="Verdana,sans-serif" font-size="${fontSize}">`,
    `    <text x="${padding / 2}" y="14">${label}</text>`,
    `    <text x="${labelWidth + padding / 2}" y="14">${value}</text>`,
    '  </g>',
    '</svg>',
  ].join('\n');
}
