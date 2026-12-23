# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [2.3.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@2.2.0...@kiva/kv-loan-filters@2.3.0) (2026-12-23)


### Features

* **kv-loan-filters:** pass a caller context through updateSearchState ([d592520](https://github.com/kiva/kv-ui-elements/commit/d5925202bea93a4a8ed362d282162930f8294f19))





# [2.2.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@2.1.0...@kiva/kv-loan-filters@2.2.0) (2026-12-14)


### Bug Fixes

* **kv-loan-filters:** keep activity chips from throwing on unvalidated state ([183256a](https://github.com/kiva/kv-ui-elements/commit/183256a2695d03c3d9374f698a3c918867e7750f))
* **kv-loan-filters:** stop listing activity as a param lend/filter can't handle ([70f1026](https://github.com/kiva/kv-ui-elements/commit/70f10265244f5d336ed571bc4f4f4215aecd2730))


### Features

* **kv-loan-filters:** read the activity URL param as a pass-through filter ([d81afa9](https://github.com/kiva/kv-ui-elements/commit/d81afa909fa282d26175e61935606b4aeea99301))





# [2.1.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@2.0.0...@kiva/kv-loan-filters@2.1.0) (2026-11-20)


### Features

* **kv-loan-filters:** convert auto-lend LSC to FLSS filters ([d174e2e](https://github.com/kiva/kv-ui-elements/commit/d174e2e6cd81a83b8c95f2c161403648653a3199))
* **kv-loan-filters:** convert LSC criteria beyond subscription-service's mapping ([3f19106](https://github.com/kiva/kv-ui-elements/commit/3f191060f83d5949ef19354f121224e5edb0374d))
* **kv-loan-filters:** percent units, null facets and state case in LSC conversion ([078584b](https://github.com/kiva/kv-ui-elements/commit/078584b82d5bf2ab1ca0e871bcbc57e76aca50b1))
* **kv-loan-filters:** present FLSS filters as labelled criteria ([d55382f](https://github.com/kiva/kv-ui-elements/commit/d55382f9e81afd20bfddb539b6320e0d673b6ad0))





# [2.0.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.24.0...@kiva/kv-loan-filters@2.0.0) (2026-10-15)


### Bug Fixes

* **kv-loan-filters:** ignore saved search filter values of the wrong type ([a4fe773](https://github.com/kiva/kv-ui-elements/commit/a4fe7732f334bb27d2e420d3b6bde1109893b1fe))
* **kv-loan-filters:** keep a sort already in state over the category sort ([199aa57](https://github.com/kiva/kv-ui-elements/commit/199aa57a84e0004c77b802ab37c3256401eafaa6))
* **kv-loan-filters:** validate category filters through their own modules ([ecd8b54](https://github.com/kiva/kv-ui-elements/commit/ecd8b545178f71c1f0e012c94ec3836152e2b250))


* feat(kv-loan-filters)!: remove loanChannelQueryMap ([a47382f](https://github.com/kiva/kv-ui-elements/commit/a47382fc4cb4ffb52097e1be11d5e32b9ab26960))
* feat(kv-loan-filters)!: resolve the category filter by slug ([f12181d](https://github.com/kiva/kv-ui-elements/commit/f12181d61a472ef5f6e4e86ae916c3fe971f86d5))


### BREAKING CHANGES

* loanChannelQueryMap is no longer exported. Resolve categories
with categoryBySlug and pass them as allFacets.resolvedCategories.
* the category filter resolves from allFacets.resolvedCategories,
keyed by slug, instead of a numeric loan channel id and allFacets.categoryIds.
Category options are keyed by slug.





# [1.24.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.23.0...@kiva/kv-loan-filters@1.24.0) (2026-10-01)


### Bug Fixes

* **kv-loan-filters:** drop matcher account ids outside the GraphQL Int range ([2f7fb54](https://github.com/kiva/kv-ui-elements/commit/2f7fb54b48e31bd435d2959ee119d8f6ba15e5f7))


### Features

* **kv-loan-filters:** add matcherAccountIds pass-through filter ([058bbaa](https://github.com/kiva/kv-ui-elements/commit/058bbaae28ace6fcb819042efdb972fcd8d7353e))
* **kv-loan-filters:** add pass-through filter helpers ([614ed74](https://github.com/kiva/kv-ui-elements/commit/614ed748b1fed70577a0144cd4f9f6981c0bebff))
* **kv-loan-filters:** pass state, city and postal code through with pills and query params ([e81892e](https://github.com/kiva/kv-ui-elements/commit/e81892ef3141f62dacf856715d0e6c0448b0dc39))





# [1.23.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.22.2...@kiva/kv-loan-filters@1.23.0) (2026-09-29)


### Features

* **kv-loan-filters:** add FLSS to loan search state converter ([021791f](https://github.com/kiva/kv-ui-elements/commit/021791f8461ee907c032d6007eb57922f4ff2512))





## [1.22.2](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.22.1...@kiva/kv-loan-filters@1.22.2) (2026-09-21)

**Note:** Version bump only for package @kiva/kv-loan-filters





## [1.22.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.22.0...@kiva/kv-loan-filters@1.22.1) (2026-07-07)

**Note:** Version bump only for package @kiva/kv-loan-filters





# [1.22.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.21.2...@kiva/kv-loan-filters@1.22.0) (2026-04-02)


### Features

* new loan channel added ([#802](https://github.com/kiva/kv-ui-elements/issues/802)) ([7345034](https://github.com/kiva/kv-ui-elements/commit/7345034c3ab9fc8d458e550c649561191c650b39))





## [1.21.2](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.21.1...@kiva/kv-loan-filters@1.21.2) (2025-12-16)

**Note:** Version bump only for package @kiva/kv-loan-filters





## [1.21.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.21.0...@kiva/kv-loan-filters@1.21.1) (2025-10-24)


### Bug Fixes

* sort copy fix ([d089d9a](https://github.com/kiva/kv-ui-elements/commit/d089d9a84570e5c3880865f47509ea991ef0a6b5))





# [1.21.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.20.0...@kiva/kv-loan-filters@1.21.0) (2025-10-16)


### Features

* renamed sortOption ([738022f](https://github.com/kiva/kv-ui-elements/commit/738022f0835650915fc4135a14ff506f2173b368))
* revised implementation ([bff1a68](https://github.com/kiva/kv-ui-elements/commit/bff1a680a3463903391b1ce84aa862e440a4ee0e))





# [1.20.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.19.0...@kiva/kv-loan-filters@1.20.0) (2025-08-18)


### Features

* update keyword search filter data ([#633](https://github.com/kiva/kv-ui-elements/issues/633)) ([5fade69](https://github.com/kiva/kv-ui-elements/commit/5fade692e2b44fc88badba9f30b52ee31da3c279))





# [1.19.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.18.0...@kiva/kv-loan-filters@1.19.0) (2025-08-12)


### Features

* applying radio group filter to categories filters ([552c439](https://github.com/kiva/kv-ui-elements/commit/552c439ee97c0579a0c04e075f9c7991b4f1653b))





# [1.18.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.17.0...@kiva/kv-loan-filters@1.18.0) (2025-08-07)


### Features

* hasAccordion flag inverse ([b29fd20](https://github.com/kiva/kv-ui-elements/commit/b29fd209d64979a2c0687631565d8deeab02cadb))





# [1.17.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.16.2...@kiva/kv-loan-filters@1.17.0) (2025-07-10)


### Features

* getfilterchips method added to sort options ([#600](https://github.com/kiva/kv-ui-elements/issues/600)) ([8941a6f](https://github.com/kiva/kv-ui-elements/commit/8941a6f5cbfaaf5597014ff0261d1fea8a984350))





## [1.16.2](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.16.1...@kiva/kv-loan-filters@1.16.2) (2025-07-01)


### Bug Fixes

* update basic needs definition for combo page ([7051459](https://github.com/kiva/kv-ui-elements/commit/7051459c03ffdf4974de3c24fd4cc37c8a292d9b))





## [1.16.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.16.0...@kiva/kv-loan-filters@1.16.1) (2025-06-11)


### Bug Fixes

* add new loan channel ([5499bc0](https://github.com/kiva/kv-ui-elements/commit/5499bc0081c7b5d5a8550b4a25045531e27a4d73))
* correct min amount ([223376c](https://github.com/kiva/kv-ui-elements/commit/223376c5c368f21009ac0711a4576ba0eade9365))





# [1.16.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.15.4...@kiva/kv-loan-filters@1.16.0) (2025-06-10)


### Features

* add amount left filter ([8f82f33](https://github.com/kiva/kv-ui-elements/commit/8f82f3306a2b2f823c2b4ecc56feb564f0c2195b))





## [1.15.4](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.15.3...@kiva/kv-loan-filters@1.15.4) (2025-06-10)


### Bug Fixes

* add config for filter by query for loan amount ([0758d51](https://github.com/kiva/kv-ui-elements/commit/0758d51eff6fc37d0e994fbb394875cd859182bf))





## [1.15.3](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.15.2...@kiva/kv-loan-filters@1.15.3) (2025-05-30)


### Bug Fixes

* adjustments to filter modules for ui implementation ([6b76217](https://github.com/kiva/kv-ui-elements/commit/6b76217e216212ad1a302127f05f6e8eb009bfaf))





## [1.15.2](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.15.1...@kiva/kv-loan-filters@1.15.2) (2025-05-22)


### Bug Fixes

* adjust new urls for channel map ([600b5c9](https://github.com/kiva/kv-ui-elements/commit/600b5c9ae34f95d82c2cfffd48454026c7885bad))





## [1.15.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.15.0...@kiva/kv-loan-filters@1.15.1) (2025-05-22)


### Bug Fixes

* update channel map ([3c11832](https://github.com/kiva/kv-ui-elements/commit/3c1183237e6428576028daccc0616b41497568df))





# [1.15.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.14.0...@kiva/kv-loan-filters@1.15.0) (2025-05-07)


### Features

* loan channel map file updated ([#563](https://github.com/kiva/kv-ui-elements/issues/563)) ([f69c1ae](https://github.com/kiva/kv-ui-elements/commit/f69c1ae12e7cc4b4cff8b1603f47d137ac3a4581))





# [1.14.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.13.1...@kiva/kv-loan-filters@1.14.0) (2025-05-01)


### Features

* categories added to loan channel map file ([#558](https://github.com/kiva/kv-ui-elements/issues/558)) ([3d23cef](https://github.com/kiva/kv-ui-elements/commit/3d23cefa08eecf62427ab32d661ea7e665e025ed))





## [1.13.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.13.0...@kiva/kv-loan-filters@1.13.1) (2025-04-25)


### Bug Fixes

* add new filters to filterUtils and fix facet key on trusteeId ([c6d5e74](https://github.com/kiva/kv-ui-elements/commit/c6d5e743e21244b3eace59b733b3197c775e9126))





# [1.13.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.12.3...@kiva/kv-loan-filters@1.13.0) (2025-04-25)


### Bug Fixes

* additional tests for remaining filter options ([1ec6438](https://github.com/kiva/kv-ui-elements/commit/1ec643865299b23edd6714982d0c1b30ac211910))
* cleanup copied comments ([9e4f1e3](https://github.com/kiva/kv-ui-elements/commit/9e4f1e321ecef791b36b14faad58ac38f48f64c0))


### Features

* initial work to add additional possible filters coming through campaign saved searches ([6c7a734](https://github.com/kiva/kv-ui-elements/commit/6c7a73486458b671c50a5b51103768a08e1df45a))





## [1.12.3](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.12.2...@kiva/kv-loan-filters@1.12.3) (2024-11-27)


### Bug Fixes

* add ts-jest types dependency ([d5fecd2](https://github.com/kiva/kv-ui-elements/commit/d5fecd255a194fdc390e2a7c8eb4e299935dc365))





## [1.12.2](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.12.1...@kiva/kv-loan-filters@1.12.2) (2024-06-06)


### Bug Fixes

* add dafEligible to ui configs ([9bcbbce](https://github.com/kiva/kv-ui-elements/commit/9bcbbcee85eaf620ac81fac7a827c5a4947eb607))
* make dafEligible available to filterUtils ([78e8355](https://github.com/kiva/kv-ui-elements/commit/78e8355524c3c6de83a0e356de3b7d0c0cda45ea))





## [1.12.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.12.0...@kiva/kv-loan-filters@1.12.1) (2024-06-06)


### Bug Fixes

* ensure pass distributionModel value is capitalized when lowercase, converted from legacy ([55572ac](https://github.com/kiva/kv-ui-elements/commit/55572ac0a1b69f3ed864a63e78aeb2e2c3ad02ae))





# [1.12.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.11.0...@kiva/kv-loan-filters@1.12.0) (2024-06-06)


### Features

* add dafEligible as a valid loan filter for flss ([5d09f20](https://github.com/kiva/kv-ui-elements/commit/5d09f207288df270c337eec1667fcb41828d9427))





# [1.11.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.10.0...@kiva/kv-loan-filters@1.11.0) (2024-03-05)


### Bug Fixes

* update tests ([9101a56](https://github.com/kiva/kv-ui-elements/commit/9101a5650eef17c18e3529e51dd06d4c82b7ea43))


### Features

* legacy doesn't support this new filter, so we can't use in saved search ([27acab5](https://github.com/kiva/kv-ui-elements/commit/27acab56324dd923645c4a8028967378c7b0265c))





# [1.10.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.9.0...@kiva/kv-loan-filters@1.10.0) (2024-01-24)


### Features

* add new flexibleFundraisingEnabled filter ([f8a3c4c](https://github.com/kiva/kv-ui-elements/commit/f8a3c4cf180bea91b2cb4fdb64645e7ed7e52801))





# [1.9.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.8.0...@kiva/kv-loan-filters@1.9.0) (2023-09-07)


### Features

* flss filter for keyword field updated from description to keywordsearch ([#294](https://github.com/kiva/kv-ui-elements/issues/294)) ([d4e1f3c](https://github.com/kiva/kv-ui-elements/commit/d4e1f3cd1bb6a359b90e99011937608e447e9094))





# [1.8.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.7.0...@kiva/kv-loan-filters@1.8.0) (2023-08-22)


### Features

* add most recent label ([#285](https://github.com/kiva/kv-ui-elements/issues/285)) ([3ea15c6](https://github.com/kiva/kv-ui-elements/commit/3ea15c6f8af6f682b9cff282d0b38008d59269d9))





# [1.7.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.6.1...@kiva/kv-loan-filters@1.7.0) (2023-08-22)


### Features

* add most recent sort ([#284](https://github.com/kiva/kv-ui-elements/issues/284)) ([0216520](https://github.com/kiva/kv-ui-elements/commit/0216520cad4a9fe1fc02d9bcd6f853fb970f761a))





## [1.6.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.6.0...@kiva/kv-loan-filters@1.6.1) (2023-08-14)


### Bug Fixes

* page number rounded in pageoffset library ([#282](https://github.com/kiva/kv-ui-elements/issues/282)) ([cd387e0](https://github.com/kiva/kv-ui-elements/commit/cd387e0ff590575c6262e52130844bc5a9639e03))





# [1.6.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.5.0...@kiva/kv-loan-filters@1.6.0) (2023-06-21)


### Bug Fixes

* tests for previous commit ([d7ef9f4](https://github.com/kiva/kv-ui-elements/commit/d7ef9f4749e06e43b28c2bdac6e63bf5329b69a6))


### Features

* activity ID wasn't returning for validated search state ([fae691a](https://github.com/kiva/kv-ui-elements/commit/fae691a244f47e431dedec8f38017b2c8a89c6ac))





# [1.5.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.4.0...@kiva/kv-loan-filters@1.5.0) (2023-06-21)


### Features

* activity ID should handle empty array ([dda1db0](https://github.com/kiva/kv-ui-elements/commit/dda1db0ab9ba292126d947716497895cc5e20672))





# [1.4.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.3.1...@kiva/kv-loan-filters@1.4.0) (2023-06-14)


### Features

* changes to filter utils for category filter page ([081c737](https://github.com/kiva/kv-ui-elements/commit/081c7373439af3053fccd17f0fec4a691ab6e477))





## [1.3.1](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.3.0...@kiva/kv-loan-filters@1.3.1) (2023-06-09)


### Bug Fixes

* ignore the linting warnings for now ([4b11986](https://github.com/kiva/kv-ui-elements/commit/4b1198690d6de7a54962e437f9c2325a623d8987))





# [1.3.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.2.0...@kiva/kv-loan-filters@1.3.0) (2023-05-18)


### Features

* changes needed for implicit typing in CPS ([fa779e4](https://github.com/kiva/kv-ui-elements/commit/fa779e4f5cb7cf8823eeab122d4d5627960cf5bb))





# [1.2.0](https://github.com/kiva/kv-ui-elements/compare/@kiva/kv-loan-filters@1.1.0...@kiva/kv-loan-filters@1.2.0) (2023-05-05)


### Features

* remove earth day theme (different ticket) ([94ff606](https://github.com/kiva/kv-ui-elements/commit/94ff606684c48d6eb53d96c6d19eac1e8bb2bf1a))





# 1.1.0 (2023-04-27)


### Bug Fixes

* minor cleanup ([ce46b95](https://github.com/kiva/kv-ui-elements/commit/ce46b95dff75d0249135363be9e92521cc9a7788))


### Features

* implemented initial kv-loan-filters package ([1987069](https://github.com/kiva/kv-ui-elements/commit/1987069227099a2ef1cabf09d1086e6a66adee0d))
