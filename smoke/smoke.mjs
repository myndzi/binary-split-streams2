// Runs against the installed tarball.
import assert from 'assert';
import { EOL } from 'os';
import { split } from 'binary-split-streams2';

const run = (stream, input) =>
  new Promise((resolve, reject) => {
    const out = [];
    stream.on('data', (chunk) => out.push(String(chunk)));
    stream.on('end', () => resolve(out));
    stream.on('error', reject);
    stream.end(Buffer.from(input));
  });

function fail(err) {
  console.error(err);
  process.exit(1);
}

// The default delimiter is the one that needs os.EOL at runtime.
run(split(), 'a' + EOL + 'b')
  .then((byDefault) => {
    assert.deepStrictEqual(byDefault, ['a', 'b']);
    return run(split({}), 'c' + EOL + 'd');
  })
  .then((withOptions) => {
    assert.deepStrictEqual(withOptions, ['c', 'd']);
    return run(split('|'), 'e|f');
  })
  .then((custom) => {
    assert.deepStrictEqual(custom, ['e', 'f']);
    console.log('esm ok');
  })
  .catch(fail);
