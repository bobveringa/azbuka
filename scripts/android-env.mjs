import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

// Gradle 8.14.x (this project's wrapper version) fails to run at all on very
// new JDKs (JDK 25 errors with "Unsupported class file major version 69")
// and Capacitor 8 needs at least JDK 21, so a compatible JDK is anywhere in
// this range.
export const MIN_COMPATIBLE_JDK = 21
export const MAX_COMPATIBLE_JDK = 24

function javaExecutableName() {
  return process.platform === 'win32' ? 'java.exe' : 'java'
}

function isUsableJdk(jdkHome) {
  return existsSync(join(jdkHome, 'bin', javaExecutableName()))
}

// IntelliJ-family IDEs (including Android Studio) download JDKs a user picks
// into ~/.jdks, named like "corretto-24.0.2" or "openjdk-25.0.2". This picks
// the highest one in the compatible range without hardcoding a path tied to
// one machine/username.
function findJdkInHomeDir() {
  const jdksDir = join(homedir(), '.jdks')
  if (!existsSync(jdksDir)) {
    return null
  }

  const candidates = readdirSync(jdksDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => {
      const match = /(\d+)(?:\.\d+)*$/.exec(entry.name)
      return match ? { path: join(jdksDir, entry.name), version: Number(match[1]) } : null
    })
    .filter(
      (candidate) =>
        candidate !== null &&
        candidate.version >= MIN_COMPATIBLE_JDK &&
        candidate.version <= MAX_COMPATIBLE_JDK,
    )
    .sort((a, b) => b.version - a.version)

  return candidates[0]?.path ?? null
}

export function findCompatibleJavaHome() {
  if (process.env.JAVA_HOME && isUsableJdk(process.env.JAVA_HOME)) {
    return process.env.JAVA_HOME
  }
  return findJdkInHomeDir()
}

// Gradle needs to know where the Android SDK is. Android Studio installs it here by default.
export function findAndroidHome() {
  return (
    process.env.ANDROID_HOME ??
    (process.platform === 'win32'
      ? join(homedir(), 'AppData', 'Local', 'Android', 'Sdk')
      : process.platform === 'darwin'
        ? join(homedir(), 'Library', 'Android', 'sdk')
        : join(homedir(), 'Android', 'Sdk'))
  )
}
