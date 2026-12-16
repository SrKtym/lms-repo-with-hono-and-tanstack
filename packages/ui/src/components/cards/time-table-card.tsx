import type {
	FetchCoursesReturnType,
	FetchRegisteredCoursesReturnType,
} from "@lms-repo/db/utils/query/courses";
import { DAYS } from "@lms-repo/shared/utils";
import { MoreVertical } from "@lms-repo/ui/assets/icons/more-vertical";
import { Plus } from "@lms-repo/ui/assets/icons/plus";
import { CustomPopover } from "@lms-repo/ui/components/popover";
import { useIsHoverCapable } from "@lms-repo/ui/hooks/use-is-hover-capable";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { OutlineButton } from "../button";
import { CourseSelectionModal } from "../modals/course-selection-modal";
import { BaseCard } from "./base-card";

interface TimeTableCardProps {
	courses: FetchRegisteredCoursesReturnType;
	onDeleteCourse: (courseId: string) => void;
	onCourseSelect: (courseId: string) => void;
	onCellClick: (day: number, period: number) => void;
	isPending?: boolean;
	availableCourses: FetchCoursesReturnType;
	hasNextPage?: boolean;
	fetchNextPage?: () => void;
	isFetchingNextPage?: boolean;
	isEditable?: boolean;
}

interface CourseCellProps {
	course: FetchRegisteredCoursesReturnType[number];
	day: number;
	period: number;
	onCellClick: (day: number, period: number) => void;
	setPopoverMenu: (
		menu: {
			position: { x: number; y: number };
			day: number;
			period: number;
		} | null,
	) => void;
	isHoverCapable: boolean;
	isEditable?: boolean;
}

// 講義の履修要件に基づく配色
function getColorbyRequirements(requirements: string) {
	switch (requirements) {
		case "必修":
			return "bg-danger/30";
		case "選択必修":
			return "bg-warning/30";
		default:
			return "bg-blue-500/30";
	}
}

// 時間割上の講義セル
function CourseCell({
	course,
	day,
	period,
	onCellClick,
	setPopoverMenu,
	isHoverCapable,
	isEditable = true,
}: CourseCellProps) {
	return (
		<m.div
			initial={{ opacity: 0, scale: 0.8 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.8 }}
			transition={{ duration: 0.2 }}
			className={`${getColorbyRequirements(course.requirements)} group relative h-full rounded border p-2 text-xs ${isEditable && "hover:shadow-md"}`}
			whileTap={!isHoverCapable && isEditable ? { scale: 0.95 } : undefined}
			onContextMenu={(e) => {
				if (isEditable) {
					e.preventDefault();
					onCellClick(day, period);
				}
			}}
			onClick={(e) => {
				if (isEditable && !isHoverCapable) {
					setPopoverMenu({
						position: { x: e.clientX, y: e.clientY },
						day,
						period,
					});
				}
			}}
		>
			<p className="truncate text-xs font-semibold">{course.name}</p>
			<p className="mt-1 truncate text-gray-600 dark:text-gray-300">
				{course.professor}
			</p>
			<p className="mt-1 text-gray-500 dark:text-gray-400">
				{course.credits}単位
			</p>
			{/* メニューボタン */}
			{isEditable && (
				<div className="absolute top-0 right-[-5px] opacity-0 transition-opacity group-hover:opacity-100">
					<m.button
						type="button"
						aria-label="メニュー"
						onClick={(e) => {
							e.stopPropagation();
							setPopoverMenu({
								position: { x: e.clientX, y: e.clientY },
								day,
								period,
							});
						}}
						whileHover={{ scale: 1.1 }}
						whileTap={{ scale: 0.9 }}
						className="cursor-pointer rounded-full p-1"
					>
						<MoreVertical width={26} height={26} />
					</m.button>
				</div>
			)}
		</m.div>
	);
}

// 時間割カードコンポーネント
export function TimeTableCard({
	courses,
	onDeleteCourse,
	onCourseSelect,
	onCellClick,
	isPending = false,
	availableCourses,
	hasNextPage = false,
	fetchNextPage,
	isFetchingNextPage = false,
	isEditable = true,
}: TimeTableCardProps) {
	// タイムスロットの生成と重複の削除
	const timeSlots = Array.from({ length: 5 }, (_, dayIndex) =>
		Array.from({ length: 5 }, (_, periodIndex) => {
			const day = dayIndex + 1;
			const period = periodIndex + 1;
			const course =
				courses.find((c) => c.weekdays === day && c.period === period) || null;
			return { day, period, course };
		}),
	).flat();

	const uniqueDays = [...new Set(timeSlots.map((slot) => slot.day))];
	const uniquePeriods = [...new Set(timeSlots.map((slot) => slot.period))];

	const isHoverCapable = useIsHoverCapable();

	// 現在選択中のセル
	const [currentCell, setCurrentCell] = useState<{
		day: number;
		period: number;
	} | null>(null);

	// ポップオーバーメニューの状態
	const [popoverMenu, setPopoverMenu] = useState<{
		position: { x: number; y: number };
		day: number;
		period: number;
	} | null>(null);

	return (
		<BaseCard className="p-6">
			<div className="overflow-x-auto">
				<table className="w-full border-collapse">
					<thead>
						<tr>
							<th className="timetable-label">時間</th>
							{uniqueDays.map((day) => (
								<m.th
									key={day}
									initial={{ opacity: 0, y: -10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.2, delay: 0.1 + day * 0.05 }}
									className="timetable-label min-w-[120px]"
								>
									{` ${DAYS[day]} `}
								</m.th>
							))}
						</tr>
					</thead>
					<tbody>
						{uniquePeriods.map((period) => (
							<m.tr
								key={period}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{
									duration: 0.2,
									delay: 0.2 + period * 0.05,
								}}
							>
								<td className="timetable-label text-center">{`${period} `}</td>
								{uniqueDays.map((day) => {
									const targetSlot = timeSlots.find(
										(s) => s.day === day && s.period === period,
									);
									return (
										<m.td key={`${day}-${period}`} className="timetable-cell">
											<AnimatePresence mode="wait">
												{targetSlot?.course ? (
													<CourseCell
														key={targetSlot.course.id}
														course={targetSlot.course}
														day={day}
														period={period}
														onCellClick={onCellClick}
														setPopoverMenu={setPopoverMenu}
														isHoverCapable={isHoverCapable}
														isEditable={isEditable}
													/>
												) : isEditable ? (
													<OutlineButton
														className="h-full rounded-lg"
														onPress={() => {
															onCellClick(day, period);
															setCurrentCell({ day, period });
														}}
													>
														<Plus />
													</OutlineButton>
												) : null}
											</AnimatePresence>
										</m.td>
									);
								})}
							</m.tr>
						))}
					</tbody>
				</table>
			</div>

			<m.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.3, delay: 0.4 }}
				className="mt-6 space-y-3"
			>
				<h3 className="text-sm font-semibold">登録済み講義一覧</h3>
				<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
					<AnimatePresence>
						{courses.map((course, index) => (
							<m.div
								key={course.name}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: 20 }}
								transition={{ duration: 0.2, delay: 0.5 + index * 0.1 }}
								className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
							>
								<div className="flex-1">
									<div className="text-sm font-medium">{course.name}</div>
									<div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
										{course.professor} • {course.classRoom} • {course.credits}
										単位
									</div>
								</div>
								<m.div
									initial={{ scale: 0 }}
									animate={{ scale: 1 }}
									transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
									className={`h-4 w-4 rounded-full ${getColorbyRequirements(course.requirements)}`}
								/>
							</m.div>
						))}
					</AnimatePresence>
				</div>
			</m.div>

			{/* 編集モーダル */}
			<CourseSelectionModal
				isOpen={!!currentCell}
				onOpenChange={(open) => !open && setCurrentCell(null)}
				onCourseSelect={(course) => {
					onCourseSelect(course.id);
					setCurrentCell(null);
				}}
				selectedCell={currentCell || { day: 1, period: 1 }}
				availableCourses={availableCourses}
				registeredCourses={courses}
				isPending={isPending}
				hasNextPage={hasNextPage}
				fetchNextPage={fetchNextPage}
				isFetchingNextPage={isFetchingNextPage}
			/>

			{/* ポップオーバーメニュー */}
			<AnimatePresence>
				{popoverMenu && (
					<CustomPopover
						position={popoverMenu.position}
						onEdit={() => {
							onCellClick(popoverMenu.day, popoverMenu.period);
							setCurrentCell({
								day: popoverMenu.day,
								period: popoverMenu.period,
							});
							setPopoverMenu(null);
						}}
						onDelete={() => {
							const targetSlot = timeSlots.find(
								(s) =>
									s.day === popoverMenu.day && s.period === popoverMenu.period,
							);
							if (targetSlot?.course) {
								onDeleteCourse(targetSlot.course.id);
							}
							setPopoverMenu(null);
						}}
						onClose={() => setPopoverMenu(null)}
					/>
				)}
			</AnimatePresence>
		</BaseCard>
	);
}
