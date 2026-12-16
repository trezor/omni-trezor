import TrezorConnect from '@trezor/connect-web';
import { requestAccountInfo } from './connectTrezor';

jest.mock('@trezor/connect-web', () => ({
  __esModule: true,
  default: {
    selectAccount: jest.fn(),
    getAccountInfo: jest.fn()
  }
}));

beforeEach(() => {
  TrezorConnect.selectAccount.mockReset();
  TrezorConnect.getAccountInfo.mockReset();
});

it('picks an account in Suite, then loads it by xpub', async () => {
  TrezorConnect.selectAccount.mockResolvedValue({
    success: true,
    payload: [{ symbol: 'btc', path: "m/49'/0'/0'", xpub: 'xpub-test' }]
  });
  TrezorConnect.getAccountInfo.mockResolvedValue({ success: true, payload: { utxo: [] } });

  const result = await requestAccountInfo();

  expect(TrezorConnect.selectAccount).toHaveBeenCalledWith(
    expect.objectContaining({ coin: 'btc', addressSelection: 'fullAccount' })
  );
  expect(TrezorConnect.getAccountInfo).toHaveBeenCalledWith({
    coin: 'btc',
    descriptor: 'xpub-test',
    details: 'tokens'
  });
  expect(result).toEqual({ success: true, payload: { utxo: [] } });
});

it('returns the Suite error without calling getAccountInfo', async () => {
  const failure = { success: false, error: { code: 'Method_Cancel', message: 'Cancelled' } };
  TrezorConnect.selectAccount.mockResolvedValue(failure);

  expect(await requestAccountInfo()).toBe(failure);
  expect(TrezorConnect.getAccountInfo).not.toHaveBeenCalled();
});

it('fails cleanly when no xpub is shared or a call throws', async () => {
  TrezorConnect.selectAccount.mockResolvedValue({ success: true, payload: [] });
  expect((await requestAccountInfo()).success).toBe(false);

  TrezorConnect.selectAccount.mockRejectedValue(new Error('boom'));
  const result = await requestAccountInfo();
  expect(result.success).toBe(false);
  expect(result.error.message).toBe('boom');
});
