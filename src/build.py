import json,base64,os,zipfile,shutil
F='/home/claude/fonts/node_modules/@fontsource/'
def b64(p):return base64.b64encode(open(p,'rb').read()).decode()
fonts="<style>"+f"@font-face{{font-family:'Lilita One';font-weight:400;font-display:block;src:url(data:font/woff2;base64,{b64(F+'lilita-one/files/lilita-one-latin-400-normal.woff2')}) format('woff2')}}"
for w in (700,800,900):fonts+=f"@font-face{{font-family:'Nunito';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(F+f'nunito/files/nunito-latin-{w}-normal.woff2')}) format('woff2')}}"
fonts+="</style>"
h=open('head.html').read().replace('<!--FONTS-->',fonts)
sb=open('/home/claude/sbjs/node_modules/@supabase/supabase-js/dist/umd/supabase.js').read().replace('</script','<\\/script')
h=h.replace('<script id="core">','<script>'+sb+'</script>\n<script id="core">',1)
paths=[{k:[json.load(open(f'path_{ti}_{k}{s}.json')) for s in (1,2,3)] for k in 'AMC'} for ti in (0,1)]
core=open('core.js').read().replace("if(typeof module!=='undefined')module.exports={Core,TRACKS};\n","")
ui=open('ui.js').read()
body=core+"var BOT_PATHS="+json.dumps(paths,separators=(',',':'))+";\n</script>\n<script>\n"+ui+"</script>\n</body>\n</html>\n"
GP='<script>window.SR_PORTAL="gamepix";window.GamePixConfig={lifecycle:"manual"};</script>\n<script src="https://integration.gamepix.com/sdk/v3/gamepix.sdk.js"></script>'
os.makedirs('dist/web',exist_ok=True);os.makedirs('dist/gamepix',exist_ok=True)
open('dist/web/index.html','w').write(h.replace('<!--PORTAL_SDK-->','')+body)
open('dist/gamepix/index.html','w').write(h.replace('<!--PORTAL_SDK-->',GP)+body)
lic=open(F+'lilita-one/LICENSE').read()+"\n\n-----\n\n"+open(F+'nunito/LICENSE').read()
open('dist/gamepix/FONTS-LICENSE.txt','w').write(lic)
with zipfile.ZipFile('dist/jelly-slime-rush-gamepix.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.write('dist/gamepix/index.html','index.html');z.write('dist/gamepix/FONTS-LICENSE.txt','FONTS-LICENSE.txt')
for f in ['dist/web/index.html','dist/gamepix/index.html','dist/jelly-slime-rush-gamepix.zip']:print(f,os.path.getsize(f)//1024,'KB')
