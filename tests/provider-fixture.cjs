// Loaded only in the disposable integration server. No external payment request leaves the test.
const original = global.fetch;
global.fetch = async (url, init) => {
  if (String(url) === 'https://api.abacatepay.com/v2/transparents/create') {
    const { data } = JSON.parse(init.body);
    return Response.json({ success: true, data: { id: 'pix_' + data.externalId, amount: data.amount, status: 'PENDING', devMode: true, brCode: 'test-code', brCodeBase64: 'data:image/png;base64,AQ==', expiresAt: new Date(Date.now()+3600000).toISOString() } });
  }
  if (String(url).startsWith('https://')) throw new Error('Unexpected external call during tests');
  return original(url, init);
};
