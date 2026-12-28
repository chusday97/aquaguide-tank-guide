with open('/Users/chuchu/aquaguide-admin-content-v0/src/pages/CareEncyclopedia.tsx', 'r') as f:
    code = f.read()

target = '''          <div className="grid gap-3 md:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)] md:items-stretch">
            <button type="button" onClick={onPreview} data-care-detail-hero className="order-2 block min-w-0 md:order-1" aria-label={isEn ? `View large image of ${topic.title}` : `查看${topic.title}大图`}>
              <CareImage topic={topic} className="h-[180px] w-full rounded-[20px] md:h-full md:min-h-[430px]" showPreviewHint />
            </button>

            <div className="order-1 min-w-0 md:order-2" data-care-first-screen>
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                {meta.topicTags.map(tag => (
                  <span key={tag} className="rounded-full bg-bg px-2 py-1 text-[10px] font-black text-ink/50">{translateTopicTag(tag, isEn)}</span>
                ))}
                <span className={`rounded-full px-2 py-1 text-[10px] font-black ${urgencyTagClassMap[meta.urgencyTag]}`}>
                  {getUrgencyTagLabel(meta.urgencyTag, isEn)}
                </span>
              </div>
              <div className="flex items-start gap-2">
                {standalone
                  ? <h1 className="min-w-0 flex-1 text-[22px] font-black leading-tight text-ink">{careGuide.title}</h1>
                  : <h2 className="min-w-0 flex-1 text-[22px] font-black leading-tight text-ink">{careGuide.title}</h2>}
                <button
                  type="button"
                  onClick={(event) => onToggleFavorite(event.currentTarget)}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    favorite ? 'text-rose-500' : 'text-ink/35'
                  }`}
                  aria-label={favorite ? (isEn ? 'Unsave' : '取消收藏') : (isEn ? 'Save' : '收藏百科')}
                >
                  <Heart className={`h-4 w-4 ${favorite ? 'fill-current' : ''}`} />
                </button>
              </div>
              <section className="mt-3 rounded-[18px] border border-emerald-100 bg-emerald-50/55 p-3.5">
                <div className="text-[12px] font-black text-emerald-800">{detailLead.label}</div>
                <p className="mt-1 text-[14px] font-black leading-relaxed text-ink">{detailLead.text}</p>
              </section>'''

replacement = '''          <div className="flex flex-col gap-3" data-care-first-screen>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {meta.topicTags.map(tag => (
                    <span key={tag} className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-black text-ink/50">{translateTopicTag(tag, isEn)}</span>
                  ))}
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${urgencyTagClassMap[meta.urgencyTag]}`}>
                    {getUrgencyTagLabel(meta.urgencyTag, isEn)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(event) => onToggleFavorite(event.currentTarget)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    favorite ? 'text-rose-500' : 'text-ink/35'
                  }`}
                  aria-label={favorite ? (isEn ? 'Unsave' : '取消收藏') : (isEn ? 'Save' : '收藏百科')}
                >
                  <Heart className={`h-4 w-4 ${favorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {standalone
                  ? <h1 className="min-w-0 flex-1 text-[20px] font-black leading-tight text-ink">{careGuide.title}</h1>
                  : <h2 className="min-w-0 flex-1 text-[20px] font-black leading-tight text-ink">{careGuide.title}</h2>}
              </div>

              <section className="mt-2 rounded-[14px] border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-[12px] font-medium leading-relaxed text-ink/80">
                <span className="font-black text-emerald-800 mr-1.5">{detailLead.label}:</span>
                {detailLead.text}
              </section>
            </div>

            {meta.guideType === 'knowledge' && (
              <button type="button" onClick={onPreview} data-care-detail-hero className="block w-full overflow-hidden rounded-[18px] border border-border/40" aria-label={isEn ? `View large image of ${topic.title}` : `查看${topic.title}大图`}>
                <CareImage topic={topic} className="h-[200px] w-full object-cover" showPreviewHint />
              </button>
            )}

            <div className="min-w-0 flex-1">'''

if target in code:
    code = code.replace(target, replacement)
    with open('/Users/chuchu/aquaguide-admin-content-v0/src/pages/CareEncyclopedia.tsx', 'w') as f:
        f.write(code)
    print('SUCCESS')
else:
    print('TARGET NOT FOUND')
