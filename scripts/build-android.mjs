import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findAndroidHome,
  findCompatibleJavaHome,
  MAX_COMPATIBLE_JDK,
  MIN_COMPATIBLE_JDK,
} from './android-env.mjs'

const scriptRoot = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(scriptRoot, '..')
const androidRoot = resolve(projectRoot, 'android')

// Builds the debug APK, or with --release the signed APK that goes on GitHub.
function main() {
  const release = process.argv.includes('--release')
  if (
    release &&
    !process.env.ANDROID_KEYSTORE_PATH &&
    !existsSync(join(projectRoot, 'signing.local', 'signing.properties'))
  ) {
    console.error('No signing key found. Run "npm run android:signing" once to create it.')
    process.exit(1)
  }

  const javaHome = findCompatibleJavaHome()
  if (!javaHome) {
    console.error(
      `Could not find a JDK ${MIN_COMPATIBLE_JDK}-${MAX_COMPATIBLE_JDK} to build with.\n` +
        'Install one (e.g. via Android Studio > Settings > Build Tools > ' +
        'Gradle > Gradle JDK > Download JDK) and either set JAVA_HOME to it ' +
        'or let it land under ~/.jdks, which this script scans automatically.',
    )
    process.exit(1)
  }

  console.log(`> Building Android ${release ? 'release' : 'debug'} APK (JAVA_HOME=${javaHome})`)
  const isWindows = process.platform === 'win32'
  const gradlew = join(androidRoot, isWindows ? 'gradlew.bat' : 'gradlew')
  // Windows can't exec a .bat directly; run it through cmd.exe explicitly
  // rather than spawnSync's shell:true, which shell-concatenates args
  // instead of passing them as a real argv array.
  // Elsewhere, run it through sh, as a checkout made on Windows can lose its executable bit.
  const command = isWindows ? 'cmd.exe' : 'sh'
  const task = release ? 'assembleRelease' : 'assembleDebug'
  const args = isWindows ? ['/d', '/s', '/c', gradlew, task] : [gradlew, task]
  const result = spawnSync(command, args, {
    cwd: androidRoot,
    env: { ...process.env, JAVA_HOME: javaHome, ANDROID_HOME: findAndroidHome() },
    stdio: 'inherit',
  })

  if (result.error) {
    console.error(result.error.message)
    process.exit(1)
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }

  // A copy with a recognizable name, easy to find when sending it to a phone.
  const { version } = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf8'))
  const apk = join(projectRoot, release ? `azbuka-${version}.apk` : 'azbuka.apk')
  const built = release ? 'release/app-release.apk' : 'debug/app-debug.apk'
  copyFileSync(join(androidRoot, 'app/build/outputs/apk', built), apk)
  console.log(`\n> APK: ${apk}`)
}

main()
