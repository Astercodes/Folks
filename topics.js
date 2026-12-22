const clean = s=>s.replace(/\*\*/g,'')
function pairs(section){
 return brief[section].flatMap((line,i)=>line.startsWith('### ')?[[line.slice(4),brief[section][i+1]]]:[])
}
const topics=brief[3].join('\n').split('### ').slice(1).filter(b=>!/Heritage/.test(b.split('\n')[0])).map(block=>{
 const [name,headline,copy,more,...rest]=block.trim().split('\n')
 return {name:name.slice(4),headline:clean(headline),copy,more,features:rest.filter(s=>s.startsWith('- ')).map(s=>s.slice(2))}
})
