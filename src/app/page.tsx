"use client";

import CardO from "@/components/Card";
import { useState, useEffect } from 'react';

const imagesEasy = [
  '/Images/bread.webp',
  '/Images/chihuahua-driver.jpg',
  '/Images/doro-nohd.jpg',
  '/Images/fieren_comiendo.jpg',
  '/Images/gato-fit.jpg',
  '/Images/GozDDP9aUAA6SAh4.png',
  '/Images/nocla.jpg',
  '/Images/tatakae.jpg'
];


const imagesMedium = [
  '/Images/bread.webp',
  '/Images/chihuahua-driver.jpg',
  '/Images/doro-nohd.jpg',
  '/Images/fieren_comiendo.jpg',
  '/Images/gato-fit.jpg', //5
  '/Images/GozDDP9aUAA6SAh4.png',
  '/Images/nocla.jpg',
  '/Images/tatakae.jpg',
  '/Images/crazy_headdog.jpg',
  '/Images/cat_pray.jpg', //10
  '/Images/magic-rat.jpg',
  '/Images/closeup-pigeon.jpg',
  '/Images/closeup-uma.jpg',
  '/Images/bald-cat.jpg',
  '/Images/uff-cat.jpg', //15

];

const imagesGodlike = [
  '/Images/japan/shi.jpg',
  '/Images/japan/tsu.jpg',
  '/Images/japan/n.jpg',
  '/Images/japan/so.jpg',
  '/Images/japan/entrar.jpg',
  '/Images/japan/persona.jpg',
  '/Images/japan/samurai.jpg',
  '/Images/japan/esperar.jpg'
];



export default function Home() {

  const [cards, setCards] = useState<any[]>([]);

  const [choiseOne, setChoiseOne] = useState<any>(null);
  const [choiseTwo, setChoiseTwo] = useState<any>(null);
  const [disabled, setDisabled] = useState(false);

  const [turns, setTurns] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);

  const [hasWon, setHasWon] = useState(false);

  const [dificulty, setDificulty] = useState<'easy' | 'medium' | 'godlike'>('easy');  // starts with easy by default

  const playSound = (soundPath: string) => {
    const audio = new Audio(soundPath);
    audio.play().catch(error => console.log("Navegador bloqueó el audio:", error));
  };

  const gameInit = (level: 'easy' | 'medium' | 'godlike' = dificulty) => {

    let mazoSeleccionado = imagesEasy;
    if (level === 'medium') mazoSeleccionado = imagesMedium;
    if (level === 'godlike') mazoSeleccionado = imagesGodlike;

    const mixedCards = [...mazoSeleccionado, ...mazoSeleccionado].sort(() => Math.random() - 0.5).map((imagen) => ({
        id: Math.random().toString(36).substring(2, 9),
        image: imagen,
        turned: false,
        solved: false
      }));

    setCards(mixedCards);
    setChoiseOne(null);
    setChoiseTwo(null);
    setTurns(0);
    setHasWon(false);
    setDificulty(level);
  };

 const turnCard = (clikedId: string) => {
    if (disabled) return; //avoid clicking while checking for match

    const touchedCard = cards.find(c => c.id === clikedId);

    if (touchedCard.id === choiseOne?.id) return; //avoid clicking the same card twice
    if (touchedCard.solved) return; //avoid clicking already solved cards
    
    playSound('/sounds/click.mp3');
    setCards(prevCards => 
      prevCards.map(c => c.id === clikedId ? { ...c, turned: true } : c)
    );

    if (choiseOne === null) {
      setChoiseOne(touchedCard);
    } else {
      setChoiseTwo(touchedCard);
    }
  };

  const resetTurn = () => {
    setChoiseOne(null);
    setChoiseTwo(null);
    setTurns(prev => prev + 1);
    setDisabled(false);
  };

  useEffect(() => {
    const keyRecord = `memoryBestScore_${dificulty}`;
    const savedScore = localStorage.getItem(keyRecord);
    
    if (savedScore) {
      setBestScore(parseInt(savedScore, 10)); 
    } else {
      setBestScore(null); // Si nunca has jugado este nivel, lo regresamos a null (guiones)
    }
  }, [dificulty]);

  useEffect(() => {
    gameInit();
  }, []);

  useEffect(() => {

    if (choiseOne && choiseTwo) {
      setDisabled(true); 

      if (choiseOne.image === choiseTwo.image) { // solved pair
        setTimeout(() => {
          playSound('/sounds/match.mp3'); 
        }, 400);

        setCards(prevCards => 
          prevCards.map(c => 
            c.image === choiseOne.image ? { ...c, solved: true } : c
          )
        );
        resetTurn();
      } else {
        setTimeout(() => {
          playSound('/sounds/click.mp3');
          setCards(prevCards => 
            prevCards.map(c => {
              if (c.id === choiseOne.id || c.id === choiseTwo.id) {
                return { ...c, turned: false };
              }
              return c;
            })
          );
          resetTurn();
        }, 1000); // delay to show the second card before flipping back
      }
    }
  }, [choiseOne, choiseTwo]);

  useEffect(() => {
    let isGameWon = false;

    if (cards.length > 0 && cards.every(card => card.solved)) {
      isGameWon = true;
    }else{
      isGameWon = false;
    }

    if (isGameWon && !hasWon) {
      setTimeout(() => {
        playSound('/sounds/win.mp3'); 
        setHasWon(true);              
      }, 800);

      if (bestScore === null || turns < bestScore) {
        setBestScore(turns);
        const keyRecord = `memoryBestScore_${dificulty}`;
        localStorage.setItem(keyRecord, turns.toString());
      }
    }
  }, [cards, turns, bestScore, hasWon, dificulty]);




  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-5xl mx-auto py-32 px-4 sm:px-8">
        <h1 className="text-3xl font-bold text-foreground">Bienvenido al Juego de Memoria</h1>
        <p className="mt-4 text-muted-foreground">Haz clic en las cartas para voltearlas y encontrar las parejas.</p>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-8 mb-4 bg-zinc-800/50 p-4 rounded-lg border border-zinc-700 gap-4">
          
          <div className="flex gap-4 text-lg font-medium text-zinc-200">
            <div>Turnos: <span className="text-emerald-500 font-bold">{turns}</span></div>
            <div>Récord: <span className="text-amber-500 font-bold">{bestScore === null ? '-' : bestScore}</span></div>
          </div>

          <button onClick={() => gameInit()} className={`px-4 py-2 rounded-md font-bold transition-colors bg-emerald-600 text-white`}>Reiniciar Juego</button>

          <div className="flex gap-2">
            <button onClick={() => gameInit('easy')} className={`px-4 py-2 rounded-md font-bold transition-colors ${dificulty === 'easy' ? 'bg-emerald-600 text-white' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'}`}>
              Fácil
            </button>
            <button onClick={() => gameInit('medium')} className={`px-4 py-2 rounded-md font-bold transition-colors ${dificulty === 'medium' ? 'bg-amber-600 text-white' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'}`}>
              Medio
            </button>
            <button onClick={() => gameInit('godlike')} className={`px-4 py-2 rounded-md font-bold transition-colors ${dificulty === 'godlike' ? 'bg-red-600 text-white' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'}`}>
              Difícil
            </button>
          </div>
        </div>

        {hasWon && (
          <div className="mb-8 p-6 bg-emerald-900/40 border border-emerald-500 rounded-xl text-center shadow-lg animate-in fade-in zoom-in duration-500">
            <h2 className="text-3xl font-bold text-emerald-400 mb-2">¡Felicidades, ganaste! 🎉</h2>
            <p className="text-zinc-300">Completaste el tablero de cartas en {turns} turnos.</p>
          </div>
        )}

        <div className={`grid gap-4 sm:gap-6 mt-8 ${
          dificulty === 'medium' 
            ? 'grid-cols-5 sm:grid-cols-6' // 30 cartas (5x6)
            : 'grid-cols-4'                // 16 cartas (4x4) para fácil y difícil
        }`}>
        {cards.map((card) => (
          <CardO
            key={card.id} 
            card={card} 
            onClick={turnCard} 
          />
        ))}
        </div>
      </main>
    </div>
  );
}
