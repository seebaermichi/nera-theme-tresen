import path from 'node:path'
import { contractSuite } from '@nera-static/test-utils/theme'
import { CONTRACT } from './contract.js'

contractSuite({ root: path.resolve(import.meta.dirname, '..'), ...CONTRACT })
