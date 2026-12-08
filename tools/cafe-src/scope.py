import re

def scope_css(css, pre):
    """Prefix every selector with `pre ` (keyframes/font-face untouched, @media recursed)."""
    out = []
    i = 0
    n = len(css)
    while i < n:
        # skip whitespace/comments
        m = re.match(r'\s+|/\*.*?\*/', css[i:], re.S)
        if m:
            out.append(m.group(0)); i += len(m.group(0)); continue
        if css.startswith('@', i):
            j = css.index('{', i)
            head = css[i:j]
            depth = 1; k = j + 1
            while depth:
                if css[k] == '{': depth += 1
                elif css[k] == '}': depth -= 1
                k += 1
            body = css[j + 1:k - 1]
            if head.startswith('@media') or head.startswith('@supports'):
                out.append(head + '{' + scope_css(body, pre) + '}')
            else:
                out.append(css[i:k])
            i = k; continue
        j = css.index('{', i)
        sel = css[i:j]
        k = css.index('}', j)
        parts = []
        for s in sel.split(','):
            s = s.strip()
            if not s: continue
            if s in ('html', 'body', ':root', '*'):
                parts.append(pre + (' *' if s == '*' else ''))
                continue
            if s.startswith('.ph'):
                parts.append(pre + s[3:] if s[3:4] in ('.', ':', '') else pre + ' ' + s)
                continue
            parts.append(pre + ' ' + s)
        out.append(','.join(parts) + css[j:k + 1])
        i = k + 1
    return ''.join(out)
