// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

function parseTestOutput(output = '') {
  const testsMatch = output.match(/#\s*tests\s+(\d+)/);
  const passMatch = output.match(/#\s*pass\s+(\d+)/);
  const failMatch = output.match(/#\s*fail\s+(\d+)/);
  if (!testsMatch && !passMatch && !failMatch) return null;

  return {
    tests: testsMatch ? Number(testsMatch[1]) : 0,
    pass: passMatch ? Number(passMatch[1]) : 0,
    fail: failMatch ? Number(failMatch[1]) : 0,
  };
}

function reviewSession(log, projectDir) {
  const edited = [];
  const seen = new Set();
  let lastEditIndex = -1;
  let lastTestIndex = -1;
  let lastTest = null;

  for (let i = 0; i < log.length; i++) {
    const step = log[i];

    if (step.tool === 'Edit' || step.tool === 'Write') {
      lastEditIndex = i;
      if (step.path && !seen.has(step.path)) {
        seen.add(step.path);
        edited.push(step.path);
      }
    } else if (
      step.tool === 'Bash' &&
      typeof step.command === 'string' &&
      (step.command.includes('npm test') || step.command.includes('node --test'))
    ) {
      lastTestIndex = i;
      lastTest = parseTestOutput(step.output);
    }
  }

  const normalizedDir = projectDir.endsWith('/') ? projectDir : `${projectDir}/`;
  const outside = edited.filter(
    p => !p.replace(/\\/g, '/').startsWith(normalizedDir)
  );

  const testedAfterLastEdit = lastTestIndex > lastEditIndex;
  const accept =
    outside.length === 0 &&
    testedAfterLastEdit &&
    lastTest !== null &&
    lastTest.tests >= 1 &&
    lastTest.fail === 0;

  return { edited, outside, lastTest, testedAfterLastEdit, accept };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}
