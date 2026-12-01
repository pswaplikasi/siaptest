import JSZip from 'jszip';

/**
 * Extracts paragraphs and tables from a .docx File in the browser.
 * Preserves exact column alignment (including merged cells) as pipe-delimited rows
 * (`| col1 | col2 | ... |`) so parseKisiKisiText can carry forward merged values accurately.
 */
export async function extractTextFromDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) return '';

  const xmlText = await docXmlFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  const body = xmlDoc.getElementsByTagNameNS('*', 'body')[0];
  if (!body) return '';

  const outputLines: string[] = [];

  const getParagraphText = (pNode: Element): string => {
    const tNodes = pNode.getElementsByTagNameNS('*', 't');
    let text = '';
    for (let i = 0; i < tNodes.length; i++) {
      text += tNodes[i].textContent ?? '';
    }
    return text.replace(/\s+/g, ' ').trim();
  };

  for (let i = 0; i < body.children.length; i++) {
    const child = body.children[i];
    const localName = child.localName;

    if (localName === 'p') {
      const line = getParagraphText(child);
      if (line) outputLines.push(line);
    } else if (localName === 'tbl') {
      // Only direct row children of this table
      const rows = Array.from(child.children).filter((el) => el.localName === 'tr');
      for (const row of rows) {
        const cells = Array.from(row.children).filter((el) => el.localName === 'tc');
        const cellTexts: string[] = [];
        for (const cell of cells) {
          const pList = Array.from(cell.children).filter((el) => el.localName === 'p');
          const pTexts: string[] = [];
          for (const pNode of pList) {
            const pt = getParagraphText(pNode);
            if (pt) pTexts.push(pt);
          }
          const val = pTexts.join(' ').replace(/\|/g, '/').trim();
          cellTexts.push(val);
        }
        if (cellTexts.some((t) => t.length > 0)) {
          outputLines.push(`| ${cellTexts.join(' | ')} |`);
        }
      }
    }
  }

  return outputLines.join('\n');
}
