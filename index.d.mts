// Types for the ES module entry (index.mjs). TypeScript reads index.d.ts as
// CommonJS, so under `moduleResolution: node16` or `nodenext` its default export
// would type a default import as the whole module instead of the component.
import * as React from 'react'
import type { ReactJsonViewProps } from './index.js'

export * from './index.js'

declare const ReactJson: React.ComponentType<ReactJsonViewProps>
export default ReactJson
