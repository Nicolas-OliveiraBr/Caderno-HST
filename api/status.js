import {getProviderInfo} from '../lib/provider-config.js';

function json(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

export default function statusHandler(_req, res) {
  return json(res, 200, getProviderInfo());
}
