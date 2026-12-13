
const { pool } = require('./src/config/db');
const bcrypt = require('bcryptjs');
const readline = require('readline');

function hiddenInput(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    let value = '';

    function onData(key) {
      if (key === '\u0003') {
        stdin.setRawMode(false);
        stdin.pause();
        process.exit();
      }

      if (key === '\r' || key === '\n') {
        stdout.write('\n');
        stdin.removeListener('data', onData);
        stdin.setRawMode(false);
        stdin.pause();
        resolve(value);
        return;
      }

      if (key === '\u0008' || key === '\u007f') {
        value = value.slice(0, -1);
        return;
      }

      if (key >= ' ') {
        value += key;
      }
    }

    stdin.on('data', onData);
  });
}

async function main() {
  const name = 'Admin SHARENA';
  const email = 'bukayosaka100705@gmail.com';

  const existing = await pool.query(
    'SELECT id, role FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );

  if (existing.rows.length > 0) {
    console.log('Email tersebut sudah terdaftar.');
    console.log('ID:', existing.rows[0].id);
    console.log('Role:', existing.rows[0].role);
    console.log('Tidak ada data yang diubah.');
    return;
  }

  const password = await hiddenInput('Buat password admin: ');

  if (password.length < 12) {
    throw new Error('Password minimal 12 karakter.');
  }

  const confirmation = await hiddenInput('Ulangi password: ');

  if (password !== confirmation) {
    throw new Error('Password tidak sama.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await pool.query(
    `INSERT INTO users
      (full_name, email, password_hash, role, verification_status, is_active)
     VALUES ($1, $2, $3, 'ADMIN', 'verified', TRUE)`,
    [name, email, passwordHash]
  );

  console.log('\nAkun Admin SHARENA berhasil dibuat!');
  console.log('Email:', email);
  console.log('Role: ADMIN');
}

main()
  .catch((error) => {
    console.error('\nGagal membuat admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
