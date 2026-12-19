
import { useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [message, setMessage] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [signature, setSignature] = useState("");
  const [hash, setHash] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [keyStatus, setKeyStatus] = useState("");

  async function generateKeys() {
    try {
      setLoading(true);
      setKeyStatus("");

      const response = await fetch(`${API}/api/generate-keys`, {
        method: "POST"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Key generation failed.");
      }

      setPrivateKey(data.private_key);
      setPublicKey(data.public_key);
      setSignature("");
      setHash("");
      setResult(null);
      setKeyStatus("RSA keys generated successfully!");
    } catch (error) {
      setKeyStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function signMessage() {
    if (!message.trim()) {
      alert("Please enter an email message.");
      return;
    }

    if (!privateKey) {
      alert("Please generate RSA keys first.");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await fetch(`${API}/api/sign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: message,
          private_key: privateKey
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Signing failed.");
      }

      setSignature(data.signature);
      setHash(data.hash);
      setResult({
        valid: true,
        title: "Message Signed Successfully",
        description: "Your email has been digitally signed using RSA-PSS and SHA-256."
      });
    } catch (error) {
      setResult({
        valid: false,
        title: "Signing Failed",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }

  async function verifyMessage() {
    if (!message.trim()) {
      alert("Please enter a message.");
      return;
    }

    if (!signature || !publicKey) {
      alert("Please generate keys and sign a message first.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/api/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: message,
          signature: signature,
          public_key: publicKey
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Verification failed.");
      }

      setHash(data.hash);
      setResult({
        valid: data.valid,
        title: data.result === "VALID"
          ? "Signature Verified"
          : "Message Tampering Detected",
        description: data.message
      });
    } catch (error) {
      setResult({
        valid: false,
        title: "Verification Error",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }

  function clearMessage() {
    setMessage("");
    setSignature("");
    setHash("");
    setResult(null);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div>
            <h2>MailProof</h2>
            <span>SECURE EMAIL SYSTEM</span>
          </div>
        </div>

        <div className="nav-heading">MAIN MENU</div>

        <a className="nav-item active" href="#dashboard">
          <span>▦</span> Dashboard
        </a>
        <a className="nav-item" href="#compose">
          <span>✉</span> Compose Email
        </a>
        <a className="nav-item" href="#keys">
          <span>🔑</span> RSA Key Generation
        </a>
        <a className="nav-item" href="#verification">
          <span>✓</span> Verification
        </a>

        <div className="sidebar-bottom">
          <div className="secure-box">
            <span>🛡️</span>
            <h3>Secure by Design</h3>
            <p>Message integrity through digital signatures.</p>
          </div>
          <p className="version">MailProof v1.0 · Academic Project</p>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard</h1>
          </div>
          <div className="system-status">
            <span className="status-dot"></span>
            Security System
            <strong>Active</strong>
          </div>
        </header>

        <section className="welcome">
          <div>
            <span className="welcome-label">WELCOME TO MAILPROOF</span>
            <h2>Protect Your Emails with Digital Signatures</h2>
            <p>
              Sign your messages, verify authenticity and detect
              unauthorized modifications with cryptographic security.
            </p>
            <a href="#compose" className="primary-link">
              Start Signing <span>→</span>
            </a>
          </div>
          <div className="welcome-art">🛡️</div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon purple">🔐</div>
            <div>
              <p>Encryption Standard</p>
              <h3>RSA 2048-bit</h3>
              <span>Asymmetric Cryptography</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">#</div>
            <div>
              <p>Hash Algorithm</p>
              <h3>SHA-256</h3>
              <span>Secure Hash Function</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <p>Signature Method</p>
              <h3>RSA-PSS</h3>
              <span>Digital Signature</span>
            </div>
          </div>
        </section>

        <section className="section" id="keys">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 01</span>
              <h2>RSA Key Generation</h2>
              <p>Generate a public and private key pair.</p>
            </div>
            <button
              className="primary-button"
              onClick={generateKeys}
              disabled={loading}
            >
              {loading ? "Please wait..." : "＋ Generate Keys"}
            </button>
          </div>

          <div className="key-panel">
            <div className="key-item">
              <div className="key-title">
                <span>🔒</span>
                <div>
                  <h3>Private Key</h3>
                  <p>Used for signing messages. Kept in memory only.</p>
                </div>
              </div>
              <div className="key-status">
                {privateKey ? "✓ Generated" : "Not generated"}
              </div>
            </div>

            <div className="key-item">
              <div className="key-title">
                <span>🔓</span>
                <div>
                  <h3>Public Key</h3>
                  <p>Used by recipients to verify signatures.</p>
                </div>
              </div>
              <div className="key-status">
                {publicKey ? "✓ Generated" : "Not generated"}
              </div>
            </div>
          </div>

          {keyStatus && <p className="info-message">{keyStatus}</p>}
        </section>

        <section className="section" id="compose">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 02</span>
              <h2>Compose Your Email</h2>
              <p>Enter the message you want to digitally sign.</p>
            </div>
          </div>

          <div className="compose-card">
            <label htmlFor="emailMessage">EMAIL MESSAGE</label>
            <textarea
              id="emailMessage"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your email message here..."
              rows="7"
            ></textarea>

            <div className="compose-footer">
              <span>{message.length} characters</span>
              <button className="clear-button" onClick={clearMessage}>
                Clear Message
              </button>
            </div>

            <button
              className="primary-button sign-button"
              onClick={signMessage}
              disabled={loading}
            >
              {loading ? "Processing..." : "✍ Sign Message"}
            </button>
          </div>
        </section>

        <section className="section" id="verification">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 03</span>
              <h2>Signature Verification</h2>
              <p>Check whether the message is authentic and unchanged.</p>
            </div>
          </div>

          <div className="verify-card">
            <div className="verify-info">
              <span className="verify-symbol">✓</span>
              <div>
                <h3>Verify Digital Signature</h3>
                <p>
                  Verification uses the public key and the original
                  digital signature.
                </p>
              </div>
            </div>

            <button
              className="verify-button"
              onClick={verifyMessage}
              disabled={loading}
            >
              {loading ? "Verifying..." : "✓ Verify Signature"}
            </button>
          </div>

          {result && (
            <div className={`result-card ${result.valid ? "success" : "failure"}`}>
              <div className="result-symbol">
                {result.valid ? "✓" : "!"}
              </div>
              <div>
                <h3>{result.title}</h3>
                <p>{result.description}</p>
              </div>
              <span className="result-label">
                {result.valid ? "VALID" : "INVALID"}
              </span>
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 04</span>
              <h2>Cryptographic Results</h2>
              <p>View the generated hash and digital signature.</p>
            </div>
          </div>

          <div className="output-card">
            <label>SHA-256 HASH</label>
            <div className="output-value">
              {hash || "Hash will appear after signing or verification."}
            </div>

            <label>DIGITAL SIGNATURE</label>
            <div className="output-value signature-value">
              {signature || "Signature will appear after signing."}
            </div>
          </div>
        </section>

        <footer className="footer">
          <p>© 2026 MailProof | Secure Email Signing and Verification Simulator</p>
          <p>Built with React, FastAPI and Python Cryptography</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
