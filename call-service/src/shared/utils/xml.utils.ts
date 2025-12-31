import { parseString } from 'xml2js';

const escapeXml = (str: string) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

type ToXML = {
  data: Record<string, any> | Record<string, any>[];
  nodeName?: string;
  addHeader?: boolean;
};

export const toXml = ({
  data,
  nodeName = 'xml',
  addHeader = false,
}: ToXML): string => {
  const arr = [data];

  const xmlArr = arr.map((obj) => {
    let currentTag = nodeName;
    let text = '';
    const attributeList = [];
    const nestedNodes = [];

    for (const key in obj) {
      // @ts-ignore
      const val = obj[key];

      if (key === '#text') {
        text = escapeXml(val);
      } else if (key === '#tag') {
        currentTag = val;
      } else if (typeof val === 'object') {
        if (Array.isArray(val)) {
          val.forEach((item) =>
            nestedNodes.push(toXml({ data: item, nodeName: key }))
          );
        } else {
          nestedNodes.push(toXml({ data: val, nodeName: key }));
        }
      } else {
        attributeList.push(`${key}="${escapeXml(val)}"`);
      }
    }

    const selfClosing = nestedNodes.length === 0 && !text;
    const attributes = attributeList.length
      ? ' ' + attributeList.join(' ')
      : '';
    const children = nestedNodes.join('') || text;

    const xml = selfClosing
      ? `<${currentTag}${attributes} />`
      : `<${currentTag}${attributes}>${children}</${currentTag}>`;
    return xml;
  });

  const finalXml = addHeader
    ? `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${xmlArr.join(
        ''
      )}`
    : xmlArr.join('');

  return finalXml;
};

export const xmlToJson = (xml: string): Promise<Record<string, any>> =>
  new Promise((resolve, reject) =>
    parseString(xml, {}, (err, result) => {
      if (err) {
        reject(err);
      }
      resolve(result);
    })
  );
