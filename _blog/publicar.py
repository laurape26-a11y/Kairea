#!/usr/bin/env python3
"""Publica las entradas del blog de Kairea cuya fecha ya ha llegado.

Uso:  python3 _blog/publicar.py                    publica hasta hoy (hora de Madrid)
      python3 _blog/publicar.py --hasta 2027-03-01 vista previa con todas
Solo necesita Python 3.9 o posterior, sin instalar nada."""
import datetime, html, json, pathlib, re, sys
from zoneinfo import ZoneInfo

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTES = RAIZ / '_blog' / 'entradas'
D = 'https://kaireaestudio.com/'
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
WA = 'https://wa.me/34624344097?text=Hola%2C%20he%20le%C3%ADdo%20vuestro%20blog%20y%20tengo%20una%20duda'
BT = 'Blog de redes sociales, SEO y webs | Kairea'
BD = ('Ideas y consejos claros sobre redes sociales, SEO y páginas web para quien tiene un negocio '
      'y poco tiempo. El blog de Kairea Estudio.')
esc = html.escape
ORG = {"@type": "Organization", "@id": D + "#estudio", "name": "Kairea", "url": D,
       "logo": {"@type": "ImageObject", "url": D + "favicon-512.png", "width": 512, "height": 512},
       "sameAs": ["https://www.instagram.com/kaireaestudio/"]}


def leer(f):
    cab, cuerpo = f.read_text(encoding='utf-8').split('\n\n', 1)
    e = dict(l.split(': ', 1) for l in cab.split('\n'))
    e.update(slug=f.stem, cuerpo=cuerpo, tipo=f.suffix)
    e['relacionados'] = [x.strip() for x in e.get('relacionados', '').split(',') if x.strip()]
    e['url'] = f'{D}blog/{f.stem}/'
    return e


def fecha_es(f):
    a, m, d = map(int, f.split('-'))
    return f'{d} de {MESES[m - 1]} de {a}'


def enlaces(t, publicadas):
    """[[slug|texto]] enlaza solo si esa entrada ya está publicada; si no, deja el texto."""
    def r(m):
        a, txt = m.group(1), m.group(2)
        if a.startswith('http'):
            return f'<a href="{a}" target="_blank" rel="noopener">{txt}</a>'
        if a.endswith('.html'):
            a = '' if a == 'index.html' else a
            return f'<a href="../../{a}">{txt}</a>'
        if a.startswith('#'):
            return f'<a href="../../{a}">{txt}</a>'
        if not (FUENTES / f'{a}.md').exists() and not (FUENTES / f'{a}.html').exists():
            raise SystemExit(f'Enlace a una entrada que no existe: {a}')
        return f'<a href="../{a}/">{txt}</a>' if a in publicadas else txt
    return re.sub(r'\[\[([^|\]]+)\|([^\]]+)\]\]', r, t)


def linea(t):
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t.strip())


def tabla(filas, nombre):
    filas = [re.sub(r'\[\[([^|\]]+)\|', '[[\\1\x00', f) for f in filas]
    filas = [[linea(c.replace('\x00', '|')) for c in f.strip().strip('|').split('|')] for f in filas]
    cab, resto = filas[0], filas[1:]
    if any(len(f) != len(cab) for f in resto):
        raise SystemExit(f'Tabla con columnas descuadradas: {nombre}')
    h = ''.join(f'<th scope="col">{c}</th>' if c else '<td></td>' for c in cab)
    b = ''.join('<tr><th scope="row">' + f[0] + '</th>' + ''.join(
        f'<td data-l="{esc(re.sub("<[^>]+>", "", cab[i]))}">{c}</td>' for i, c in enumerate(f) if i) + '</tr>' for f in resto)
    return (f'<div class="tabla" tabindex="0" role="region" aria-label="{esc(nombre)}"><table><thead><tr>{h}</tr>'
            f'</thead><tbody>{b}</tbody></table></div>')


def convertir(e):
    """Devuelve (html, índice, preguntas) a partir del texto de la entrada."""
    if e['tipo'] == '.html':
        c = e['cuerpo']
        ind = [tuple(x.split('=', 1)) for x in e['indice'].split('; ')]
        faq = re.findall(r'<summary><h3>(.*?)</h3>.*?</summary><p>(.*?)</p></details>', c, re.S)
        return c, ind, faq
    out, ind, faq, ls = [], [], [], e['cuerpo'].strip().split('\n')
    out.append('<aside class="corto" aria-label="Respuesta corta"><h2>La respuesta corta</h2><p>'
               + linea(e['respuesta']) + '</p></aside>')
    i, abierta, titulo = 0, False, ''
    while i < len(ls):
        l = ls[i]
        if l.startswith('## '):
            ident, corto, titulo = [x.strip() for x in l[3:].split('|')]
            out.append(('</section>' if abierta else '') + f'<section id="{ident}"><h2>{titulo}</h2>')
            ind.append((ident, corto)); abierta = True
        elif l.startswith('? '):
            faq.append((l[2:].strip(), ls[i + 1].strip())); i += 1
        elif re.match(r'- |\d+\. |\|', l):
            pat = r'- ' if l[0] == '-' else r'\|' if l[0] == '|' else r'\d+\. '
            g = []
            while i < len(ls) and re.match(pat, ls[i]):
                g.append(ls[i]); i += 1
            i -= 1
            if l[0] == '|':
                out.append(tabla(g, titulo))
            else:
                et, cl = ('ul', 'lista') if l[0] == '-' else ('ol', 'lista num')
                out.append(f'<{et} class="{cl}">' + ''.join(
                    '<li>' + linea(re.sub('^' + pat, '', x)) + '</li>' for x in g) + f'</{et}>')
        elif l.strip():
            out.append('<p>' + linea(l) + '</p>')
        i += 1
    out.append('</section><section id="preguntas"><h2>Otras dudas habituales</h2>' + ''.join(
        f'<details><summary><h3>{q}</h3><i aria-hidden="true"></i></summary><p>{linea(r)}</p></details>' for q, r in faq)
        + '</section>')
    return ''.join(out), ind + [('preguntas', 'Otras dudas')], faq


def plano(t):
    return html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'\[\[[^|\]]+\|([^\]]+)\]\]', r'\1', t)).replace('**', ''))


# El menú y el pie se copian de una página viva, así siempre están al día.
_b = (RAIZ / 'kairea-y-alapar.html').read_text(encoding='utf-8')
CAB = re.search(r'<header class="cab".*?</header>', _b, re.S).group(0)
PIE = re.search(r'<footer>.*?</html>', _b, re.S).group(0)


def subir(s, up):
    s = s.replace('href="./', f'href="{up}').replace('src="img/', f'src="{up}img/')
    return re.sub(r'href="([a-z-]+\.html)', rf'href="{up}\1', s)


def cabecera(up, t, d, u, og, ogt, img, alt, ld, extra=''):
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(t)}</title>
<meta name="description" content="{esc(d)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="{u}">
<meta name="author" content="Silvia, de Kairea Estudio">
<meta name="theme-color" content="#1C1512">
<link rel="icon" type="image/png" sizes="32x32" href="{up}favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="{up}favicon-192.png">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<meta property="og:type" content="{og}">
<meta property="og:site_name" content="Kairea">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="{u}">
<meta property="og:title" content="{esc(ogt)}">
<meta property="og:description" content="{esc(d)}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(alt)}">
{extra}<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="{up}fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{up}fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="stylesheet" href="{up}estilos.css">
<link rel="stylesheet" href="{up}blog/blog.css">
</head>
<body>
'''


def menu(up):
    return subir(CAB, up).replace(f'href="{up}blog/"', f'href="{up}blog/" aria-current="page"')


def migas(*p):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(p)]}


def alt(e):
    return e.get('alt') or e['h1']


def pagina(e, publ):
    up, slugs = '../../', {x['slug'] for x in publ}
    cuerpo, ind, faq = convertir(e)
    palabras = len(re.sub(r'<[^>]+>', ' ', cuerpo).split())
    cuerpo = re.sub(r'(\d) (€|%)', '\\1\u00a0\\2', enlaces(cuerpo, slugs))
    u, img = e['url'], f"{D}img/blog-{e['slug']}.jpg"
    f = f"{e['fecha']}T{e.get('hora', '09:00')}:00+01:00"
    fm = e['actualizado'] + 'T09:00:00+01:00' if 'actualizado' in e else f
    ld = {"@context": "https://schema.org", "@graph": [ORG, {
        "@type": "BlogPosting", "@id": u + "#articulo", "headline": e['h1'], "description": e['desc'],
        "image": {"@type": "ImageObject", "url": img, "width": 1200, "height": 630},
        "datePublished": f, "dateModified": fm, "inLanguage": "es", "wordCount": palabras,
        "articleSection": e['tema'], "mainEntityOfPage": u,
        "author": {"@type": "Person", "name": "Silvia", "url": D + "equipo.html", "worksFor": {"@id": D + "#estudio"}},
        "publisher": {"@id": D + "#estudio"}, "isPartOf": {"@id": D + "blog/#blog"}},
        migas(('Inicio', D), ('Blog', D + 'blog/'), (e['corta'], u)),
        {"@type": "FAQPage", "@id": u + "#preguntas", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plano(r)}} for q, r in faq]}]}
    por = {x['slug']: x for x in publ}
    rel = [por[s] for s in e['relacionados'] if s in por]
    rel += [x for x in publ if x not in rel and x is not e]
    sigue = ''
    if rel[:3]:
        sigue = ('<section class="sigue" aria-labelledby="sigue"><div class="w"><h2 id="sigue">Sigue leyendo</h2><ul>' + ''.join(
            f'<li><a href="../{x["slug"]}/"><img src="{up}img/blog-{x["slug"]}.webp" width="1200" height="630" alt="" loading="lazy">'
            f'<span>{x["h1"]}</span></a></li>' for x in rel[:3]) + '</ul></div></section>')
    visual = ''
    if 'visual' in e:
        visual = e['visual']
    elif (RAIZ / 'img' / f"blog-{e['slug']}-foto.webp").exists():
        visual = (f'<img class="foto" src="{up}img/blog-{e["slug"]}-foto.webp" width="1200" height="900" '
                  f'alt="{esc(alt(e))}" fetchpriority="high">')
    act = (f' Actualizado el <time datetime="{e["actualizado"]}">{fecha_es(e["actualizado"])}</time>.' if 'actualizado' in e else '')
    toc = ''.join(f'<li><a href="#{i}">{s}</a></li>' for i, s in ind)
    extra = (f'<meta property="article:published_time" content="{f}">\n<meta property="article:modified_time" content="{fm}">\n'
             f'<meta property="article:section" content="{e["tema"]}">\n')
    return cabecera(up, e['titulo'], e['desc'], u, 'article', e['h1'], img, alt(e), ld, extra) + f'''<a class="salta" href="#contenido">Saltar al artículo</a>
{menu(up)}
<main>
<article>
<div class="ahead{'' if visual else ' solo'}"><div class="w">
<div><nav class="migas" aria-label="Migas de pan"><ol><li><a href="{up}">Inicio</a></li><li><a href="../">Blog</a></li><li aria-current="page">{e['corta']}</li></ol></nav>
<h1>{e['h1']}</h1>
<p class="sub">{e['sub']}</p>
<p class="dato">Por Silvia, de Kairea Estudio. <time datetime="{e['fecha']}">{fecha_es(e['fecha'])}</time>.{act} {max(1, round(palabras / 220))} minutos de lectura.</p></div>
{visual}
</div></div>
<div class="cuerpo" id="contenido"><div class="w"><nav class="indice" aria-label="Índice del artículo"><h2>En este artículo</h2><ol>{toc}</ol></nav><div class="texto">{cuerpo}
<div class="firma"><img src="{up}favicon-192.png" width="56" height="56" alt="" loading="lazy"><p><strong>Silvia, de Kairea Estudio</strong><br>Llevamos más de 10 años trabajando en redes, SEO y webs, y aquí contamos lo que vamos aprendiendo. <a href="{up}equipo.html">Conoce al equipo</a>.</p></div></div></div></div>
</article>
{sigue}
<section class="fin" id="contacto"><div class="w">
<h2>¿Se te ha quedado alguna duda?</h2>
<p class="resp">Escríbenos y la contestamos. Si se repite, seguramente acabe siendo el próximo artículo.</p>
<div class="acc"><a class="btn" href="{WA}" target="_blank" rel="noopener">Pregúntanos</a><a class="enlace" href="../">Ver todo el blog</a></div>
</div></section>
</main>
''' + subir(PIE, up)


def portada(publ):
    up, u = '../', D + 'blog/'
    ld = {"@context": "https://schema.org", "@graph": [ORG, {
        "@type": "Blog", "@id": u + "#blog", "name": "Blog de Kairea", "url": u, "description": BD, "inLanguage": "es",
        "publisher": {"@id": D + "#estudio"}, "blogPost": [
            {"@type": "BlogPosting", "@id": e['url'] + "#articulo", "headline": e['h1'], "url": e['url'],
             "datePublished": f"{e['fecha']}T{e.get('hora', '09:00')}:00+01:00", "image": f"{D}img/blog-{e['slug']}.jpg"} for e in publ]},
        migas(('Inicio', D), ('Blog', u))]}
    items = ''.join(
        f'<article class="ent"><img src="{up}img/blog-{e["slug"]}.webp" width="1200" height="630" alt=""{" loading=" + chr(34) + "lazy" + chr(34) if i > 1 else ""}>'
        f'<div><p class="dato">{e["tema"]}, <time datetime="{e["fecha"]}">{fecha_es(e["fecha"])}</time></p>'
        f'<h2><a href="{e["slug"]}/">{e["h1"]}</a></h2><p>{e["resumen"]}</p></div></article>\n' for i, e in enumerate(publ))
    return cabecera(up, BT, BD, u, 'website', 'El blog de Kairea', D + 'og-image.png',
                    'Kairea: el momento de moverte es ahora', ld) + f'''<a class="salta" href="#entradas">Saltar a las entradas</a>
{menu(up)}
<main>
<div class="ahead solo"><div class="w"><div><h1>Redes, SEO y webs, explicado para que se entienda.</h1>
<p class="sub">Ideas y consejos prácticos para quien tiene un negocio que atender y poco rato para esto.</p></div></div></div>
<section class="entradas" id="entradas"><div class="w">
{items}</div></section>
</main>
''' + subir(PIE, up)


def escribir(p, t):
    if p.exists() and p.read_text(encoding='utf-8') == t:
        return False
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding='utf-8')
    return True


def main():
    hoy = sys.argv[sys.argv.index('--hasta') + 1] if '--hasta' in sys.argv else \
        datetime.datetime.now(ZoneInfo('Europe/Madrid')).date().isoformat()
    todas = sorted([leer(f) for f in FUENTES.iterdir() if f.suffix in ('.md', '.html')],
                   key=lambda e: (e['fecha'], e['slug']), reverse=True)
    publ = [e for e in todas if e['fecha'] <= hoy]
    nuevas = [e['url'] for e in publ if not (RAIZ / 'blog' / e['slug'] / 'index.html').exists()]
    for e in publ:
        escribir(RAIZ / 'blog' / e['slug'] / 'index.html', pagina(e, publ))
    escribir(RAIZ / 'blog' / 'index.html', portada(publ))
    sm = RAIZ / 'sitemap.xml'
    s = re.sub(r'  <url><loc>[^<]*/blog/.*?</url>\n', '', sm.read_text(encoding='utf-8'))
    ult = max(e.get('actualizado', e['fecha']) for e in publ)
    s = s.replace('</urlset>', f'  <url><loc>{D}blog/</loc><lastmod>{ult}</lastmod></url>\n' + ''.join(
        f"  <url><loc>{e['url']}</loc><lastmod>{e.get('actualizado', e['fecha'])}</lastmod></url>\n" for e in publ) + '</urlset>')
    escribir(sm, s)
    print('\n'.join(nuevas))


if __name__ == '__main__':
    main()
