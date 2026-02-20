"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FocusEvent, MouseEvent } from "react";
import { useRef, useState } from "react";
import styles from "./MovieRow.module.css";
import MovieRowCard from "./MovieRowCard";
import MovieRowHoverOverlay from "./MovieRowHoverOverlay";
import MovieModal from "./MovieModal"; // ✅ 추가

type Movie = {
	id: number;
	title?: string;
	name?: string;
	original_name?: string;
	backdrop_path?: string;
	genre_ids?: number[];
	overview?: string; // ✅ 모달에서 사용할 수 있도록 추가
};

type HoverState = {
	id: number;
	rect: { left: number; top: number; width: number; height: number };
	transformOrigin: string;
	movie: Movie;
	label: string;
	detailLines: string[];
};

export default function MovieRowClient({
	title,
	movies,
	genreMap,
}: {
	title: string;
	movies: Movie[];
	genreMap: Record<number, string>;
}) {
	const sliderRef = useRef<HTMLDivElement>(null);
	const sliderContainerRef = useRef<HTMLDivElement>(null);

	const [hoveredId, setHoveredId] = useState<number | null>(null);
	const [hoverState, setHoverState] = useState<HoverState | null>(null);
	const [isClosing, setIsClosing] = useState(false);

	// ✅ 모달 상태 추가
	const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

	const hoverScale = 1.35;
	const hoverOpenDelay = 240;
	const hoverCloseDuration = 140;

	const hoverInTimerRef = useRef<number | null>(null);
	const hoverCloseTimerRef = useRef<number | null>(null);
	const pendingHoverRef = useRef<HoverState | null>(null);

	const scroll = (direction: "left" | "right") => {
		if (!sliderRef.current) return;
		sliderRef.current.scrollBy({
			left:
				direction === "left"
					? -sliderRef.current.clientWidth * 0.75
					: sliderRef.current.clientWidth * 0.75,
			behavior: "smooth",
		});
	};

	const clearHoverInTimer = () => {
		if (hoverInTimerRef.current) {
			window.clearTimeout(hoverInTimerRef.current);
			hoverInTimerRef.current = null;
		}
	};

	const clearHoverCloseTimer = () => {
		if (hoverCloseTimerRef.current) {
			window.clearTimeout(hoverCloseTimerRef.current);
			hoverCloseTimerRef.current = null;
		}
	};

	const scheduleOpen = (nextHover: HoverState) => {
		clearHoverInTimer();
		hoverInTimerRef.current = window.setTimeout(() => {
			setIsClosing(false);
			setHoveredId(nextHover.id);
			setHoverState(nextHover);
		}, hoverOpenDelay);
	};

	const handleMouseEnter = (
		event: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
		movie: Movie,
		label: string,
		detailLines: string[],
	) => {
		clearHoverInTimer();

		const containerRect = sliderContainerRef.current?.getBoundingClientRect();
		if (!containerRect) return;

		const cardRect = event.currentTarget.getBoundingClientRect();
		const scaleOffsetX = (cardRect.width * (hoverScale - 1)) / 2;
		const scaleOffsetY = (cardRect.height * (hoverScale - 1)) / 2;

		const rect = {
			left: cardRect.left - containerRect.left,
			top: cardRect.top - containerRect.top - scaleOffsetY,
			width: cardRect.width,
			height: cardRect.height,
		};

		const nextHover: HoverState = {
			id: movie.id,
			rect,
			transformOrigin: "center top",
			movie,
			label,
			detailLines,
		};

		scheduleOpen(nextHover);
	};

	const handleMouseLeave = () => {
		clearHoverInTimer();
		clearHoverCloseTimer();

		if (!hoverState) return;

		setIsClosing(true);
		hoverCloseTimerRef.current = window.setTimeout(() => {
			setIsClosing(false);
			setHoveredId(null);
			setHoverState(null);
		}, hoverCloseDuration);
	};

	const safeMovies = movies.filter((movie) => movie.backdrop_path);

	return (
		<div className={styles.row}>
			<h2 className={styles.rowTitle}>{title}</h2>

			<div className={styles.sliderContainer} ref={sliderContainerRef}>
				<button
					type="button"
					className={`${styles.navButton} ${styles.navLeft}`}
					onClick={() => scroll("left")}
				>
					<ChevronLeft size={40} />
				</button>

				<div ref={sliderRef} className={styles.slider}>
					{safeMovies.map((movie) => {
						const label =
							movie.title || movie.name || movie.original_name || "";

						const isHovered = hoveredId === movie.id;

						const genres = (movie.genre_ids || [])
							.slice(0, 3)
							.map((id) => genreMap[id])
							.filter(Boolean);

						const detailLines = [
							genres.slice(0, 2).join(" • "),
							genres.slice(2, 4).join(" • "),
						].filter(Boolean);

						return (
							<MovieRowCard
								key={movie.id}
								movie={movie}
								label={label}
								isHovered={isHovered}
								onEnter={(event) =>
									handleMouseEnter(event, movie, label, detailLines)
								}
								onLeave={handleMouseLeave}
								onClick={() => setSelectedMovie(movie)} // ✅ 클릭 시 모달 열기
							/>
						);
					})}
				</div>

				{hoverState && (
					<MovieRowHoverOverlay
						hoverState={hoverState}
						isClosing={isClosing}
						onLeave={handleMouseLeave}
					/>
				)}

				<button
					type="button"
					className={`${styles.navButton} ${styles.navRight}`}
					onClick={() => scroll("right")}
				>
					<ChevronRight size={40} />
				</button>
			</div>

			{/* ✅ 모달 렌더링 */}
			{selectedMovie && (
				<MovieModal
					movie={selectedMovie}
					onClose={() => setSelectedMovie(null)}
				/>
			)}
		</div>
	);
}
