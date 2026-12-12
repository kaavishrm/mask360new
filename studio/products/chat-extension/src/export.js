// Export for Conversation Shelf: Markdown for one conversation, and a zip (stored, no compression) of
// Markdown files for a folder. No libraries; the zip writer implements the local header, central directory
// and end record of the ZIP format with CRC-32, which every unzip tool reads.
window.ConversationShelfExport = (function () {
  const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
  function crc32(bytes) { let c = 0xFFFFFFFF; for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  const enc = new TextEncoder();
  function dosDateTime(d) { return { time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() }; }
  function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
  function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }
  // files: [{ name, text }]. Returns a Uint8Array of the zip.
  function zip(files, when) {
    const { time, date } = dosDateTime(when || new Date());
    const parts = [], central = []; let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      const local = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(time), ...u16(date), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...name]);
      parts.push(local, data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(time), ...u16(date), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...name]));
      offset += local.length + data.length;
    }
    const cdSize = central.reduce((a, c) => a + c.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
    const all = [...parts, ...central, end], total = all.reduce((a, c) => a + c.length, 0), out = new Uint8Array(total);
    let p = 0; for (const c of all) { out.set(c, p); p += c.length; }
    return out;
  }
  // A safe file name from a title: letters, digits and hyphens, lower case, at most 60 characters.
  function slug(title) { const s = String(title || 'conversation').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); return s || 'conversation'; }
  // Markdown for one conversation. msgs: [{ role, text }] where role is 'user', 'assistant' or '' (unknown).
  function markdown(conv, msgs, text, site) {
    const when = new Date().toISOString().slice(0, 10);
    let md = '# ' + (conv.title || 'Untitled conversation') + '\n\n';
    md += 'Source: ' + (conv.href || '') + '\n' + (site ? 'Site: ' + site + '\n' : '') + 'Exported: ' + when + ' with Conversation Shelf\n\n';
    if (msgs && msgs.length) {
      for (const m of msgs) { const label = m.role === 'user' ? '**You:**' : m.role === 'assistant' ? '**Assistant:**' : '**Message:**'; md += label + ' ' + String(m.text || '').trim().replace(/\n{3,}/g, '\n\n') + '\n\n'; }
    } else if (text) md += text + '\n';
    else md += '_No message text has been captured for this conversation yet. Open it with the shelf on and export again._\n';
    return md;
  }
  function download(name, data, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
    (document.body || document.documentElement).appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }
  return { zip, crc32, slug, markdown, download };
})();
