import {build} from 'esbuild'
import {readFileSync as read, writeFileSync} from 'node:fs'
const js=(await build({entryPoints:['src/app.js'],bundle:true,format:'iife',minify:true,write:false})).outputFiles[0].text
const font=name=>read('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2').toString('base64')
const fraktur=read('node_modules/@fontsource/unifrakturmaguntia/files/unifrakturmaguntia-latin-400-normal.woff2').toString('base64')
const css=read('src/style.css','utf8').replace('BLACKLETTER_FONT',fraktur).replace('INTER_FONT',font('inter')).replace('SERIF_FONT',font('newsreader'))
const notices=['three','@fontsource/unifrakturmaguntia','@fontsource-variable/inter','@fontsource-variable/newsreader']
  .map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE','utf8')).join('\n\n').replaceAll('--','- -')
writeFileSync('index.html',read('src/template.html','utf8').replace('</html>',()=>`<!--\n${notices}\n-->\n</html>`).replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>js.replaceAll('</script','<\\/script')))
