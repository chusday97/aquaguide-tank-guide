import re

file_path = '/Users/chuchu/aquaguide-admin-content-v0/src/components/CompatibilityRiskCalculator.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Define replacement for the main return block
start_marker = "  return (\n    <>\n    <section data-surface=\"compatibility-checkout-drawer\""
end_marker = "  {selectedCount < 2 ? (\n            <div className=\"text-[11px] font-bold text-ink/45\">\n              {isEn ? 'Add 2+ species to display risk assessment.' : '添加 2 种以上生物后显示风险结果。'}\n              <span className=\"sr-only\">选择至少 1 种准备加入的生物后，这里会直接给出结论。</span>\n            </div>\n          ) : ("

if start_marker not in content:
    print("Error: start_marker not found!")
    exit(1)

if end_marker not in content:
    print("Error: end_marker not found!")
    exit(1)

new_block = """  return (
    <>
    <section data-surface="compatibility-checkout-drawer" className="compatibility-calculator-root w-full overflow-hidden rounded-[22px] border border-border/80 bg-white shadow-sm">
      <span className="sr-only">当前鱼缸</span>
      <span className="sr-only">混养结果</span>
      <div className={`border-b px-5 py-4 ${selectedCount < 2 ? 'border-border/60 bg-neutral-50/70 text-ink' : meta.tone}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selectedCount < 2 ? 'bg-white border border-neutral-200 text-neutral-700 shadow-xs' : meta.iconTone}`}>
              {selectedCount < 2 ? <Scale className="h-5 w-5" /> : result.level === 'compatible' ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-black text-ink">{isEn ? 'Compatibility Workbench' : '观赏鱼混养验算台'}</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/90 text-neutral-600 font-bold border border-neutral-200/70">
                  {selectedCount < 2 ? (isEn ? 'Standby' : '等待选鱼') : statusLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-ink/55">
                {selectedCount < 2
                  ? (isEn ? 'Quick cross-check of water parameters, adult size, and temperament conflict.' : '自由组合秒级测算，支持水质交集、体型吞食及性情领地冲突交叉排查。')
                  : (isEn ? 'Review calculation evidence first before stocking.' : '选好生物后先看结论与冲突警示，再决定是否记录实际入缸。')}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-neutral-200/80 shadow-xs self-start sm:self-center">
            <button
              type="button"
              onClick={() => setCalcTab('quick')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                calcTab === 'quick'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <span>⚡</span>
              <span>{isEn ? 'Instant Quick Check' : '自由快速速查'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCalcTab('tank')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                calcTab === 'tank'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <span>🏰</span>
              <span>{isEn ? 'Tank Environment Audit' : '真实鱼缸验算'}</span>
              {selectedAquarium && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${calcTab === 'tank' ? 'bg-neutral-700 text-white' : 'bg-neutral-100 text-neutral-600'}`}>
                  {selectedAquarium.name || '鱼缸1'}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-4 pb-8 lg:grid-cols-[minmax(360px,460px)_minmax(0,1fr)] lg:gap-6 lg:p-6 lg:items-start">
        {calcTab === 'quick' ? (
          <section className="rounded-[18px] bg-white/80 p-3.5 lg:col-start-1 border border-border/60 shadow-xs">
            <div className="mb-2 text-[12px] font-black text-ink">{isEn ? 'Search & Add Species' : '搜索与添加鱼类'}</div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={isEn ? 'Search species to add (e.g. Guppy, Tetra...)' : '搜索物种名称，如：孔雀鱼、斑马鱼、神仙鱼...'}
                className="h-10 rounded-[14px] border-neutral-200 bg-white pl-9 text-[12px] font-medium text-ink placeholder:text-ink/40 focus-visible:ring-1 focus-visible:ring-neutral-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/35 hover:text-ink/70"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {searchResults.length > 0 && (
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {searchResults.map(fish => {
                  const taxonomy = getCareTaxonomyPath(fish);
                  return (
                    <button
                      key={fish.id}
                      type="button"
                      onClick={() => addSpecies(fish)}
                      className="grid min-h-[54px] grid-cols-[44px_1fr_auto] items-center gap-2 rounded-[14px] border border-neutral-200 bg-white px-2 py-1.5 text-left transition-colors hover:border-neutral-400"
                    >
                      <span className="flex h-10 w-10 items-center justify-center overflow-visible rounded-full">
                        <img src={getDisplayImage(fish)} alt={fish.name} className={`max-h-9 max-w-10 object-contain ${getSpeciesImageClass(fish)}`} referrerPolicy="no-referrer" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-black text-ink">{getSpeciesNameLocalized(fish, isEn)}</span>
                        <span className="block truncate text-[10px] font-medium text-ink/45">
                          {taxonomy.temperatureBand} · {taxonomy.size} · {getEffectiveHousingLabel(fish, isEn)}
                        </span>
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-black text-neutral-800">{isEn ? 'Add' : '+ 加入'}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Presets */}
            <div className="mt-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-black text-ink/70">⚡ 快速组合测试（一键载入）</span>
                <span className="text-[10px] text-ink/40 font-medium">点击即可快速验算</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_PAIR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyQuickPair(preset.speciesIds)}
                    className="flex flex-col text-left p-2.5 rounded-[14px] border border-neutral-200/80 bg-neutral-50/70 hover:bg-white hover:border-neutral-300 hover:shadow-xs transition-all group"
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-[11px] font-black text-ink/80 group-hover:text-ink">{preset.title}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${preset.badgeTone}`}>
                        {preset.badge}
                      </span>
                    </div>
                    <span className="text-[10px] text-ink/50 font-medium truncate">{preset.names}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Species In Quick Mode */}
            <div className="mt-3.5 rounded-[14px] border border-neutral-200/70 bg-white p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-black text-ink">
                    已选生物 ({selectedCount})
                  </span>
                  <span className={`text-[10px] font-bold ${selectedCount >= 2 ? 'text-emerald-700' : 'text-ink/40'}`}>
                    {selectedCount === 0 ? '还未添加' : selectedCount === 1 ? '还需添加 1 种' : '已满足计算条件'}
                  </span>
                </div>
                {selectedSpecies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsClearConfirmOpen(true)}
                    className="text-[10px] font-bold text-ink/40 hover:text-rose-600 transition-colors"
                  >
                    清空全部
                  </button>
                )}
              </div>

              {selectedSpecies.length === 0 ? (
                <div className="py-3 text-center text-[11px] text-ink/40 font-medium bg-neutral-50/80 rounded-lg border border-dashed border-neutral-200">
                  从上方搜索、点选快速组合或下方推荐候选加入鱼类
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedSpecies.map(fish => (
                    <div key={fish.id} className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-neutral-50/80 py-1 pl-1.5 pr-2 shadow-xs transition-all hover:bg-neutral-100">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-visible">
                        <img src={getDisplayImage(fish)} alt={fish.name} className={`max-h-6 max-w-7 object-contain ${getSpeciesImageClass(fish)}`} referrerPolicy="no-referrer" />
                      </div>
                      <span className="text-[11px] font-bold text-ink/80">{getSpeciesNameLocalized(fish, isEn)}</span>
                      <span className="text-[10px] font-bold text-neutral-400">×{Math.max(1, selectedQuantitiesById[fish.id] || currentQuantityBySpeciesId[fish.id] || 1)}</span>
                      <div className="flex items-center gap-1 ml-1 pl-1 border-l border-neutral-200">
                        <button
                          type="button"
                          aria-label="+"
                          onClick={() => setSelectedQuantitiesById(prev => ({
                            ...prev,
                            [fish.id]: Math.max(1, prev[fish.id] || currentQuantityBySpeciesId[fish.id] || 1) + 1,
                          }))}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-black text-neutral-700 shadow-xs hover:bg-neutral-200"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          aria-label={`移除${fish.name}`}
                          onClick={() => {
                            updateSpeciesIds(prev => prev.filter(id => id !== fish.id));
                            setSelectedQuantitiesById(prev => {
                              const next = { ...prev };
                              delete next[fish.id];
                              return next;
                            });
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-neutral-400 shadow-xs hover:text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommended Candidates */}
            <div className="mt-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[12px] font-black text-ink">{isEn ? 'Popular Candidates' : '热门候选鱼类'}</div>
                  <div className="mt-0.5 text-[10px] font-bold text-ink/42">{isEn ? 'Tap card to add instantly.' : '轻点卡片即可一键加入混养验算。'}</div>
                </div>
              </div>
              <div className="relative -mx-1 min-w-0 overflow-hidden">
                <div className="app-scrollbar-hidden flex w-full min-w-0 snap-x snap-mandatory gap-2 overflow-x-scroll overflow-y-hidden overscroll-x-contain px-1 pb-1 touch-pan-x [-webkit-overflow-scrolling:touch]">
                  {commonPreviewSpecies.slice(0, 8).map(fish => {
                    const taxonomy = getCareTaxonomyPath(fish);
                    return (
                      <button
                        key={fish.id}
                        type="button"
                        onClick={() => addSpecies(fish)}
                        className="grid w-[80px] shrink-0 snap-start gap-1 rounded-[14px] border border-neutral-200/80 bg-white p-1.5 text-left transition-colors hover:border-neutral-300 hover:shadow-xs"
                        aria-label={isEn ? `Add ${fish.name} to calculation` : `加入${fish.name}到混养计算`}
                      >
                        <span className={`flex h-[52px] w-full items-center justify-center overflow-visible rounded-[11px] bg-neutral-50/60`}>
                          <img
                            src={getDisplayImage(fish)}
                            alt={fish.name}
                            className={`max-h-[48px] max-w-[70px] object-contain ${getSpeciesImageClass(fish)}`}
                            referrerPolicy="no-referrer"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[11px] font-black text-ink">{getSpeciesNameLocalized(fish, isEn)}</span>
                          <span className="mt-0.5 block truncate text-[9px] font-bold text-ink/42">
                            {taxonomy.size} · {getEffectiveHousingLabel(fish, isEn)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={onBrowseAtlas}
                    className="flex w-[80px] shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed border-neutral-300 bg-neutral-50/60 p-2 text-center text-neutral-700 shadow-xs hover:bg-white"
                    aria-label={isEn ? 'Browse more species' : '浏览更多图鉴'}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-600 shadow-xs">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-black leading-tight">{isEn ? 'More' : '更多'}</span>
                    <span className="text-[9px] font-bold leading-tight text-neutral-400">{isEn ? 'Atlas' : '图鉴'}</span>
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-3 text-[10px] font-bold leading-4 text-ink/45">
              {isEn ? 'Current calculator scope: fish only. Reef organisms, invertebrates and reptiles require dedicated compatibility models.' : '当前计算范围：鱼类。珊瑚、虾螺蟹和爬宠需要独立兼容性模型，不会在这里给出伪结论。'}
            </p>
          </section>
        ) : (
          <section className="rounded-[18px] bg-white/80 p-3.5 lg:col-start-1 border border-border/60 shadow-xs">
            <div className="mb-3 rounded-[16px] border border-neutral-200/80 bg-neutral-50/60 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[12px] font-black text-ink">{isEn ? 'Calculate by Tank' : '按真实鱼缸环境计算'}</div>
                  <div className="mt-0.5 text-[10px] font-bold text-ink/45">{isEn ? 'Import current tank livestock without modifying tank state.' : '导入真实缸内活体，结合鱼缸水体容积与过滤验算负荷。'}</div>
                </div>
                <span className="shrink-0 rounded-full bg-white border border-neutral-200/80 px-2 py-1 text-[10px] font-black text-neutral-700">
                  {currentLivestock.length} 种活体
                </span>
              </div>
              {aquariums.length > 1 ? (
                <label className="mt-2 flex h-10 items-center gap-2 rounded-[13px] bg-white px-3 text-[11px] font-black text-ink/70 border border-neutral-200/70">
                  <span className="shrink-0 text-ink/42">{isEn ? 'Aquarium' : '鱼缸'}</span>
                  <select
                    value={selectedAquarium?.id || ''}
                    onChange={(event) => setSelectedAquariumId(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[12px] font-black outline-none"
                  >
                    {aquariums.map(aquarium => (
                      <option key={aquarium.id} value={aquarium.id}>{getAquariumLabel(aquarium, isEn)}</option>
                    ))}
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 text-ink/35" />
                </label>
              ) : (
                <div className="mt-2 rounded-[13px] bg-white px-3 py-2 text-[11px] font-bold text-ink/58 border border-neutral-200/70">{getAquariumLabel(selectedAquarium, isEn)}</div>
              )}
              {currentLivestock.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {currentLivestock.slice(0, 6).map(item => (
                    <span key={item.species?.id || item.record?.fishId || item.species?.name} className="rounded-full bg-white border border-neutral-200/70 px-2 py-1 text-[10px] font-black text-ink/62">
                      {item.species?.name || '未知生物'} × {item.record?.quantity || 1}
                    </span>
                  ))}
                  {currentLivestock.length > 6 && <span className="rounded-full bg-white px-2 py-1 text-[10px] font-black text-ink/42">+{currentLivestock.length - 6}</span>}
                </div>
              ) : (
                <div className="mt-2 rounded-[13px] bg-white px-3 py-2 text-[11px] font-bold text-ink/45 border border-neutral-200/70">
                  {isEn ? 'Current tank has no livestock. Search and add planning candidates explicitly; no species will be generated from the tank.' : '当前鱼缸暂无活体，请通过搜索主动加入规划物种；系统不会从空缸生成缸内物种。'}
                </div>
              )}
              {missingLivestockCount > 0 && (
                <div className="mt-2 text-[10px] font-bold text-amber-700">
                  有 {missingLivestockCount} 条旧记录缺少图鉴数据，已跳过。
                </div>
              )}
              {selectedAquarium && (
                <div className="mt-2 rounded-[13px] border border-sky-100 bg-sky-50/65 p-2.5">
                  <div className="text-[10px] font-black text-sky-900">{isEn ? 'Optional: include your real tank experience' : '可选：把你的实际养缸经验算进去'}</div>
                  <p className="mt-1 text-[10px] font-semibold leading-4 text-sky-950/65">
                    {isEn
                      ? 'Has this tank run for 3+ months, stayed stable for 2+ months, with regular maintenance and no recent water-quality incident?'
                      : '这个缸是否已运行 ≥3 个月，最近 ≥2 个月状态稳定、维护规律，且没有近期水质事故？'}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      aria-pressed={stabilityConfirmation === 'stable'}
                      onClick={() => setStabilityConfirmationByAquariumId(prev => ({ ...prev, [selectedAquarium.id]: 'stable' }))}
                      className={`min-h-9 rounded-full border px-2 text-[10px] font-black ${stabilityConfirmation === 'stable' ? 'border-sky-300 bg-white text-sky-800' : 'border-sky-100 bg-white/70 text-ink/52'}`}
                    >
                      {isEn ? 'Yes, stable' : '是，符合'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={stabilityConfirmation === 'unknown'}
                      onClick={() => setStabilityConfirmationByAquariumId(prev => ({ ...prev, [selectedAquarium.id]: 'unknown' }))}
                      className={`min-h-9 rounded-full border px-2 text-[10px] font-black ${stabilityConfirmation === 'unknown' ? 'border-slate-300 bg-white text-ink/70' : 'border-sky-100 bg-white/70 text-ink/52'}`}
                    >
                      {isEn ? 'Not sure' : '不确定'}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[9px] font-semibold leading-4 text-sky-950/48">
                    {isEn ? 'This can only soften capacity/load reminders. It never overrides predation, water-type or temperature conflicts.' : '只会修正容量/负荷类软提醒，不会覆盖捕食、水体类型或温度冲突。'}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={importAquariumLivestock}
                disabled={isRecording}
                className="mt-3 h-10 w-full rounded-full bg-neutral-900 text-[12px] font-black text-white disabled:bg-ink/10 disabled:text-ink/35 transition-colors hover:bg-neutral-800"
              >
                {isEn ? 'Import Livestock & Calculate' : '导入该鱼缸生物计算'}
              </button>
            </div>

            <div className="mb-2 text-[12px] font-black text-ink">{isEn ? 'Add Extra Species' : '添加更多待测试物种'}</div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/45" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={isEn ? 'Search and add species to evaluate' : '搜索并加入要混养的生物'}
                className="h-10 rounded-[14px] border-neutral-200 bg-white pl-8 text-[12px] font-medium text-ink placeholder:text-ink/40"
              />
            </div>

            {searchResults.length > 0 && (
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {searchResults.map(fish => {
                  const taxonomy = getCareTaxonomyPath(fish);
                  return (
                    <button
                      key={fish.id}
                      type="button"
                      onClick={() => addSpecies(fish)}
                      className="grid min-h-[54px] grid-cols-[44px_1fr_auto] items-center gap-2 rounded-[14px] border border-neutral-200 bg-white px-2 py-1.5 text-left transition-colors hover:border-neutral-400"
                    >
                      <span className="flex h-10 w-10 items-center justify-center overflow-visible rounded-full">
                        <img src={getDisplayImage(fish)} alt={fish.name} className={`max-h-9 max-w-10 object-contain ${getSpeciesImageClass(fish)}`} referrerPolicy="no-referrer" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-black text-ink">{getSpeciesNameLocalized(fish, isEn)}</span>
                        <span className="block truncate text-[10px] font-medium text-ink/45">
                          {taxonomy.temperatureBand} · {taxonomy.size} · {getEffectiveHousingLabel(fish, isEn)}
                        </span>
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-black text-neutral-800">{isEn ? 'Add' : '加入'}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <div className="flex flex-col gap-4 lg:col-start-2">
          {calcTab === 'tank' && (
            <section className="rounded-[18px] border border-border/60 bg-white/90 p-4 shadow-xs">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-border/50 pb-2">
                <div>
                  <div className="text-[13px] font-black text-ink">{selectedTitle}</div>
                  <div className={`mt-0.5 text-[11px] font-bold ${selectedCount >= 2 ? 'text-emerald-700' : 'text-ink/42'}`}>{selectedHint}</div>
                </div>
                {selectedSpecies.length > 0 && (
                  <button type="button" onClick={() => setIsClearConfirmOpen(true)} className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-ink/55 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                    清空
                  </button>
                )}
              </div>
              {selectedSpecies.length === 0 ? (
                <div className="rounded-[14px] bg-bg/80 px-4 py-6 text-center">
                  <div className="text-[13px] font-black text-ink/50">{isEn ? 'No species added yet.' : '还没有添加生物。'}</div>
                  <p className="mt-1 text-[11px] font-medium text-ink/40">从左侧搜索或从鱼缸导入活体加入混养计算</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {selectedSpecies.map(fish => (
                    <div key={fish.id} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50/80 py-1 pl-1.5 pr-2 shadow-xs transition-all hover:bg-neutral-100">
                      <div className="flex h-8 w-9 shrink-0 items-center justify-center overflow-visible">
                        <img src={getDisplayImage(fish)} alt={fish.name} className={`max-h-7 max-w-9 object-contain ${getSpeciesImageClass(fish)}`} referrerPolicy="no-referrer" />
                      </div>
                      <div className="min-w-0 pr-1 text-left">
                        <span className="block truncate text-[12px] font-black text-ink">{getSpeciesNameLocalized(fish, isEn)}</span>
                        <span className="block text-[10px] font-bold text-neutral-500">×{Math.max(1, selectedQuantitiesById[fish.id] || currentQuantityBySpeciesId[fish.id] || 1)}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-auto pl-1 border-l border-neutral-200">
                        <button
                          type="button"
                          aria-label="+"
                          onClick={() => setSelectedQuantitiesById(prev => ({
                            ...prev,
                            [fish.id]: Math.max(1, prev[fish.id] || currentQuantityBySpeciesId[fish.id] || 1) + 1,
                          }))}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-black text-neutral-700 shadow-xs hover:bg-neutral-100 focus-visible:outline-none"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          aria-label={`移除${fish.name}`}
                          onClick={() => {
                            updateSpeciesIds(prev => prev.filter(id => id !== fish.id));
                            setSelectedQuantitiesById(prev => {
                              const next = { ...prev };
                              delete next[fish.id];
                              return next;
                            });
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink/40 shadow-xs hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Right Column: Diagnostic Stage or Results */}
          {selectedCount < 2 ? (
            <div className="rounded-[20px] border border-neutral-200/80 bg-gradient-to-b from-neutral-50/90 to-white p-5 text-left shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-black text-xs shadow-xs">
                  AI
                </div>
                <div>
                  <h3 className="text-[14px] font-black text-neutral-900">AquaGuide 科学混养校验引擎</h3>
                  <p className="text-[11px] text-neutral-500 font-medium">加入 2 种或更多生物后，系统将进行以下三维交叉演算：</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
                <div className="rounded-[14px] border border-neutral-200/70 bg-white p-3 shadow-xs">
                  <div className="text-xl mb-1">🌡️</div>
                  <div className="text-[12px] font-black text-neutral-800">水温与 pH 交集</div>
                  <p className="text-[10px] text-neutral-500 mt-1 leading-relaxed">
                    核对两者的最适水温与 pH 耐受重叠区间，阻断原生水质冲突。
                  </p>
                </div>
                <div className="rounded-[14px] border border-neutral-200/70 bg-white p-3 shadow-xs">
                  <div className="text-xl mb-1">📏</div>
                  <div className="text-[12px] font-black text-neutral-800">成体体型与吞食</div>
                  <p className="text-[10px] text-neutral-500 mt-1 leading-relaxed">
                    比对捕食口裂与最小生物身长，精准拦截大鱼吃小鱼的惨剧。
                  </p>
                </div>
                <div className="rounded-[14px] border border-neutral-200/70 bg-white p-3 shadow-xs">
                  <div className="text-xl mb-1">⚔️</div>
                  <div className="text-[12px] font-black text-neutral-800">性情与水层竞争</div>
                  <p className="text-[10px] text-neutral-500 mt-1 leading-relaxed">
                    排查领地争夺、啃咬长鳍及同层抢食冲撞，保障各水层和平共栖。
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-neutral-100/80 border border-neutral-200/60 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-neutral-700">引擎就绪，等待加入生物</span>
                </div>
                <span className="text-[10px] text-neutral-500 font-medium">在左侧搜索、点击「快速组合」或选候选鱼</span>
              </div>
            </div>
          ) : (
            <section className={`rounded-[18px] border p-4 shadow-xs ${meta.tone}`}>
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-current/10 pb-2">
                <span className="text-[13px] font-black">{isEn ? 'Compatibility Results' : '计算结果'}</span>
                <span className="text-[11px] font-bold opacity-75">{selectedCount} 种生物</span>
              </div>
"""

# Now find where the section ends:
# The section in original file starts with:
# <section className={selectedCount >= 2 ? `rounded-[18px] border p-4 shadow-xs ${meta.tone}` : 'rounded-[18px] border border-border/50 bg-white/60 p-4'}>
# ...
#   {selectedCount < 2 ? (
#     <div className="text-[11px] font-bold text-ink/45">
#       ...
#     </div>
#   ) : (

pattern = re.compile(
    re.escape(start_marker) + r".*?" + re.escape(end_marker),
    re.DOTALL
)

if not pattern.search(content):
    print("Pattern match failed!")
    exit(1)

content = pattern.sub(new_block, content)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully applied compatibility workbench layout!")
