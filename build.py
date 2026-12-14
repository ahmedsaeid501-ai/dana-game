import re,pathlib
src=pathlib.Path('src');h=(src/'index.html').read_text(encoding='utf8')
for f in ['data.js','px.js','app.js']:
    js=(src/f).read_text(encoding='utf8').replace('</script','<\\/script')
    h=h.replace(f'<script src="{f}"></script>',f'<script>\n{js}\n</script>')
pathlib.Path('index.html').write_text(h,encoding='utf8')
print(len(h))
