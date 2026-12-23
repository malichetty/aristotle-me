// unpacks one file on the side, so the page never waits for it
import { unpack } from './unpack.js';
onmessage = ({ data }) => {
  const out = unpack(new Uint8Array(data));
  postMessage(out, [out.buffer]);
};
