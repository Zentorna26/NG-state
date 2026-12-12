#!/usr/bin/env python3
"""Збирає один самодостатній index.html: шрифти (base64), html2canvas, CSS, JS."""
import base64, glob, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
VENDOR = os.path.join(ROOT, '..', 'vendor')
SRC = os.path.join(ROOT, 'src')

WANT = {  # пакет: [(вага, стиль)]
    'manrope': [('400', 'normal'), ('600', 'normal'), ('800', 'normal')],
    'pt-serif': [('400', 'normal'), ('700', 'normal'), ('400', 'italic')],
    'caveat': [('600', 'normal')],
    'unbounded': [('800', 'normal')],
    'inter': [('400', 'normal'), ('500', 'normal'), ('600', 'normal'), ('700', 'normal'), ('800', 'normal')],
}
SUBSETS = ('latin', 'cyrillic')


def fonts_css():
    out = []
    for pkg, variants in WANT.items():
        base = glob.glob(os.path.join(VENDOR, f'fontsource-{pkg}-*', 'package'))[0]
        for weight, style in variants:
            css_name = f'{weight}.css' if style == 'normal' else f'{weight}-italic.css'
            css = open(os.path.join(base, css_name), encoding='utf-8').read()
            for block in re.findall(r'/\* (.*?) \*/\s*(@font-face\s*{.*?})', css, re.S):
                name, face = block
                subset = name.split('-' + weight)[0].replace(pkg + '-', '', 1)
                if subset not in SUBSETS:
                    continue
                fn = re.search(r'url\(\./files/(.*?\.woff2)\)', face).group(1)
                data = base64.b64encode(open(os.path.join(base, 'files', fn), 'rb').read()).decode()
                face = re.sub(r'src:.*?;', f"src: url(data:font/woff2;base64,{data}) format('woff2');", face, flags=re.S)
                face = face.replace('font-display: swap;', 'font-display: block;')
                out.append(face)
    return '\n'.join(out)


def main():
    tpl = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    h2c = open(glob.glob(os.path.join(VENDOR, 'package', 'dist', 'html2canvas.min.js'))[0], encoding='utf-8').read()
    css = open(os.path.join(SRC, 'style.css'), encoding='utf-8').read()
    js = '\n'.join(open(os.path.join(SRC, f), encoding='utf-8').read() for f in ('core.js', 'paper.js', 'tools.js', 'app.js'))
    variant = os.environ.get('VARIANT', 'classic')
    if variant == 'neon':
        css += '\n' + open(os.path.join(SRC, 'neon.css'), encoding='utf-8').read()
        js = "window.VARIANT='neon';\n" + js
        tpl = tpl.replace('data-theme="dark"', 'data-theme="neon"').replace('<title>State NG', '<title>State NG · NG style')
    html = (tpl.replace('/*FONTS*/', fonts_css())
               .replace('/*CSS*/', css)
               .replace('/*H2C*/', h2c.replace('</script', '<\\/script'))
               .replace('/*APP*/', js))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    print(out, round(len(html.encode()) / 1024), 'KB')


if __name__ == '__main__':
    main()
