with open('/Users/chuchu/aquaguide-admin-content-v0/src/pages/CareEncyclopedia.tsx', 'r') as f:
    code = f.read()

target = '''                          {!isObservationGuideStep && activeInteractiveStep.imageUrl && (
                            <ResilientImage
                              src={activeInteractiveStep.imageUrl}
                              alt={activeInteractiveStep.title}
                              className={topic.id === 'care_29'
                                ? 'mt-2 aspect-[412/561] w-full max-w-[340px] mx-auto rounded-[16px] object-contain shadow-xs border border-border/40'
                                : 'mt-2 aspect-square w-full rounded-[16px] object-cover'}
                              loading="lazy"
                              decoding="async"
                            />
                          )}'''

replacement = '''                          {!isObservationGuideStep && activeInteractiveStep.imageUrl && (
                            <div className="mt-2.5 flex justify-center">
                              <ResilientImage
                                src={activeInteractiveStep.imageUrl}
                                alt={activeInteractiveStep.title}
                                className="aspect-[412/561] w-full max-w-[280px] rounded-[16px] object-contain shadow-xs border border-border/40 bg-white"
                                loading="lazy"
                                decoding="async"
                              />
                            </div>
                          )}'''

if target in code:
    code = code.replace(target, replacement)
    with open('/Users/chuchu/aquaguide-admin-content-v0/src/pages/CareEncyclopedia.tsx', 'w') as f:
        f.write(code)
    print('SUCCESS IMAGE SIZE')
else:
    print('IMAGE TARGET NOT FOUND')
