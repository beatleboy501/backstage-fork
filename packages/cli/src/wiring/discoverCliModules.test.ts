/*
 * Copyright 2026 The Backstage Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { createMockDirectory } from '@backstage/backend-test-utils';
import { targetPaths } from '@backstage/cli-common';
import { discoverCliModules } from './discoverCliModules';

const mockTransformLoaded = jest.fn();
jest.mock('@backstage/cli-node/config/nodeTransform.cjs', () => {
  mockTransformLoaded();
  return {};
});

describe('discoverCliModules', () => {
  const mockDir = createMockDirectory();

  beforeEach(() => {
    jest.resetModules();
    mockTransformLoaded.mockClear();
    jest.spyOn(targetPaths, 'rootDir', 'get').mockReturnValue(mockDir.path);
  });

  function setup(name: string, main: string) {
    mockDir.setContent({
      'package.json': JSON.stringify({
        devDependencies: { [name]: '*', 'other-lib': '*' },
      }),
      node_modules: {
        [name]: {
          'package.json': JSON.stringify({
            name,
            main,
            backstage: { role: 'cli-module' },
          }),
          src: { 'index.ts': 'export default {};' },
          dist: { 'index.cjs.js': 'module.exports = {};' },
        },
        'other-lib': {
          'package.json': JSON.stringify({
            name: 'other-lib',
            main: 'index.js',
            backstage: { role: 'node-library' },
          }),
          'index.js': '',
        },
      },
    });
  }

  it('finds only CLI modules and loads the source transform for TypeScript entry points', () => {
    setup('ts-cli-module', 'src/index.ts');
    const result = discoverCliModules();
    expect(result).toHaveLength(1);
    expect(result[0]).toMatch(/ts-cli-module\/src\/index\.ts$/);
    expect(mockTransformLoaded).toHaveBeenCalledTimes(1);
  });

  it('does not load the source transform for built packages', () => {
    setup('built-cli-module', 'dist/index.cjs.js');
    const result = discoverCliModules();
    expect(result).toHaveLength(1);
    expect(result[0]).toMatch(/built-cli-module\/dist\/index\.cjs\.js$/);
    expect(mockTransformLoaded).not.toHaveBeenCalled();
  });
});
