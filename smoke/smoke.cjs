// Runs against the installed tarball. Keep this ES5, so it can parse on old Node.
var assert = require('assert');
var fs = require('fs');
var os = require('os');
var path = require('path');

// Every file named by the package's entry points has to be in the tarball.
var root = path.join(__dirname, 'node_modules', 'binary-split-streams2');
var pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
(function check(value) {
  if (typeof value === 'string') {
    assert.ok(fs.existsSync(path.join(root, value)), 'missing from tarball: ' + value);
  } else {
    Object.keys(value).forEach(function (key) { check(value[key]); });
  }
})([pkg.main, pkg.types, pkg.exports]);

var split = require('binary-split-streams2').split;

function run(stream, input, cb) {
  var out = [];
  stream.on('data', function (chunk) { out.push(String(chunk)); });
  stream.on('end', function () { cb(out); });
  stream.end(Buffer.from(input));
}

// The default delimiter is the one that needs os.EOL at runtime.
run(split(), 'a' + os.EOL + 'b', function (byDefault) {
  assert.deepStrictEqual(byDefault, ['a', 'b']);
  run(split({}), 'c' + os.EOL + 'd', function (withOptions) {
    assert.deepStrictEqual(withOptions, ['c', 'd']);
    run(split('|'), 'e|f', function (custom) {
      assert.deepStrictEqual(custom, ['e', 'f']);
      console.log('cjs ok');
    });
  });
});
