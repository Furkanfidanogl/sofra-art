const channels = ['UCXe_jsrjYga6py48N2J71LA', 'UCmmOOH673z5pUogaUtNpGdw']
export default async () => {
  const results = await Promise.all(
    channels.map(async (id) => {
      try {
        const res = await fetch(
          'https://www.youtube.com/feeds/videos.xml?channel_id=' + id,
          { signal: AbortSignal.timeout(5000) },
        )
        if (res.ok)
          return (
            (await res.text()).match(
              /<yt:videoId>([\w-]{11})<\/yt:videoId>/,
            )?.[1] || null
          )
      } catch {}
      return null
    }),
  )
  return Response.json(results, {
    headers: {
      'Netlify-CDN-Cache-Control': 'public,s-maxage=10800',
      'Cache-Control': 'public,max-age=1800',
    },
  })
}
