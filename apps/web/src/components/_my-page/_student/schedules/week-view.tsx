import { DATETIME_FORMAT_CONFIG, DAYS } from "@lms-repo/shared/utils";
import { ArrowLeft } from "@lms-repo/ui/assets/icons/arrow-left";
import { ArrowRight } from "@lms-repo/ui/assets/icons/arrow-right";
import { MoreVertical } from "@lms-repo/ui/assets/icons/more-vertical";
import { CustomPopover } from "@lms-repo/ui/components/popover";
import type { Event } from "@lms-repo/ui/hooks/use-course-events";
import { useIsHoverCapable } from "@lms-repo/ui/hooks/use-is-hover-capable";
import {
	type LaneLayout,
	layoutEventClusters,
} from "@lms-repo/ui/utils/calendar-layout";
import * as m from "motion/react-m";
import { Fragment, useState } from "react";
import { CurrentTimeIndicator } from "./current-time-indicator";
import { OverflowBadge } from "./overflow-badge";

interface WeekDay {
	date: Date;
	isToday: boolean;
}

interface WeekViewProps {
	weekData: WeekDay[];
	changeWeek: (direction: number) => void;
	getEventsForDay: (date: Date) => Event[];
	deleteSchedule: (scheduleId: string) => void;
	editSchedule: (scheduleId: string) => void;
}

interface WeekEventItemProps {
	event: Event;
	events: Event[];
	layout?: LaneLayout;
	onSelect: (event: Event, position: { x: number; y: number }) => void;
}

const MAX_VISIBLE_LANES = 3;
const PX_PER_HOUR = 64;

// 週ビューのイベントアイテム
function WeekEventItem({
	event,
	events,
	layout,
	onSelect,
}: WeekEventItemProps) {
	const startHour = event.startTime.getHours();
	const startMinute = event.startTime.getMinutes();
	const endHour = event.endTime.getHours();
	const endMinute = event.endTime.getMinutes();

	const top = (startHour + startMinute / 60) * PX_PER_HOUR;
	const height =
		(endHour + endMinute / 60 - (startHour + startMinute / 60)) * PX_PER_HOUR;

	const laneCount = layout?.laneCount ?? 1;
	const lane = layout?.lane ?? 0;
	const laneWidth = 100 / laneCount;

	const isHoverCapable = useIsHoverCapable();

	return (
		<m.div
			key={event.id}
			initial={{ opacity: 0, scale: 0.8, y: -10 }}
			animate={{ opacity: 1, scale: 1, y: 0 }}
			transition={{
				delay: events.indexOf(event) * 0.1,
				duration: 0.3,
			}}
			className="group absolute overflow-hidden rounded p-1 text-xs text-white"
			style={{
				top: `${top}px`,
				height: `${height}px`,
				minHeight: "20px",
				left: `calc(${lane * laneWidth}% + 2px)`,
				width: `calc(${laneWidth}% - 4px)`,
				backgroundColor: event.theme,
			}}
			whileHover={{ scale: 1.02, zIndex: 10 }}
			whileTap={!isHoverCapable ? { scale: 0.9 } : undefined}
			onClick={
				!isHoverCapable
					? (e) => onSelect(event, { x: e.clientX, y: e.clientY })
					: undefined
			}
		>
			<div className="truncate font-medium">
				{event.title}
				{event.type === "schedule" && (
					<div className="absolute top-0 right-[-5px] opacity-0 transition-opacity group-hover:opacity-100">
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
			</div>
			<div className="truncate text-xs opacity-90">
				{event.startTime.toLocaleTimeString(
					DATETIME_FORMAT_CONFIG.DIGIT_TIME.defaultLocale,
					DATETIME_FORMAT_CONFIG.DIGIT_TIME.options,
				)}{" "}
				-{" "}
				{event.endTime.toLocaleTimeString(
					DATETIME_FORMAT_CONFIG.DIGIT_TIME.defaultLocale,
					DATETIME_FORMAT_CONFIG.DIGIT_TIME.options,
				)}
			</div>
			{event.description && (
				<div className="mt-1 line-clamp-2 text-xs break-words opacity-90">
					{event.description}
				</div>
			)}
		</m.div>
	);
}

// 週表示ビュー
export function WeekView({
	weekData,
	changeWeek,
	getEventsForDay,
	deleteSchedule,
	editSchedule,
}: WeekViewProps) {
	const hours = Array.from({ length: 24 }, (_, i) => i);
	const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
	const [menuPosition, setMenuPosition] = useState<{
		x: number;
		y: number;
	} | null>(null);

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
					onClick={() => changeWeek(-1)}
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
					{weekData[0]?.date.toLocaleDateString("ja-JP", {
						month: "long",
						day: "numeric",
					})}{" "}
					-{" "}
					{weekData[6]?.date.toLocaleDateString("ja-JP", {
						month: "long",
						day: "numeric",
					})}
				</m.h2>

				<m.button
					whileHover={{ scale: 1.1 }}
					whileTap={{ scale: 0.9 }}
					onClick={() => changeWeek(1)}
					className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
				>
					<ArrowRight />
				</m.button>
			</div>

			{/* 週カレンダー */}
			<div className="flex">
				{/* 時間列 */}
				<div className="w-16 border-r border-gray-200 dark:border-gray-700">
					{/* 曜日ヘッダー用のスペース */}
					<div className="h-16 border-b border-gray-200 dark:border-gray-700" />
					{hours.map((hour) => (
						<div
							key={hour}
							className="h-16 border-b border-gray-100 p-1 dark:border-gray-700"
						>
							<div className="text-xs text-gray-500 dark:text-gray-400">
								{hour.toString().padStart(2, "0")}:00
							</div>
						</div>
					))}
				</div>

				{/* 日列 */}
				<div className="grid flex-1 grid-cols-7">
					{weekData.map((day, dayIndex) => {
						const events = getEventsForDay(day.date);
						const clusters = layoutEventClusters(events);
						const isToday = day.isToday;

						return (
							<m.div
								key={dayIndex}
								initial={{ opacity: 0, x: 20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: dayIndex * 0.05 }}
								className="border-r border-gray-200 dark:border-gray-700"
							>
								{/* 日付ヘッダー */}
								<div
									className={`h-16 border-b border-gray-200 p-2 text-center dark:border-gray-700 ${
										isToday
											? "bg-blue-50 dark:bg-blue-900/20"
											: "bg-gray-50 dark:bg-gray-800"
									}`}
								>
									<div
										className={`text-xs font-medium ${
											day.date.getDay() === 0
												? "text-red-500 dark:text-red-400"
												: day.date.getDay() === 6
													? "text-blue-500 dark:text-blue-400"
													: "text-gray-600 dark:text-gray-400"
										}`}
									>
										{DAYS[day.date.getDay()]}
									</div>
									<div
										className={`text-sm font-bold ${
											isToday
												? "text-blue-600 dark:text-blue-400"
												: "text-gray-900 dark:text-white"
										}`}
									>
										{day.date.getDate()}
									</div>
								</div>

								{/* 時間枠 */}
								<div className="relative">
									{hours.map((hour) => (
										<div
											key={hour}
											className="h-16 border-b border-gray-100 dark:border-gray-700"
										/>
									))}

									{/* 現在時刻インジケーター - 今日のみ表示 */}
									{isToday && (
										<CurrentTimeIndicator pixelsPerHour={PX_PER_HOUR} />
									)}

									{/* イベント */}
									{clusters.map((cluster, clusterIndex) => {
										const visible = cluster.eventAssignments.filter(
											({ lane }) => lane < MAX_VISIBLE_LANES,
										);
										const overflow = cluster.eventAssignments.filter(
											({ lane }) => lane >= MAX_VISIBLE_LANES,
										);
										// オーバーフロー時はバッジ用に1列分多く取る
										const laneCount =
											overflow.length > 0
												? MAX_VISIBLE_LANES + 1
												: Math.min(cluster.laneCount, MAX_VISIBLE_LANES);
										return (
											<Fragment
												key={
													cluster.eventAssignments[0]?.event.id ?? clusterIndex
												}
											>
												{visible.map(({ event, lane }) => (
													<WeekEventItem
														key={event.id}
														event={event}
														events={events}
														layout={{ lane, laneCount }}
														onSelect={handleSelect}
													/>
												))}
												{overflow.length > 0 && (
													<OverflowBadge
														overflow={overflow}
														pixelsPerHour={PX_PER_HOUR}
														lane={MAX_VISIBLE_LANES}
														laneCount={laneCount}
														deleteSchedule={deleteSchedule}
														editSchedule={editSchedule}
														showTimeRange
													/>
												)}
											</Fragment>
										);
									})}
								</div>
							</m.div>
						);
					})}
				</div>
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
