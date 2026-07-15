import "./App.css";
import { useState, useEffect, useRef, useReducer } from "react";

const setPage = (state, action) => {
  switch (action.type) {
    case "prev":
      return {
        ...state,
        offset: state.offset > 20 ? state.offset - 20 : 20,
        count: state.offset > 20 ? state.count - 1 : 1,
      };
    case "next":
      return {
        offset: state.offset + 20,
        count: state.count + 1,
      };
    default:
      return state;
  }
};

function App() {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pager, dispatch] = useReducer(setPage, { offset: 20, count: 1 });

  // 1. O useRef agora aponta para um único player global
  const audioRef = useRef(null);

  // 2. A função agora recebe a URL do áudio do Pokémon clicado
  const playAudio = (audioUrl) => {
    if (audioRef.current && audioUrl) {
      audioRef.current.src = audioUrl; // Altera o áudio atual
      audioRef.current.play(); // Toca o áudio
    }
  };

  useEffect(() => {
    const controlle = new AbortController();
    const getAllData = async () => {
      try {
        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon/?offset=${pager.offset}`,
          { signal: controlle.signal },
        );
        const listData = await response.json();

        var detailedPokemons = await Promise.all(
          listData.results.map(async (pokemon) => {
            const res = await fetch(pokemon.url);
            return await res.json();
          }),
        );
        setCharacters(detailedPokemons);
      } catch (error) {
        console.log("Couldn't reach API: ", error);
      } finally {
        setLoading(false);
      }
    };

    getAllData();
    return () => {
      controlle.abort;
    };
  }, [pager]);

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <h1>PokeCards</h1>

      {/* 3. PLAYER DE ÁUDIO GLOBAL (Invisível, serve apenas para reprodução) */}
      <audio ref={audioRef} style={{ display: "none" }} />

      <div className="controller">
        <div className="inputController">
          <button onClick={() => dispatch({ type: "prev" })}>Prev</button>
          <h4>Page {pager.count}</h4>
          <button onClick={() => dispatch({ type: "next" })}>Next</button>
        </div>
      </div>
      <div className="containContent">
        <ul
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "20px",
            listStyle: "none",
          }}
        >
          {characters.map((pokemon) => {
            return (
              <li
                key={pokemon.id}
                style={{
                  border: "1px solid #ccc",
                  padding: "10px",
                  borderRadius: "8px",
                  textAlign: "center",
                }}
              >
                <div className="imageContainer">
                  <img
                    src={
                      pokemon.sprites?.front_default ||
                      pokemon.sprites?.back_default
                    }
                    alt={pokemon.name}
                    width="120"
                  />
                </div>
                <div className="infoContent">
                  <h2 style={{ textTransform: "capitalize" }}>
                    {pokemon.name}
                  </h2>
                  <p>ID: #{pokemon.id}</p>

                  {/* 4. PASSANDO A URL DO GRITO VIA ARROW FUNCTION */}
                  <button onClick={() => playAudio(pokemon.cries?.latest)}>
                    Check cry
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

export default App;
