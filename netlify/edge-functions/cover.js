// Chat crawlers have no browser clock. Use Marmaris time for their preview.
export function coverAt(date) {
  const hour = new Date(date.getTime()+3*3600000).getUTCHours()
  return hour<6?'midnight':hour<19?'day':'dusk'
}

export default async function cover(request,context) {
  const phase=coverAt(new Date())
  const file=phase==='day' ? await context.next() :
    await fetch(new URL('/images/night/share-'+phase+'.jpg',request.url))
  if (!file.ok) return phase==='day' ? file : context.next()
  const headers=new Headers(file.headers)
  headers.set('Cache-Control','public, max-age=300')
  headers.set('X-Sofra-Light',phase)
  return new Response(request.method==='HEAD'?null:file.body,{headers})
}

export const config={path:'/images/night/share-home.jpg'}
