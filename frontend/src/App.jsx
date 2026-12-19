import { useState, useEffect } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

async function request(path, body) {
  const response = await fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Request failed."
    );
  }

  return data;
}

function App() {
  const [message, setMessage] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [signedPackage, setSignedPackage] = useState(null);
  const [received, setReceived] = useState(null);
  const [receivedMessage, setReceivedMessage] = useState("");
  const [trustedKey, setTrustedKey] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      setHistory(await request("/api/history"));
      setHistoryError("");
    } catch (err) {
      setHistoryError(err.message);
    }
  }

  useEffect(() => {
    document.title = "MailProof | Secure Email Simulator";
    loadHistory();
  }, []);

  async function run(action) {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function generateKeys() {
    run(async () => {
      const data = await request("/api/generate-keys", {});
      setPrivateKey(data.private_key);
      setPublicKey(data.public_key);
      setSignedPackage(null);
      setNotice("RSA key pair generated successfully.");
    });
  }

  function signMessage() {
    run(async () => {
      if (!message.trim()) {
        throw new Error("Please enter an email message.");
      }

      if (!privateKey) {
        throw new Error("Please generate RSA keys first.");
      }

      const data = await request("/api/sign", {
        message,
        private_key: privateKey
      });

      setSignedPackage({
        version: 1,
        message: data.message,
        hash: data.hash,
        signature: data.signature,
        public_key: publicKey,
        algorithm: data.algorithm
      });

      setNotice("Message signed successfully.");
      await loadHistory();
    });
  }

  function transferMessage() {
    if (!signedPackage) return;

    setReceived({ ...signedPackage });
    setReceivedMessage(signedPackage.message);
    setTrustedKey(signedPackage.public_key);
    setResult(null);
    setNotice("Signed message transferred to receiver panel.");
  }

  function downloadPackage() {
    if (!signedPackage) return;

    const blob = new Blob(
      [JSON.stringify(signedPackage, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "signed_email.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function uploadPackage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    try {
      if (file.size > 1024 * 1024) {
        throw new Error("File must be smaller than 1 MB.");
      }

      const data = JSON.parse(await file.text());

      if (
        data.version !== 1 ||
        typeof data.message !== "string" ||
        typeof data.signature !== "string" ||
        typeof data.public_key !== "string" ||
        typeof data.hash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(data.hash) ||
        data.algorithm !== "RSA-PSS with SHA-256"
      ) {
        throw new Error("Invalid signed email package.");
      }

      setReceived({
        message: data.message,
        signature: data.signature,
        public_key: data.public_key,
        hash: data.hash,
        algorithm: data.algorithm
      });

      setReceivedMessage(data.message);
      setTrustedKey("");
      setResult(null);
      setNotice("Package imported. Enter the trusted sender public key.");
    } catch (err) {
      setError(err.message);
    } 
  }

  function verifyMessage() {
    run(async () => {
      setResult(null);

      if (!received || !trustedKey.trim()) {
        throw new Error(
          "Import a package and provide the trusted sender public key."
        );
      }

      const data = await request("/api/verify", {
        message: receivedMessage,
        signature: received.signature,
        public_key: trustedKey
      });

      setResult(data);
      await loadHistory();
    });
  }

  function tamperMessage() {
    if (!received) return;

    setReceivedMessage(received.message + "\n[Unauthorized modification]");
    setResult(null);
  }

  function restoreMessage() {
    if (!received) return;

    setReceivedMessage(received.message);
    setResult(null);
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied to clipboard.");
      setError("");
    } catch {
      setError("Unable to copy text.");
    }
  }

  const signedCount = history.filter(
    item => item.operation === "SIGN"
  ).length;

  const validCount = history.filter(
    item => item.result === "VALID"
  ).length;

  const invalidCount = history.filter(
    item => item.result === "INVALID"
  ).length;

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

        <a className="nav-item" href="#dashboard">
          ▦ Dashboard
        </a>

        <a className="nav-item" href="#keys">
          🔑 RSA Key Generation
        </a>

        <a className="nav-item" href="#compose">
          ✉ Sender Panel
        </a>

        <a className="nav-item" href="#verification">
          ✓ Receiver Panel
        </a>

        <a className="nav-item" href="#comparison">
          ⇄ Security Comparison
        </a>

        <a className="nav-item" href="#history">
          ◷ Operation History
        </a>

        <div className="sidebar-bottom">
          <div className="secure-box">
            <h3>Secure by Design</h3>
            <p>Message integrity through digital signatures.</p>
          </div>
          <p className="version">MailProof v1.0</p>
        </div>
      </aside>

      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard</h1>
          </div>
          <div className="system-status">
            Academic Security Simulator
          </div>
        </header>

        <section className="welcome">
          <div>
            <span className="welcome-label">
              WELCOME TO MAILPROOF
            </span>
            <h2>Protect Your Emails with Digital Signatures</h2>
            <p>
              Sign messages, verify digital signatures and
              detect unauthorized modifications.
            </p>
            <a href="#keys" className="primary-link">
              Start Signing →
            </a>
          </div>
          <div className="welcome-art">🛡️</div>
        </section>

        <section className="stats">
          {[
            ["Key Algorithm", "RSA 2048-bit"],
            ["Hash Algorithm", "SHA-256"],
            ["Signature Method", "RSA-PSS"]
          ].map(([label, value]) => (
            <div className="stat-card" key={label}>
              <div>
                <p>{label}</p>
                <h3>{value}</h3>
              </div>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
          {[
            ["Messages Signed", signedCount, "text-indigo-600"],
            ["Valid Signatures", validCount, "text-green-600"],
            ["Failed Verifications", invalidCount, "text-red-600"]
          ].map(([label, value, color]) => (
            <div
              key={label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <h2 className={`text-3xl font-bold mt-2 ${color}`}>
                {value}
              </h2>
              <p className="text-xs text-slate-400 mt-2">
                Latest 100 operations
              </p>
            </div>
          ))}
        </div>

        {(notice || error) && (
          <div
            role="status"
            className={`sticky top-2 z-20 rounded-lg p-4 my-4 ${
              error
                ? "bg-red-100 text-red-800"
                : "bg-green-100 text-green-800"
            }`}
          >
            {error || notice}
          </div>
        )}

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
              Generate Keys
            </button>
          </div>

          <div className="key-panel">
            <div className="key-item">
              <div>
                <h3>Private Key</h3>
                <p>Used for signing. Kept in memory only.</p>
              </div>
              <span className="key-status">
                {privateKey ? "Generated" : "Not generated"}
              </span>
            </div>

            <div className="key-item">
              <div>
                <h3>Public Key</h3>
                <p>Used for signature verification.</p>
              </div>
              <span className="key-status">
                {publicKey ? "Generated" : "Not generated"}
              </span>
            </div>
          </div>

          {publicKey && (
            <div className="output-card mt-4">
              <label>SENDER PUBLIC KEY</label>
              <pre className="output-value whitespace-pre-wrap break-all">
                {publicKey}
              </pre>
              <button
                className="primary-button mt-3"
                onClick={() => copyText(publicKey)}
              >
                Copy Public Key
              </button>
            </div>
          )}
        </section>

        <section className="section" id="compose">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 02</span>
              <h2>Sender Panel</h2>
              <p>Compose and digitally sign your email.</p>
            </div>
          </div>

          <div className="compose-card">
            <label htmlFor="emailMessage">EMAIL MESSAGE</label>

            <textarea
              id="emailMessage"
              rows={7}
              value={message}
              disabled={loading}
              placeholder="Write your email message here..."
              onChange={e => {
                setMessage(e.target.value);
                setSignedPackage(null);
              }}
            />

            <div className="compose-footer">
              <span>{message.length} characters</span>
              <button
                className="clear-button"
                disabled={loading}
                onClick={() => {
                  setMessage("");
                  setSignedPackage(null);
                }}
              >
                Clear Message
              </button>
            </div>

            <button
              className="primary-button sign-button"
              onClick={signMessage}
              disabled={loading}
            >
              {loading ? "Processing..." : "Sign Message"}
            </button>
          </div>

          {signedPackage && (
            <div className="output-card mt-4">
              <h3 className="font-bold text-green-700 mb-4">
                ✓ Message Signed Successfully
              </h3>

              <label>SHA-256 HASH</label>
              <div className="output-value break-all">
                {signedPackage.hash}
              </div>

              <button
                className="clear-button my-2"
                onClick={() => copyText(signedPackage.hash)}
              >
                Copy Hash
              </button>

              <label>DIGITAL SIGNATURE</label>
              <div className="output-value break-all">
                {signedPackage.signature}
              </div>

              <button
                className="clear-button my-2"
                onClick={() => copyText(signedPackage.signature)}
              >
                Copy Signature
              </button>

              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  className="primary-button"
                  onClick={downloadPackage}
                  disabled={loading}
                >
                  Download Signed Email
                </button>

                <button
                  className="verify-button"
                  onClick={transferMessage}
                  disabled={loading}
                >
                  Transfer to Receiver →
                </button>
              </div>

              <p className="text-xs text-slate-500 mt-3">
                Simulated transfer only. No actual email is sent.
              </p>
            </div>
          )}
        </section>

        <section className="section" id="verification">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 03</span>
              <h2>Receiver Panel</h2>
              <p>Verify a received signed email package.</p>
            </div>
          </div>

          <div className="compose-card">

            <label>IMPORT SIGNED EMAIL</label>

            <input
              type="file"
              accept=".json,application/json"
              onChange={uploadPackage}
              disabled={loading}
              className="block w-full my-4 border border-slate-200 rounded-lg p-3"
            />

            <label>RECEIVED MESSAGE</label>

            <textarea
              rows={6}
              value={receivedMessage}
              disabled={!received || loading}
              placeholder="Received message will appear here..."
              onChange={e => {
                setReceivedMessage(e.target.value);
                setResult(null);
              }}
            />

            <label>TRUSTED SENDER PUBLIC KEY</label>

            <textarea
              rows={5}
              value={trustedKey}
              disabled={loading}
              placeholder="Paste the trusted sender public key here..."
              onChange={e => {
                setTrustedKey(e.target.value);
                setResult(null);
              }}
            />

            <p className="text-sm text-slate-500 my-3">
              For imported files, obtain the sender's public key
              through a trusted channel before verification.
            </p>

            {received && (
              <div className="output-card my-4">
                <label>RECEIVED SIGNATURE</label>
                <div className="output-value break-all">
                  {received.signature}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 mt-4">
              <button
                className="verify-button"
                onClick={verifyMessage}
                disabled={!received || loading}
              >
                Verify Signature
              </button>

              <button
                className="bg-red-600 text-white px-4 py-3 rounded-lg font-semibold disabled:opacity-50"
                onClick={tamperMessage}
                disabled={!received || loading}
              >
                Simulate Tampering
              </button>

              <button
                className="bg-slate-200 text-slate-800 px-4 py-3 rounded-lg font-semibold disabled:opacity-50"
                onClick={restoreMessage}
                disabled={!received || loading}
              >
                Restore Message
              </button>
            </div>

            {result && (
              <div className={`result-card mt-5 ${
                result.valid ? "success" : "failure"
              }`}>
                <div className="result-symbol">
                  {result.valid ? "✓" : "!"}
                </div>
                <div>
                  <h3>
                    {result.valid
                      ? "Signature Verified"
                      : "Signature Verification Failed"}
                  </h3>
                  <p>{result.message}</p>
                </div>
                <span className="result-label">
                  {result.result}
                </span>
              </div>
            )}

            {result && (
              <div className="output-card mt-4">
                <label>RECEIVER SHA-256 HASH</label>
                <div className="output-value break-all">
                  {result.hash}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="section" id="comparison">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 04</span>
              <h2>Signed vs. Unsigned Email</h2>
              <p>Compare the security properties.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="text-red-700 text-lg font-bold mb-4">
                Unsigned Email
              </h3>
              <div className="space-y-3 text-sm text-slate-700">
                <p>✗ No digital signature</p>
                <p>✗ No signature-based integrity verification</p>
                <p>✗ No cryptographic proof of signer</p>
                <p>✗ Changes cannot be detected by signature</p>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="text-green-700 text-lg font-bold mb-4">
                Digitally Signed Email
              </h3>
              <div className="space-y-3 text-sm text-slate-700">
                <p>✓ RSA-PSS digital signature</p>
                <p>✓ SHA-256 integrity checking</p>
                <p>✓ Signer verification with trusted public key</p>
                <p>✓ Unauthorized modification detection</p>
              </div>
            </div>
          </div>

          <div className="output-card mt-5">
            <label>LIVE HASH COMPARISON</label>

            <p className="text-sm font-semibold mt-3">
              Original message hash
            </p>

            <div className="output-value break-all">
              {received?.hash || "Transfer a signed message first."}
            </div>

            <p className="text-sm font-semibold mt-3">
              Received message hash
            </p>

            <div className="output-value break-all">
              {result?.hash || "Verify the received message first."}
            </div>

            {result && received && (
              <p className={`font-semibold mt-3 ${
                received.hash === result.hash
                  ? "text-green-700"
                  : "text-red-700"
              }`}>
                {received.hash === result.hash
                  ? "Hashes Match"
                  : "Hashes Do Not Match"}
              </p>
            )}

            <p className="text-xs text-slate-500 mt-3">
              Hash comparison alone does not authenticate the
              sender. Signature verification is required.
              Digital signatures do not encrypt the message.
            </p>
          </div>
        </section>

        <section className="section" id="history">
          <div className="section-heading">
            <div>
              <span className="section-tag">STEP 05</span>
              <h2>Operation History</h2>
              <p>Signing and verification records from PostgreSQL.</p>
            </div>

            <button
              className="primary-button"
              onClick={loadHistory}
            >
              Refresh History
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-sm">
            {historyError && (
              <p className="p-4 text-red-700">{historyError}</p>
            )}

            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  {["ID", "Operation", "Result", "Hash", "Date & Time"].map(
                    heading => (
                      <th key={heading} className="p-4">
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {history.map(item => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100"
                  >
                    <td className="p-4">{item.id}</td>
                    <td className="p-4 font-semibold">
                      {item.operation}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.result === "INVALID"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}>
                        {item.result}
                      </span>
                    </td>
                    <td
                      className="p-4 font-mono"
                      title={item.message_hash}
                    >
                      {item.message_hash.slice(0, 12)}...
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}

                {!history.length && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No operation records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer">
          <p>© 2026 MailProof | Secure Email Signing and Verification Simulator</p>
          <p>React · Tailwind CSS · FastAPI · PostgreSQL</p>
        </footer>

      </main>
    </div>
  );
}

export default App;