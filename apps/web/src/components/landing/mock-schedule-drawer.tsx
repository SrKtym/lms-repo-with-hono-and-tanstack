import { CancelButton, DefaultButton } from "@lms-repo/ui/components/button";
import { ColorSwatchPicker } from "@lms-repo/ui/components/color-swatch-picker";
import { InputForForm } from "@lms-repo/ui/components/input";
import { getLocalTimeZone, now } from "@lms-repo/ui/lib/internationalized-date";
import * as m from "motion/react-m";

interface MockScheduleDrawerProps {
	onClose: () => void;
	scheduleTitle: string;
	handleTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	inputRef: React.RefObject<HTMLInputElement | null>;
	isReadOnly?: boolean;
}

export function MockScheduleDrawer({
	onClose,
	scheduleTitle,
	handleTitleChange,
	inputRef,
	isReadOnly = false,
}: MockScheduleDrawerProps) {
	const dateTime = now(getLocalTimeZone());

	return (
		<m.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: 0.2 }}
			className="absolute inset-0 z-50"
			onClick={onClose}
		>
			<m.div
				initial={{ x: "100%" }}
				animate={{ x: 0 }}
				transition={{ duration: 0.25, ease: "easeOut" }}
				className="absolute inset-y-0 right-0 w-80 max-w-[85%] border border-r-0 border-gray-200 bg-white/90 p-6 shadow-lg backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90"
				onClick={(e) => e.stopPropagation()}
			>
				<h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
					スケジュールの追加
				</h3>
				<div className="form-field">
					<div className="space-y-2">
						<InputForForm
							inputProps={{
								id: "schedule-title",
								name: "schedule-title",
								type: "text",
								value: scheduleTitle,
								onChange: handleTitleChange,
								placeholder: "タイトルを入力",
								ref: inputRef,
								readOnly: isReadOnly,
							}}
							labelProps={{
								htmlFor: "schedule-title",
								children: "タイトル",
							}}
							isRequired={false}
						/>
					</div>

					<div className="space-y-2">
						<InputForForm
							textAreaProps={{
								id: "schedule-description",
								name: "schedule-description",
								placeholder: "説明を入力",
								rows: 3,
							}}
							labelProps={{
								htmlFor: "schedule-description",
								children: "説明",
							}}
							isRequired={false}
						/>
					</div>

					<div className="space-y-2">
						<InputForForm
							dateRangePickerProps={{
								defaultValue: {
									start: dateTime,
									end: dateTime,
								},
							}}
							labelProps={{
								children: "期間",
							}}
							isRequired={true}
						/>
					</div>

					<div className="space-y-2">
						<ColorSwatchPicker value="#059669" onChange={() => {}} />
					</div>

					<div className="flex justify-end gap-2">
						<CancelButton onPress={onClose}>キャンセル</CancelButton>
						<DefaultButton onPress={onClose}>作成</DefaultButton>
					</div>
				</div>
			</m.div>
		</m.div>
	);
}
