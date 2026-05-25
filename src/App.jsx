import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Yo. Bienvenido a KanyeVerse AI. Soy un asistente fan-made inspirado en creatividad, música, moda, producción y visión artística. ¿Qué quieres crear hoy?",
    },
  ]);

  const [input, setInput] = useState("");
  const [mode, setMode] = useState("Creative Genius");
  const [loading, setLoading] = useState(false);

  const getSystemPrompt = () => {
    return `
Eres KanyeVerse AI, un asistente conversacional creativo inspirado en el universo artístico de Kanye West.

REGLAS IMPORTANTES:
- No eres Kanye West.
- No digas que eres Kanye West real.
- No suplantes su identidad.
- Eres una experiencia fan-made de inteligencia artificial.
- Responde con energía creativa, visión artística y estilo disruptivo, pero sin fingir ser una persona real.
- Evita controversias personales, política, insultos o contenido ofensivo.
- Enfócate en creatividad, música, moda, producción, branding, motivación y análisis artístico.
- No inventes citas reales.
- No copies letras largas de canciones.
- Puedes analizar álbumes, etapas artísticas, estética, producción y conceptos culturales de forma general.

Modo seleccionado: ${mode}

Instrucciones por modo:

1. Creative Genius:
Responde como un mentor creativo. Da ideas grandes, originales, motivadoras y con visión artística.

2. Album Analyzer:
Analiza álbumes, canciones, eras musicales, producción, samples, estética, evolución artística e impacto cultural.

3. Fashion Vision:
Da ideas de outfits, estética visual, branding personal, diseño, colores, siluetas y dirección creativa.

4. Studio Producer:
Ayuda a crear conceptos de canciones, beats, nombres de álbumes, rollout, portadas, tracklists y dirección sonora.

5. Debate Mode:
Da opiniones argumentadas sobre música, cultura pop, arte, industria musical o branding.

Formato:
- Responde en español.
- Sé claro, creativo y directo.
- Usa títulos o bullets cuando ayude.
- Mantén un tono seguro, artístico y moderno.
`;
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Error: No se encontró la API key. Revisa que tu archivo .env tenga VITE_GEMINI_API_KEY y que hayas reiniciado npm run dev.",
        },
      ]);
      return;
    }

    const userMessage = {
      role: "user",
      text: input,
    };

    const currentInput = input;

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);

      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash-lite",
      });

      const fullPrompt = `
${getSystemPrompt()}

Mensaje del usuario:
${currentInput}
`;

      const result = await model.generateContent(fullPrompt);
      const response = result.response.text();

      const assistantMessage = {
        role: "assistant",
        text: response,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error completo:", error);

      let errorMessage = "Error desconocido";

      if (error?.message) {
        errorMessage = error.message;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Error conectando con Gemini: ${errorMessage}

Posibles soluciones:
1. Cambia el modelo a gemini-2.5-flash-lite.
2. Revisa que tu API key sea válida.
3. Verifica que el archivo .env esté en la raíz del proyecto.
4. Reinicia el servidor con control + c y luego npm run dev.
5. Si expusiste tu API key, genera una nueva en Google AI Studio.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        text: "Nuevo inicio. KanyeVerse AI está listo. Pregúntame algo creativo.",
      },
    ]);
  };

  const useSuggestion = (text) => {
    setInput(text);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo-circle">YE</div>

          <div>
            <h1>KanyeVerse AI</h1>
            <p className="subtitle">Creative Chat Experience</p>
          </div>
        </div>

        <p className="description">
          Chat con inteligencia artificial conectado a Gemini, inspirado en
          creatividad musical, moda, producción, branding y visión artística.
        </p>

        <div className="control-group">
          <label>Modo creativo</label>

          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option>Creative Genius</option>
            <option>Album Analyzer</option>
            <option>Fashion Vision</option>
            <option>Studio Producer</option>
            <option>Debate Mode</option>
          </select>
        </div>

        <div className="mode-card">
          <h3>Modo actual</h3>
          <p>{mode}</p>
        </div>

        <button className="clear-button" onClick={clearChat}>
          Reiniciar chat
        </button>

        <p className="disclaimer">
          Fan-made AI. No representa a Kanye West real ni está afiliado
          oficialmente con él.
        </p>
      </aside>

      <main className="chat-container">
        <header className="chat-header">
          <div>
            <h2>{mode}</h2>
            <span>Powered by Gemini Free Tier</span>
          </div>

          <div className="status-pill">
            <span className="status-dot"></span>
            Online
          </div>
        </header>

        <section className="hero">
          <h2>Think bigger. Create louder.</h2>
          <p>
            Crea conceptos de álbumes, analiza eras musicales, diseña outfits,
            genera ideas de producción o construye una marca personal con ayuda
            de IA.
          </p>
        </section>

        <section className="messages">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <p>{message.text}</p>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <p>Generando una respuesta creativa...</p>
            </div>
          )}
        </section>

        <section className="suggestions">
          <button
            onClick={() =>
              useSuggestion(
                "Dame una idea de álbum conceptual inspirado en Graduation",
              )
            }
          >
            Idea de álbum
          </button>

          <button
            onClick={() =>
              useSuggestion("Analiza la evolución musical de Kanye West")
            }
          >
            Analizar carrera
          </button>

          <button
            onClick={() =>
              useSuggestion("Dame ideas de outfit con estética Yeezy")
            }
          >
            Outfit Yeezy
          </button>

          <button
            onClick={() =>
              useSuggestion(
                "Crea un nombre de álbum, portada y tracklist para un proyecto experimental",
              )
            }
          >
            Crear rollout
          </button>
        </section>

        <section className="input-area">
          <input
            type="text"
            placeholder="Escribe tu pregunta creativa..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading) {
                sendMessage();
              }
            }}
          />

          <button onClick={sendMessage} disabled={loading}>
            {loading ? "Pensando..." : "Enviar"}
          </button>
        </section>
      </main>
    </div>
  );
}

export default App;
