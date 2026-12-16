import { DAYS } from "@lms-repo/shared/utils";
import { ArrowLeft } from "@lms-repo/ui/assets/icons/arrow-left";
import { ArrowRight } from "@lms-repo/ui/assets/icons/arrow-right";
import { MoreVertical } from "@lms-repo/ui/assets/icons/more-vertical";
import { CustomPopover } from "@lms-repo/ui/components/popover";
import type { Event } from "@lms-repo/ui/hooks/use-course-events";
import { useIsHoverCapable } from "@lms-repo/ui/hooks/use-is-hover-capable";
import * as m from "motion/react-m";
import { useState } from "react";

interface MonthDay {
	date: Date;
	isCurrentMonth: boolean;
	isToday: boolean;
}

interface MonthViewProps {
	currentDate: Date;
	calendar: MonthDay[][];
	changeMonth: (direction: number) => void;
	getEventsForDay: (date: Date) => Event[];
	deleteSchedule: (scheduleId: string) => void;
	editSchedule: (scheduleId: string) => void;
}

interface EventItemProps {
	event: Event;
	index: number;
	onSelect: (event: Event, position: { x: number; y: number }) => void;
}

// 月間ビューのイベントアイテム
function EventItem({ event, index, onSelect }: EventItemProps) {
	const isHoverCapable = useIsHoverCapable();

	return (
		<m.div
			key={event.id}
			initial={{ opacity: 0, x: -10 }}
			animate={{ opacity: 1, x: 0 }}
			transition={{ delay: index * 0.05 }}
			className="group relative truncate rounded p-1 text-xs text-white"
			style={{ backgroundColor: event.theme }}
			whileHover={{ scale: 1.05 }}
			whileTap={!isHoverCapable ? { scale: 0.9 } : undefined}
			onClick={
				!isHoverCapable
					? (e) => onSelect(event, { x: e.clientX, y: e.clientY })
					: undefined
			}
		>
			{event.title}
			{event.type === "schedule" && (
				<div className="absolute top-[-3px] right-[-5px] opacity-0 transition-opacity group-hover:opacity-100">
					<m.button
						type="button"
						aria-label="メニューボタン"
						onClick={(e) => {
							e.stopPropagation();
							onSelect(event, { x: e.clientX, y: e.clientY });
						}}
						whileHover={{ scale: 1.1 }}
						whileTap={{ scale: 0.9 }}
						className="cursor-pointer rounded-full p-1 text-white"
					>
						<MoreVertical width={22} height={22} />
					</m.button>
				</div>
			)}
		</m.div>
	);
}

function getMonthRange(date: Date) {
	const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
	const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
	return { firstDay, lastDay };
}

// 月表示ビュー
export function MonthView({
	currentDate,
	calendar,
	changeMonth,
	getEventsForDay,
	deleteSchedule,
	editSchedule,
}: MonthViewProps) {
	const { firstDay } = getMonthRange(currentDate);
	const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
	const [menuPosition, setMenuPosition] = useState<{
		x: number;
		y: number;
	} | null>(null);
	const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

	const toggleDayExpanded = (dayKey: string) => {
		setExpandedDays((prev) => {
			const next = new Set(prev);
			if (next.has(dayKey)) {
				next.delete(dayKey);
			} else {
				next.add(dayKey);
			}
			return next;
		});
	};

	const handleSelect = (event: Event, position: { x: number; y: number }) => {
		if (event.type === "schedule") {
			setSelectedEvent(event);
			setMenuPosition(position);
		}
	};

	const closeMenu = () => {
		setSelectedEvent(null);
		setMenuPosition(null);
	};

	return (
		<div className="schedule-view-container">
			{/* ヘッダー */}
			<div className="schedule-view-header">
				<m.button
					whileHover={{ scale: 1.1 }}
					whileTap={{ scale: 0.9 }}
					onClick={() => changeMonth(-1)}
					className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
				>
					<ArrowLeft />
				</m.button>

				<m.h2
					initial={{ opacity: 0, y: -10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.3 }}
					className="text-lg font-semibold text-gray-900 dark:text-white"
				>
					{firstDay.toLocaleDateString("ja-JP", {
						year: "numeric",
						month: "long",
					})}
				</m.h2>

				<m.button
					whileHover={{ scale: 1.1 }}
					whileTap={{ scale: 0.9 }}
					onClick={() => changeMonth(1)}
					className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
				>
					<ArrowRight />
				</m.button>
			</div>

			{/* 曜日ヘッダー */}
			<div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
				{DAYS.map((day, index) => (
					<div
						key={day}
						className={`p-2 text-center text-sm font-medium ${
							index === 0
								? "text-red-500"
								: index === 6
									? "text-blue-500"
									: "text-gray-700 dark:text-gray-300"
						}`}
					>
						{day}
					</div>
				))}
			</div>

			{/* カレンダーグリッド */}
			<div className="grid grid-cols-7">
				{calendar.map((week, weekIndex) =>
					week.map((day, dayIndex) => {
						const events = getEventsForDay(day.date);
						const isToday = day.isToday;
						const isCurrentMonth = day.isCurrentMonth;
						const dayKey = day.date.toDateString();
						const isExpanded = expandedDays.has(dayKey);
						const visibleEvents = isExpanded ? events : events.slice(0, 3);

						return (
							<m.div
								key={`${weekIndex}-${dayIndex}`}
								initial={{ opacity: 0, scale: 0.8 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ delay: (weekIndex * 7 + dayIndex) * 0.01 }}
								className={`min-h-[80px] border-r border-b border-gray-200 p-1 dark:border-gray-700 ${!isCurrentMonth ? "bg-gray-50 dark:bg-gray-900" : "bg-white dark:bg-gray-800"}
									${isToday ? "bg-blue-50 dark:bg-blue-900/20" : ""}
								`}
							>
								<div
									className={`mb-1 text-sm font-medium ${
										isToday
											? "text-blue-600 dark:text-blue-400"
											: isCurrentMonth
												? "text-gray-900 dark:text-white"
												: "text-gray-400"
									}`}
								>
									{day.date.getDate()}
								</div>

								<div className="space-y-1">
									{visibleEvents.map((event, index) => (
										<EventItem
											key={event.id}
											event={event}
											index={index}
											onSelect={handleSelect}
										/>
									))}
									{events.length > 3 && (
										<m.button
											whileTap={{ scale: 0.95 }}
											onClick={() => toggleDayExpanded(dayKey)}
											className="cursor-pointer text-xs text-gray-500 hover:text-gray-700 hover:underline dark:text-gray-400 dark:hover:text-gray-200"
										>
											{isExpanded ? "折りたたむ" : `+${events.length - 3}件`}
										</m.button>
									)}
								</div>
							</m.div>
						);
					}),
				)}
			</div>

			{/* ポップオーバー */}
			{selectedEvent && menuPosition && (
				<CustomPopover
					position={menuPosition}
					onEdit={() => {
						if (selectedEvent.type === "schedule") {
							editSchedule(selectedEvent.id);
						}
					}}
					onDelete={() => {
						if (selectedEvent.type === "schedule") {
							deleteSchedule(selectedEvent.id);
						}
					}}
					onClose={closeMenu}
				/>
			)}
		</div>
	);
}
