import { execFileSync, execSync } from 'node:child_process';

function run(command, args) {
  execFileSync(command, args, { stdio: 'inherit' });
}

function getCurrentBranch() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', {
      encoding: 'utf8',
    }).trim();
    return branch || 'main';
  } catch {
    return 'main';
  }
}

function getDefaultCommitMessage() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return `deploy: update ${timestamp}`;
}

try {
  const customMessage = process.argv.slice(2).join(' ').trim();
  const branch = getCurrentBranch();

  console.log('Memeriksa status repository Git...');
  const status = execSync('git status --porcelain', { encoding: 'utf8' }).trim();

  if (status) {
    console.log('Menambahkan perubahan file...');
    run('git', ['add', '-A']);

    const commitMessage = customMessage || getDefaultCommitMessage();
    console.log(`Membuat commit: "${commitMessage}"`);
    run('git', ['commit', '-m', commitMessage]);
  } else {
    console.log('Tidak ada perubahan file baru untuk di-commit. Lanjut push ke GitHub...');
  }

  console.log(`Mengirim (push) ke GitHub (origin/${branch})...`);
  run('git', ['push', 'origin', branch]);

  console.log('Deploy ke GitHub selesai!');
} catch (error) {
  console.error('Deploy ke GitHub gagal. Periksa pesan error di atas.');
  process.exit(1);
}
