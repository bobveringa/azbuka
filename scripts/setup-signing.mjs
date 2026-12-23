// Creates the Android release key once, and with --github saves it as repository secrets.
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findCompatibleJavaHome } from './android-env.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const folder = join(projectRoot, 'signing.local')
const keystore = join(folder, 'release.p12')
const properties = join(folder, 'signing.properties')

function fail(message) {
  console.error(message)
  process.exit(1)
}

function run(command, args, options) {
  const result = spawnSync(command, args, { cwd: projectRoot, stdio: ['pipe', 'inherit', 'inherit'], ...options })
  if (result.error) fail(`${command}: ${result.error.message}`)
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (existsSync(keystore) !== existsSync(properties)) {
  fail(`${folder} has only one of release.p12 and signing.properties. Restore the other from your backup.`)
}

if (existsSync(keystore)) {
  console.log(`> Using the existing key in ${folder}`)
} else {
  const javaHome = findCompatibleJavaHome()
  if (!javaHome) fail('Could not find a JDK. Set JAVA_HOME to JDK 21 to 24.')
  mkdirSync(folder, { recursive: true })
  const password = randomBytes(24).toString('hex')
  // Saved first, so there is never a key without its password.
  writeFileSync(properties, `password=${password}\n`, { mode: 0o600 })
  run(
    join(javaHome, 'bin', process.platform === 'win32' ? 'keytool.exe' : 'keytool'),
    [
      '-genkeypair', '-keystore', keystore, '-storetype', 'PKCS12', '-alias', 'azbuka',
      '-keyalg', 'RSA', '-keysize', '4096', '-validity', '10000', '-dname', 'CN=Azbuka',
      '-storepass:env', 'KEY_PASSWORD',
    ],
    { env: { ...process.env, KEY_PASSWORD: password } },
  )
  console.log(`> Created the release key in ${folder}. Back this folder up somewhere safe and private.`)
}

if (process.argv.includes('--github')) {
  const password = /^password=(.+)$/m.exec(readFileSync(properties, 'utf8'))?.[1].trim()
  if (!password) fail(`No password in ${properties}`)
  // Passed on stdin, so the values never show up in a process list.
  run('gh', ['secret', 'set', 'ANDROID_KEYSTORE_BASE64'], { input: readFileSync(keystore).toString('base64') })
  run('gh', ['secret', 'set', 'ANDROID_KEYSTORE_PASSWORD'], { input: password })
}
