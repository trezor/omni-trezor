// jsdom (as shipped with react-scripts 5) does not provide the encoding API
// that @trezor/connect-web 10 expects to find on globalThis.
import { TextDecoder, TextEncoder } from 'util';

if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder;
}
