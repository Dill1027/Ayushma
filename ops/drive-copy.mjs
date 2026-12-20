import { readFileSync, statSync, writeFileSync, realpathSync } from 'node:fs'
import { basename, join, isAbsolute } from 'node:path'

// Called only after the encrypted local archive has been written.
export function copyEncrypted(archive, encrypted, env = process.env) {
  if (env.AYUSHMA_DRIVE_ENABLED !== '1') return false
  const dir = env.AYUSHMA_DRIVE_DIR
  if (!dir || !isAbsolute(dir) || !statSync(dir).isDirectory())
    throw Error('Local backup saved. Configure an existing absolute Drive folder')
  const target = join(realpathSync(dir), basename(archive))
  if (!target.endsWith('.enc')) throw Error('Expected encrypted archive')
  writeFileSync(target, encrypted, { flag: 'wx', mode: 0o600 })
  if (!readFileSync(target).equals(encrypted)) throw Error('Drive folder copy verification failed')
  return true
}
