import AddressBox from "./components/AddressBox";
import ResultCard from "./components/ResultCard";
import { useState } from "react";
const MESSAGES = {
  400: "Enter a coin address.",
  404: "No trading pairs found for that address.",
  429: "Too many requests. Wait a minute and try again.",
  500: "The server hit an error. Check the server terminal.",
  502: "A data source or the AI returned something unusable. Try again.",
};
function App() {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    if (!address.trim()) {
      return;
    }
    setErrorMessage(null);
    setResult(null);
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const reply = await fetch("http://localhost:3001/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: address.trim() }),
        signal: controller.signal,
      });
      if (!reply.ok) {
        setErrorMessage(MESSAGES[reply.status] || "Something went wrong");
        console.log("Server said no, status:", reply.status);
        return;
      }
      const data = await reply.json();
      setResult(data);
    } catch (error) {
      if (error.name === "AbortError") {
        setErrorMessage("The request took too long. Try again.");
      } else {
        setErrorMessage(
          "Server couldn't be reached. Check the server terminal.",
        );
      }
      console.log("could not load data", error);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <h1>Sentiment Analyzer</h1>
      <AddressBox
        address={address}
        onAddressChange={setAddress}
        onAnalyze={handleAnalyze}
        loading={loading}
      />
      {errorMessage && <p className="error">{errorMessage}</p>}
      <ResultCard result={result} />
    </div>
  );
}

export default App;
