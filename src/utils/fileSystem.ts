import JSZip from 'jszip';
import { FileLanguage, FileNode, LabImage } from '../types/workspace';

export function detectLanguage(filename: string): FileLanguage {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  return 'text';
}

export function getNodePathParts(nodeId: string, nodes: FileNode[]): string[] {
  const map = new Map(nodes.map((n) => [n.id, n]));
  const parts: string[] = [];
  let current = map.get(nodeId);
  const visited = new Set<string>();

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    parts.unshift(current.name);
    current = current.parentId ? map.get(current.parentId) : undefined;
  }
  return parts;
}

export function getNodePath(nodeId: string, nodes: FileNode[]): string {
  return getNodePathParts(nodeId, nodes).join('/');
}

export function getDescendantIds(folderId: string, nodes: FileNode[]): string[] {
  const result: string[] = [];
  const queue = [folderId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const node of nodes) {
      if (node.parentId === id) {
        result.push(node.id);
        if (node.type === 'folder') {
          queue.push(node.id);
        }
      }
    }
  }
  return result;
}

export function getRootFolderForNode(nodeId: string, nodes: FileNode[]): FileNode | null {
  const map = new Map(nodes.map((n) => [n.id, n]));
  let current = map.get(nodeId);
  const visited = new Set<string>();
  let lastFolder: FileNode | null = null;

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    if (current.type === 'folder') {
      lastFolder = current;
    }
    if (!current.parentId) {
      return current.type === 'folder' ? current : lastFolder;
    }
    current = map.get(current.parentId);
  }
  return lastFolder;
}

export function getSortedChildren(parentId: string | null, nodes: FileNode[]): FileNode[] {
  return nodes
    .filter((n) => n.parentId === parentId)
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
    });
}

/**
 * Resolves a relative file path (like "style.css", "./css/main.css", "../shared.css")
 * starting from `baseFolderId` inside the virtual file system.
 */
export function resolveRelativeFile(
  baseFolderId: string | null,
  rawHref: string,
  nodes: FileNode[]
): FileNode | null {
  if (!rawHref) return null;
  const trimmed = rawHref.trim().split('?')[0].split('#')[0];
  if (!trimmed || /^(https?:|data:|blob:|mailto:|tel:|\/\/)/i.test(trimmed)) {
    return null;
  }

  // Build path segments from root to baseFolderId
  const baseSegments = baseFolderId ? getNodePathParts(baseFolderId, nodes) : [];
  const isRootAnchored = trimmed.startsWith('/');
  const relSegments = trimmed.replace(/^\/+/, '').split('/').filter(Boolean);

  const combined = isRootAnchored ? [] : [...baseSegments];
  for (const seg of relSegments) {
    if (seg === '.') continue;
    if (seg === '..') {
      combined.pop();
    } else {
      combined.push(seg);
    }
  }

  const targetPath = combined.join('/').toLowerCase();
  const exact = nodes.find(
    (n) => n.type === 'file' && getNodePath(n.id, nodes).toLowerCase() === targetPath
  );
  if (exact) return exact;

  // Fallback: check direct sibling by filename inside the same folder
  const fileNameOnly = relSegments[relSegments.length - 1]?.toLowerCase();
  if (fileNameOnly) {
    const sibling = nodes.find(
      (n) =>
        n.type === 'file' &&
        n.parentId === baseFolderId &&
        n.name.toLowerCase() === fileNameOnly
    );
    if (sibling) return sibling;
  }

  return null;
}

/**
 * Matches an image reference like "images/campus.jpg", "../images/campus.jpg", or "campus.jpg"
 * against the workspace's LabImage library.
 */
export function findMatchingLabImage(rawSrc: string, images: LabImage[]): LabImage | null {
  if (!rawSrc) return null;
  const cleaned = rawSrc.trim().split('?')[0].split('#')[0];
  if (/^(https?:|data:|blob:)/i.test(cleaned)) return null;

  const normalized = cleaned.replace(/^(\.\.\/|\.\/|\/)+/, '').toLowerCase();
  const fileName = normalized.split('/').pop() || normalized;

  return (
    images.find((img) => {
      const imgLower = img.name.toLowerCase();
      return (
        normalized === `images/${imgLower}` ||
        normalized === imgLower ||
        fileName === imgLower
      );
    }) || null
  );
}

/**
 * Checks whether the HTML file has visible body content or is still the empty starter body.
 */
export function isHtmlBodyEmpty(html: string): boolean {
  if (!html || !html.trim()) return true;
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) {
    // User may have written partial HTML snippet without <body> wrapper
    const stripped = html
      .replace(/<!DOCTYPE[^>]*>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(html|head|meta|title|link)[^>]*>([\s\S]*?<\/\1>)?/gi, '')
      .trim();
    return stripped.length === 0;
  }
  const innerBody = bodyMatch[1].replace(/<!--[\s\S]*?-->/g, '').trim();
  return innerBody.length === 0;
}

/**
 * Replaces CSS url(...) references that point to local LabImages.
 */
function rewriteCssImageUrls(
  css: string,
  images: LabImage[],
  imageUrlMap?: Map<string, string>
): string {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, rawUrl) => {
    const labImg = findMatchingLabImage(rawUrl, images);
    if (!labImg) return match;
    const resolved = imageUrlMap?.get(labImg.id) || labImg.url;
    return `url(${quote || '"'}${resolved}${quote || '"'})`;
  });
}

/**
 * Compiles an HTML file from the multi-folder workspace into a complete runnable srcDoc string.
 * Resolves sibling/relative CSS, JS, and local LabImage references cleanly.
 */
export function buildPreviewSrcDoc(
  htmlFile: FileNode,
  nodes: FileNode[],
  images: LabImage[],
  imageDataUrlMap?: Map<string, string>
): string {
  let html = htmlFile.content || '';
  const baseFolderId = htmlFile.parentId;

  // 1. Inline relative <link rel="stylesheet" href="...">
  html = html.replace(
    /<link\b([^>]*?)\bhref=(["'])([^"']+)\2([^>]*?)>/gi,
    (fullMatch, before, _quote, href, after) => {
      const attrs = `${before} ${after}`.toLowerCase();
      if (!attrs.includes('stylesheet') && !href.toLowerCase().endsWith('.css')) {
        return fullMatch;
      }
      const cssNode = resolveRelativeFile(baseFolderId, href, nodes);
      if (!cssNode) return fullMatch;
      const rewrittenCss = rewriteCssImageUrls(cssNode.content || '', images, imageDataUrlMap);
      return `<style data-source="${cssNode.name}">\n${rewrittenCss}\n</style>`;
    }
  );

  // 2. Rewrite inline <style> url(...) references
  html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, (_m, attrs, cssContent) => {
    return `<style${attrs}>${rewriteCssImageUrls(cssContent, images, imageDataUrlMap)}</style>`;
  });

  // 3. Inline relative <script src="...">
  html = html.replace(
    /<script\b([^>]*?)\bsrc=(["'])([^"']+)\2([^>]*?)><\/script>/gi,
    (fullMatch, _before, _quote, src) => {
      const jsNode = resolveRelativeFile(baseFolderId, src, nodes);
      if (!jsNode) return fullMatch;
      return `<script data-source="${jsNode.name}">\n${jsNode.content || ''}\n</script>`;
    }
  );

  // 4. Resolve <img src="..."> and inline style="background-image: url(...)"
  html = html.replace(
    /(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi,
    (fullMatch, prefix, quote, src) => {
      const labImg = findMatchingLabImage(src, images);
      if (!labImg) return fullMatch;
      const resolved = imageDataUrlMap?.get(labImg.id) || labImg.url;
      return `${prefix}${quote}${resolved}${quote}`;
    }
  );

  html = html.replace(
    /style=(["'])([^"']*url\([^"']+\)[^"']*)\1/gi,
    (_m, quote, styleVal) => {
      return `style=${quote}${rewriteCssImageUrls(styleVal, images, imageDataUrlMap)}${quote}`;
    }
  );

  // 5. Inject lightweight link-navigation & error bridge inside preview
  const bridgeScript = `
<script>
  (function() {
    document.addEventListener('click', function(e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.startsWith('#') || /^(https?:|mailto:|tel:)/i.test(href)) return;
      e.preventDefault();
      window.parent.postMessage({ type: 'PTU_NAVIGATE_HTML', href: href }, '*');
    });
    document.addEventListener('submit', function(e) {
      var form = e.target;
      if (form && !form.getAttribute('action')) {
        e.preventDefault();
      }
    });
  })();
</script>`;

  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${bridgeScript}\n</body>`);
  } else {
    html += bridgeScript;
  }

  return html;
}

/**
 * Converts a LabImage URL (either /images/... or data:...) into a base64 Data URL
 * so canvas/PNG exports never trigger tainted-canvas errors.
 */
export async function toDataUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return url;
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Exports the full multi-folder workspace + images folder as a downloadable .zip archive.
 */
export async function exportWorkspaceAsZip(
  nodes: FileNode[],
  images: LabImage[],
  projectName = 'ptu-code-lab-project'
): Promise<void> {
  const zip = new JSZip();

  // Add folders (even empty ones!) and files
  for (const node of nodes) {
    const fullPath = getNodePath(node.id, nodes);
    if (node.type === 'folder') {
      zip.folder(fullPath);
    } else {
      zip.file(fullPath, node.content || '');
    }
  }

  // Add images folder at root and inside each top-level program folder if helpful
  // Standard clean layout: root `images/` plus copying into root program folders if they reference `images/`
  const imgFolder = zip.folder('images');
  const rootFolders = nodes.filter((n) => n.type === 'folder' && n.parentId === null);

  for (const img of images) {
    try {
      let base64Data = '';
      if (img.url.startsWith('data:')) {
        base64Data = img.url.split(',')[1] || '';
      } else {
        const dataUrl = await toDataUrl(img.url);
        base64Data = dataUrl.split(',')[1] || '';
      }
      if (base64Data) {
        imgFolder?.file(img.name, base64Data, { base64: true });
        // Also place in each top-level folder's images/ subfolder if any HTML/CSS inside references it
        for (const rootFolder of rootFolders) {
          const descendants = getDescendantIds(rootFolder.id, nodes);
          const usesImages = nodes.some(
            (n) =>
              descendants.includes(n.id) &&
              n.type === 'file' &&
              (n.content || '').includes(img.name)
          );
          if (usesImages) {
            zip.file(`${rootFolder.name}/images/${img.name}`, base64Data, { base64: true });
          }
        }
      }
    } catch {
      // Skip unreadable external image cleanly
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `${projectName}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
}
