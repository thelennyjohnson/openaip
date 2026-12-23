# Writes a single-file homepage preview to the path given
import base64,re,sys
from pathlib import Path
b64=lambda f:base64.b64encode(Path(f).read_bytes()).decode()
css=Path('public/css/site.css').read_text().replace('../assets/fonts/inter-latin-wght-normal.woff2','data:font/woff2;base64,'+b64('public/assets/fonts/inter-latin-wght-normal.woff2')).replace('../assets/strip.svg','data:image/svg+xml;base64,'+b64('public/assets/strip.svg'))
h=Path('public/index.html').read_text().replace('<link rel="stylesheet" href="css/site.css">','<style>'+css+'</style>')
h=re.sub(r'src="(assets/[^"]+\.(?:svg|png|webp))"',lambda m:'src="data:image/'+{'png':'png','webp':'webp','svg':'svg+xml'}[m[1].rsplit('.',1)[1]]+';base64,'+b64('public/'+m[1])+'"',h)
h=h.replace('<script src="js/landing.js"></script>','<script>'+Path('public/js/landing.js').read_text()+'</script>').replace('<script src="openaip/embed.js" defer></script>','')
Path(sys.argv[1]).write_text(re.sub(r'href="console\.html[^"]*"','href="#" onclick="return false" title="Needs the local server"',h))
