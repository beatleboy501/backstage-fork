---
'@backstage/core-components': patch
---

Fixed the `LogViewer` clearing the user's text selection when the surrounding component re-renders with unchanged log output, which made it hard to copy text from logs.
