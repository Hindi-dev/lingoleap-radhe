import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

function getGitMeta(): { commit: string; count: string } {
  const envSha = process.env.VERCEL_GIT_COMMIT_SHA;
  let commit = envSha ? envSha.slice(0, 7) : '';
  let count = '0';

  try {
    if (!commit) {
      commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    }
  } catch {
    commit = 'dev';
  }

  try {
    count = execSync('git rev-list --count HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    count = '0';
  }

  return { commit, count };
}

const gitMeta = getGitMeta();
const buildTime = new Date().toISOString();
const appVersion = `v1.${gitMeta.count}.${gitMeta.commit}`;

function versionManifestPlugin(): Plugin {
  const payload = JSON.stringify(
    {
      version: appVersion,
      commit: gitMeta.commit,
      buildTime,
    },
    null,
    2
  );

  return {
    name: 'version-manifest',
    configureServer(server) {
      server.middlewares.use('/version.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(payload);
      });
    },
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist');
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(path.join(outDir, 'version.json'), payload, 'utf-8');
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), versionManifestPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __APP_COMMIT__: JSON.stringify(gitMeta.commit),
    __BUILD_TIME__: JSON.stringify(buildTime),
  },
});
