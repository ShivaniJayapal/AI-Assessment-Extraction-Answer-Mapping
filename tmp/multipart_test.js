import fs from 'fs';

async function run() {
  const qpBuf = fs.readFileSync('./tmp/sample-question.txt');
  const asBuf = fs.readFileSync('./tmp/sample-answer.txt');

  const form = new FormData();
  // Node 18+ supports global File
  form.append('questionPaper', new File([qpBuf], 'sample-question.txt', { type: 'text/plain' }));
  form.append('answerSheet', new File([asBuf], 'sample-answer.txt', { type: 'text/plain' }));

  const res = await fetch('http://localhost:3001/api/process', { method: 'POST', body: form });
  const txt = await res.text();
  console.log('status', res.status);
  console.log(txt);
}

run().catch((e) => { console.error(e); process.exit(1); });
