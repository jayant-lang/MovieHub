import fs from 'fs';

const content = fs.readFileSync('temp_BErA93vP.js', 'utf8');

function findSnippets(kw) {
  let idx = 0;
  console.log(`\n=== SNIPPETS FOR "${kw}" ===`);
  while ((idx = content.indexOf(kw, idx)) !== -1) {
    console.log(content.slice(Math.max(0, idx - 150), Math.min(content.length, idx + 150)));
    idx += kw.length;
  }
}

findSnippets('More Like This');
findSnippets('Resources');
findSnippets('Switch');
findSnippets('artplayer');
