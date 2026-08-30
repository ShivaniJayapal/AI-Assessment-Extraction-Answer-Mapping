const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

(async () => {
  const form = new FormData();
  // Use small real-image PNG test files
  const qp = fs.createReadStream(path.join(__dirname, 'test_q.png'));
  const as = fs.createReadStream(path.join(__dirname, 'test_a.png'));
  form.append('questionPaper', qp, { filename: 'test_q.png', contentType: 'image/png' });
  form.append('answerSheet', as, { filename: 'test_a.png', contentType: 'image/png' });

  try {
    const res = await axios.post('http://localhost:3000/api/process', form, { headers: form.getHeaders(), maxBodyLength: Infinity });
    console.log('STATUS', res.status);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (e) {
    console.error('ERR', e.message);
  }
})();
