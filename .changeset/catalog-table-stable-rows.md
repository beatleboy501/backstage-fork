---
'@backstage/plugin-catalog': patch
---

Fixed the catalog table remounting every row each time it re-rendered, which caused visible flicker for example when starring or unstarring an entity.
