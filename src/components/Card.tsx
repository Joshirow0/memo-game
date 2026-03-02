import Image from 'next/image';
import { Card } from '@/types/Card';

interface CardProps {
  card: Card;
  onClick: (id: string) => void;
}

export default function CardO({ card, onClick }: CardProps) {
  return (
    <div onClick={() => onClick(card.id)}
      className={`relative overflow-hidden flex items-center justify-center w-full aspect-square cursor-pointer select-none rounded-xl 
        transition-all duration-300 transform hover:scale-105 ${card.turned || card.solved ? 'bg-zinc-900 shadow-lg' : 'bg-emerald-600 shadow-md'}`}
        >

      {(card.turned || card.solved) ? (
        <Image src={card.image} alt="Card Image" fill className="bg-zinc-900 object-cover"/>
    ) : (
        <span className="text-4xl sm:text-5xl text-zinc-900 font-bold">?</span>
      )}
    </div>
  );
}