import React from 'react';
import TrezorConnect from '@trezor/connect-web';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

class ConnectTrezor extends React.Component {
  render() {
    return(
      <article className="connect-trezor">
        <h3><FontAwesomeIcon icon={faExclamationTriangle} className="is-hidden"/> Please Read Before Continuing <FontAwesomeIcon icon={faExclamationTriangle} className="is-hidden"/></h3>

        <div className="preflight-checklist-container">
          <div className="checklist">
            <p>Have you...</p>
            <ul>
              <li>Checked that the URL bar says https://trezor.github.io/omni-trezor ?</li>
              <li>Verified your recipient address?</li>
              <li>Confirmed you have at least one output in your sending address greater than or equal to 0.00008 BTC?</li>
              <li>Audited this tool's <a href="https://github.com/trezor/omni-trezor" target="_blank" rel="noopener noreferrer">source code on GitHub?</a></li>
              <li>Read the <a href="https://github.com/trezor/omni-trezor/blob/trezor/TERMS.md" target="_blank" rel="noopener noreferrer">Terms of Use?</a></li>
            </ul>
          </div>
        </div>

        <p>If so, this tool allows you to send OMNI transactions using your Trezor's Bitcoin addresses.  Click the button below to continue.</p>

        <button id="discoverAccounts" onClick={this.discoverAccounts} className="button">Connect to Trezor</button>
        <small>By continuing you agree to the <a href="https://github.com/trezor/omni-trezor/blob/trezor/TERMS.md" target="_blank" rel="noopener noreferrer">Terms of Use.</a></small>
      </article>
    )
  }

  discoverAccounts = async () => {
    this.props.setLoading(true);
    const accountResults = await requestAccountInfo();
    this.props.setLoading(false);
    this.props.parentCallback(accountResults);
  }
}

// Trezor Connect 10 removed `getAccountInfo()` without `path`/`descriptor` (the
// v9 account discovery).  The user now picks the account in Trezor Suite with
// `selectAccount`, and the returned xpub is used to load the account details.
export const requestAccountInfo = async () => {
  try {
    const selection = await TrezorConnect.selectAccount({
      coin: 'btc',
      selectionType: 'single',
      addressSelection: 'fullAccount'
    });
    if (!selection.success) {
      return selection;
    }
    const account = selection.payload[0];
    if (!account || !account.xpub) {
      return {
        success: false,
        error: { code: 'Account_NotSelected', message: 'No account was shared by Trezor Suite.' }
      };
    }
    return await TrezorConnect.getAccountInfo({
      coin: 'btc',
      descriptor: account.xpub,
      details: 'tokens'
    });
  } catch (error) {
    return {
      success: false,
      error: { code: error.code, message: error.message || String(error) }
    };
  }
};

export default ConnectTrezor;
