---
'@backstage/cli': patch
---

Fixed `yarn backstage-cli` failing with an `ERR_IMPORT_ATTRIBUTE_MISSING` or `ERR_MODULE_NOT_FOUND` error when a CLI module from the same workspace, such as one created with `yarn new`, is installed as a dependency of the project root on newer versions of Node.js.
