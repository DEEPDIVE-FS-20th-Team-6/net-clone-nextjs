"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Props = {
	movie: any;
	onClose: () => void;
};

export default function MovieModal({ movie, onClose }: Props) {
	const [trailerKey, setTrailerKey] = useState<string | null>(null);

	useEffect(() => {
		async function fetchTrailer() {
			try {
				const res = await fetch(
					`https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`
				);
				const data = await res.json();

				const trailer = data.results.find(
					(v: any) =>
						v.type === "Trailer" && v.site === "YouTube"
				);

				if (trailer) {
					setTrailerKey(trailer.key);
				}
			} catch (err) {
				console.error(err);
			}
		}

		fetchTrailer();
	}, [movie.id]);

	return (
		<div
			className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center overflow-y-auto"
			onClick={onClose}
		>
			<div
				className="bg-zinc-900 text-white w-[900px] rounded-lg overflow-hidden"
				onClick={(e) => e.stopPropagation()}
			>
				{/* 🎬 상단 영역 */}
				<div className="relative w-full h-[500px] bg-black">
					{trailerKey ? (
						<iframe
							className="w-full h-full"
							src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1`}
							title="Trailer"
							allow="autoplay; encrypted-media"
							allowFullScreen
						/>
					) : (
						<Image
							src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
							alt={movie.title || movie.name}
							fill
							className="object-cover"
						/>
					)}

					<button
						onClick={onClose}
						className="absolute top-4 right-4 bg-black/70 px-3 py-1 rounded"
					>
						✕
					</button>
				</div>

				{/* 📄 내용 */}
				<div className="p-8">
					<h2 className="text-3xl font-bold mb-4">
						{movie.title || movie.name}
					</h2>

					<p className="text-gray-300 leading-relaxed">
						{movie.overview}
					</p>
				</div>
			</div>
		</div>
	);
}
