import { DATETIME_FORMAT_CONFIG } from "@lms-repo/shared/utils";
import { CustomPopover } from "@lms-repo/ui/components/popover";
import type { Event } from "@lms-repo/ui/hooks/use-course-events";
import type { EventAssignment } from "@lms-repo/ui/utils/calendar-layout";
import { useState } from "react";

interface OverflowBadgeProps {
	overflow: EventAssignment<Event>[];
	pixelsPerHour: number;
	lane: number;
	laneCount: number;
	deleteSchedule: (scheduleId: string) => void;
	editSchedule: (scheduleId: string) => void;
	size?: "sm" | "md";
	showTimeRange?: boolean;
}

// カレンダー上に同じ時間帯のイベントが複数ある場合のオーバーフローバッジ
export function OverflowBadge({
	overflow,
	pixelsPerHour,
	lane,
	laneCount,
	deleteSchedule,
	editSchedule,
	size = "sm",
	showTimeRange = true,
}: OverflowBadgeProps) {
	const [popoverPosition, setPopoverPosition] = useState<{
		x: number;
		y: number;
	} | null>(null);

	const SIZE_STYLES = {
		sm: {
			badge: "h-5 text-[10px]",
			paddingX: 2,
			widthOffset: 4,
		},
		md: {
			badge: "h-6 text-xs",
			paddingX: 4,
			widthOffset: 8,
		},
	} as const;

	const { badge, paddingX, widthOffset } = SIZE_STYLES[size];
	const firstOverflow = overflow.reduce((earliest, current) =>
		current.event.startTime < earliest.event.startTime ? current : earliest,
	);
	const { startTime } = firstOverflow.event;
	const top =
		(startTime.getHours() + startTime.getMinutes() / 60) * pixelsPerHour;
	const laneWidth = 100 / laneCount;

	// バッジクリック時にポップオーバーの位置を設定
	const handleBadgeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
		const rect = e.currentTarget.getBoundingClientRect();
		setPopoverPosition({ x: rect.left, y: rect.bottom + 4 });
	};

	// ポップオーバーを閉じる
	const closePopover = () => setPopoverPosition(null);

	const formatTime = (date: Date) =>
		date.toLocaleTimeString(
			DATETIME_FORMAT_CONFIG.DIGIT_TIME.defaultLocale,
			DATETIME_FORMAT_CONFIG.DIGIT_TIME.options,
		);

	const items = overflow.map(({ event }) => {
		const timeLabel = showTimeRange
			? `${formatTime(event.startTime)} - ${formatTime(event.endTime)}`
			: formatTime(event.startTime);
		return {
			id: event.id,
			title: event.title,
			timeLabel,
			description: event.description,
			theme: event.theme,
			onEdit:
				event.type === "schedule" ? () => editSchedule(event.id) : undefined,
			onDelete:
				event.type === "schedule" ? () => deleteSchedule(event.id) : undefined,
		};
	});

	return (
		<>
			<button
				type="button"
				onClick={handleBadgeClick}
				className={`absolute flex cursor-pointer items-center justify-center rounded bg-gray-200/90 font-medium text-gray-600 dark:bg-gray-700/90 dark:text-gray-300 ${badge}`}
				style={{
					top: `${top}px`,
					left: `calc(${lane * laneWidth}% + ${paddingX}px)`,
					width: `calc(${laneWidth}% - ${widthOffset}px)`,
				}}
			>
				+{overflow.length}
			</button>
			{popoverPosition && (
				<CustomPopover
					position={popoverPosition}
					items={items}
					onClose={closePopover}
				/>
			)}
		</>
	);
}
