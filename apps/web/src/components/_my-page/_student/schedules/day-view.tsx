import { DATETIME_FORMAT_CONFIG } from "@lms-repo/shared/utils";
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

interface DayViewProps {
	currentDate: Date;
	changeDay: (direction: number) => void;
	getEventsForDay: (date: Date) => Event[];
	deleteSchedule: (scheduleId: string) => void;
	editSchedule: (scheduleId: string) => void;
}

interface DayEventItemProps {
	event: Event;
	events: Event[];
	layout?: LaneLayout;
	onSelect: (event: Event, position: { x: number; y: number }) => void;
}

const MAX_VISIBLE_LANES = 3;
const PX_PER_HOUR = 80;

// 日付ビューのイベントアイテム
function DayEventItem({ event, events, layout, onSelect }: DayEventItemProps) {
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
			initial={{ opacity: 0, x: -20, scale: 0.9 }}
			animate={{ opacity: 1, x: 0, scale: 1 }}
			transition={{
				delay: events.indexOf(event) * 0.1,
				duration: 0.4,
				type: "spring",
				stiffness: 100,
			}}
			className="group absolute overflow-hidden rounded-lg p-3 text-white shadow-lg"
			style={{
				top: `${top}px`,
				height: `${height}px`,
				minHeight: "40px",
				left: `calc(${lane * laneWidth}% + 4px)`,
				width: `calc(${laneWidth}% - 8px)`,
				backgroundColor: event.theme,
			}}
			whileHover={{
				scale: 1.02,
				zIndex: 10,
				boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
			}}
			whileTap={!isHoverCapable ? { scale: 0.95 } : undefined}
			onClick={
				!isHoverCapable
					? (e) => onSelect(event, { x: e.clientX, y: e.clientY })
					: undefined
			}
		>
			<div className="mb-1 truncate text-sm font-bold">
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
							<MoreVertical width={32} height={32} />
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

// 日表示ビュー
export function DayView({
	currentDate,
	changeDay,
	getEventsForDay,
	deleteSchedule,
	editSchedule,
}: DayViewProps) {
	const events = getEventsForDay(currentDate);
	const clusters = layoutEventClusters(events);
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
					onClick={() => changeDay(-1)}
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
					{currentDate.toLocaleDateString(
						DATETIME_FORMAT_CONFIG.FULL_DATE.defaultLocale,
						DATETIME_FORMAT_CONFIG.FULL_DATE.options,
					)}
				</m.h2>

				<m.button
					whileHover={{ scale: 1.1 }}
					whileTap={{ scale: 0.9 }}
					onClick={() => changeDay(1)}
					className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
				>
					<ArrowRight />
				</m.button>
			</div>

			{/* 日カレンダー */}
			<div className="flex min-h-[600px]">
				{/* 時間列 */}
				<div className="w-20 border-r border-gray-200 dark:border-gray-700">
					{hours.map((hour) => (
						<div
							key={hour}
							className="h-20 border-b border-gray-100 p-2 dark:border-gray-700"
						>
							<div className="text-sm text-gray-500 dark:text-gray-400">
								{hour.toString().padStart(2, "0")}:00
							</div>
						</div>
					))}
				</div>

				{/* 時間枠 */}
				<div className="relative flex-1">
					{hours.map((hour, index) => (
						<m.div
							key={hour}
							initial={{ opacity: 0, x: -10 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: index * 0.02 }}
							className="h-20 border-b border-gray-100 dark:border-gray-700"
						/>
					))}

					{/* 現在時刻インジケーター */}
					{currentDate.toDateString() === new Date().toDateString() && (
						<CurrentTimeIndicator pixelsPerHour={PX_PER_HOUR} />
					)}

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
								key={cluster.eventAssignments[0]?.event.id ?? clusterIndex}
							>
								{visible.map(({ event, lane }) => (
									<DayEventItem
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
										size="md"
										deleteSchedule={deleteSchedule}
										editSchedule={editSchedule}
									/>
								)}
							</Fragment>
						);
					})}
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
		</div>
	);
}
